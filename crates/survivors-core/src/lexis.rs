//! Lexis-diagonal cohort survivorship math and integer display formatting.

use serde::{Deserialize, Serialize};

use crate::types::{
    BirthDataQuality, CoreError, DataStatus, DotScale, Geography, Prob, SurvivalCell,
    SurvivalDisplay,
};
use crate::vintage::DatasetVintage;

/// Provisional projection-year padding added to the hand-set half-width.
///
/// shortcut: hand-set provisional constant (0.3 pp) until Task S empirical band calibration lands
/// (blocked on HMD ESP/USA credentials and demographer sign-off).
const PROVISIONAL_PROJECTION_PADDING: f64 = 0.003;

/// Low/mid/high mortality-rate scenarios for one cohort's Lexis diagonal.
///
/// Each schedule holds one probability of dying `q_k` per exact age `k` (from calendar year
/// `birth_year + k`). Ordering invariant: `low[k] <= mid[k] <= high[k]`, so `low` is the
/// **lowest-mortality** (highest-survival) schedule and `high` is the highest-mortality one.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RateScenarios {
    pub low: Vec<f64>,
    pub mid: Vec<f64>,
    pub high: Vec<f64>,
}

impl RateScenarios {
    /// Validates equal schedule lengths, `q ∈ [0, 1]`, and `low <= mid <= high` at every age.
    ///
    /// # Errors
    /// Returns [`CoreError::InvalidRate`] for non-finite/out-of-range rates and
    /// [`CoreError::InvalidScenario`] for length mismatch or crossed scenarios.
    pub fn validate(&self) -> Result<(), CoreError> {
        if self.low.len() != self.mid.len() || self.mid.len() != self.high.len() {
            return Err(CoreError::InvalidScenario {
                age: 0,
                reason: "scenario schedules must have equal length",
            });
        }
        for (age, ((&low, &mid), &high)) in self
            .low
            .iter()
            .zip(self.mid.iter())
            .zip(self.high.iter())
            .enumerate()
        {
            for q in [low, mid, high] {
                if Prob::new(q).is_err() {
                    return Err(CoreError::InvalidRate { age, value: q });
                }
            }
            if low > mid || mid > high {
                return Err(CoreError::InvalidScenario {
                    age,
                    reason: "expected low <= mid <= high",
                });
            }
        }
        Ok(())
    }
}

/// Status of a single-year rate from calendar year `rate_year`.
///
/// Projection years (beyond `estimates_end_year`) tag `Projection`; years before
/// `backcast_before_year` tag `Backcast`; remaining official estimates tag `ModelEstimate`.
/// `Registered` is reserved for callers building cells directly from verified vital-registration
/// series (see `survivors-data::hmd_reference`).
const fn non_registered_rate_status(
    rate_year: u16,
    vintage: &DatasetVintage,
    backcast_before_year: u16,
) -> DataStatus {
    if vintage.is_projection_year(rate_year) {
        DataStatus::Projection
    } else if rate_year < backcast_before_year {
        DataStatus::Backcast
    } else {
        DataStatus::ModelEstimate
    }
}

fn validate_cohort_bounds(birth_year: u16, vintage: &DatasetVintage) -> Result<(), CoreError> {
    if !vintage.is_valid() {
        return Err(CoreError::InvalidVintage);
    }
    if birth_year < vintage.min_birth_year || birth_year > vintage.reference_year {
        return Err(CoreError::BirthYearOutOfRange {
            birth_year,
            min: vintage.min_birth_year,
            max: vintage.reference_year,
        });
    }
    Ok(())
}

/// Computes exact Lexis-diagonal cohort survivorship
/// `S(c, a) = prod_{k=0..a-1} (1 - q_{k, c+k})` with provisional constant half-width bounds.
///
/// Provenance rules:
/// - A rate at exact age `k` comes from calendar year `c + k` (the **start** of the age
///   interval, not `c + k + 1`).
/// - The cell at exact age `a` carries the weakest [`DataStatus`] among the rate years
///   `c..=c+a-1` (and `c` at age 0), ordered
///   `Registered > ModelEstimate > Backcast > Projection`.
///
/// Fails closed if `vintage` is invalid, `birth_year` is out of range, or any `qx` is
/// non-finite or outside `[0.0, 1.0]`.
pub fn compute_lexis_cohort(
    birth_year: u16,
    qx_schedule: &[f64],
    half_width: Prob,
    vintage: &DatasetVintage,
    geography: Geography,
    backcast_before_year: u16,
) -> Result<Vec<SurvivalCell>, CoreError> {
    validate_cohort_bounds(birth_year, vintage)?;

    let mut out = Vec::with_capacity(qx_schedule.len() + 1);
    let mut surv = 1.0_f64;
    let initial_status = non_registered_rate_status(birth_year, vintage, backcast_before_year);
    let mut weakest_status = initial_status;

    out.push(SurvivalCell {
        s_low: 1.0,
        s_mid: 1.0,
        s_high: 1.0,
        geography,
        data_status: weakest_status,
    });

    let hw = half_width.as_f64();
    for (age, &raw_q) in qx_schedule.iter().enumerate() {
        let q = Prob::new(raw_q).map_err(|_| CoreError::InvalidRate { age, value: raw_q })?;
        let age_u16 = u16::try_from(age).unwrap_or(u16::MAX);
        // Rate q_{age, birth_year + age}: the rate's own calendar year, not the interval end.
        let rate_year = birth_year.saturating_add(age_u16);
        let rate_status = non_registered_rate_status(rate_year, vintage, backcast_before_year);
        weakest_status = weakest_status.weakest(rate_status);
        surv = (surv * (1.0 - q.as_f64())).clamp(0.0, 1.0);
        let extra_proj = if rate_status == DataStatus::Projection {
            PROVISIONAL_PROJECTION_PADDING
        } else {
            0.0
        };
        let effective_hw = (hw + extra_proj).clamp(0.0, 1.0);
        let s_low = (surv - effective_hw).clamp(0.0, surv) as f32;
        let s_mid = surv as f32;
        let s_high = (surv + effective_hw).clamp(surv, 1.0) as f32;

        out.push(SurvivalCell {
            s_low,
            s_mid,
            s_high,
            geography,
            data_status: weakest_status,
        });
    }

    Ok(out)
}

/// Computes cohort survival from coherent low/mid/high mortality-rate scenarios.
///
/// Each output column comes from one complete rate schedule so losses and gaps computed along
/// a column are internally consistent:
/// - `s_low` = survival under the `high` mortality scenario (lowest survival),
/// - `s_mid` = survival under the `mid` scenario,
/// - `s_high` = survival under the `low` mortality scenario (highest survival).
///
/// Provenance follows [`compute_lexis_cohort`]'s rate-year and weakest-status rules.
///
/// # Errors
/// Fails closed on invalid vintage, out-of-range birth year, invalid scenario schedules, or
/// crossed scenarios.
pub fn compute_lexis_cohort_scenarios(
    birth_year: u16,
    scenarios: &RateScenarios,
    vintage: &DatasetVintage,
    geography: Geography,
    backcast_before_year: u16,
) -> Result<Vec<SurvivalCell>, CoreError> {
    validate_cohort_bounds(birth_year, vintage)?;
    scenarios.validate()?;

    let n = scenarios.mid.len();
    let mut out = Vec::with_capacity(n + 1);
    let initial_status = non_registered_rate_status(birth_year, vintage, backcast_before_year);
    let mut weakest_status = initial_status;
    out.push(SurvivalCell {
        s_low: 1.0,
        s_mid: 1.0,
        s_high: 1.0,
        geography,
        data_status: weakest_status,
    });

    let mut surv_low_q = 1.0_f64;
    let mut surv_mid_q = 1.0_f64;
    let mut surv_high_q = 1.0_f64;
    for age in 0..n {
        let age_u16 = u16::try_from(age).unwrap_or(u16::MAX);
        let rate_year = birth_year.saturating_add(age_u16);
        weakest_status = weakest_status.weakest(non_registered_rate_status(
            rate_year,
            vintage,
            backcast_before_year,
        ));
        surv_low_q *= 1.0 - scenarios.low[age];
        surv_mid_q *= 1.0 - scenarios.mid[age];
        surv_high_q *= 1.0 - scenarios.high[age];
        out.push(SurvivalCell {
            s_low: surv_high_q.clamp(0.0, 1.0) as f32,
            s_mid: surv_mid_q.clamp(0.0, 1.0) as f32,
            s_high: surv_low_q.clamp(0.0, 1.0) as f32,
            geography,
            data_status: weakest_status,
        });
    }

    Ok(out)
}

/// Converts a survivorship cell to integer-only human-scale display counts (zero decimals).
///
/// Headcounts are returned **only** when `quality == BirthDataQuality::Reliable` and a positive
/// cohort birth count is supplied.
#[must_use]
pub fn format_survival_display(
    cell: &SurvivalCell,
    scale: DotScale,
    birth_cohort_size: Option<u64>,
    quality: BirthDataQuality,
) -> SurvivalDisplay {
    let scale_u16 = scale.as_u16();
    let scale_f = f64::from(scale_u16);

    let to_u16 = |p: f32| -> u16 {
        let clamped = if p.is_finite() {
            f64::from(p).clamp(0.0, 1.0)
        } else {
            0.0
        };
        let rounded = (clamped * scale_f).round();
        let bounded = rounded.clamp(0.0, scale_f);
        bounded as u16
    };

    let per_n_mid = to_u16(cell.s_mid);
    let per_n_low = to_u16(cell.s_low).min(per_n_mid);
    let per_n_high = to_u16(cell.s_high).max(per_n_mid).min(scale_u16);

    let headcount_range = match (quality, birth_cohort_size) {
        (BirthDataQuality::Reliable, Some(births))
            if births > 0
                && cell.s_low.is_finite()
                && cell.s_mid.is_finite()
                && cell.s_high.is_finite() =>
        {
            let b_f = births as f64;
            let lo = (f64::from(cell.s_low).clamp(0.0, 1.0) * b_f).round() as u64;
            let hi = (f64::from(cell.s_high).clamp(0.0, 1.0) * b_f).round() as u64;
            Some((lo.min(hi), hi.max(lo)))
        }
        _ => None,
    };

    SurvivalDisplay {
        per_n_low,
        per_n_mid,
        per_n_high,
        scale_n: scale_u16,
        headcount_range,
    }
}
