//! Core demographic types, JSON pack structures, and fail-closed error definitions.

use core::fmt;
use serde::{Deserialize, Serialize};

use crate::vintage::DatasetVintage;

/// Demographic sex stratification.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Sex {
    All,
    Female,
    Male,
}

/// Per-cell provenance tag powering the continuous timeline coverage stripe.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CellSource {
    DirectRegional,
    NationalScaledRegional,
    ModeledBackcast,
    UnProjection,
}

/// Vital-registration completeness gate controlling whether approximate headcounts display.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BirthDataQuality {
    Reliable,
    Unreliable,
}

/// Human-scale denominator for icon arrays (`100` or `1,000` dots).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum DotScale {
    Hundred = 100,
    Thousand = 1000,
}

impl DotScale {
    /// Returns the integer denominator (`100` or `1000`).
    #[must_use]
    pub const fn as_u16(self) -> u16 {
        match self {
            Self::Hundred => 100,
            Self::Thousand => 1000,
        }
    }
}

/// Single age-point survivorship estimate with epistemic bounds and provenance tag.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct SurvivalCell {
    pub s_low: f32,
    pub s_mid: f32,
    pub s_high: f32,
    pub source: CellSource,
}

/// Integer-only display projection (zero decimals anywhere).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct SurvivalDisplay {
    pub per_n_low: u16,
    pub per_n_mid: u16,
    pub per_n_high: u16,
    pub scale_n: u16,
    pub headcount_range: Option<(u64, u64)>,
}

/// Serialized national or regional cohort curve inside a compiled JSON pack.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CohortCurve {
    pub birth_year: u16,
    pub sex: Sex,
    pub birth_data_quality: BirthDataQuality,
    pub birth_cohort_size: Option<u64>,
    pub cells: Vec<SurvivalCell>,
}

/// Compiled per-country JSON pack (CDN-Brotli first per Spec D10).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CountryPack {
    pub iso2: String,
    pub name_es: String,
    pub name_pt: String,
    pub name_en: String,
    pub vintage: DatasetVintage,
    pub source_note: String,
    pub cohorts: Vec<CohortCurve>,
}

/// Domain errors returned fail-closed by `survivors-core`.
#[derive(Debug, Clone, PartialEq)]
pub enum CoreError {
    InvalidVintage,
    BirthYearOutOfRange { birth_year: u16, min: u16, max: u16 },
    InvalidRate { age: usize, value: f64 },
    InvalidHalfWidth,
}

impl fmt::Display for CoreError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::InvalidVintage => write!(f, "dataset vintage bounds are invalid"),
            Self::BirthYearOutOfRange {
                birth_year,
                min,
                max,
            } => write!(f, "birth year {birth_year} outside [{min}, {max}]"),
            Self::InvalidRate { age, value } => {
                write!(f, "invalid mortality probability qx={value} at age {age}")
            }
            Self::InvalidHalfWidth => {
                write!(f, "uncertainty half-width must be finite and within [0, 1]")
            }
        }
    }
}

impl std::error::Error for CoreError {}
