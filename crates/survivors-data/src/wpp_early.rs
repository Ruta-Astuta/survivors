//! Experimental Spike B: WPP cohort-specific early-life (`q_c(0..=4)`) correction diagnostic.
//!
//! Replaces WPP period rates at ages `0..=4` with a cohort-specific estimate built from
//! WPP single-age deaths (`DeathTotal`), single-age population exposure (`PopTotal`) and annual
//! births (`Births`, converted from thousands to persons). For a period cell `(year, age)`,
//! deaths/exposure are split between the two overlapping cohorts `year-age` and `year-age-1`
//! using their birth sizes (equal 0.5/0.5 fallback when a pre-1950 neighbour birth is missing).
//! Ages `>=5` keep the pre-registered WPP period diagonal (`single_year` or `adjacent_average`).
//!
//! This is **experimental** and pending demographer review; it does not change Gate S.

use std::collections::HashMap;
use std::fs::File;
use std::io::{BufRead, BufReader};
use std::path::{Path, PathBuf};

#[derive(Debug, Clone, Copy)]
struct SplitCell {
    young_deaths: f64,
    young_exposure: f64,
    old_deaths: f64,
    old_exposure: f64,
}

use flate2::read::MultiGzDecoder;
use serde::{Deserialize, Serialize};
use survivors_core::lexis::compute_lexis_cohort;
use survivors_core::types::{BirthDataQuality, CohortCurve, Geography, PctPoints, Prob, Sex};
use survivors_core::vintage::DatasetVintage;

use crate::hmd_check::{HmdCohortRow, check_hmd_cohort_accuracy};
use crate::hmd_reference::{HmdLexisCell, hmd_reference_cohorts};
use crate::hmd_run::{
    CohortAccuracy, DiagonalVariant, ExcludedCohort, HMD_BAR_PP, VariantAccuracy,
};
use crate::ingest_real::{DataError, UN_WPP_START_YEAR, split_csv_row};

const CORRECTION_MAX_AGE: u16 = 4;

/// WPP early-life period cells and annual births for one country.
#[derive(Debug, Clone, Default)]
pub struct WppEarlyLife {
    deaths_0_4: HashMap<(u16, u16), f64>,
    exposure_0_4: HashMap<(u16, u16), f64>,
    births: HashMap<u16, f64>,
}

fn open_maybe_gz(path: &Path) -> Result<Box<dyn BufRead>, DataError> {
    let file = File::open(path)?;
    let is_gz = path
        .extension()
        .and_then(|e| e.to_str())
        .is_some_and(|e| e.eq_ignore_ascii_case("gz"));
    Ok(if is_gz {
        Box::new(BufReader::new(MultiGzDecoder::new(file)))
    } else {
        Box::new(BufReader::new(file))
    })
}

fn read_header_and_lines(path: &Path) -> Result<(Vec<String>, Box<dyn BufRead>), DataError> {
    let mut reader = open_maybe_gz(path)?;
    let mut header = String::new();
    if reader.read_line(&mut header)? == 0 {
        return Err(DataError::EmptyInput(path.to_path_buf()));
    }
    let headers = split_csv_row(header.trim_start_matches('\u{feff}'));
    Ok((headers, reader))
}

fn column_index(headers: &[String], name: &'static str) -> Result<usize, DataError> {
    headers
        .iter()
        .position(|h| h.trim() == name)
        .ok_or(DataError::MissingColumn(name))
}

fn parse_integer(raw: &str, field: &'static str) -> Result<u16, DataError> {
    let value: f64 = raw.parse().map_err(|_| DataError::InvalidCsvValue {
        field,
        raw: raw.to_string(),
    })?;
    if !value.is_finite() || value.fract() != 0.0 || !(0.0..=f64::from(u16::MAX)).contains(&value) {
        return Err(DataError::InvalidCsvValue {
            field,
            raw: raw.to_string(),
        });
    }
    Ok(value as u16)
}

fn parse_positive(raw: &str, field: &'static str) -> Result<f64, DataError> {
    let value: f64 = raw.parse().map_err(|_| DataError::InvalidCsvValue {
        field,
        raw: raw.to_string(),
    })?;
    if !value.is_finite() || value < 0.0 {
        return Err(DataError::InvalidCsvValue {
            field,
            raw: raw.to_string(),
        });
    }
    Ok(value)
}

fn read_wpp_single_age(
    path: &Path,
    iso2: &str,
    value_col: &'static str,
    max_year: u16,
    out: &mut HashMap<(u16, u16), f64>,
) -> Result<(), DataError> {
    let (headers, mut reader) = read_header_and_lines(path)?;
    let idx_iso = column_index(&headers, "ISO2_code")?;
    let idx_time = column_index(&headers, "Time")?;
    let idx_age = column_index(&headers, "AgeGrpStart")?;
    let idx_value = column_index(&headers, value_col)?;
    let idx_variant = headers.iter().position(|h| h.trim() == "Variant");
    let mut line = String::new();
    loop {
        line.clear();
        if reader.read_line(&mut line)? == 0 {
            break;
        }
        if line.trim().is_empty() {
            continue;
        }
        let cols = split_csv_row(line.trim_end());
        let get = |idx: usize| cols.get(idx).map_or("", |s| s.trim());
        if get(idx_iso) != iso2 {
            continue;
        }
        if let Some(iv) = idx_variant {
            let variant = get(iv);
            if !variant.is_empty() && variant != "Medium" {
                continue;
            }
        }
        let year = parse_integer(get(idx_time), "Time")?;
        if year < UN_WPP_START_YEAR || year > max_year {
            continue;
        }
        let age = parse_integer(get(idx_age), "AgeGrpStart")?;
        if age > CORRECTION_MAX_AGE {
            continue;
        }
        let value = parse_positive(get(idx_value), value_col)?;
        if out.insert((year, age), value).is_some() {
            return Err(DataError::InvalidCsvValue {
                field: value_col,
                raw: format!("duplicate ({year},{age})"),
            });
        }
    }
    Ok(())
}

fn read_wpp_births(
    path: &Path,
    iso2: &str,
    min_year: u16,
    max_year: u16,
    out: &mut HashMap<u16, f64>,
) -> Result<(), DataError> {
    let (headers, mut reader) = read_header_and_lines(path)?;
    let idx_iso = column_index(&headers, "ISO2_code")?;
    let idx_time = column_index(&headers, "Time")?;
    let idx_births = column_index(&headers, "Births")?;
    let idx_variant = headers.iter().position(|h| h.trim() == "Variant");
    let mut line = String::new();
    loop {
        line.clear();
        if reader.read_line(&mut line)? == 0 {
            break;
        }
        if line.trim().is_empty() {
            continue;
        }
        let cols = split_csv_row(line.trim_end());
        let get = |idx: usize| cols.get(idx).map_or("", |s| s.trim());
        if get(idx_iso) != iso2 {
            continue;
        }
        if let Some(iv) = idx_variant {
            let variant = get(iv);
            if !variant.is_empty() && variant != "Medium" {
                continue;
            }
        }
        let year = parse_integer(get(idx_time), "Time")?;
        if year < min_year || year > max_year {
            continue;
        }
        // WPP indicators report births in thousands; normalise to persons for consistency with exposure.
        let births = parse_positive(get(idx_births), "Births")? * 1000.0;
        if out.insert(year, births).is_some() {
            return Err(DataError::InvalidCsvValue {
                field: "Births",
                raw: format!("duplicate year {year}"),
            });
        }
    }
    Ok(())
}

impl WppEarlyLife {
    /// Loads WPP single-age deaths/exposure files and demographic indicators for early ages.
    ///
    /// # Errors
    /// Fails closed on missing CSV columns, malformed values or duplicate cells.
    pub fn load(
        iso2: &str,
        deaths_files: &[PathBuf],
        exposure_files: &[PathBuf],
        indicators_file: &Path,
        max_year: u16,
    ) -> Result<Self, DataError> {
        let mut early = Self::default();
        for path in deaths_files {
            read_wpp_single_age(path, iso2, "DeathTotal", max_year, &mut early.deaths_0_4)?;
        }
        for path in exposure_files {
            read_wpp_single_age(path, iso2, "PopTotal", max_year, &mut early.exposure_0_4)?;
        }
        read_wpp_births(
            indicators_file,
            iso2,
            UN_WPP_START_YEAR,
            max_year,
            &mut early.births,
        )?;
        Ok(early)
    }

    fn split_cell(&self, iso2: &str, year: u16, age: u16) -> Result<SplitCell, DataError> {
        let deaths = self.deaths_0_4.get(&(year, age)).copied().ok_or_else(|| {
            DataError::MissingWppEarlyCell {
                iso2: iso2.to_string(),
                year,
                age,
            }
        })?;
        let exposure = self
            .exposure_0_4
            .get(&(year, age))
            .copied()
            .ok_or_else(|| DataError::MissingWppEarlyCell {
                iso2: iso2.to_string(),
                year,
                age,
            })?;
        let young_cohort = year.checked_sub(age).ok_or(DataError::InvalidCsvValue {
            field: "AgeGrpStart",
            raw: age.to_string(),
        })?;
        let young_births = self.births.get(&young_cohort).copied();
        let old_births = young_cohort
            .checked_sub(1)
            .and_then(|y| self.births.get(&y).copied());
        let share = match (young_births, old_births) {
            (Some(b_young), Some(b_old)) if b_young > 0.0 && b_old > 0.0 => {
                b_young / (b_young + b_old)
            }
            _ => 0.5,
        };
        Ok(SplitCell {
            young_deaths: deaths * share,
            young_exposure: exposure * share,
            old_deaths: deaths * (1.0 - share),
            old_exposure: exposure * (1.0 - share),
        })
    }

    /// Returns the cohort-specific probability of dying at ages `0..=4` for birth cohort `cohort`.
    ///
    /// # Errors
    /// Fails closed on missing WPP cells or non-positive exposure.
    pub fn cohort_q(&self, iso2: &str, cohort: u16, age: u16) -> Result<f64, DataError> {
        if age > CORRECTION_MAX_AGE {
            return Err(DataError::InvalidCsvValue {
                field: "AgeGrpStart",
                raw: age.to_string(),
            });
        }
        let year = cohort.checked_add(age).ok_or(DataError::InvalidCsvValue {
            field: "Time",
            raw: cohort.to_string(),
        })?;
        let cell1 = self.split_cell(iso2, year, age)?;
        let cell2 = self.split_cell(iso2, year + 1, age)?;
        let deaths = cell1.young_deaths + cell2.old_deaths;
        let exposure = cell1.young_exposure + cell2.old_exposure;
        if exposure <= 0.0 {
            return Err(DataError::InvalidCsvValue {
                field: "PopTotal",
                raw: exposure.to_string(),
            });
        }
        let q = deaths / (exposure + 0.5 * deaths);
        if !q.is_finite() || !(0.0..=1.0).contains(&q) {
            return Err(DataError::InvalidCsvValue {
                field: "DeathTotal",
                raw: q.to_string(),
            });
        }
        Ok(q)
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EarlyAgeFailure {
    pub birth_year: u16,
    pub max_abs_error_pp: PctPoints,
    pub max_error_age: u16,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EarlyAgeVariantSummary {
    pub passed: bool,
    pub compared_cohorts: usize,
    pub passing_cohorts: usize,
    pub max_abs_error_pp: Option<PctPoints>,
    pub max_error_birth_year: Option<u16>,
    pub max_error_age: Option<u16>,
    pub failing_cohorts: Vec<EarlyAgeFailure>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EarlyAgeDiagnosticReport {
    pub iso2: String,
    pub threshold_pp: PctPoints,
    pub correction_ages: String,
    pub method: String,
    pub last_hmd_year: u16,
    pub compared_cohorts: usize,
    pub single_year: EarlyAgeVariantSummary,
    pub adjacent_average: EarlyAgeVariantSummary,
    pub cohorts: Vec<CohortAccuracy>,
    pub excluded_cohorts: Vec<ExcludedCohort>,
}

fn curve_from_schedule(
    birth_year: u16,
    schedule: &[f64],
    vintage: &DatasetVintage,
) -> Result<CohortCurve, DataError> {
    let cells = compute_lexis_cohort(
        birth_year,
        schedule,
        Prob::ZERO,
        vintage,
        Geography::National,
        UN_WPP_START_YEAR,
    )?;
    Ok(CohortCurve {
        birth_year,
        sex: Sex::All,
        birth_data_quality: BirthDataQuality::Unreliable,
        birth_cohort_size: None,
        cells,
    })
}

/// Runs the experimental Spike B check: WPP early ages `0..=4` replaced by cohort-specific
/// `q_c(a)` from WPP births/deaths/exposure; ages `>=5` keep the baseline WPP period diagonal.
///
/// # Errors
/// Fails closed if reference curves, early-life cells or base period tables are missing/invalid.
pub fn check_hmd_early_age_corrected(
    iso2: &str,
    observations: &[HmdLexisCell],
    base_period_qx: &HashMap<(u16, u16), f64>,
    early: &WppEarlyLife,
    vintage: &DatasetVintage,
    last_hmd_year: u16,
) -> Result<EarlyAgeDiagnosticReport, DataError> {
    if !vintage.is_valid() {
        return Err(DataError::Core(
            survivors_core::types::CoreError::InvalidVintage,
        ));
    }
    let threshold_pp = PctPoints::new(HMD_BAR_PP).map_err(DataError::Core)?;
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
    let mut failures: [Vec<EarlyAgeFailure>; 2] = [Vec::new(), Vec::new()];
    let mut worst: [Option<(f64, u16, u16)>; 2] = [None, None];
    let mut passing = [0usize; 2];

    for birth_year in vintage.min_birth_year..=vintage.reference_year {
        if birth_year < UN_WPP_START_YEAR {
            excluded_cohorts.push(ExcludedCohort {
                birth_year,
                reason: "before 1950".to_string(),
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

        let mut variant_results = Vec::with_capacity(2);
        for (vi, variant) in [
            DiagonalVariant::SingleYear,
            DiagonalVariant::AdjacentAverage,
        ]
        .into_iter()
        .enumerate()
        {
            let max_age = vintage.reference_year.saturating_sub(birth_year).min(100);
            let mut schedule = Vec::with_capacity(usize::from(max_age));
            for age in 0..max_age {
                let q = if age <= CORRECTION_MAX_AGE {
                    early.cohort_q(iso2, birth_year, age)?
                } else {
                    let rate_year = birth_year + age;
                    let get_q = |year: u16| -> Result<f64, DataError> {
                        base_period_qx.get(&(year, age)).copied().ok_or_else(|| {
                            DataError::MissingLifeTableCell {
                                iso2: iso2.to_string(),
                                year,
                                age,
                            }
                        })
                    };
                    match variant {
                        DiagonalVariant::SingleYear => get_q(rate_year)?,
                        DiagonalVariant::AdjacentAverage => {
                            0.5 * (get_q(rate_year)? + get_q(rate_year + 1)?)
                        }
                    }
                };
                schedule.push(q);
            }
            let computed = curve_from_schedule(birth_year, &schedule, vintage)?;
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
            }
            if check.passed {
                passing[vi] += 1;
            } else if let Some(err_pp) = check.max_abs_error_pp {
                failures[vi].push(EarlyAgeFailure {
                    birth_year,
                    max_abs_error_pp: err_pp,
                    max_error_age: worst_age.unwrap_or(0),
                });
            }
            if let Some(current) = worst[vi]
                && worst_abs_pp > current.0
            {
                worst[vi] = Some((worst_abs_pp, birth_year, worst_age.unwrap_or(0)));
            } else if worst[vi].is_none() {
                worst[vi] = Some((worst_abs_pp, birth_year, worst_age.unwrap_or(0)));
            }
            variant_results.push(VariantAccuracy {
                compared_ages: check.compared_ages,
                max_abs_error_pp: check.max_abs_error_pp,
                max_error_age: worst_age,
                passed: check.passed,
            });
        }
        let adjacent = variant_results
            .pop()
            .ok_or(DataError::MismatchedHmdLexisCells)?;
        let single = variant_results
            .pop()
            .ok_or(DataError::MismatchedHmdLexisCells)?;
        cohorts.push(CohortAccuracy {
            birth_year,
            age_span_start: 0,
            age_span_end: span_end,
            single_year: single,
            adjacent_average: adjacent,
        });
    }

    let compared_cohorts = cohorts.len();
    let summarize = |vi: usize| -> Option<EarlyAgeVariantSummary> {
        let max = worst[vi];
        Some(EarlyAgeVariantSummary {
            passed: passing[vi] == compared_cohorts && compared_cohorts > 0,
            compared_cohorts,
            passing_cohorts: passing[vi],
            max_abs_error_pp: max.and_then(|(pp, _, _)| PctPoints::new(pp).ok()),
            max_error_birth_year: max.map(|(_, year, _)| year),
            max_error_age: max.map(|(_, _, age)| age),
            failing_cohorts: failures[vi].clone(),
        })
    };
    Ok(EarlyAgeDiagnosticReport {
        iso2: iso2.to_string(),
        threshold_pp,
        correction_ages: "0..=4".to_string(),
        method: "WPP births-weighted Lexis split of single-age deaths/exposure; q=D/(E+0.5D); ages>=5 keep WPP period diagonal".to_string(),
        last_hmd_year,
        compared_cohorts,
        single_year: summarize(0).ok_or(DataError::MismatchedHmdLexisCells)?,
        adjacent_average: summarize(1).ok_or(DataError::MismatchedHmdLexisCells)?,
        cohorts,
        excluded_cohorts,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cohort_early_q_splits_cells_and_falls_back_to_half_for_missing_neighbour_birth() {
        let mut early = WppEarlyLife::default();
        // Cohort 1950 age 0: cell (1950,0) young share fallback 0.5 because 1949 birth missing;
        // cell (1951,0) old share = B1950/(B1950+B1951) = 500/(500+500) = 0.5.
        early.deaths_0_4.insert((1950, 0), 40.0);
        early.exposure_0_4.insert((1950, 0), 500.0);
        early.deaths_0_4.insert((1951, 0), 30.0);
        early.exposure_0_4.insert((1951, 0), 500.0);
        early.births.insert(1950, 500.0);
        early.births.insert(1951, 500.0);
        // young part cell1 = 20/250; old part cell2 = 15/250; total 35/(500+17.5).
        let q = match early.cohort_q("ES", 1950, 0) {
            Ok(v) => v,
            Err(e) => panic!("cohort_q failed: {e}"),
        };
        let expected = 35.0 / (500.0 + 17.5);
        assert!((q - expected).abs() < 1e-12);
    }
}
