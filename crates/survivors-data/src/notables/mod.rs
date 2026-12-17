//! Fail-closed notables curation pipeline: Wikidata SPARQL loading, spatial tagging,
//! gender/field balancing, and human-approval ledger compilation.
//!
//! Security invariants:
//! - No candidate is approved automatically; only explicit human ledger rows compile.
//! - Cause-of-death / manner-of-death bindings are never read or serialized.
//! - No Wikimedia thumbnail URLs are accepted; only article URLs on `*.wikipedia.org`.
//! - Deceased peers with death age `< 21` and under-21 cohorts are excluded.

use core::fmt;

pub mod balance;
pub mod curation;
pub mod sparql;
pub mod spatial;

pub use curation::{
    CANDIDATE_CSV_HEADER, LEDGER_CSV_HEADER, compile_approved, load_ledger_csv,
    parse_candidates_csv, render_compiled_json, write_candidates_csv,
};
pub use sparql::{build_candidate_queue, build_country_query, load_sparql_candidates};

/// Minimum age for both visible cohorts and deceased notable peers.
pub const MIN_NOTABLE_AGE: u16 = 21;

/// Permanent editorial exclusion list (never offered in the queue and never compiled).
///
/// `Q187447` is the real Wikidata QID for Pablo Escobar (Rionegro, 1949–1993), an unapproved
/// notorious figure whose inclusion would cause real reputational and victim harm. `Q2374`
/// (not Escobar; a video game) is retained as a pinned adversarial-test exclusion alias.
pub const EXCLUDED_QIDS: &[&str] = &["Q187447", "Q2374"];

/// Target launch countries and their Wikidata country QIDs.
pub const TARGET_COUNTRIES: [(&str, &str); 10] = [
    ("CO", "Q739"),
    ("BR", "Q155"),
    ("MX", "Q96"),
    ("AR", "Q414"),
    ("ES", "Q29"),
    ("US", "Q30"),
    ("CA", "Q16"),
    ("FR", "Q142"),
    ("SE", "Q34"),
    ("JP", "Q17"),
];

/// Fail-closed errors emitted by the notables pipeline.
#[derive(Debug)]
pub enum NotableError {
    Io(std::io::Error),
    Json(serde_json::Error),
    InvalidInput(String),
}

impl fmt::Display for NotableError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Io(e) => write!(f, "I/O error: {e}"),
            Self::Json(e) => write!(f, "JSON error: {e}"),
            Self::InvalidInput(reason) => write!(f, "invalid notables input: {reason}"),
        }
    }
}

impl std::error::Error for NotableError {}

impl From<std::io::Error> for NotableError {
    fn from(value: std::io::Error) -> Self {
        Self::Io(value)
    }
}

impl From<serde_json::Error> for NotableError {
    fn from(value: serde_json::Error) -> Self {
        Self::Json(value)
    }
}

/// Coarse gender bucket used to counter male-skewed notability lists.
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, serde::Serialize, serde::Deserialize,
)]
#[serde(rename_all = "snake_case")]
pub enum Gender {
    Female,
    Male,
    Other,
}

impl Gender {
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Female => "female",
            Self::Male => "male",
            Self::Other => "other",
        }
    }

    #[must_use]
    pub fn parse(raw: &str) -> Option<Self> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "female" => Some(Self::Female),
            "male" => Some(Self::Male),
            "other" => Some(Self::Other),
            _ => None,
        }
    }
}

/// Broad occupation field used for field balance and reviewer filtering.
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, serde::Serialize, serde::Deserialize,
)]
#[serde(rename_all = "snake_case")]
pub enum Field {
    Arts,
    Politics,
    Science,
    Sports,
    Other,
}

impl Field {
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Arts => "arts",
            Self::Politics => "politics",
            Self::Science => "science",
            Self::Sports => "sports",
            Self::Other => "other",
        }
    }

    #[must_use]
    pub fn parse(raw: &str) -> Option<Self> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "arts" => Some(Self::Arts),
            "politics" => Some(Self::Politics),
            "science" => Some(Self::Science),
            "sports" => Some(Self::Sports),
            "other" => Some(Self::Other),
            _ => None,
        }
    }
}

/// One review-queue candidate. Always serialized with status `pending`, empty reviewer/date.
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
pub struct NotableCandidate {
    pub qid: String,
    pub name: String,
    pub iso2: String,
    pub admin1_id: Option<String>,
    pub birth_year: u16,
    pub death_year: Option<u16>,
    pub gender: Gender,
    pub field: Field,
    pub occupation: String,
    pub wikipedia_url: String,
    pub status: survivors_core::notables::NotableStatus,
    pub reviewer: String,
    pub review_date: String,
}

/// Returns `true` if `qid` is well-formed (`Q` followed by digits, not all zero).
#[must_use]
pub fn valid_qid(raw: &str) -> bool {
    let Some(rest) = raw.strip_prefix('Q') else {
        return false;
    };
    !rest.is_empty() && rest.bytes().all(|b| b.is_ascii_digit()) && rest.bytes().any(|b| b != b'0')
}

/// Returns `true` if `raw` is a 2-letter uppercase ASCII ISO-3166-1 alpha-2 code.
#[must_use]
pub fn valid_iso2(raw: &str) -> bool {
    raw.len() == 2 && raw.bytes().all(|b| b.is_ascii_uppercase())
}

/// Parses ledger/candidate status strings fail-closed.
#[must_use]
pub fn parse_status(raw: &str) -> Option<survivors_core::notables::NotableStatus> {
    use survivors_core::notables::NotableStatus;
    match raw.trim() {
        "pending" => Some(NotableStatus::Pending),
        "approved" => Some(NotableStatus::Approved),
        "rejected" => Some(NotableStatus::Rejected),
        _ => None,
    }
}

/// Serializes a status as its snake_case ledger token.
#[must_use]
pub const fn status_token(status: survivors_core::notables::NotableStatus) -> &'static str {
    use survivors_core::notables::NotableStatus;
    match status {
        NotableStatus::Pending => "pending",
        NotableStatus::Approved => "approved",
        NotableStatus::Rejected => "rejected",
    }
}

/// Only `https://<lang>.wikipedia.org/wiki/...` article URLs are accepted.
///
/// This rejects `upload.wikimedia.org` thumbnails, `Special:FilePath` hotlinks and
/// non-HTTPS or non-Wikipedia URLs.
#[must_use]
pub fn is_allowed_wikipedia_url(raw: &str) -> bool {
    let url = raw.trim();
    let Some(rest) = url.strip_prefix("https://") else {
        return false;
    };
    let Some((host, path)) = rest.split_once('/') else {
        return false;
    };
    if host.contains('@')
        || host.contains(':')
        || !host.ends_with(".wikipedia.org")
        || host.starts_with("upload.")
    {
        return false;
    }
    let lang = &host[..host.len().saturating_sub(".wikipedia.org".len())];
    if lang.is_empty()
        || !lang
            .bytes()
            .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-')
    {
        return false;
    }
    path.starts_with("wiki/")
        && !path.contains("Special:FilePath")
        && !url.chars().any(char::is_whitespace)
}
