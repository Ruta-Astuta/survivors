//! Core demographic types, JSON pack structures, and fail-closed error definitions.

use core::fmt;
use serde::{Deserialize, Serialize};

use crate::vintage::DatasetVintage;

/// Current serialized `CountryPack` schema version (bump on breaking field changes).
pub const PACK_SCHEMA_VERSION: u32 = 2;

/// Probability/fraction in `[0, 1]` (fail-closed: non-finite or out-of-range rejected).
#[derive(Debug, Clone, Copy, PartialEq, PartialOrd, Serialize, Deserialize)]
#[serde(try_from = "f64")]
pub struct Prob(f64);

impl Prob {
    /// Zero probability.
    pub const ZERO: Self = Self(0.0);

    /// Constructs a validated probability/fraction in `[0, 1]`.
    ///
    /// # Errors
    /// Returns [`CoreError::InvalidProb`] when `value` is non-finite or outside `[0, 1]`.
    pub fn new(value: f64) -> Result<Self, CoreError> {
        if value.is_finite() && (0.0..=1.0).contains(&value) {
            Ok(Self(value))
        } else {
            Err(CoreError::InvalidProb { value })
        }
    }

    /// Returns the underlying fraction in `[0, 1]`.
    #[must_use]
    pub const fn as_f64(self) -> f64 {
        self.0
    }

    /// Absolute difference between two fractions expressed in percentage points (`100 × |a − b|`).
    #[must_use]
    pub fn abs_diff_pct_points(self, other: Self) -> PctPoints {
        PctPoints((self.0 - other.0).abs() * 100.0)
    }
}

impl TryFrom<f64> for Prob {
    type Error = CoreError;

    fn try_from(value: f64) -> Result<Self, Self::Error> {
        Self::new(value)
    }
}

/// Non-negative percentage-point quantity (e.g. a validation threshold or error, `0.5` = 0.5 pp).
#[derive(Debug, Clone, Copy, PartialEq, PartialOrd, Serialize, Deserialize)]
#[serde(try_from = "f64")]
pub struct PctPoints(f64);

impl PctPoints {
    /// Zero percentage points.
    pub const ZERO: Self = Self(0.0);

    /// Constructs a validated non-negative percentage-point value.
    ///
    /// # Errors
    /// Returns [`CoreError::InvalidPctPoints`] when `value` is non-finite or negative.
    pub fn new(value: f64) -> Result<Self, CoreError> {
        if value.is_finite() && value >= 0.0 {
            Ok(Self(value))
        } else {
            Err(CoreError::InvalidPctPoints { value })
        }
    }

    /// Returns the value in percentage points.
    #[must_use]
    pub const fn as_f64(self) -> f64 {
        self.0
    }
}

impl TryFrom<f64> for PctPoints {
    type Error = CoreError;

    fn try_from(value: f64) -> Result<Self, Self::Error> {
        Self::new(value)
    }
}

/// Demographic sex stratification.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Sex {
    All,
    Female,
    Male,
}

/// Geographic scope of the series a value comes from (never conflate national with regional).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Geography {
    National,
    RegionalDirect,
    RegionalScaled,
}

/// Epistemic status of a rate or cumulative survival value.
///
/// Strength ordering (strongest to weakest):
/// `Registered > ModelEstimate > Backcast > Projection`.
///
/// A displayed survival value at age `a` carries the **weakest** status among every rate
/// applied along the cohort's history up to age `a`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DataStatus {
    Registered,
    ModelEstimate,
    Backcast,
    Projection,
}

impl DataStatus {
    /// Epistemic strength rank (higher is stronger).
    #[must_use]
    pub const fn strength(self) -> u8 {
        match self {
            Self::Registered => 3,
            Self::ModelEstimate => 2,
            Self::Backcast => 1,
            Self::Projection => 0,
        }
    }

    /// Returns the weaker of two statuses.
    #[must_use]
    pub const fn weakest(self, other: Self) -> Self {
        if self.strength() <= other.strength() {
            self
        } else {
            other
        }
    }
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

/// Single age-point survivorship estimate with epistemic bounds and two-field provenance.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct SurvivalCell {
    pub s_low: f32,
    pub s_mid: f32,
    pub s_high: f32,
    pub geography: Geography,
    pub data_status: DataStatus,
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
    pub schema_version: u32,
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
    InvalidProb { value: f64 },
    InvalidPctPoints { value: f64 },
    InvalidScenario { age: usize, reason: &'static str },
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
            Self::InvalidProb { value } => {
                write!(
                    f,
                    "probability must be finite and within [0, 1], got {value}"
                )
            }
            Self::InvalidPctPoints { value } => {
                write!(
                    f,
                    "percentage points must be finite and non-negative, got {value}"
                )
            }
            Self::InvalidScenario { age, reason } => {
                write!(f, "invalid rate scenario at age {age}: {reason}")
            }
        }
    }
}

impl std::error::Error for CoreError {}
