//! Real-country UN WPP 2024 spike + HMD <= 0.5pp golden accuracy tests (Task 1 TDD).
#![forbid(unsafe_code)]

use std::path::PathBuf;

use survivors_core::lexis::format_survival_display;
use survivors_core::types::{
    BirthDataQuality, DataStatus, DotScale, Geography, PACK_SCHEMA_VERSION, PctPoints,
};
use survivors_core::vintage::DatasetVintage;
use survivors_data::hmd_check::{HmdCohortRow, check_hmd_cohort_accuracy};
use survivors_data::ingest_real::{
    CountrySpec, build_country_pack_from_wpp_files, parse_sources_lock, sha256_file_hex,
};

fn workspace_root() -> PathBuf {
    let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    manifest_dir
        .parent()
        .and_then(|p| p.parent())
        .map(PathBuf::from)
        .unwrap_or(manifest_dir)
}

#[test]
fn real_colombia_wpp2024_slice_matches_verified_checkpoints() {
    let root = workspace_root();
    let fixture = root.join("data/fixtures/wpp2024_co_real_slice.csv.gz");
    assert!(
        fixture.exists(),
        "missing real fixture at {}",
        fixture.display()
    );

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

    let pack = match build_country_pack_from_wpp_files(&spec, &[fixture], &vintage) {
        Ok(p) => p,
        Err(e) => panic!("failed to build real CO pack: {e}"),
    };

    assert_eq!(pack.schema_version, PACK_SCHEMA_VERSION);
    assert_eq!(pack.iso2, "CO");
    // 1935..=2026 inclusive = 92 cohorts
    assert_eq!(pack.cohorts.len(), 92);
    assert!(
        pack.cohorts
            .iter()
            .flat_map(|c| c.cells.iter())
            .all(|cell| cell.geography == Geography::National),
        "national CO curve must never be labeled regional"
    );

    let find_display = |birth_year: u16, age: usize| {
        let coh = pack
            .cohorts
            .iter()
            .find(|c| c.birth_year == birth_year)
            .unwrap_or_else(|| panic!("missing cohort {birth_year}"));
        let cell = coh
            .cells
            .get(age)
            .unwrap_or_else(|| panic!("missing age {age} for cohort {birth_year}"));
        (
            cell.data_status,
            format_survival_display(cell, DotScale::Thousand, None, BirthDataQuality::Unreliable),
        )
    };

    // Verified UN WPP 2024 Colombia checkpoints from prototype/SOURCES.md
    let (status_1950_76, d_1950_76) = find_display(1950, 76);
    assert_eq!(status_1950_76, DataStatus::Projection);
    assert_eq!(d_1950_76.per_n_mid, 493);
    assert_eq!(d_1950_76.per_n_low, 476);
    assert_eq!(d_1950_76.per_n_high, 510);

    let (_, d_1950_5) = find_display(1950, 5);
    assert_eq!(d_1950_5.per_n_mid, 813);

    let (_, d_1990_36) = find_display(1990, 36);
    assert_eq!(d_1990_36.per_n_mid, 930);
    assert_eq!(d_1990_36.per_n_low, 919);
    assert_eq!(d_1990_36.per_n_high, 941);

    let (_, d_1990_5) = find_display(1990, 5);
    assert_eq!(d_1990_5.per_n_mid, 965);

    // Verified Colombia pre-1950 Brass-logit backcast checkpoint (born 1935, age 91 in 2026)
    let (status_1935_0, _) = find_display(1935, 0);
    assert_eq!(status_1935_0, DataStatus::Backcast);
    let (_, d_1935_91) = find_display(1935, 91);
    assert_eq!(d_1935_91.per_n_mid, 63);
    assert_eq!(d_1935_91.per_n_low, 34);
    assert_eq!(d_1935_91.per_n_high, 92);

    // Pinned provenance requirements.
    let (status_1949_age1, _) = find_display(1949, 1);
    assert_eq!(status_1949_age1, DataStatus::Backcast);
    let (status_2023_age1, _) = find_display(2023, 1);
    assert_eq!(status_2023_age1, DataStatus::ModelEstimate);
    let (status_2023_age2, _) = find_display(2023, 2);
    assert_eq!(status_2023_age2, DataStatus::Projection);
    let (status_2022_age3, _) = find_display(2022, 3);
    assert_eq!(status_2022_age3, DataStatus::Projection);
}

#[test]
fn hmd_cohort_check_enforces_half_percentage_point_threshold() {
    let root = workspace_root();
    let fixture = root.join("data/fixtures/wpp2024_co_real_slice.csv.gz");
    let vintage = DatasetVintage {
        wpp_vintage: "UN WPP 2024".to_string(),
        estimates_end_year: 2023,
        reference_year: 2026,
        min_birth_year: 1950,
    };
    let spec = CountrySpec {
        iso2: "CO".to_string(),
        name_es: "Colombia".to_string(),
        name_pt: "Colômbia".to_string(),
        name_en: "Colombia".to_string(),
        is_hmd_tier1: true,
        enable_co_pre1950_backcast: false,
    };
    let pack = match build_country_pack_from_wpp_files(&spec, &[fixture], &vintage) {
        Ok(p) => p,
        Err(e) => panic!("build failed: {e}"),
    };
    let coh_1950 = pack
        .cohorts
        .iter()
        .find(|c| c.birth_year == 1950)
        .unwrap_or_else(|| panic!("missing 1950 cohort"));

    let threshold = match PctPoints::new(0.5) {
        Ok(v) => v,
        Err(e) => panic!("invalid threshold: {e}"),
    };
    let last_age = u16::try_from(coh_1950.cells.len().saturating_sub(1)).unwrap_or(u16::MAX);

    // Within 0.2 pp passes the pre-registered <= 0.5 pp HMD bar across full declared span
    let passing_hmd: Vec<HmdCohortRow> = coh_1950
        .cells
        .iter()
        .enumerate()
        .map(|(age, cell)| HmdCohortRow {
            age: age as u16,
            lx_per_100k: (f64::from(cell.s_mid) * 100_000.0 + 200.0).clamp(0.0, 100_000.0),
        })
        .collect();
    let pass_res = check_hmd_cohort_accuracy(coh_1950, &passing_hmd, threshold, 0..=last_age);
    assert!(pass_res.passed);
    assert_eq!(pass_res.compared_ages, coh_1950.cells.len());
    assert!(pass_res.max_abs_error_pp.is_some_and(|e| e.as_f64() <= 0.5));

    // Deviation of 1.5 pp must FAIL CLOSED
    let mut failing_hmd = passing_hmd;
    failing_hmd[50].lx_per_100k = (failing_hmd[50].lx_per_100k - 1_500.0).max(0.0);
    let fail_res = check_hmd_cohort_accuracy(coh_1950, &failing_hmd, threshold, 0..=last_age);
    assert!(!fail_res.passed);
    assert!(fail_res.max_abs_error_pp.is_some_and(|e| e.as_f64() > 0.5));
}

#[test]
fn sources_lock_parses_and_sha256_is_deterministic() {
    let root = workspace_root();
    let lock_path = root.join("sources.lock.json");
    let lock = match parse_sources_lock(&lock_path) {
        Ok(l) => l,
        Err(e) => panic!("failed to parse sources.lock.json: {e}"),
    };
    assert_eq!(lock.vintage.wpp_vintage, "UN WPP 2024");
    assert_eq!(lock.sources.len(), 2);
    assert_eq!(lock.sources[0].sha256.len(), 64);

    let fixture = root.join("data/fixtures/wpp2024_co_real_slice.csv.gz");
    let h1 = match sha256_file_hex(&fixture) {
        Ok(h) => h,
        Err(e) => panic!("sha256 failed: {e}"),
    };
    let h2 = match sha256_file_hex(&fixture) {
        Ok(h) => h,
        Err(e) => panic!("sha256 failed: {e}"),
    };
    assert_eq!(h1.len(), 64);
    assert_eq!(h1, h2);
}

#[test]
fn parse_sources_lock_rejects_empty_sources_or_invalid_sha256_or_non_https() {
    let tmp = std::env::temp_dir().join(format!("survivors_bad_lock_{}.json", std::process::id()));

    let bad_payloads = [
        // empty sources array
        r#"{"schema_version":1,"updated_utc":"2026-12-16","vintage":{"wpp_vintage":"UN WPP 2024","estimates_end_year":2023,"reference_year":2026,"min_birth_year":1950},"sources":[]}"#,
        // invalid sha256 ("todo")
        r#"{"schema_version":1,"updated_utc":"2026-12-16","vintage":{"wpp_vintage":"UN WPP 2024","estimates_end_year":2023,"reference_year":2026,"min_birth_year":1950},"sources":[{"id":"x","publisher":"UN","vintage":"2024","url":"https://example.org/a.gz","retrieved_date":"2026-12-16","bytes":100,"sha256":"todo","license":"MIT"}]}"#,
        // non-https url
        r#"{"schema_version":1,"updated_utc":"2026-12-16","vintage":{"wpp_vintage":"UN WPP 2024","estimates_end_year":2023,"reference_year":2026,"min_birth_year":1950},"sources":[{"id":"x","publisher":"UN","vintage":"2024","url":"http://example.org/a.gz","retrieved_date":"2026-12-16","bytes":100,"sha256":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","license":"MIT"}]}"#,
        // zero bytes
        r#"{"schema_version":1,"updated_utc":"2026-12-16","vintage":{"wpp_vintage":"UN WPP 2024","estimates_end_year":2023,"reference_year":2026,"min_birth_year":1950},"sources":[{"id":"x","publisher":"UN","vintage":"2024","url":"https://example.org/a.gz","retrieved_date":"2026-12-16","bytes":0,"sha256":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","license":"MIT"}]}"#,
    ];

    for payload in bad_payloads {
        let _ = std::fs::write(&tmp, payload);
        assert!(
            parse_sources_lock(&tmp).is_err(),
            "expected invalid lockfile to fail closed: {payload}"
        );
    }
    let _ = std::fs::remove_file(&tmp);
}

#[test]
fn ingest_fails_closed_on_corrupt_qx_or_fractional_year_and_formats_vintage_in_source_note() {
    let tmp =
        std::env::temp_dir().join(format!("survivors_corrupt_wpp_{}.csv", std::process::id()));
    let vintage = DatasetVintage {
        wpp_vintage: "UN WPP 2027".to_string(),
        estimates_end_year: 2025,
        reference_year: 2027,
        min_birth_year: 1950,
    };
    let spec = CountrySpec {
        iso2: "CO".to_string(),
        name_es: "Colombia".to_string(),
        name_pt: "Colômbia".to_string(),
        name_en: "Colombia".to_string(),
        is_hmd_tier1: false,
        enable_co_pre1950_backcast: false,
    };

    // Corrupt qx = NaN must return Err instead of silently skipping
    let _ = std::fs::write(&tmp, "ISO2_code,Time,AgeGrpStart,qx\nCO,2025,0,NaN\n");
    assert!(
        build_country_pack_from_wpp_files(&spec, std::slice::from_ref(&tmp), &vintage).is_err()
    );

    // Corrupt qx > 1.0 must return Err
    let _ = std::fs::write(&tmp, "ISO2_code,Time,AgeGrpStart,qx\nCO,2025,0,1.25\n");
    assert!(
        build_country_pack_from_wpp_files(&spec, std::slice::from_ref(&tmp), &vintage).is_err()
    );

    // Fractional year 2025.5 must return Err
    let _ = std::fs::write(&tmp, "ISO2_code,Time,AgeGrpStart,qx\nCO,2025.5,0,0.01\n");
    assert!(
        build_country_pack_from_wpp_files(&spec, std::slice::from_ref(&tmp), &vintage).is_err()
    );

    let _ = std::fs::remove_file(&tmp);

    // Also verify source_note reflects custom vintage dynamically (not hardcoded "UN WPP 2024")
    let root = workspace_root();
    let fixture = root.join("data/fixtures/wpp2024_co_real_slice.csv.gz");
    let custom_vintage = DatasetVintage {
        wpp_vintage: "UN WPP Custom".to_string(),
        estimates_end_year: 2022,
        reference_year: 2025,
        min_birth_year: 1950,
    };
    let pack = match build_country_pack_from_wpp_files(&spec, &[fixture], &custom_vintage) {
        Ok(p) => p,
        Err(e) => panic!("expected build ok: {e}"),
    };
    assert!(pack.source_note.contains("UN WPP Custom"));
    assert!(pack.source_note.contains("2022"));
    assert!(pack.source_note.contains("2025"));
    assert!(!pack.source_note.contains("WPP 2024"));
}
