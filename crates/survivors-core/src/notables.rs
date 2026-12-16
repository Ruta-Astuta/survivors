//! Fail-closed cohort notable peers filter (`21+`, `±2` years, living + deceased, zero cause of death).

use serde::{Deserialize, Serialize};

/// Human editorial approval status in `data/curation/notables_approved.csv`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum NotableStatus {
    Pending,
    Approved,
    Rejected,
}

/// Curated notable peer record.
///
/// **Safety invariant:** This struct intentionally omits any `cause_of_death` or `manner_of_death`
/// field so cause-of-death data cannot enter the frontend or compiled packs by construction.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ApprovedNotablePeer {
    pub qid: String,
    pub name: String,
    pub iso2: [u8; 2],
    pub admin1_id: Option<String>,
    pub birth_year: u16,
    pub death_year: Option<u16>,
    pub occupation: String,
    pub wikipedia_url: String,
    pub reviewer: String,
    pub review_date: String,
    pub status: NotableStatus,
}

/// Filters cohort peers fail-closed:
/// - Hidden entirely when cohort age `< 21`.
/// - Requires `NotableStatus::Approved` with non-empty `reviewer` and `review_date`.
/// - Excludes any deceased individual whose death age was `< 21`.
/// - Matches `iso2` and `|peer.birth_year - birth_year| <= 2`.
#[must_use]
pub fn filter_cohort_notables(
    peers: &[ApprovedNotablePeer],
    iso2: [u8; 2],
    birth_year: u16,
    reference_year: u16,
) -> Vec<&ApprovedNotablePeer> {
    if reference_year.saturating_sub(birth_year) < 21 {
        return Vec::new();
    }

    peers
        .iter()
        .filter(|peer| {
            if peer.status != NotableStatus::Approved {
                return false;
            }
            if peer.reviewer.trim().is_empty() || peer.review_date.trim().is_empty() {
                return false;
            }
            if peer.iso2 != iso2 || peer.birth_year.abs_diff(birth_year) > 2 {
                return false;
            }
            if let Some(death_year) = peer.death_year
                && death_year.saturating_sub(peer.birth_year) < 21
            {
                return false;
            }
            true
        })
        .collect()
}
