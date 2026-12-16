//! Multilingual path routing (`/{lang}/{iso2}/{region?}/{birth_year}`).

use serde::{Deserialize, Serialize};

/// Supported launch UI languages (Spec Rev 2.1 D6).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Lang {
    Es,
    Pt,
    En,
}

impl Lang {
    /// Returns the lowercase two-letter URL segment.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Es => "es",
            Self::Pt => "pt",
            Self::En => "en",
        }
    }

    /// Parses a two-letter language segment.
    #[must_use]
    pub fn parse(segment: &str) -> Option<Self> {
        match segment.to_ascii_lowercase().as_str() {
            "es" => Some(Self::Es),
            "pt" => Some(Self::Pt),
            "en" => Some(Self::En),
            _ => None,
        }
    }
}

/// Parsed application route.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Route {
    Home {
        lang: Lang,
    },
    Cohort {
        lang: Lang,
        iso2: [u8; 2],
        region: Option<String>,
        birth_year: u16,
    },
    WhatsNew {
        lang: Lang,
    },
    RequestCountry {
        iso2: [u8; 2],
    },
}

fn parse_iso2(seg: &str) -> Option<[u8; 2]> {
    let bytes = seg.as_bytes();
    if bytes.len() == 2 && bytes[0].is_ascii_alphabetic() && bytes[1].is_ascii_alphabetic() {
        Some([bytes[0].to_ascii_uppercase(), bytes[1].to_ascii_uppercase()])
    } else {
        None
    }
}

fn parse_year_segment(seg: &str) -> Option<u16> {
    if seg.len() != 4 || !seg.bytes().all(|b| b.is_ascii_digit()) {
        return None;
    }
    seg.parse::<u16>().ok()
}

fn parse_region_slug(seg: &str) -> Option<String> {
    if seg.is_empty() || seg.len() > 64 {
        return None;
    }
    let slug = seg.to_ascii_lowercase();
    let bytes = slug.as_bytes();
    if !bytes.first()?.is_ascii_alphanumeric() || !bytes.last()?.is_ascii_alphanumeric() {
        return None;
    }
    if !bytes
        .iter()
        .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || *b == b'-')
    {
        return None;
    }
    Some(slug)
}

/// Parses a clean URL path (ignoring query strings and `#fragments`).
#[must_use]
pub fn parse_route(path: &str) -> Option<Route> {
    let clean = path.split(['?', '#']).next().unwrap_or("");
    let parts: Vec<&str> = clean.split('/').filter(|s| !s.is_empty()).collect();

    if parts.len() == 2 && parts[0].eq_ignore_ascii_case("request") {
        return parse_iso2(parts[1]).map(|iso2| Route::RequestCountry { iso2 });
    }

    let lang = Lang::parse(parts.first().copied()?)?;
    match parts.as_slice() {
        [_] => Some(Route::Home { lang }),
        [_, seg] if matches!(*seg, "whats-new" | "novedades" | "novidades") => {
            Some(Route::WhatsNew { lang })
        }
        [_, iso, yr] => {
            let iso2 = parse_iso2(iso)?;
            let birth_year = parse_year_segment(yr)?;
            Some(Route::Cohort {
                lang,
                iso2,
                region: None,
                birth_year,
            })
        }
        [_, iso, reg, yr] => {
            let iso2 = parse_iso2(iso)?;
            let birth_year = parse_year_segment(yr)?;
            let slug = parse_region_slug(reg)?;
            Some(Route::Cohort {
                lang,
                iso2,
                region: Some(slug),
                birth_year,
            })
        }
        _ => None,
    }
}
