//! Real-country UN WPP 2024 spike + HMD <= 0.5pp golden accuracy tests (Task 1 TDD).
#![forbid(unsafe_code)]

use std::path::PathBuf;

use survivors_core::lexis::format_survival_display;
use survivors_core::types::{BirthDataQuality, CellSource, DotScale};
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

    assert_eq!(pack.iso2, "CO");
    // 1935..=2026 inclusive = 92 cohorts
    assert_eq!(pack.cohorts.len(), 92);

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
            cell.source,
            format_survival_display(cell, DotScale::Thousand, None, BirthDataQuality::Unreliable),
        )
    };

    // Verified UN WPP 2024 Colombia checkpoints from prototype/SOURCES.md
    let (src_1950_76, d_1950_76) = find_display(1950, 76);
    assert_eq!(src_1950_76, CellSource::UnProjection);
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
    let (src_1935_0, _) = find_display(1935, 0);
    assert_eq!(src_1935_0, CellSource::ModeledBackcast);
    let (_, d_1935_91) = find_display(1935, 91);
    assert_eq!(d_1935_91.per_n_mid, 63);
    assert_eq!(d_1935_91.per_n_low, 34);
    assert_eq!(d_1935_91.per_n_high, 92);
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

    // Within 0.2 pp passes the pre-registered <= 0.5 pp HMD bar
    let passing_hmd: Vec<HmdCohortRow> = coh_1950
        .cells
        .iter()
        .enumerate()
        .map(|(age, cell)| HmdCohortRow {
            age: age as u16,
            lx_per_100k: (f64::from(cell.s_mid) * 100_000.0 + 200.0).clamp(0.0, 100_000.0),
        })
        .collect();
    let pass_res = check_hmd_cohort_accuracy(coh_1950, &passing_hmd, 0.5);
    assert!(pass_res.passed);
    assert!(pass_res.max_abs_error_pp <= 0.5);

    // Deviation of 1.2 pp must FAIL CLOSED
    let mut failing_hmd = passing_hmd;
    failing_hmd[50].lx_per_100k = (failing_hmd[50].lx_per_100k - 1_500.0).max(0.0);
    let fail_res = check_hmd_cohort_accuracy(coh_1950, &failing_hmd, 0.5);
    assert!(!fail_res.passed);
    assert!(fail_res.max_abs_error_pp > 0.5);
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
