//! Manifest-driven dataset vintage metadata (single source of truth for year bounds).

use serde::{Deserialize, Serialize};

/// Canonical vintage bounds carried by every compiled data pack and manifest.
/// Never hardcode reference or cutoff years in business logic — derive them here.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DatasetVintage {
    /// Upstream demographic release identifier (e.g. `"UN WPP 2024"`).
    pub wpp_vintage: String,
    /// Last calendar year covered by observed/estimated life tables (e.g. `2023`).
    pub estimates_end_year: u16,
    /// Reference year of the published edition ("as of mid-reference_year").
    pub reference_year: u16,
    /// Earliest birth year supported in this pack.
    pub min_birth_year: u16,
}

impl DatasetVintage {
    /// Returns `true` when `calendar_year` lies beyond the last observed estimate year.
    #[must_use]
    pub const fn is_projection_year(&self, calendar_year: u16) -> bool {
        calendar_year > self.estimates_end_year
    }

    /// Returns `true` when the vintage ordering invariants hold.
    #[must_use]
    pub const fn is_valid(&self) -> bool {
        self.min_birth_year <= self.estimates_end_year
            && self.estimates_end_year <= self.reference_year
    }
}
