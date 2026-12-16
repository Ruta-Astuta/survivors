//! Fail-closed human-approval ledger, candidate CSV I/O, and approved JSON compiler.

use std::collections::{BTreeMap, BTreeSet};

use survivors_core::notables::{ApprovedNotablePeer, NotableStatus};
use survivors_core::vintage::DatasetVintage;

use super::{
    EXCLUDED_QIDS, Field, Gender, MIN_NOTABLE_AGE, NotableCandidate, NotableError,
    is_allowed_wikipedia_url, parse_status, valid_iso2, valid_qid,
};

/// Header of the human review queue CSV produced by `notables candidate-queue`.
pub const CANDIDATE_CSV_HEADER: [&str; 13] = [
    "qid",
    "name",
    "iso2",
    "admin1_id",
    "birth_year",
    "death_year",
    "gender",
    "field",
    "occupation",
    "wikipedia_url",
    "status",
    "reviewer",
    "review_date",
];

/// Header of the human-approval ledger `data/curation/notables_approved.csv`.
pub const LEDGER_CSV_HEADER: [&str; 5] = ["qid", "status", "reviewer", "review_date", "notes"];

/// One human decision row from the approval ledger.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LedgerEntry {
    pub qid: String,
    pub status: NotableStatus,
    pub reviewer: String,
    pub review_date: String,
    pub notes: String,
}

impl LedgerEntry {
    /// Approves only when status is `approved`, reviewer is non-empty and review_date is ISO.
    #[must_use]
    pub fn is_valid_approval(&self) -> bool {
        self.status == NotableStatus::Approved
            && !self.reviewer.trim().is_empty()
            && valid_iso_date(&self.review_date)
    }
}

/// Validates a `YYYY-MM-DD` review date.
#[must_use]
pub fn valid_iso_date(raw: &str) -> bool {
    let date = raw.trim();
    if date.len() != 10 {
        return false;
    }
    let bytes = date.as_bytes();
    if bytes[4] != b'-' || bytes[7] != b'-' {
        return false;
    }
    let digit_positions = [0, 1, 2, 3, 5, 6, 8, 9];
    if !digit_positions.iter().all(|&i| bytes[i].is_ascii_digit()) {
        return false;
    }
    let Ok(month) = date[5..7].parse::<u32>() else {
        return false;
    };
    let Ok(day) = date[8..10].parse::<u32>() else {
        return false;
    };
    (1..=12).contains(&month) && (1..=31).contains(&day)
}

fn csv_field(value: &str) -> String {
    if value.contains([',', '"', '\n', '\r']) {
        format!("\"{}\"", value.replace('"', "\"\""))
    } else {
        value.to_string()
    }
}

/// Minimal RFC-4180-style CSV parser (quoted fields, doubled quotes, CRLF/LF, blank lines).
pub fn parse_csv(text: &str) -> Result<Vec<Vec<String>>, NotableError> {
    let text = text.strip_prefix('\u{feff}').unwrap_or(text);
    let mut rows: Vec<Vec<String>> = Vec::new();
    let mut row: Vec<String> = Vec::new();
    let mut field = String::new();
    let mut in_quotes = false;
    let mut touched = false;
    let mut chars = text.chars().peekable();

    while let Some(c) = chars.next() {
        if in_quotes {
            match c {
                '"' => {
                    if chars.peek() == Some(&'"') {
                        chars.next();
                        field.push('"');
                    } else {
                        in_quotes = false;
                    }
                }
                _ => field.push(c),
            }
            continue;
        }
        match c {
            '"' if field.is_empty() => {
                in_quotes = true;
                touched = true;
            }
            ',' => {
                row.push(std::mem::take(&mut field));
                touched = true;
            }
            '\r' => {}
            '\n' => {
                if touched || !field.is_empty() || !row.is_empty() {
                    row.push(std::mem::take(&mut field));
                    rows.push(std::mem::take(&mut row));
                }
                touched = false;
            }
            _ => {
                field.push(c);
                touched = true;
            }
        }
    }
    if in_quotes {
        return Err(NotableError::InvalidInput(
            "unterminated quoted CSV field".to_string(),
        ));
    }
    if touched || !field.is_empty() || !row.is_empty() {
        row.push(field);
        rows.push(row);
    }
    Ok(rows)
}

fn check_header(rows: &[Vec<String>], expected: &[&str], label: &str) -> Result<(), NotableError> {
    let Some(header) = rows.first() else {
        return Err(NotableError::InvalidInput(format!(
            "{label} CSV is empty (missing header)"
        )));
    };
    let matches = header.len() == expected.len()
        && header
            .iter()
            .zip(expected)
            .all(|(actual, want)| actual.trim() == *want);
    if matches {
        Ok(())
    } else {
        Err(NotableError::InvalidInput(format!(
            "{label} CSV header must be exactly: {}",
            expected.join(",")
        )))
    }
}

/// Serializes pending candidates to CSV. Every row is forced to `pending` with empty
/// reviewer/review_date and no cause-of-death fields.
#[must_use]
pub fn write_candidates_csv(candidates: &[NotableCandidate]) -> String {
    let mut out = String::new();
    out.push_str(&CANDIDATE_CSV_HEADER.join(","));
    out.push('\n');
    for candidate in candidates {
        let birth_year = candidate.birth_year.to_string();
        let death_year = candidate
            .death_year
            .map(|y| y.to_string())
            .unwrap_or_default();
        let fields = [
            candidate.qid.as_str(),
            candidate.name.as_str(),
            candidate.iso2.as_str(),
            candidate.admin1_id.as_deref().unwrap_or(""),
            birth_year.as_str(),
            death_year.as_str(),
            candidate.gender.as_str(),
            candidate.field.as_str(),
            candidate.occupation.as_str(),
            candidate.wikipedia_url.as_str(),
            "pending",
            "",
            "",
        ];
        let line = fields
            .iter()
            .map(|f| csv_field(f))
            .collect::<Vec<_>>()
            .join(",");
        out.push_str(&line);
        out.push('\n');
    }
    out
}

/// Parses and validates a candidate CSV produced by `candidate-queue`.
///
/// Candidate files must be pending-only; approvals live exclusively in the ledger.
pub fn parse_candidates_csv(text: &str) -> Result<Vec<NotableCandidate>, NotableError> {
    let rows = parse_csv(text)?;
    check_header(&rows, &CANDIDATE_CSV_HEADER, "candidate")?;
    let mut seen = BTreeSet::new();
    let mut out = Vec::new();
    for (row_index, row) in rows.iter().skip(1).enumerate() {
        let line = row_index + 2;
        if row.len() != CANDIDATE_CSV_HEADER.len() {
            return Err(NotableError::InvalidInput(format!(
                "candidate row {line}: expected 13 columns, got {}",
                row.len()
            )));
        }
        let col = |i: usize| row.get(i).map(|s| s.trim()).unwrap_or("");
        let qid = col(0);
        if !valid_qid(qid) {
            return Err(NotableError::InvalidInput(format!(
                "candidate row {line}: invalid QID {qid:?}"
            )));
        }
        if !seen.insert(qid.to_string()) {
            return Err(NotableError::InvalidInput(format!(
                "candidate row {line}: duplicate QID {qid}"
            )));
        }
        let name = col(1);
        let iso2 = col(2);
        let occupation = col(8);
        let wikipedia_url = col(9);
        if name.is_empty()
            || occupation.is_empty()
            || !valid_iso2(iso2)
            || !is_allowed_wikipedia_url(wikipedia_url)
        {
            return Err(NotableError::InvalidInput(format!(
                "candidate row {line}: invalid name/iso2/occupation/wikipedia_url"
            )));
        }
        let birth_year = col(4).parse::<u16>().map_err(|_| {
            NotableError::InvalidInput(format!("candidate row {line}: invalid birth_year"))
        })?;
        let death_raw = col(5);
        let death_year = if death_raw.is_empty() {
            None
        } else {
            Some(death_raw.parse::<u16>().map_err(|_| {
                NotableError::InvalidInput(format!("candidate row {line}: invalid death_year"))
            })?)
        };
        let gender = Gender::parse(col(6)).ok_or_else(|| {
            NotableError::InvalidInput(format!("candidate row {line}: invalid gender"))
        })?;
        let field = Field::parse(col(7)).ok_or_else(|| {
            NotableError::InvalidInput(format!("candidate row {line}: invalid field"))
        })?;
        let status = parse_status(col(10)).ok_or_else(|| {
            NotableError::InvalidInput(format!("candidate row {line}: invalid status"))
        })?;
        if status != NotableStatus::Pending || !col(11).is_empty() || !col(12).is_empty() {
            return Err(NotableError::InvalidInput(format!(
                "candidate row {line}: candidates must be pending with empty reviewer/review_date"
            )));
        }
        let admin1 = match col(3) {
            "" => None,
            label => Some(label.to_string()),
        };
        out.push(NotableCandidate {
            qid: qid.to_string(),
            name: name.to_string(),
            iso2: iso2.to_string(),
            admin1_id: admin1,
            birth_year,
            death_year,
            gender,
            field,
            occupation: occupation.to_string(),
            wikipedia_url: wikipedia_url.to_string(),
            status: NotableStatus::Pending,
            reviewer: String::new(),
            review_date: String::new(),
        });
    }
    Ok(out)
}

/// Parses the approval ledger fail-closed (exact header, valid statuses, unique QIDs).
pub fn load_ledger_csv(text: &str) -> Result<BTreeMap<String, LedgerEntry>, NotableError> {
    let rows = parse_csv(text)?;
    check_header(&rows, &LEDGER_CSV_HEADER, "ledger")?;
    let mut entries = BTreeMap::new();
    for (row_index, row) in rows.iter().skip(1).enumerate() {
        let line = row_index + 2;
        if row.len() != LEDGER_CSV_HEADER.len() {
            return Err(NotableError::InvalidInput(format!(
                "ledger row {line}: expected 5 columns, got {}",
                row.len()
            )));
        }
        let col = |i: usize| row.get(i).map(|s| s.trim()).unwrap_or("");
        let qid = col(0);
        if !valid_qid(qid) {
            return Err(NotableError::InvalidInput(format!(
                "ledger row {line}: invalid QID {qid:?}"
            )));
        }
        let status = parse_status(col(1)).ok_or_else(|| {
            NotableError::InvalidInput(format!("ledger row {line}: invalid status"))
        })?;
        let entry = LedgerEntry {
            qid: qid.to_string(),
            status,
            reviewer: col(2).to_string(),
            review_date: col(3).to_string(),
            notes: col(4).to_string(),
        };
        if entries.insert(qid.to_string(), entry).is_some() {
            return Err(NotableError::InvalidInput(format!(
                "ledger row {line}: duplicate QID {qid}"
            )));
        }
    }
    Ok(entries)
}

/// Compiles only explicitly approved peers from ledger + candidates, fail-closed.
///
/// Excludes: missing ledger row, non-`approved` status, empty reviewer, empty/invalid review
/// date, `EXCLUDED_QIDS`, under-21 death age, under-21 current age, and malformed rows.
/// The returned `ApprovedNotablePeer` structurally omits cause/manner of death.
pub fn compile_approved(
    ledger_csv: &str,
    candidates_csv: &str,
    vintage: &DatasetVintage,
) -> Result<Vec<ApprovedNotablePeer>, NotableError> {
    let ledger = load_ledger_csv(ledger_csv)?;
    let candidates = parse_candidates_csv(candidates_csv)?;

    let min_birth = vintage.min_birth_year.saturating_sub(2);
    let mut peers = Vec::new();
    for candidate in candidates {
        if EXCLUDED_QIDS.contains(&candidate.qid.as_str()) {
            continue;
        }
        let Some(decision) = ledger.get(&candidate.qid) else {
            continue;
        };
        if !decision.is_valid_approval() {
            continue;
        }
        if let Some(death_year) = candidate.death_year
            && (death_year < candidate.birth_year
                || death_year.saturating_sub(candidate.birth_year) < MIN_NOTABLE_AGE)
        {
            continue;
        }
        if candidate.birth_year < min_birth
            || vintage.reference_year.saturating_sub(candidate.birth_year) < MIN_NOTABLE_AGE
        {
            continue;
        }
        let iso2 = match candidate.iso2.as_bytes() {
            [a, b] => [*a, *b],
            _ => {
                return Err(NotableError::InvalidInput(format!(
                    "candidate {} has invalid iso2",
                    candidate.qid
                )));
            }
        };
        peers.push(ApprovedNotablePeer {
            qid: candidate.qid,
            name: candidate.name,
            iso2,
            admin1_id: candidate.admin1_id,
            birth_year: candidate.birth_year,
            death_year: candidate.death_year,
            occupation: candidate.occupation,
            wikipedia_url: candidate.wikipedia_url,
            reviewer: decision.reviewer.trim().to_string(),
            review_date: decision.review_date.trim().to_string(),
            status: NotableStatus::Approved,
        });
    }
    peers.sort_by(|a, b| a.qid.cmp(&b.qid));
    Ok(peers)
}

/// Serializes compiled peers as pretty JSON with trailing newline. Only the fields of
/// `ApprovedNotablePeer` can appear.
pub fn render_compiled_json(peers: &[ApprovedNotablePeer]) -> Result<String, NotableError> {
    let json = serde_json::to_string_pretty(peers)?;
    Ok(format!("{json}\n"))
}
