//! Cohort-specific HMD reference survival built from Lexis-triangle deaths/exposures.
//!
//! This module never reads HMD's `bltcoh_1x1` cohort tables (which do not exist for USA/Canada
//! and only cover pre-1935 cohorts in Spain/Sweden). Instead, for a cohort born in calendar year
//! `c` at exact age `x`, age `[x, x+1)` spans two Lexis triangles:
//! - `Upper` triangle of calendar year `t = c + x` (cohort born during year `t - x`), and
//! - `Lower` triangle of calendar year `t = c + x + 1` (cohort born during year `t - x - 1`).
//!
//! Cohort deaths/exposures are the sums of those two triangles. The probability of dying is
//! `q_x = D / (E + 0.5 D)` (uniform-in-interval deaths, `a_x = 0.5`; pre-registered draft pending
//! demographer sign-off in `docs/validation/science_gate.md`).

use std::collections::HashMap;

use survivors_core::types::{
    BirthDataQuality, CohortCurve, CoreError, DataStatus, Geography, Sex, SurvivalCell,
};
use survivors_core::vintage::DatasetVintage;

use crate::ingest_real::DataError;

/// Lexis-triangle half of an age × calendar-year square.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum LexisTriangle {
    /// Younger cohort born during calendar year `t - age` (turns exact age `age` in year `t`).
    Upper,
    /// Older cohort born during calendar year `t - age - 1` (turns exact age `age + 1` in year `t`).
    Lower,
}

/// One HMD Lexis-triangle deaths/exposures observation (typed input, e.g. from HMD
/// `Deaths_lexis` / `Exposures_lexis`).
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct HmdLexisCell {
    /// Exact starting age `x` of the `[x, x+1)` interval.
    pub age: u16,
    /// Calendar year `t` of the observation.
    pub calendar_year: u16,
    /// Which triangle of the age × year square.
    pub triangle: LexisTriangle,
    /// Deaths in the triangle.
    pub deaths: f64,
    /// Person-years of exposure in the triangle.
    pub exposure: f64,
}

type LexisIndex<'a> = HashMap<(u16, u16, LexisTriangle), &'a HmdLexisCell>;

fn validate_cell(cell: &HmdLexisCell) -> Result<(), DataError> {
    if !cell.deaths.is_finite()
        || cell.deaths < 0.0
        || !cell.exposure.is_finite()
        || cell.exposure <= 0.0
    {
        return Err(DataError::InvalidHmdTriangleValue {
            age: cell.age,
            calendar_year: cell.calendar_year,
        });
    }
    Ok(())
}

fn build_index(observations: &[HmdLexisCell]) -> Result<LexisIndex<'_>, DataError> {
    let mut index = HashMap::with_capacity(observations.len());
    for cell in observations {
        validate_cell(cell)?;
        let key = (cell.age, cell.calendar_year, cell.triangle);
        if index.insert(key, cell).is_some() {
            return Err(DataError::DuplicateHmdTriangleCell {
                age: cell.age,
                calendar_year: cell.calendar_year,
            });
        }
    }
    Ok(index)
}

fn cohort_from_index(
    birth_year: u16,
    index: &LexisIndex<'_>,
    vintage: &DatasetVintage,
) -> Result<CohortCurve, DataError> {
    if !vintage.is_valid() {
        return Err(DataError::Core(CoreError::InvalidVintage));
    }
    if birth_year < vintage.min_birth_year || birth_year > vintage.reference_year {
        return Err(DataError::Core(CoreError::BirthYearOutOfRange {
            birth_year,
            min: vintage.min_birth_year,
            max: vintage.reference_year,
        }));
    }

    let max_age = vintage.reference_year.saturating_sub(birth_year).min(100);
    let mut cells = Vec::with_capacity(usize::from(max_age) + 1);
    // HMD Lexis triangles are observed vital-registration/census-derived national data.
    let geography = Geography::National;
    let data_status = DataStatus::Registered;
    cells.push(SurvivalCell {
        s_low: 1.0,
        s_mid: 1.0,
        s_high: 1.0,
        geography,
        data_status,
    });

    let mut surv = 1.0_f64;
    for age in 0..max_age {
        let upper_year = birth_year.saturating_add(age);
        let lower_year = upper_year.saturating_add(1);
        let upper = index.get(&(age, upper_year, LexisTriangle::Upper)).ok_or(
            DataError::MissingHmdTriangleCell {
                birth_year,
                age,
                calendar_year: upper_year,
            },
        )?;
        let lower = index.get(&(age, lower_year, LexisTriangle::Lower)).ok_or(
            DataError::MissingHmdTriangleCell {
                birth_year,
                age,
                calendar_year: lower_year,
            },
        )?;

        let deaths = upper.deaths + lower.deaths;
        let exposure = upper.exposure + lower.exposure;
        // Fail closed when q would leave [0, 1] (equivalent to D <= 2E for q = D / (E + 0.5 D)).
        if !deaths.is_finite()
            || !exposure.is_finite()
            || exposure <= 0.0
            || deaths > 2.0 * exposure
        {
            return Err(DataError::InvalidHmdTriangleValue {
                age,
                calendar_year: upper_year,
            });
        }
        let q = deaths / (exposure + 0.5 * deaths);
        if !q.is_finite() || !(0.0..=1.0).contains(&q) {
            return Err(DataError::InvalidHmdTriangleValue {
                age,
                calendar_year: upper_year,
            });
        }
        surv = (surv * (1.0 - q)).clamp(0.0, 1.0);
        let s = surv as f32;
        cells.push(SurvivalCell {
            s_low: s,
            s_mid: s,
            s_high: s,
            geography,
            data_status,
        });
    }

    Ok(CohortCurve {
        birth_year,
        sex: Sex::All,
        birth_data_quality: BirthDataQuality::Unreliable,
        birth_cohort_size: None,
        cells,
    })
}

/// Builds the HMD reference cohort curve for `birth_year` from Lexis-triangle observations.
///
/// Requires both triangles for every age `0..max_age` where
/// `max_age = min(100, vintage.reference_year - birth_year)`; fails closed on missing,
/// duplicate, or invalid cells, or an out-of-range birth year.
///
/// # Errors
/// Returns [`DataError`] variants for invalid vintage/birth year or missing/invalid triangles.
pub fn hmd_reference_cohort(
    birth_year: u16,
    observations: &[HmdLexisCell],
    vintage: &DatasetVintage,
) -> Result<CohortCurve, DataError> {
    let index = build_index(observations)?;
    cohort_from_index(birth_year, &index, vintage)
}

/// Builds reference curves for every cohort from `vintage.min_birth_year` through
/// `vintage.reference_year` inclusive.
///
/// # Errors
/// Fails closed if any cohort is missing a required Lexis-triangle cell or has invalid inputs.
pub fn hmd_reference_cohorts(
    observations: &[HmdLexisCell],
    vintage: &DatasetVintage,
) -> Result<Vec<CohortCurve>, DataError> {
    if !vintage.is_valid() {
        return Err(DataError::Core(CoreError::InvalidVintage));
    }
    let index = build_index(observations)?;
    let mut cohorts = Vec::new();
    for birth_year in vintage.min_birth_year..=vintage.reference_year {
        cohorts.push(cohort_from_index(birth_year, &index, vintage)?);
    }
    Ok(cohorts)
}
