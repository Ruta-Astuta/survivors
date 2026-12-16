//! Real UN WPP 2024 complete life-table ingestion, SHA-256 lock verification, and JSON pack builder.

use core::fmt;
use std::collections::HashMap;
use std::fs::{self, File};
use std::io::{BufRead, BufReader, Read, Write};
use std::path::{Path, PathBuf};

use flate2::read::MultiGzDecoder;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};

use survivors_core::lexis::compute_lexis_cohort;
use survivors_core::types::{
    BirthDataQuality, CohortCurve, CoreError, CountryPack, Geography, PACK_SCHEMA_VERSION, Prob,
    Sex,
};
use survivors_core::vintage::DatasetVintage;

pub const UN_WPP_START_YEAR: u16 = 1950;
const CO_BACKCAST_MIN_YEAR: u16 = 1935;
const CO_PRE1950_E0_ANCHORS: [(u16, f64); 3] = [(1935, 36.2), (1938, 37.5), (1944, 42.5)];

/// Metadata describing one target country to compile into a JSON pack.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct CountrySpec {
    pub iso2: String,
    pub name_es: String,
    pub name_pt: String,
    pub name_en: String,
    /// Selects the provisional band width only; never changes geography provenance.
    pub is_hmd_tier1: bool,
    pub enable_co_pre1950_backcast: bool,
}

/// One pinned upstream artifact entry inside `sources.lock.json`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SourceLockEntry {
    pub id: String,
    pub publisher: String,
    pub vintage: String,
    pub url: String,
    pub retrieved_date: String,
    pub bytes: u64,
    pub sha256: String,
    pub license: String,
}

/// Top-level `sources.lock.json` schema.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SourcesLock {
    pub schema_version: u32,
    pub updated_utc: String,
    pub vintage: DatasetVintage,
    pub sources: Vec<SourceLockEntry>,
}

/// Errors emitted fail-closed by `survivors-data`.
#[derive(Debug)]
pub enum DataError {
    Io(std::io::Error),
    Json(serde_json::Error),
    Core(CoreError),
    MissingColumn(&'static str),
    MissingLifeTableCell {
        iso2: String,
        year: u16,
        age: u16,
    },
    EmptyInput(PathBuf),
    InvalidLockfile(&'static str),
    InvalidCsvValue {
        field: &'static str,
        raw: String,
    },
    MissingHmdTriangleCell {
        birth_year: u16,
        age: u16,
        calendar_year: u16,
    },
    DuplicateHmdTriangleCell {
        age: u16,
        calendar_year: u16,
    },
    InvalidHmdTriangleValue {
        age: u16,
        calendar_year: u16,
    },
    InvalidHmdLexisRow {
        line: usize,
    },
    InvalidHmdPeriodRow {
        line: usize,
    },
    MissingWppEarlyCell {
        iso2: String,
        year: u16,
        age: u16,
    },
    MismatchedHmdLexisCells,
}

impl fmt::Display for DataError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Io(e) => write!(f, "I/O error: {e}"),
            Self::Json(e) => write!(f, "JSON error: {e}"),
            Self::Core(e) => write!(f, "core error: {e}"),
            Self::MissingColumn(col) => write!(f, "missing required CSV column: {col}"),
            Self::MissingLifeTableCell { iso2, year, age } => {
                write!(
                    f,
                    "missing life-table cell for {iso2} year={year} age={age}"
                )
            }
            Self::EmptyInput(p) => write!(f, "empty input CSV: {}", p.display()),
            Self::InvalidLockfile(reason) => write!(f, "invalid sources.lock.json: {reason}"),
            Self::InvalidCsvValue { field, raw } => {
                write!(f, "invalid CSV value for {field}: {raw:?}")
            }
            Self::MissingHmdTriangleCell {
                birth_year,
                age,
                calendar_year,
            } => write!(
                f,
                "missing HMD Lexis-triangle cell for birth_year={birth_year} age={age} year={calendar_year}"
            ),
            Self::DuplicateHmdTriangleCell { age, calendar_year } => write!(
                f,
                "duplicate HMD Lexis-triangle cell for age={age} year={calendar_year}"
            ),
            Self::InvalidHmdTriangleValue { age, calendar_year } => write!(
                f,
                "invalid HMD Lexis-triangle deaths/exposure for age={age} year={calendar_year}"
            ),
            Self::InvalidHmdLexisRow { line } => {
                write!(f, "invalid HMD Lexis-triangle file row at line {line}")
            }
            Self::InvalidHmdPeriodRow { line } => {
                write!(f, "invalid HMD period life-table row at line {line}")
            }
            Self::MissingWppEarlyCell { iso2, year, age } => {
                write!(
                    f,
                    "missing WPP early-life cell for {iso2} year={year} age={age}"
                )
            }
            Self::MismatchedHmdLexisCells => {
                write!(f, "HMD deaths and exposures Lexis triangles do not match")
            }
        }
    }
}

impl std::error::Error for DataError {}

impl From<std::io::Error> for DataError {
    fn from(value: std::io::Error) -> Self {
        Self::Io(value)
    }
}

impl From<serde_json::Error> for DataError {
    fn from(value: serde_json::Error) -> Self {
        Self::Json(value)
    }
}

impl From<CoreError> for DataError {
    fn from(value: CoreError) -> Self {
        Self::Core(value)
    }
}

/// Computes lowercase hex SHA-256 digest of a file on disk.
pub fn sha256_file_hex(path: &Path) -> Result<String, DataError> {
    let mut file = File::open(path)?;
    let mut hasher = Sha256::new();
    let mut buf = [0_u8; 64 * 1024];
    loop {
        let n = file.read(&mut buf)?;
        if n == 0 {
            break;
        }
        hasher.update(&buf[..n]);
    }
    let digest = hasher.finalize();
    let mut hex = String::with_capacity(64);
    for byte in digest {
        use core::fmt::Write as _;
        let _ = write!(&mut hex, "{byte:02x}");
    }
    Ok(hex)
}

/// Parses and validates `sources.lock.json` fail-closed.
pub fn parse_sources_lock(path: &Path) -> Result<SourcesLock, DataError> {
    let text = fs::read_to_string(path)?;
    let lock: SourcesLock = serde_json::from_str(&text)?;
    if !lock.vintage.is_valid() {
        return Err(DataError::Core(CoreError::InvalidVintage));
    }
    if lock.sources.is_empty() {
        return Err(DataError::InvalidLockfile(
            "sources array must not be empty",
        ));
    }
    for entry in &lock.sources {
        if entry.id.trim().is_empty() || entry.publisher.trim().is_empty() {
            return Err(DataError::InvalidLockfile(
                "source id and publisher required",
            ));
        }
        if !entry.url.starts_with("https://") {
            return Err(DataError::InvalidLockfile("source url must use https://"));
        }
        if entry.bytes == 0 {
            return Err(DataError::InvalidLockfile("source byte length must be > 0"));
        }
        let is_hex64 = entry.sha256.len() == 64
            && entry
                .sha256
                .bytes()
                .all(|b| b.is_ascii_digit() || (b'a'..=b'f').contains(&b));
        if !is_hex64 {
            return Err(DataError::InvalidLockfile(
                "source sha256 must be 64 lowercase hex characters",
            ));
        }
    }
    Ok(lock)
}

pub(crate) fn split_csv_row(line: &str) -> Vec<String> {
    let mut cols = Vec::new();
    let mut cur = String::new();
    let mut in_quotes = false;
    let mut chars = line.chars().peekable();
    while let Some(ch) = chars.next() {
        match ch {
            '"' => {
                if in_quotes && chars.peek() == Some(&'"') {
                    let _ = chars.next();
                    cur.push('"');
                } else {
                    in_quotes = !in_quotes;
                }
            }
            ',' if !in_quotes => {
                cols.push(core::mem::take(&mut cur));
            }
            '\r' | '\n' => {}
            _ => cur.push(ch),
        }
    }
    cols.push(cur);
    cols
}

pub(crate) fn read_wpp_qx_into(
    path: &Path,
    target_iso2: &str,
    vintage: &DatasetVintage,
    qx_map: &mut HashMap<(u16, u16), f64>,
) -> Result<(), DataError> {
    let file = File::open(path)?;
    let is_gz = path
        .extension()
        .and_then(|e| e.to_str())
        .is_some_and(|e| e.eq_ignore_ascii_case("gz"));

    let reader: Box<dyn BufRead> = if is_gz {
        Box::new(BufReader::new(MultiGzDecoder::new(file)))
    } else {
        Box::new(BufReader::new(file))
    };

    let mut lines = reader.lines();
    let header_line = match lines.next() {
        Some(Ok(l)) => l,
        Some(Err(e)) => return Err(DataError::Io(e)),
        None => return Err(DataError::EmptyInput(path.to_path_buf())),
    };
    let clean_header = header_line.trim_start_matches('\u{feff}');
    let headers = split_csv_row(clean_header);

    let find_col = |name: &'static str| -> Result<usize, DataError> {
        headers
            .iter()
            .position(|h| h.trim() == name)
            .ok_or(DataError::MissingColumn(name))
    };

    let idx_iso = find_col("ISO2_code")?;
    let idx_time = find_col("Time")?;
    let idx_age = find_col("AgeGrpStart")?;
    let idx_qx = find_col("qx")?;
    let idx_variant = headers.iter().position(|h| h.trim() == "Variant");
    let idx_sex = headers.iter().position(|h| h.trim() == "Sex");

    for line_res in lines {
        let line = line_res?;
        if line.trim().is_empty() {
            continue;
        }
        let cols = split_csv_row(&line);
        let iso = cols.get(idx_iso).map_or("", |s| s.trim());
        if iso != target_iso2 {
            continue;
        }
        if let Some(iv) = idx_variant {
            let v = cols.get(iv).map_or("", |s| s.trim());
            if !v.is_empty() && v != "Medium" {
                continue;
            }
        }
        if let Some(is) = idx_sex {
            let s = cols.get(is).map_or("", |s| s.trim());
            if !s.is_empty() && !matches!(s, "Total" | "Both" | "Both sexes") {
                continue;
            }
        }
        let raw_time = cols.get(idx_time).map_or("", |s| s.trim());
        let raw_age = cols.get(idx_age).map_or("", |s| s.trim());
        let raw_qx = cols.get(idx_qx).map_or("", |s| s.trim());

        let year_f = raw_time
            .parse::<f64>()
            .map_err(|_| DataError::InvalidCsvValue {
                field: "Time",
                raw: raw_time.to_string(),
            })?;
        if !year_f.is_finite()
            || year_f.fract() != 0.0
            || !(0.0..=f64::from(u16::MAX)).contains(&year_f)
        {
            return Err(DataError::InvalidCsvValue {
                field: "Time",
                raw: raw_time.to_string(),
            });
        }
        let year = year_f as u16;
        if year < UN_WPP_START_YEAR || year > vintage.reference_year {
            continue;
        }

        let age_f = raw_age
            .parse::<f64>()
            .map_err(|_| DataError::InvalidCsvValue {
                field: "AgeGrpStart",
                raw: raw_age.to_string(),
            })?;
        if !age_f.is_finite() || age_f.fract() != 0.0 || !(0.0..=120.0).contains(&age_f) {
            return Err(DataError::InvalidCsvValue {
                field: "AgeGrpStart",
                raw: raw_age.to_string(),
            });
        }
        let age = age_f as u16;
        if age > 100 {
            continue;
        }

        let qx = raw_qx
            .parse::<f64>()
            .map_err(|_| DataError::InvalidCsvValue {
                field: "qx",
                raw: raw_qx.to_string(),
            })?;
        if !qx.is_finite() || !(0.0..=1.0).contains(&qx) {
            return Err(DataError::Core(CoreError::InvalidRate {
                age: usize::from(age),
                value: qx,
            }));
        }
        qx_map.insert((year, age), qx);
    }

    Ok(())
}

fn brass_backcast_colombia(
    qx_map: &mut HashMap<(u16, u16), f64>,
    iso2: &str,
) -> Result<(), DataError> {
    let mut lx_1950 = Vec::with_capacity(101);
    lx_1950.push(1.0_f64);
    for age in 0_u16..100 {
        let Some(&q) = qx_map.get(&(UN_WPP_START_YEAR, age)) else {
            return Err(DataError::MissingLifeTableCell {
                iso2: iso2.to_string(),
                year: UN_WPP_START_YEAR,
                age,
            });
        };
        let prev = *lx_1950.last().unwrap_or(&1.0);
        lx_1950.push((prev * (1.0 - q)).max(1e-9));
    }

    let life_expectancy =
        |lx: &[f64]| -> f64 { lx.windows(2).map(|w| 0.5 * (w[0] + w[1])).sum::<f64>() };
    let e0_1950 = life_expectancy(&lx_1950);

    let mut anchors = CO_PRE1950_E0_ANCHORS.to_vec();
    anchors.push((UN_WPP_START_YEAR, e0_1950));

    let target_e0 = |yr: u16| -> f64 {
        for w in anchors.windows(2) {
            let (y0, e0) = w[0];
            let (y1, e1) = w[1];
            if yr >= y0 && yr <= y1 {
                let frac = f64::from(yr - y0) / f64::from(y1 - y0);
                return e0 + frac * (e1 - e0);
            }
        }
        anchors[0].1
    };

    let mut ys = Vec::with_capacity(101);
    ys.push(0.0_f64);
    for &p_raw in lx_1950.iter().skip(1) {
        let p = p_raw.clamp(1e-9, 1.0 - 1e-9);
        ys.push(0.5 * ((1.0 - p) / p).ln());
    }

    let shifted_lx = |alpha: f64| -> Vec<f64> {
        let mut out = Vec::with_capacity(101);
        out.push(1.0);
        for &y_std in ys.iter().skip(1) {
            let y = alpha + y_std;
            out.push(1.0 / (1.0 + (2.0 * y).exp()));
        }
        out
    };

    for yr in CO_BACKCAST_MIN_YEAR..UN_WPP_START_YEAR {
        let want = target_e0(yr);
        let mut lo = -1.0_f64;
        let mut hi = 2.0_f64;
        for _ in 0..60 {
            let mid = 0.5 * (lo + hi);
            if life_expectancy(&shifted_lx(mid)) > want {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        let lx = shifted_lx(0.5 * (lo + hi));
        for age in 0_u16..100 {
            let i = usize::from(age);
            let q = (1.0 - lx[i + 1] / lx[i]).clamp(0.0, 1.0);
            qx_map.insert((yr, age), q);
        }
        qx_map.insert((yr, 100), 1.0);
    }

    Ok(())
}

/// Hand-set provisional band half-width as a fraction (`Prob`), pending Task S empirical
/// calibration (blocked on HMD ESP/USA credentials and demographer sign-off).
fn provisional_base_half_width(is_hmd_tier1: bool, birth_year: u16) -> Result<Prob, DataError> {
    let frac = if birth_year < UN_WPP_START_YEAR {
        if birth_year < 1945 { 0.026 } else { 0.020 }
    } else if is_hmd_tier1 {
        0.004
    } else if birth_year < 1975 {
        0.014
    } else {
        0.008
    };
    Prob::new(frac).map_err(DataError::Core)
}

/// Compiles one real country [`CountryPack`] from one or more UN WPP 2024 CSV / `.csv.gz` files.
pub fn build_country_pack_from_wpp_files(
    spec: &CountrySpec,
    files: &[PathBuf],
    vintage: &DatasetVintage,
) -> Result<CountryPack, DataError> {
    if !vintage.is_valid() {
        return Err(DataError::Core(CoreError::InvalidVintage));
    }

    let mut qx_map: HashMap<(u16, u16), f64> = HashMap::new();
    for path in files {
        read_wpp_qx_into(path, &spec.iso2, vintage, &mut qx_map)?;
    }

    let min_birth = if spec.enable_co_pre1950_backcast && spec.iso2 == "CO" {
        brass_backcast_colombia(&mut qx_map, &spec.iso2)?;
        CO_BACKCAST_MIN_YEAR.max(vintage.min_birth_year)
    } else {
        UN_WPP_START_YEAR.max(vintage.min_birth_year)
    };

    let mut cohorts = Vec::new();
    for birth_year in min_birth..=vintage.reference_year {
        let max_age = vintage.reference_year.saturating_sub(birth_year).min(100);
        let mut qx_schedule = Vec::with_capacity(usize::from(max_age));
        for age in 0..max_age {
            let cal_year = birth_year.saturating_add(age);
            let Some(&q) = qx_map.get(&(cal_year, age)) else {
                return Err(DataError::MissingLifeTableCell {
                    iso2: spec.iso2.clone(),
                    year: cal_year,
                    age,
                });
            };
            qx_schedule.push(q);
        }

        let hw = provisional_base_half_width(spec.is_hmd_tier1, birth_year)?;
        let cells = compute_lexis_cohort(
            birth_year,
            &qx_schedule,
            hw,
            vintage,
            Geography::National,
            UN_WPP_START_YEAR,
        )?;

        cohorts.push(CohortCurve {
            birth_year,
            sex: Sex::All,
            birth_data_quality: BirthDataQuality::Unreliable,
            birth_cohort_size: None,
            cells,
        });
    }

    let mut pack_vintage = vintage.clone();
    pack_vintage.min_birth_year = min_birth;

    let proj_start = vintage.estimates_end_year.saturating_add(1);
    let source_note = if spec.enable_co_pre1950_backcast && spec.iso2 == "CO" {
        format!(
            "{} ({UN_WPP_START_YEAR}–{} estimates, {proj_start}–{} Medium projections) + Brass-logit historical backcast ({min_birth}–{}, anchored to LAMBdA / DANE 1938 & 1944).",
            vintage.wpp_vintage,
            vintage.estimates_end_year,
            vintage.reference_year,
            UN_WPP_START_YEAR.saturating_sub(1),
        )
    } else {
        format!(
            "{} ({UN_WPP_START_YEAR}–{} estimates, {proj_start}–{} Medium projections).",
            vintage.wpp_vintage, vintage.estimates_end_year, vintage.reference_year,
        )
    };

    Ok(CountryPack {
        schema_version: PACK_SCHEMA_VERSION,
        iso2: spec.iso2.clone(),
        name_es: spec.name_es.clone(),
        name_pt: spec.name_pt.clone(),
        name_en: spec.name_en.clone(),
        vintage: pack_vintage,
        source_note,
        cohorts,
    })
}

/// Writes a [`CountryPack`] atomically as compact JSON (sibling temp file + rename).
pub fn write_country_pack_atomic(pack: &CountryPack, out_path: &Path) -> Result<(), DataError> {
    if let Some(parent) = out_path.parent() {
        fs::create_dir_all(parent)?;
    }
    let json = serde_json::to_vec(pack)?;
    let pid = std::process::id();
    let tmp_name = format!(
        ".{}.tmp.{pid}",
        out_path
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("pack")
    );
    let tmp_path = out_path.with_file_name(tmp_name);
    {
        let mut f = File::create(&tmp_path)?;
        f.write_all(&json)?;
        f.sync_all()?;
    }
    fs::rename(&tmp_path, out_path)?;
    Ok(())
}
