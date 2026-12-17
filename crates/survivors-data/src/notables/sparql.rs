//! Wikidata SPARQL JSON loader and candidate-queue builder.
//!
//! Only whitelisted binding names are read; cause-of-death / manner-of-death bindings are
//! ignored by construction so their bytes can never enter candidate CSV or compiled JSON.

use std::collections::BTreeSet;

use serde_json::Value;
use survivors_core::notables::NotableStatus;
use survivors_core::vintage::DatasetVintage;

use super::balance::{field_for_occupation, parse_gender, select_balanced};
use super::spatial::{parse_p625, tag_admin1};
use super::{
    EXCLUDED_QIDS, MIN_NOTABLE_AGE, NotableCandidate, NotableError, TARGET_COUNTRIES,
    is_allowed_wikipedia_url, valid_iso2, valid_qid,
};

/// Builds the canonical per-country Wikidata SPARQL query (no cause/manner-of-death properties).
///
/// The query stays lean (no global ORDER BY over the full country scan) so the public
/// endpoint answers within its 60 s limit; callers fetch a bounded sample per country.
#[must_use]
pub fn build_country_query(
    iso2: &str,
    min_birth_year: u16,
    max_birth_year: u16,
    limit: usize,
) -> String {
    let country_qid = TARGET_COUNTRIES
        .iter()
        .find(|(code, _)| *code == iso2)
        .map(|(_, qid)| *qid)
        .unwrap_or("Q739");
    format!(
        r#"SELECT ?item ?name ?birth ?death ?gender ?occupationLabel ?admin1 ?coord ?article ?iso2 WHERE {{
  BIND("{iso2}" AS ?iso2)
  ?item wdt:P31 wd:Q5;
        wdt:P27 wd:{country_qid};
        wdt:P569 ?birth;
        wdt:P106 ?occupation.
  FILTER(?item NOT IN (wd:Q187447, wd:Q2374))
  FILTER NOT EXISTS {{ ?item wdt:P106 wd:Q488111. }}
  FILTER(YEAR(?birth) >= {min_birth_year} && YEAR(?birth) <= {max_birth_year})
  OPTIONAL {{ ?item wdt:P570 ?death. }}
  OPTIONAL {{ ?item wdt:P21 ?gender. }}
  OPTIONAL {{
    ?item wdt:P19 ?birthPlace.
    OPTIONAL {{ ?birthPlace wdt:P625 ?coord. }}
    OPTIONAL {{
      ?birthPlace wdt:P131 ?admin1Entity.
      ?admin1Entity rdfs:label ?admin1.
      FILTER(LANG(?admin1) = "en")
    }}
  }}
  OPTIONAL {{ ?article schema:about ?item; schema:isPartOf <https://es.wikipedia.org/>. }}
  OPTIONAL {{ ?article schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>. }}
  OPTIONAL {{ ?article schema:about ?item; schema:isPartOf <https://pt.wikipedia.org/>. }}
  OPTIONAL {{ ?item rdfs:label ?name. FILTER(LANG(?name) = "en") }}
  OPTIONAL {{ ?occupation rdfs:label ?occupationLabel. FILTER(LANG(?occupationLabel) = "en") }}
}}
LIMIT {limit}"#
    )
}

fn binding_value<'a>(binding: &'a Value, name: &str) -> Option<&'a str> {
    binding.get(name)?.get("value")?.as_str()
}

fn clean_text(raw: &str) -> Option<String> {
    let joined = raw.split_whitespace().collect::<Vec<_>>().join(" ");
    if joined.is_empty() || joined.chars().count() > 200 {
        return None;
    }
    Some(joined)
}

fn parse_year(raw: &str) -> Option<u16> {
    let trimmed = raw.trim();
    if trimmed.len() < 4 {
        return None;
    }
    let year_part = &trimmed[..4];
    if !year_part.bytes().all(|b| b.is_ascii_digit()) {
        return None;
    }
    let year = year_part.parse::<u16>().ok()?;
    (1000..=9999).contains(&year).then_some(year)
}

fn normalize_qid(raw: &str) -> Option<String> {
    let token = raw.trim().rsplit(['/', '#']).next()?;
    valid_qid(token).then(|| token.to_string())
}

fn parse_iso2(binding: &Value) -> Option<String> {
    if let Some(raw) = binding_value(binding, "iso2") {
        let code = raw.trim();
        if valid_iso2(code) {
            return Some(code.to_string());
        }
        return None;
    }
    let country = binding_value(binding, "country")?;
    let qid = normalize_qid(country)?;
    TARGET_COUNTRIES
        .iter()
        .find(|(_, country_qid)| *country_qid == qid)
        .map(|(iso2, _)| (*iso2).to_string())
}

/// Parses a Wikidata SPARQL JSON result into filtered, pending, unapproved candidates.
///
/// Fail-closed exclusions: malformed rows, missing/invalid Wikipedia article URL, non-target
/// fields, under-21 living/deceased peers, deceased death age `< 21`, duplicate QIDs, and
/// permanent [`EXCLUDED_QIDS`]. P625 coordinates are parsed and Admin-1 uses point-in-polygon
/// (none supplied here) or the P131 label fallback.
pub fn load_sparql_candidates(
    json_text: &str,
    vintage: &DatasetVintage,
) -> Result<Vec<NotableCandidate>, NotableError> {
    let root: Value = serde_json::from_str(json_text)?;
    let bindings = root
        .get("results")
        .and_then(|r| r.get("bindings"))
        .and_then(Value::as_array)
        .ok_or_else(|| {
            NotableError::InvalidInput("SPARQL JSON missing results.bindings array".to_string())
        })?;

    let min_birth = vintage.min_birth_year.saturating_sub(2);
    let max_birth = vintage.reference_year.saturating_sub(MIN_NOTABLE_AGE);
    let mut seen = BTreeSet::new();
    let mut candidates = Vec::new();

    for binding in bindings {
        if !binding.is_object() {
            continue;
        }
        let Some(qid) = binding_value(binding, "item").and_then(normalize_qid) else {
            continue;
        };
        if EXCLUDED_QIDS.contains(&qid.as_str()) || !seen.insert(qid.clone()) {
            continue;
        }
        let Some(iso2) = parse_iso2(binding) else {
            continue;
        };
        let Some(name) = binding_value(binding, "name").and_then(clean_text) else {
            continue;
        };
        let Some(birth_year) = binding_value(binding, "birth").and_then(parse_year) else {
            continue;
        };
        if birth_year < min_birth || birth_year > max_birth {
            continue;
        }
        let death_year = match binding_value(binding, "death") {
            Some(raw) if !raw.trim().is_empty() => {
                let Some(year) = parse_year(raw) else {
                    continue;
                };
                if year < birth_year || year.saturating_sub(birth_year) < MIN_NOTABLE_AGE {
                    continue;
                }
                Some(year)
            }
            _ => None,
        };
        let occupation = binding_value(binding, "occupationLabel")
            .or_else(|| binding_value(binding, "occupation"))
            .and_then(clean_text);
        let Some(occupation) = occupation else {
            continue;
        };
        if occupation.starts_with("http://www.wikidata.org/entity/")
            || occupation.starts_with("https://www.wikidata.org/entity/")
        {
            continue;
        }
        let occupation_lower = occupation.to_ascii_lowercase();
        if [
            "drug lord",
            "criminal",
            "partisan",
            "guerrilla",
            "guerrillero",
            "murderer",
            "serial killer",
            "pornographic",
            "av idol",
            "adult performer",
            "warlord",
            "death squad",
        ]
        .iter()
        .any(|term| occupation_lower.contains(term))
        {
            continue;
        }
        let Some(article_raw) = binding_value(binding, "article") else {
            continue;
        };
        let wikipedia_url = article_raw.trim();
        if !is_allowed_wikipedia_url(wikipedia_url) {
            continue;
        }
        let gender = binding_value(binding, "gender")
            .map(parse_gender)
            .unwrap_or(super::Gender::Other);
        let coord = binding_value(binding, "coord").and_then(parse_p625);
        let admin1 = binding_value(binding, "admin1")
            .and_then(clean_text)
            .and_then(|label| tag_admin1(coord, Some(&label), &[]));

        candidates.push(NotableCandidate {
            qid,
            name,
            iso2,
            admin1_id: admin1,
            birth_year,
            death_year,
            gender,
            field: field_for_occupation(&occupation),
            occupation,
            wikipedia_url: wikipedia_url.to_string(),
            status: NotableStatus::Pending,
            reviewer: String::new(),
            review_date: String::new(),
        });
    }
    Ok(candidates)
}

/// Loads SPARQL JSON, applies fail-closed filters, then selects a balanced review queue
/// (`per_country` candidates per country; 2 = one living + one deceased, gender balanced).
pub fn build_candidate_queue(
    json_text: &str,
    vintage: &DatasetVintage,
    per_country: usize,
) -> Result<Vec<NotableCandidate>, NotableError> {
    if per_country == 0 || per_country > 8 {
        return Err(NotableError::InvalidInput(
            "per-country must be between 1 and 8".to_string(),
        ));
    }
    let filtered = load_sparql_candidates(json_text, vintage)?;
    Ok(select_balanced(&filtered, per_country))
}
