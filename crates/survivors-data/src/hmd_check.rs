//! HMD cohort accuracy validator (`<= 0.5 pp` pre-registered bar) requiring full declared age span.

use core::ops::RangeInclusive;

use serde::{Deserialize, Serialize};
use survivors_core::types::{CohortCurve, PctPoints, Prob};

/// One age row from an HMD cohort life table (`lx` per 100,000 births).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct HmdCohortRow {
    pub age: u16,
    pub lx_per_100k: f64,
}

/// Summary of comparing a computed [`CohortCurve`] against an HMD cohort table.
///
/// `max_abs_error_pp` is `None` when the check fails closed (missing computed age, missing or
/// duplicate HMD row inside the declared span, inverted span, or invalid value).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct HmdCheckResult {
    pub compared_ages: usize,
    pub max_abs_error_pp: Option<PctPoints>,
    pub threshold_pp: PctPoints,
    pub passed: bool,
}

fn failed(compared_ages: usize, threshold_pp: PctPoints) -> HmdCheckResult {
    HmdCheckResult {
        compared_ages,
        max_abs_error_pp: None,
        threshold_pp,
        passed: false,
    }
}

/// Compares computed survivorship `S(c, a)` against HMD `lx / 100_000` across the **full**
/// declared inclusive `age_span`.
///
/// Fails closed (`passed = false`, `max_abs_error_pp = None`) if the span is inverted, any age
/// in the span is missing from the computed curve or HMD rows, an HMD age appears twice, or any
/// value is non-finite / out of range. A partially overlapping table can never pass.
#[must_use]
pub fn check_hmd_cohort_accuracy(
    computed: &CohortCurve,
    hmd_rows: &[HmdCohortRow],
    threshold_pp: PctPoints,
    age_span: RangeInclusive<u16>,
) -> HmdCheckResult {
    let (start, end) = (*age_span.start(), *age_span.end());
    if start > end {
        return failed(0, threshold_pp);
    }

    let mut max_err_pp = PctPoints::ZERO;
    let mut compared = 0_usize;

    for age in start..=end {
        let Some(cell) = computed.cells.get(usize::from(age)) else {
            return failed(compared, threshold_pp);
        };
        let Ok(comp_prob) = Prob::new(f64::from(cell.s_mid)) else {
            return failed(compared, threshold_pp);
        };

        let mut matched_row: Option<&HmdCohortRow> = None;
        for row in hmd_rows {
            if row.age != age {
                continue;
            }
            if matched_row.is_some() {
                // Duplicate HMD row for a declared age: ambiguous, fail closed.
                return failed(compared, threshold_pp);
            }
            matched_row = Some(row);
        }
        let Some(row) = matched_row else {
            return failed(compared, threshold_pp);
        };
        if !row.lx_per_100k.is_finite() || !(0.0..=100_000.0).contains(&row.lx_per_100k) {
            return failed(compared, threshold_pp);
        }
        let hmd_prob = match Prob::new(row.lx_per_100k / 100_000.0) {
            Ok(p) => p,
            Err(_) => return failed(compared, threshold_pp),
        };
        let diff_pp = comp_prob.abs_diff_pct_points(hmd_prob);
        if diff_pp > max_err_pp {
            max_err_pp = diff_pp;
        }
        compared += 1;
    }

    let passed = compared > 0 && max_err_pp <= threshold_pp;
    HmdCheckResult {
        compared_ages: compared,
        max_abs_error_pp: Some(max_err_pp),
        threshold_pp,
        passed,
    }
}
