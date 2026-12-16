//! Spatial `P625` parsing and Admin-1 tagging with point-in-polygon resolution
//! and `P131` label fallback.

/// Validated WGS84 coordinates parsed from a Wikidata `P625` WKT literal.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Coordinates {
    pub lat: f64,
    pub lon: f64,
}

/// Parses a `P625` value such as `Point(-75.363 6.155)` (WKT order: lon lat).
///
/// Fails closed (`None`) on malformed text, non-finite values, or out-of-range coordinates.
#[must_use]
pub fn parse_p625(literal: &str) -> Option<Coordinates> {
    let trimmed = literal.trim();
    let inner = trimmed
        .strip_prefix("Point(")
        .or_else(|| trimmed.strip_prefix("point("))?
        .strip_suffix(')')?
        .trim();
    let mut parts = inner.split_whitespace();
    let lon = parts.next()?.parse::<f64>().ok()?;
    let lat = parts.next()?.parse::<f64>().ok()?;
    if parts.next().is_some()
        || !lon.is_finite()
        || !lat.is_finite()
        || !(-180.0..=180.0).contains(&lon)
        || !(-90.0..=90.0).contains(&lat)
    {
        return None;
    }
    Some(Coordinates { lat, lon })
}

/// One Admin-1 polygon ring in `(lon, lat)` pairs (open ring; closing edge is implicit).
#[derive(Debug, Clone, PartialEq)]
pub struct Admin1Area {
    pub code: String,
    pub ring: Vec<(f64, f64)>,
}

/// Ray-casting point-in-polygon test for a single ring.
#[must_use]
pub fn point_in_polygon(lon: f64, lat: f64, ring: &[(f64, f64)]) -> bool {
    if ring.len() < 3 {
        return false;
    }
    let mut inside = false;
    let mut j = ring.len() - 1;
    for i in 0..ring.len() {
        let (xi, yi) = ring[i];
        let (xj, yj) = ring[j];
        let crosses = (yi > lat) != (yj > lat);
        if crosses {
            let x_intersect = xi + (lat - yi) * (xj - xi) / (yj - yi);
            if lon < x_intersect {
                inside = !inside;
            }
        }
        j = i;
    }
    inside
}

/// Tags a candidate's Admin-1 region: point-in-polygon first when boundaries are supplied,
/// otherwise (or if no polygon matches) the cleaned `P131` label fallback.
#[must_use]
pub fn tag_admin1(
    coord: Option<Coordinates>,
    p131_label: Option<&str>,
    areas: &[Admin1Area],
) -> Option<String> {
    if let Some(point) = coord {
        for area in areas {
            if point_in_polygon(point.lon, point.lat, &area.ring) {
                let code = area.code.trim();
                if !code.is_empty() {
                    return Some(code.to_string());
                }
            }
        }
    }
    p131_label
        .map(str::trim)
        .filter(|label| !label.is_empty())
        .map(str::to_string)
}
