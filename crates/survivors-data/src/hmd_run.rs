//! Real HMD Lexis-triangle parsing and ESP/USA cohort-accuracy reference run.
//!
//! Compares UN WPP period-rate cohort curves under two diagonal variants against the
//! cohort-specific HMD reference built by [`crate::hmd_reference`]:
//! - `single_year`: `q(k, c + k)` (the production diagonal),
//! - `adjacent_average`: `0.5 * (q(k, c + k) + q(k, c + k + 1))`.
//!
//! The declared comparison span per cohort `c` (demographer sign-off 2026-12-17) is
//! `0..=min(90, L_hmd - c - 1, reference_year - c)` where `L_hmd` is the last HMD period year.

use std::collections::{BTreeMap, HashMap};
use std::path::PathBuf;

use serde::{Deserialize, Serialize};
use survivors_core::lexis::compute_lexis_cohort;
use survivors_core::types::{CohortCurve, Geography, PctPoints, Prob};
use survivors_core::vintage::DatasetVintage;

use crate::hmd_check::{HmdCohortRow, check_hmd_cohort_accuracy};
use crate::hmd_reference::{HmdLexisCell, LexisTriangle, hmd_reference_cohorts};
use crate::ingest_real::{DataError, UN_WPP_START_YEAR, read_wpp_qx_into};

/// Pre-registered accuracy bar: 0.5 percentage points, never widened.
pub const HMD_BAR_PP: f64 = 0.5;

/// Diagonal approximation variant under test.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum DiagonalVariant {
    SingleYear,
    AdjacentAverage,
}

impl DiagonalVariant {
    const fn label(self) -> &'static str {
        match self {
            Self::SingleYear => "single_year",
            Self::AdjacentAverage => "adjacent_average",
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
struct LexisKey {
    age: u16,
    calendar_year: u16,
    triangle: LexisTriangle,
}

fn parse_hmd_lexis_values(text: &str) -> Result<Vec<(LexisKey, f64)>, DataError> {
    let mut values = Vec::new();
    let mut seen: HashMap<LexisKey, ()> = HashMap::new();
    for (idx, raw) in text.lines().enumerate() {
        let line = raw.trim();
        if line.is_empty() {
            continue;
        }
        if !line.chars().next().is_some_and(|ch| ch.is_ascii_digit()) {
            // Title and column-header lines.
            continue;
        }
        let line_no = idx + 1;
        let cols: Vec<&str> = line.split_whitespace().collect();
        if cols.len() != 6 {
            return Err(DataError::InvalidHmdLexisRow { line: line_no });
        }
        let calendar_year: u16 = cols[0]
            .parse()
            .map_err(|_| DataError::InvalidHmdLexisRow { line: line_no })?;
        let age_token = cols[1];
        let cohort_token = cols[2];
        if age_token.ends_with('+') || cohort_token == "." {
            // Open-ended 110+ group is not a single-year Lexis triangle.
            continue;
        }
        let age: u16 = age_token
            .parse()
            .map_err(|_| DataError::InvalidHmdLexisRow { line: line_no })?;
        let cohort: u16 = cohort_token
            .parse()
            .map_err(|_| DataError::InvalidHmdLexisRow { line: line_no })?;
        let value: f64 = cols[5]
            .parse()
            .map_err(|_| DataError::InvalidHmdLexisRow { line: line_no })?;
        if !value.is_finite() || value < 0.0 {
            return Err(DataError::InvalidHmdLexisRow { line: line_no });
        }
        let younger_cohort = calendar_year.checked_sub(age);
        let triangle = if younger_cohort == Some(cohort) {
            LexisTriangle::Upper
        } else if younger_cohort == cohort.checked_add(1) {
            LexisTriangle::Lower
        } else {
            return Err(DataError::InvalidHmdLexisRow { line: line_no });
        };
        let key = LexisKey {
            age,
            calendar_year,
            triangle,
        };
        if seen.insert(key, ()).is_some() {
            return Err(DataError::DuplicateHmdTriangleCell { age, calendar_year });
        }
        values.push((key, value));
    }
    Ok(values)
}

/// Parses HMD `Deaths_lexis.txt` and `Exposures_lexis.txt` text into typed cells.
///
/// Uses the `Total` column; rows are matched by `(age, calendar_year, triangle)` derived from the
/// HMD `Cohort` column (`Cohort == Year - Age` → `Upper`, `Year - Age - 1` → `Lower`), skipping
/// the open-ended `110+` rows. Both files must contain the same triangle keys.
///
/// # Errors
/// Fails closed on malformed rows, duplicate keys, or mismatched death/exposure keys.
pub fn parse_hmd_lexis_pair(
    deaths_text: &str,
    exposures_text: &str,
) -> Result<Vec<HmdLexisCell>, DataError> {
    let deaths = parse_hmd_lexis_values(deaths_text)?;
    let exposures = parse_hmd_lexis_values(exposures_text)?;
    let mut exposure_map: HashMap<LexisKey, f64> = HashMap::with_capacity(exposures.len());
    for (key, value) in exposures {
        exposure_map.insert(key, value);
    }
    if exposure_map.len() != deaths.len() {
        return Err(DataError::MismatchedHmdLexisCells);
    }
    let mut cells = Vec::with_capacity(deaths.len());
    for (key, deaths_value) in deaths {
        let Some(exposure) = exposure_map.remove(&key) else {
            return Err(DataError::MismatchedHmdLexisCells);
        };
        cells.push(HmdLexisCell {
            age: key.age,
            calendar_year: key.calendar_year,
            triangle: key.triangle,
            deaths: deaths_value,
            exposure,
        });
    }
    if !exposure_map.is_empty() {
        return Err(DataError::MismatchedHmdLexisCells);
    }
    Ok(cells)
}

/// Parses HMD's published period life table (`bltper_1x1.txt`) into a `(year, age) -> qx` map.
///
/// Used only by the post-no-go diagnostic (`hmd-period-diagnostic`) to drive the same diagonal
/// variants with HMD's own period rates instead of UN WPP rates. Fails closed on malformed rows,
/// duplicate cells, non-finite qx, or qx outside `[0, 1]`; skips the open-ended `110+` age row.
///
/// # Errors
/// Returns [`DataError::InvalidHmdPeriodRow`] for malformed/invalid rows.
pub fn parse_hmd_period_qx(text: &str) -> Result<HashMap<(u16, u16), f64>, DataError> {
    let mut qx = HashMap::new();
    for (idx, raw) in text.lines().enumerate() {
        let line_no = idx + 1;
        let line = raw.trim();
        if line.is_empty() || !line.chars().next().is_some_and(|ch| ch.is_ascii_digit()) {
            continue;
        }
        let cols: Vec<&str> = line.split_whitespace().collect();
        if cols.len() < 4 || cols[1].ends_with('+') {
            continue;
        }
        let year: u16 = cols[0]
            .parse()
            .map_err(|_| DataError::InvalidHmdPeriodRow { line: line_no })?;
        let age: u16 = cols[1]
            .parse()
            .map_err(|_| DataError::InvalidHmdPeriodRow { line: line_no })?;
        let q: f64 = cols[3]
            .parse()
            .map_err(|_| DataError::InvalidHmdPeriodRow { line: line_no })?;
        if !q.is_finite() || !(0.0..=1.0).contains(&q) || qx.insert((year, age), q).is_some() {
            return Err(DataError::InvalidHmdPeriodRow { line: line_no });
        }
    }
    if qx.is_empty() {
        return Err(DataError::InvalidHmdPeriodRow { line: 1 });
    }
    Ok(qx)
}

/// Loads WPP `qx` for one country from pinned CSV/gzip files into a `(year, age)` map.
pub fn load_wpp_qx(
    iso2: &str,
    files: &[PathBuf],
    vintage: &DatasetVintage,
) -> Result<HashMap<(u16, u16), f64>, DataError> {
    let mut qx_map = HashMap::new();
    for path in files {
        read_wpp_qx_into(path, iso2, vintage, &mut qx_map)?;
    }
    Ok(qx_map)
}

fn qx_schedule(
    qx_map: &HashMap<(u16, u16), f64>,
    iso2: &str,
    birth_year: u16,
    max_age: u16,
    variant: DiagonalVariant,
) -> Result<Vec<f64>, DataError> {
    let mut schedule = Vec::with_capacity(usize::from(max_age));
    for age in 0..max_age {
        let rate_year = birth_year.saturating_add(age);
        let q = |year: u16| -> Result<f64, DataError> {
            qx_map
                .get(&(year, age))
                .copied()
                .ok_or_else(|| DataError::MissingLifeTableCell {
                    iso2: iso2.to_string(),
                    year,
                    age,
                })
        };
        let value = match variant {
            DiagonalVariant::SingleYear => q(rate_year)?,
            DiagonalVariant::AdjacentAverage => {
                let next = rate_year.saturating_add(1);
                0.5 * (q(rate_year)? + q(next)?)
            }
        };
        schedule.push(value);
    }
    Ok(schedule)
}

fn wpp_cohort_curve(
    qx_map: &HashMap<(u16, u16), f64>,
    iso2: &str,
    birth_year: u16,
    variant: DiagonalVariant,
    vintage: &DatasetVintage,
) -> Result<CohortCurve, DataError> {
    let max_age = vintage.reference_year.saturating_sub(birth_year).min(100);
    let schedule = qx_schedule(qx_map, iso2, birth_year, max_age, variant)?;
    let cells = compute_lexis_cohort(
        birth_year,
        &schedule,
        Prob::ZERO,
        vintage,
        Geography::National,
        UN_WPP_START_YEAR,
    )?;
    Ok(CohortCurve {
        birth_year,
        sex: survivors_core::types::Sex::All,
        birth_data_quality: survivors_core::types::BirthDataQuality::Unreliable,
        birth_cohort_size: None,
        cells,
    })
}

/// Signed-age-band label from the signed-off calibration bands.
const fn age_band(age: u16) -> &'static str {
    match age {
        0 => "0",
        1..=4 => "1-4",
        5..=14 => "5-14",
        15..=44 => "15-44",
        45..=64 => "45-64",
        65..=84 => "65-84",
        _ => "85+",
    }
}

fn era_label(birth_year: u16) -> String {
    if birth_year < 1950 {
        "pre-1950".to_string()
    } else if birth_year <= 1974 {
        "1950-74".to_string()
    } else if birth_year <= 1999 {
        "1975-99".to_string()
    } else {
        "2000+".to_string()
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VariantAccuracy {
    pub compared_ages: usize,
    pub max_abs_error_pp: Option<PctPoints>,
    pub max_error_age: Option<u16>,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CohortAccuracy {
    pub birth_year: u16,
    pub age_span_start: u16,
    pub age_span_end: u16,
    pub single_year: VariantAccuracy,
    pub adjacent_average: VariantAccuracy,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ExcludedCohort {
    pub birth_year: u16,
    pub reason: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BandEraResidual {
    pub variant: String,
    pub age_band: String,
    pub era: String,
    pub observations: usize,
    pub mean_residual_pp: f64,
    pub max_abs_residual_pp: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HmdCohortCheckReport {
    pub iso2: String,
    pub threshold_pp: PctPoints,
    pub min_birth_year: u16,
    pub reference_year: u16,
    pub last_hmd_year: u16,
    pub compared_cohorts: usize,
    pub cohorts_passing_single_year: usize,
    pub cohorts_passing_adjacent_average: usize,
    pub cohorts: Vec<CohortAccuracy>,
    pub excluded_cohorts: Vec<ExcludedCohort>,
    pub residuals: Vec<BandEraResidual>,
}

#[derive(Default)]
struct ResidualAcc {
    count: usize,
    sum_pp: f64,
    max_abs_pp: f64,
}

/// Runs the pre-registered HMD cohort accuracy check for both diagonal variants on one country.
///
/// `observations` must contain the HMD Lexis triangles for that country; `qx_map` is the UN WPP
/// `(year, age) -> qx` table. Cohorts from `vintage.min_birth_year` through `last_hmd_year - 1`
/// with no WPP pre-1950 rates are listed in `excluded_cohorts` with explicit reasons.
///
/// # Errors
/// Fails closed if the HMD reference cannot be built (missing/invalid triangles) or WPP rates are
/// missing for a cohort in the declared span.
pub fn check_hmd_country(
    iso2: &str,
    observations: &[HmdLexisCell],
    qx_map: &HashMap<(u16, u16), f64>,
    vintage: &DatasetVintage,
) -> Result<HmdCohortCheckReport, DataError> {
    if !vintage.is_valid() {
        return Err(DataError::Core(
            survivors_core::types::CoreError::InvalidVintage,
        ));
    }
    let last_hmd_year = observations.iter().map(|c| c.calendar_year).max().ok_or(
        DataError::InvalidHmdTriangleValue {
            age: 0,
            calendar_year: 0,
        },
    )?;
    let threshold_pp = PctPoints::new(HMD_BAR_PP).map_err(DataError::Core)?;

    // The HMD reference curves span every cohort from min_birth_year through the last HMD year.
    // Only triangles from calendar years `>= min_birth_year` can belong to those cohorts; HMD
    // files include unused pre-min_birth_year old-age rows with zero exposure.
    let relevant: Vec<HmdLexisCell> = observations
        .iter()
        .copied()
        .filter(|cell| cell.calendar_year >= vintage.min_birth_year)
        .collect();
    let mut reference_vintage = vintage.clone();
    reference_vintage.reference_year = last_hmd_year;
    let references = hmd_reference_cohorts(&relevant, &reference_vintage)?;
    let reference_by_year: HashMap<u16, &CohortCurve> =
        references.iter().map(|c| (c.birth_year, c)).collect();

    let mut cohorts = Vec::new();
    let mut excluded_cohorts = Vec::new();
    let mut residual_accs: BTreeMap<(String, String, String), ResidualAcc> = BTreeMap::new();

    for birth_year in vintage.min_birth_year..=vintage.reference_year {
        if birth_year < UN_WPP_START_YEAR {
            excluded_cohorts.push(ExcludedCohort {
                birth_year,
                reason: "no UN WPP 2024 rates before 1950 (WPP starts 1950)".to_string(),
            });
            continue;
        }
        if birth_year >= last_hmd_year {
            excluded_cohorts.push(ExcludedCohort {
                birth_year,
                reason: format!("no comparable age: L_hmd - c - 1 < 0 (L_hmd = {last_hmd_year})"),
            });
            continue;
        }
        let Some(reference) = reference_by_year.get(&birth_year) else {
            return Err(DataError::MissingHmdTriangleCell {
                birth_year,
                age: 0,
                calendar_year: birth_year,
            });
        };
        let span_end = 90_u16
            .min(last_hmd_year - birth_year - 1)
            .min(vintage.reference_year - birth_year);
        let age_span = 0..=span_end;
        let hmd_rows: Vec<HmdCohortRow> = reference
            .cells
            .iter()
            .take(usize::from(span_end) + 1)
            .enumerate()
            .map(|(age, cell)| HmdCohortRow {
                age: age as u16,
                lx_per_100k: f64::from(cell.s_mid) * 100_000.0,
            })
            .collect();

        let mut results = Vec::with_capacity(2);
        for variant in [
            DiagonalVariant::SingleYear,
            DiagonalVariant::AdjacentAverage,
        ] {
            let computed = wpp_cohort_curve(qx_map, iso2, birth_year, variant, vintage)?;
            let check =
                check_hmd_cohort_accuracy(&computed, &hmd_rows, threshold_pp, age_span.clone());
            let mut worst_age: Option<u16> = None;
            let mut worst_abs_pp = -1.0_f64;
            for age in 0..=span_end {
                let computed_cell = computed.cells.get(usize::from(age)).ok_or(
                    DataError::MissingLifeTableCell {
                        iso2: iso2.to_string(),
                        year: birth_year + age,
                        age,
                    },
                )?;
                let ref_cell = reference.cells.get(usize::from(age)).ok_or(
                    DataError::MissingHmdTriangleCell {
                        birth_year,
                        age,
                        calendar_year: birth_year + age,
                    },
                )?;
                let residual_pp =
                    (f64::from(computed_cell.s_mid) - f64::from(ref_cell.s_mid)) * 100.0;
                if residual_pp.abs() > worst_abs_pp {
                    worst_abs_pp = residual_pp.abs();
                    worst_age = Some(age);
                }
                let key = (
                    variant.label().to_string(),
                    age_band(age).to_string(),
                    era_label(birth_year),
                );
                let acc = residual_accs.entry(key).or_default();
                acc.count += 1;
                acc.sum_pp += residual_pp;
                acc.max_abs_pp = acc.max_abs_pp.max(residual_pp.abs());
            }
            results.push(VariantAccuracy {
                compared_ages: check.compared_ages,
                max_abs_error_pp: check.max_abs_error_pp,
                max_error_age: worst_age,
                passed: check.passed,
            });
        }
        let adjacent = results.pop().ok_or(DataError::MismatchedHmdLexisCells)?;
        let single = results.pop().ok_or(DataError::MismatchedHmdLexisCells)?;
        cohorts.push(CohortAccuracy {
            birth_year,
            age_span_start: 0,
            age_span_end: span_end,
            single_year: single,
            adjacent_average: adjacent,
        });
    }

    let cohorts_passing_single_year = cohorts.iter().filter(|c| c.single_year.passed).count();
    let cohorts_passing_adjacent_average =
        cohorts.iter().filter(|c| c.adjacent_average.passed).count();
    let residuals = residual_accs
        .into_iter()
        .map(|((variant, age_band, era), acc)| BandEraResidual {
            variant,
            age_band,
            era,
            observations: acc.count,
            mean_residual_pp: if acc.count == 0 {
                0.0
            } else {
                acc.sum_pp / acc.count as f64
            },
            max_abs_residual_pp: acc.max_abs_pp,
        })
        .collect();

    Ok(HmdCohortCheckReport {
        iso2: iso2.to_string(),
        threshold_pp,
        min_birth_year: vintage.min_birth_year,
        reference_year: vintage.reference_year,
        last_hmd_year,
        compared_cohorts: cohorts.len(),
        cohorts_passing_single_year,
        cohorts_passing_adjacent_average,
        cohorts,
        excluded_cohorts,
        residuals,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_lexis_rows_by_cohort_column_and_skips_open_ended_age() {
        let deaths = "Spain, Deaths (Lexis triangle)\n\n Year Age Cohort Female Male Total\n 1908 0 1908 1.0 2.0 3.0\n 1908 0 1907 4.0 5.0 9.0\n 1908 110+ . 6.0 7.0 13.0\n";
        let exposures = "Spain, Exposures (Lexis triangle)\n\n Year Age Cohort Female Male Total\n 1908 0 1908 10.0 20.0 30.0\n 1908 0 1907 40.0 50.0 90.0\n 1908 110+ . 60.0 70.0 130.0\n";
        let cells = match parse_hmd_lexis_pair(deaths, exposures) {
            Ok(c) => c,
            Err(e) => panic!("parse failed: {e}"),
        };
        assert_eq!(cells.len(), 2);
        assert_eq!(cells[0].triangle, LexisTriangle::Upper);
        assert_eq!(cells[0].deaths, 3.0);
        assert_eq!(cells[0].exposure, 30.0);
        assert_eq!(cells[1].triangle, LexisTriangle::Lower);
        assert_eq!(cells[1].deaths, 9.0);
        assert_eq!(cells[1].exposure, 90.0);
    }

    #[test]
    fn parses_hmd_period_table_and_skips_open_ended_age() {
        let text = "Spain, Life tables (period 1x1)\n\n  Year Age mx qx ax\n  1950 0 0.07874 0.07466 0.31\n  1950 1 0.01363 0.01354 0.50\n  1950 110+ 0.9 1.0 0.5\n";
        let qx = match parse_hmd_period_qx(text) {
            Ok(q) => q,
            Err(e) => panic!("parse failed: {e}"),
        };
        assert_eq!(qx.len(), 2);
        assert_eq!(qx.get(&(1950, 0)).copied(), Some(0.07466));
        assert_eq!(qx.get(&(1950, 1)).copied(), Some(0.01354));
        assert!(!qx.contains_key(&(1950, 110)));
    }
}
