//! Pure deterministic dot-crowd layout (`100` or `1,000` dots) decoupled from Canvas2D/DOM.

use serde::{Deserialize, Serialize};

use crate::types::{DotScale, SurvivalDisplay};

/// Visual category of a dot in the cohort crowd grid.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum DotKind {
    Subject,
    Alive,
    Uncertain,
    Departed,
}

/// Grid coordinates and visual state for one dot.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct CrowdDot {
    pub col: u16,
    pub row: u16,
    pub kind: DotKind,
}

/// Pure render-ready frame for either `100` (`20×5`) or `1,000` (`40×25`) dots.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CrowdFrame {
    pub scale: DotScale,
    pub cols: u16,
    pub rows: u16,
    pub dots: Vec<CrowdDot>,
    pub alive_count: u16,
    pub uncertain_count: u16,
    pub departed_count: u16,
}

/// Builds a deterministic grid where `alive_count + uncertain_count + departed_count == scale`.
#[must_use]
pub fn build_crowd_frame(display: &SurvivalDisplay, include_subject_dot: bool) -> CrowdFrame {
    let scale = if display.scale_n <= 100 {
        DotScale::Hundred
    } else {
        DotScale::Thousand
    };
    let total = scale.as_u16();
    let (cols, rows) = match scale {
        DotScale::Hundred => (20_u16, 5_u16),
        DotScale::Thousand => (40_u16, 25_u16),
    };

    let alive_count = display.per_n_low.min(total);
    let hi_clamped = display.per_n_high.clamp(alive_count, total);
    let uncertain_count = hi_clamped.saturating_sub(alive_count);
    let departed_count = total.saturating_sub(hi_clamped);

    let subject_idx = if include_subject_dot && total > 0 {
        // Place subject dot near the end of row 0 (within alive dots when available)
        Some(alive_count.min(cols).saturating_sub(1))
    } else {
        None
    };

    let mut dots = Vec::with_capacity(usize::from(total));
    for idx in 0..total {
        let row = idx / cols;
        let col = idx % cols;
        let kind = if subject_idx == Some(idx) {
            DotKind::Subject
        } else if idx < alive_count {
            DotKind::Alive
        } else if idx < hi_clamped {
            DotKind::Uncertain
        } else {
            DotKind::Departed
        };
        dots.push(CrowdDot { col, row, kind });
    }

    CrowdFrame {
        scale,
        cols,
        rows,
        dots,
        alive_count,
        uncertain_count,
        departed_count,
    }
}
