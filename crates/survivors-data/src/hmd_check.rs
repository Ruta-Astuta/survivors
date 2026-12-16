//! HMD `bltcoh_1x1` golden accuracy validator (`<= 0.5 pp` pre-registered bar).

use serde::{Deserialize, Serialize};
use survivors_core::types::CohortCurve;

/// One age row from an HMD cohort life table (`lx` per 100,000 births).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct HmdCohortRow {
    pub age: u16,
    pub lx_per_100k: f64,
}

/// Summary of comparing a computed [`CohortCurve`] against an HMD cohort table.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct HmdCheckResult {
    pub compared_ages: usize,
    pub max_abs_error_pp: f64,
    pub threshold_pp: f64,
    pub passed: bool,
}

/// Compares computed survivorship `S(c, a)` against HMD `lx / 100_000` across overlapping ages.
///
/// Fails closed if `threshold_pp` is non-finite/negative, no ages overlap, or any HMD value is
/// non-finite.
#[must_use]
pub fn check_hmd_cohort_accuracy(
    computed: &CohortCurve,
    hmd_rows: &[HmdCohortRow],
    threshold_pp: f64,
) -> HmdCheckResult {
    if !threshold_pp.is_finite() || threshold_pp < 0.0 {
        return HmdCheckResult {
            compared_ages: 0,
            max_abs_error_pp: f64::INFINITY,
            threshold_pp,
            passed: false,
        };
    }

    let mut max_err_pp = 0.0_f64;
    let mut compared = 0_usize;

    for row in hmd_rows {
        let idx = usize::from(row.age);
        let Some(cell) = computed.cells.get(idx) else {
            continue;
        };
        if !row.lx_per_100k.is_finite() || !(0.0..=100_000.0).contains(&row.lx_per_100k) {
            return HmdCheckResult {
                compared_ages: compared,
                max_abs_error_pp: f64::INFINITY,
                threshold_pp,
                passed: false,
            };
        }
        let hmd_pct = row.lx_per_100k / 1_000.0; // percentage points 0..100
        let comp_pct = f64::from(cell.s_mid) * 100.0;
        let diff = (comp_pct - hmd_pct).abs();
        if diff > max_err_pp {
            max_err_pp = diff;
        }
        compared += 1;
    }

    let passed = compared > 0 && max_err_pp <= threshold_pp;
    HmdCheckResult {
        compared_ages: compared,
        max_abs_error_pp: max_err_pp,
        threshold_pp,
        passed,
    }
}
