//! Lexis-diagonal cohort survivorship math and integer display formatting.

use crate::types::{
    BirthDataQuality, CellSource, CoreError, DotScale, SurvivalCell, SurvivalDisplay,
};
use crate::vintage::DatasetVintage;

/// Computes exact Lexis-diagonal cohort survivorship `S(c, a) = prod_{k=0..a-1} (1 - q_{k, c+k})`.
///
/// Fails closed if `vintage` is invalid, `birth_year` is out of range, `half_width_pp` is
/// non-finite/out-of-range, or any `qx` is non-finite or outside `[0.0, 1.0]`.
pub fn compute_lexis_cohort(
    birth_year: u16,
    qx_schedule: &[f64],
    half_width_pp: f64,
    vintage: &DatasetVintage,
    is_regional_direct: bool,
    modeled_before_year: u16,
) -> Result<Vec<SurvivalCell>, CoreError> {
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
    if !half_width_pp.is_finite() || !(0.0..=1.0).contains(&half_width_pp) {
        return Err(CoreError::InvalidHalfWidth);
    }

    let mut out = Vec::with_capacity(qx_schedule.len() + 1);
    let mut surv = 1.0_f64;

    let source_for_year = |year: u16| -> CellSource {
        if vintage.is_projection_year(year) {
            CellSource::UnProjection
        } else if year < modeled_before_year {
            CellSource::ModeledBackcast
        } else if is_regional_direct {
            CellSource::DirectRegional
        } else {
            CellSource::NationalScaledRegional
        }
    };

    out.push(SurvivalCell {
        s_low: 1.0,
        s_mid: 1.0,
        s_high: 1.0,
        source: source_for_year(birth_year),
    });

    for (age, &q) in qx_schedule.iter().enumerate() {
        if !q.is_finite() || !(0.0..=1.0).contains(&q) {
            return Err(CoreError::InvalidRate { age, value: q });
        }
        surv = (surv * (1.0 - q)).clamp(0.0, 1.0);
        let age_u16 = u16::try_from(age + 1).unwrap_or(u16::MAX);
        let cal_year = birth_year.saturating_add(age_u16);
        let source = source_for_year(cal_year);
        let extra_proj = if source == CellSource::UnProjection {
            0.003
        } else {
            0.0
        };
        let hw = (half_width_pp + extra_proj).clamp(0.0, 1.0);
        let s_low = (surv - hw).clamp(0.0, surv) as f32;
        let s_mid = surv as f32;
        let s_high = (surv + hw).clamp(surv, 1.0) as f32;

        out.push(SurvivalCell {
            s_low,
            s_mid,
            s_high,
            source,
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
