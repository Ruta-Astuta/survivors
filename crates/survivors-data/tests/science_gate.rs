//! Task S science-gate tests: HMD Lexis-triangle reference, full-span HMD checker,
//! deterministic pack regeneration, and provenance pins.
#![forbid(unsafe_code)]

use std::path::PathBuf;

use survivors_core::types::{CountryPack, DataStatus, Geography, PACK_SCHEMA_VERSION, PctPoints};
use survivors_core::vintage::DatasetVintage;
use survivors_data::hmd_check::{HmdCohortRow, check_hmd_cohort_accuracy};
use survivors_data::hmd_reference::{
    HmdLexisCell, LexisTriangle, hmd_reference_cohort, hmd_reference_cohorts,
};
use survivors_data::ingest_real::{CountrySpec, DataError, build_country_pack_from_wpp_files};

fn workspace_root() -> PathBuf {
    let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    manifest_dir
        .parent()
        .and_then(|p| p.parent())
        .map(PathBuf::from)
        .unwrap_or(manifest_dir)
}

fn synthetic_vintage() -> DatasetVintage {
    DatasetVintage {
        wpp_vintage: "HMD-Synthetic".to_string(),
        estimates_end_year: 1953,
        reference_year: 1954,
        min_birth_year: 1950,
    }
}

fn synthetic_triangles() -> Vec<HmdLexisCell> {
    let mut cells = Vec::new();
    for calendar_year in 1950..=1954_u16 {
        for age in 0..=10_u16 {
            for triangle in [LexisTriangle::Upper, LexisTriangle::Lower] {
                cells.push(HmdLexisCell {
                    age,
                    calendar_year,
                    triangle,
                    deaths: 40.0,
                    exposure: 1_000.0,
                });
            }
        }
    }
    cells
}

fn threshold(value: f64) -> PctPoints {
    match PctPoints::new(value) {
        Ok(v) => v,
        Err(e) => panic!("invalid threshold {value}: {e}"),
    }
}

#[test]
fn hmd_reference_covers_every_cohort_from_min_birth_year() {
    let vintage = synthetic_vintage();
    let observations = synthetic_triangles();
    let cohorts = match hmd_reference_cohorts(&observations, &vintage) {
        Ok(c) => c,
        Err(e) => panic!("reference build failed: {e}"),
    };
    assert_eq!(cohorts.len(), 5);
    assert_eq!(cohorts[0].birth_year, vintage.min_birth_year);
    assert_eq!(
        cohorts.iter().map(|c| c.birth_year).collect::<Vec<_>>(),
        vec![1950, 1951, 1952, 1953, 1954]
    );

    // q = (40 + 40) / ((1000 + 1000) + 0.5 * (40 + 40)) = 80 / 2040.
    let expected_q = 80.0 / 2040.0;
    for cohort in &cohorts {
        let max_age = vintage.reference_year - cohort.birth_year;
        assert_eq!(cohort.cells.len(), usize::from(max_age) + 1);
        assert_eq!(cohort.cells[0].s_mid, 1.0);
        let expected_age1 = (1.0 - expected_q) as f32;
        if max_age >= 1 {
            assert!((cohort.cells[1].s_mid - expected_age1).abs() < 1e-6);
        }
        for w in cohort.cells.windows(2) {
            assert!(w[1].s_mid <= w[0].s_mid + 1e-6);
        }
        for cell in &cohort.cells {
            assert_eq!(cell.s_low, cell.s_mid);
            assert_eq!(cell.s_high, cell.s_mid);
            assert_eq!(cell.geography, Geography::National);
            assert_eq!(cell.data_status, DataStatus::Registered);
        }
    }

    let single = match hmd_reference_cohort(1950, &observations, &vintage) {
        Ok(c) => c,
        Err(e) => panic!("single reference cohort failed: {e}"),
    };
    assert_eq!(single, cohorts[0]);

    // Missing triangle cells fail closed (never silently skip an age).
    let mut missing = observations.clone();
    missing.retain(|cell| {
        !(cell.age == 1 && cell.calendar_year == 1951 && cell.triangle == LexisTriangle::Upper)
    });
    assert!(matches!(
        hmd_reference_cohort(1950, &missing, &vintage),
        Err(DataError::MissingHmdTriangleCell {
            birth_year: 1950,
            age: 1,
            calendar_year: 1951
        })
    ));

    let mut bad_exposure = observations.clone();
    if let Some(first) = bad_exposure.first_mut() {
        first.exposure = 0.0;
    }
    assert!(matches!(
        hmd_reference_cohort(1950, &bad_exposure, &vintage),
        Err(DataError::InvalidHmdTriangleValue { .. })
    ));

    let mut duplicate = observations.clone();
    if let Some(first) = observations.first().copied() {
        duplicate.push(first);
    }
    assert!(matches!(
        hmd_reference_cohort(1950, &duplicate, &vintage),
        Err(DataError::DuplicateHmdTriangleCell { .. })
    ));

    assert!(hmd_reference_cohort(1949, &observations, &vintage).is_err());
    assert!(hmd_reference_cohort(1955, &observations, &vintage).is_err());
}

#[test]
fn hmd_check_requires_full_declared_age_span() {
    let vintage = synthetic_vintage();
    let observations = synthetic_triangles();
    let cohort = match hmd_reference_cohort(1950, &observations, &vintage) {
        Ok(c) => c,
        Err(e) => panic!("reference failed: {e}"),
    };
    let full_rows: Vec<HmdCohortRow> = cohort
        .cells
        .iter()
        .enumerate()
        .map(|(age, cell)| HmdCohortRow {
            age: age as u16,
            lx_per_100k: f64::from(cell.s_mid) * 100_000.0,
        })
        .collect();
    let bar = threshold(0.5);

    let full = check_hmd_cohort_accuracy(&cohort, &full_rows, bar, 0..=4);
    assert!(full.passed);
    assert_eq!(full.compared_ages, 5);
    assert!(full.max_abs_error_pp.is_some_and(|e| e.as_f64() < 1e-9));

    // A single overlapping age must NOT pass a wider declared span.
    let single_row = vec![full_rows[0]];
    let single = check_hmd_cohort_accuracy(&cohort, &single_row, bar, 0..=4);
    assert!(!single.passed);
    assert!(single.max_abs_error_pp.is_none());
    assert!(single.compared_ages < 5);

    // Declared span beyond available HMD rows fails closed.
    let missing_row = check_hmd_cohort_accuracy(&cohort, &full_rows, bar, 0..=5);
    assert!(!missing_row.passed);
    assert!(missing_row.max_abs_error_pp.is_none());

    // Declared span beyond computed curve fails closed even with one age present.
    let mut truncated = cohort.clone();
    truncated.cells.truncate(1);
    let truncated_res = check_hmd_cohort_accuracy(&truncated, &full_rows, bar, 0..=4);
    assert!(!truncated_res.passed);
    assert!(truncated_res.max_abs_error_pp.is_none());

    // Inverted or duplicate ages fail closed.
    let inverted = check_hmd_cohort_accuracy(
        &cohort,
        &full_rows,
        bar,
        core::ops::RangeInclusive::new(3_u16, 1_u16),
    );
    assert!(!inverted.passed);
    let mut duplicate_rows = full_rows.clone();
    if let Some(row) = full_rows.get(2).copied() {
        duplicate_rows.push(row);
    }
    let duplicate = check_hmd_cohort_accuracy(&cohort, &duplicate_rows, bar, 0..=4);
    assert!(!duplicate.passed);

    // 0.4 pp deviation passes the 0.5 pp bar but fails a tighter 0.3 pp bar.
    let mut within_bar = full_rows.clone();
    if let Some(row) = within_bar.get_mut(2) {
        row.lx_per_100k = (row.lx_per_100k - 400.0).max(0.0);
    }
    let at_bar = check_hmd_cohort_accuracy(&cohort, &within_bar, bar, 0..=4);
    assert!(at_bar.passed);
    assert!(
        at_bar
            .max_abs_error_pp
            .is_some_and(|e| (e.as_f64() - 0.4).abs() < 1e-6)
    );
    let below_bar = check_hmd_cohort_accuracy(&cohort, &within_bar, threshold(0.3), 0..=4);
    assert!(!below_bar.passed);

    // 0.6 pp deviation fails the pre-registered <= 0.5 pp bar.
    let mut over_bar = full_rows.clone();
    if let Some(row) = over_bar.get_mut(2) {
        row.lx_per_100k = (row.lx_per_100k - 600.0).max(0.0);
    }
    let over = check_hmd_cohort_accuracy(&cohort, &over_bar, bar, 0..=4);
    assert!(!over.passed);
}

#[test]
fn pack_regeneration_is_deterministic_and_matches_committed_co_pack() {
    let root = workspace_root();
    let fixture = root.join("data/fixtures/wpp2024_co_real_slice.csv.gz");
    let vintage = DatasetVintage {
        wpp_vintage: "UN WPP 2024".to_string(),
        estimates_end_year: 2023,
        reference_year: 2026,
        min_birth_year: 1935,
    };
    let spec = CountrySpec {
        iso2: "CO".to_string(),
        name_es: "Colombia".to_string(),
        name_pt: "Colômbia".to_string(),
        name_en: "Colombia".to_string(),
        is_hmd_tier1: false,
        enable_co_pre1950_backcast: true,
    };
    let first =
        match build_country_pack_from_wpp_files(&spec, std::slice::from_ref(&fixture), &vintage) {
            Ok(p) => p,
            Err(e) => panic!("first build failed: {e}"),
        };
    let second =
        match build_country_pack_from_wpp_files(&spec, std::slice::from_ref(&fixture), &vintage) {
            Ok(p) => p,
            Err(e) => panic!("second build failed: {e}"),
        };
    assert_eq!(first, second);
    assert_eq!(first.schema_version, PACK_SCHEMA_VERSION);

    let committed_path = root.join("crates/survivors-web/packs/CO.json");
    let committed_text = match std::fs::read_to_string(&committed_path) {
        Ok(t) => t,
        Err(e) => panic!("cannot read committed pack: {e}"),
    };
    let committed: CountryPack = match serde_json::from_str(&committed_text) {
        Ok(p) => p,
        Err(e) => panic!("cannot parse committed pack: {e}"),
    };
    assert_eq!(first, committed);
    assert!(
        committed
            .cohorts
            .iter()
            .flat_map(|c| c.cells.iter())
            .all(|cell| cell.geography == Geography::National)
    );
}
