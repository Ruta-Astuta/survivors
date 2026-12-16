//! Type-safe zero-PII monitoring allowlist (`PRIVACY.md`).
//!
//! **Privacy invariant:** It is structurally impossible to encode birth years, ages, names,
//! free-text notes, or `#fragment` payloads into [`MonitorEvent`].

use serde::{Deserialize, Serialize};

use crate::route::Lang;
use crate::types::DotScale;

/// Top-level explorer tabs.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TabKind {
    Compare,
    Family,
    Notables,
    Widget,
}

/// Visual polarity / presentation mode.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ThemeMode {
    PaperLight,
    Dark,
    Projector,
}

/// Extensible widget types supported by `widget-creator`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WidgetKind {
    CohortGuess,
    ProgressGuess,
    RegionCompareCard,
    FamilyMiniCard,
}

/// Coarse bucket for guess-before-reveal calibration (never stores the numeric guess or year).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GuessCalibration {
    UnderEstimated,
    WithinRange,
    OverEstimated,
}

/// Closed set of coarse, cookieless product events.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum MonitorEvent {
    ViewLoaded,
    CountrySelected([u8; 2]),
    DotScaleSelected(DotScale),
    TimelineScrubbed,
    TabOpened(TabKind),
    ThemeChanged(ThemeMode),
    LangChanged(Lang),
    WidgetCreated(WidgetKind),
    WidgetGuessSubmitted(GuessCalibration),
    WidgetSupportCtaClicked,
    UnsupportedCountryClicked([u8; 2]),
}

fn sanitize_iso2(code: [u8; 2]) -> String {
    let a = if code[0].is_ascii_alphabetic() {
        (code[0].to_ascii_uppercase()) as char
    } else {
        'X'
    };
    let b = if code[1].is_ascii_alphabetic() {
        (code[1].to_ascii_uppercase()) as char
    } else {
        'X'
    };
    let mut out = String::with_capacity(2);
    out.push(a);
    out.push(b);
    out
}

impl MonitorEvent {
    /// Emits a fixed, compact, PII-free allowlist tag.
    #[must_use]
    pub fn wire_tag(self) -> String {
        match self {
            Self::ViewLoaded => "view_loaded".to_string(),
            Self::CountrySelected(iso) => format!("country_selected:{}", sanitize_iso2(iso)),
            Self::DotScaleSelected(scale) => format!("dot_scale_selected:{}", scale.as_u16()),
            Self::TimelineScrubbed => "timeline_scrubbed".to_string(),
            Self::TabOpened(tab) => {
                let s = match tab {
                    TabKind::Compare => "compare",
                    TabKind::Family => "family",
                    TabKind::Notables => "notables",
                    TabKind::Widget => "widget",
                };
                format!("tab_opened:{s}")
            }
            Self::ThemeChanged(theme) => {
                let s = match theme {
                    ThemeMode::PaperLight => "light",
                    ThemeMode::Dark => "dark",
                    ThemeMode::Projector => "projector",
                };
                format!("theme_changed:{s}")
            }
            Self::LangChanged(lang) => format!("lang_changed:{}", lang.as_str()),
            Self::WidgetCreated(kind) => {
                let s = match kind {
                    WidgetKind::CohortGuess => "guess",
                    WidgetKind::ProgressGuess => "progress",
                    WidgetKind::RegionCompareCard => "compare",
                    WidgetKind::FamilyMiniCard => "family",
                };
                format!("widget_created:{s}")
            }
            Self::WidgetGuessSubmitted(cal) => {
                let s = match cal {
                    GuessCalibration::UnderEstimated => "under",
                    GuessCalibration::WithinRange => "within",
                    GuessCalibration::OverEstimated => "over",
                };
                format!("widget_guess_submitted:{s}")
            }
            Self::WidgetSupportCtaClicked => "widget_support_cta_clicked".to_string(),
            Self::UnsupportedCountryClicked(iso) => {
                format!("unsupported_country_clicked:{}", sanitize_iso2(iso))
            }
        }
    }
}
