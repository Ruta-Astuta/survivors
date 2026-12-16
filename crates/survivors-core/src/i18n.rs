//! Shared ES / PT / EN integer formatting and headline copy helpers (Spec D6).

use crate::route::Lang;
use crate::types::{DataStatus, Geography, SurvivalDisplay};

/// Formats a non-negative integer with locale thousands separators (`1.000` ES/PT, `1,000` EN).
#[must_use]
pub fn format_int_locale(n: u64, lang: Lang) -> String {
    let sep = match lang {
        Lang::Es | Lang::Pt => '.',
        Lang::En => ',',
    };
    let digits = n.to_string();
    let mut out = String::with_capacity(digits.len() + digits.len() / 3);
    for (idx, ch) in digits.chars().enumerate() {
        let remaining = digits.len() - idx;
        if idx > 0 && remaining.is_multiple_of(3) {
            out.push(sep);
        }
        out.push(ch);
    }
    out
}

/// Returns the manifest-driven edition badge (`"Datos a 2026"`, `"Dados de 2026"`, `"Data as of 2026"`).
#[must_use]
pub fn data_as_of_label(lang: Lang, reference_year: u16) -> String {
    match lang {
        Lang::Es => format!("Datos a {reference_year}"),
        Lang::Pt => format!("Dados de {reference_year}"),
        Lang::En => format!("Data as of {reference_year}"),
    }
}

/// Formats the calm, integer-only cohort headline (zero decimals).
#[must_use]
pub fn format_cohort_headline(
    lang: Lang,
    place: &str,
    birth_year: u16,
    reference_year: u16,
    display: &SurvivalDisplay,
) -> String {
    let n = format_int_locale(u64::from(display.scale_n), lang);
    let lo = format_int_locale(u64::from(display.per_n_low), lang);
    let hi = format_int_locale(u64::from(display.per_n_high), lang);
    match lang {
        Lang::Es => format!(
            "De cada {n} personas nacidas en {place} en {birth_year}, entre {lo} y {hi} siguen aquí en {reference_year}."
        ),
        Lang::Pt => format!(
            "De cada {n} pessoas nascidas em {place} em {birth_year}, entre {lo} e {hi} continuam aqui em {reference_year}."
        ),
        Lang::En => format!(
            "Of every {n} people born in {place} in {birth_year}, between {lo} and {hi} are still here in {reference_year}."
        ),
    }
}

/// Formats the exact scrubbed calendar-year & age readout so historical scrubbed values are never
/// mislabeled with the edition `reference_year`.
#[must_use]
pub fn format_scrub_readout(
    lang: Lang,
    calendar_year: u16,
    age: u16,
    display: &SurvivalDisplay,
) -> String {
    let n = format_int_locale(u64::from(display.scale_n), lang);
    let lo = format_int_locale(u64::from(display.per_n_low), lang);
    let hi = format_int_locale(u64::from(display.per_n_high), lang);
    match lang {
        Lang::Es => format!("{calendar_year} ({age} años): entre {lo} y {hi} de cada {n}"),
        Lang::Pt => format!("{calendar_year} ({age} anos): entre {lo} e {hi} de cada {n}"),
        Lang::En => format!("{calendar_year} (age {age}): between {lo} and {hi} per {n}"),
    }
}

/// Formats the two-field provenance label (geography + data status) in ES / PT / EN.
#[must_use]
pub fn format_provenance_label(lang: Lang, geography: Geography, status: DataStatus) -> String {
    let geo = match (lang, geography) {
        (Lang::Es | Lang::Pt, Geography::National) => "Nacional",
        (Lang::En, Geography::National) => "National",
        (Lang::Es, Geography::RegionalDirect) => "Regional directo",
        (Lang::Pt, Geography::RegionalDirect) => "Regional direto",
        (Lang::En, Geography::RegionalDirect) => "Regional direct",
        (Lang::Es, Geography::RegionalScaled) => "Regional escalado",
        (Lang::Pt, Geography::RegionalScaled) => "Regional escalado",
        (Lang::En, Geography::RegionalScaled) => "Regional scaled",
    };
    let status = match (lang, status) {
        (Lang::Es | Lang::Pt, DataStatus::Registered) => "registro vital",
        (Lang::En, DataStatus::Registered) => "vital registration",
        (Lang::Es, DataStatus::ModelEstimate) => "estimación modelo",
        (Lang::Pt, DataStatus::ModelEstimate) => "estimativa modelo",
        (Lang::En, DataStatus::ModelEstimate) => "model estimate",
        (Lang::Es | Lang::Pt, DataStatus::Backcast) => "retrocalculado",
        (Lang::En, DataStatus::Backcast) => "backcast",
        (Lang::Es, DataStatus::Projection) => "proyección",
        (Lang::Pt, DataStatus::Projection) => "projeção",
        (Lang::En, DataStatus::Projection) => "projection",
    };
    format!("{geo} · {status}")
}

/// Explicit user-facing disclaimer for provisional uncertainty bands until Task S calibration.
#[must_use]
pub const fn provisional_band_note(lang: Lang) -> &'static str {
    match lang {
        Lang::Es => {
            "Bandas de incertidumbre provisionales: pendientes de calibración empírica con datos HMD."
        }
        Lang::Pt => {
            "Faixas de incerteza provisórias: pendentes de calibração empírica com dados HMD."
        }
        Lang::En => "Provisional uncertainty bands: pending empirical calibration with HMD data.",
    }
}
