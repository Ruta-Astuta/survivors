//! Pinned domain invariant & property tests for `survivors-core` (Task 1 TDD).
#![forbid(unsafe_code)]

use proptest::prelude::*;
use survivors_core::crowd::{DotKind, build_crowd_frame};
use survivors_core::i18n::{
    data_as_of_label, format_int_locale, format_provenance_label, format_scrub_readout,
    provisional_band_note,
};
use survivors_core::lexis::{
    RateScenarios, compute_lexis_cohort, compute_lexis_cohort_scenarios, format_survival_display,
};
use survivors_core::monitor::{GuessCalibration, MonitorEvent, TabKind, ThemeMode, WidgetKind};
use survivors_core::notables::{ApprovedNotablePeer, NotableStatus, filter_cohort_notables};
use survivors_core::route::{Lang, Route, parse_route};
use survivors_core::types::{
    BirthDataQuality, CoreError, DataStatus, DotScale, Geography, PctPoints, Prob, SurvivalCell,
};
use survivors_core::vintage::DatasetVintage;

fn sample_vintage() -> DatasetVintage {
    DatasetVintage {
        wpp_vintage: "UN WPP 2024".to_string(),
        estimates_end_year: 2023,
        reference_year: 2026,
        min_birth_year: 1935,
    }
}

fn prob(value: f64) -> Prob {
    match Prob::new(value) {
        Ok(p) => p,
        Err(e) => panic!("test probability {value} invalid: {e}"),
    }
}

fn pct(value: f64) -> PctPoints {
    match PctPoints::new(value) {
        Ok(p) => p,
        Err(e) => panic!("test percentage points {value} invalid: {e}"),
    }
}

#[test]
fn lexis_cohort_is_monotonic_and_tags_projection_from_vintage() {
    let vintage = DatasetVintage {
        wpp_vintage: "WPP-Test".to_string(),
        estimates_end_year: 2021,
        reference_year: 2024,
        min_birth_year: 1950,
    };
    // Rate q(k, c+k) comes from calendar year c+k: birth 2019 rates are 2019..2023.
    let qx = vec![0.02, 0.005, 0.004, 0.003, 0.002];
    let cells = match compute_lexis_cohort(
        2019,
        &qx,
        prob(0.01),
        &vintage,
        Geography::RegionalDirect,
        1950,
    ) {
        Ok(c) => c,
        Err(e) => panic!("expected valid cohort, got {e}"),
    };
    assert_eq!(cells.len(), 6);
    assert!((cells[0].s_mid - 1.0).abs() < 1e-6);
    for w in cells.windows(2) {
        assert!(w[1].s_mid <= w[0].s_mid + 1e-6);
        assert!(w[0].s_low <= w[0].s_mid && w[0].s_mid <= w[0].s_high);
    }
    assert_eq!(cells[0].geography, Geography::RegionalDirect);
    assert_eq!(cells[0].data_status, DataStatus::ModelEstimate);
    // Cell at age 3 uses rate years 2019..=2021 (all <= estimates_end_year=2021).
    assert_eq!(cells[2].data_status, DataStatus::ModelEstimate);
    assert_eq!(cells[3].data_status, DataStatus::ModelEstimate);
    // Cell at age 4 uses rate year 2022 (first projection year).
    assert_eq!(cells[4].data_status, DataStatus::Projection);
    assert_eq!(cells[5].data_status, DataStatus::Projection);
}

#[test]
fn lexis_cohort_carries_weakest_backcast_status_along_history() {
    let vintage = sample_vintage();
    let qx = vec![0.05; 15]; // 1945 -> 1960
    let cells =
        match compute_lexis_cohort(1945, &qx, prob(0.02), &vintage, Geography::National, 1950) {
            Ok(c) => c,
            Err(e) => panic!("expected valid cohort, got {e}"),
        };
    assert_eq!(cells[0].data_status, DataStatus::Backcast); // 1945
    assert_eq!(cells[4].data_status, DataStatus::Backcast); // rate years 1945..=1948
    // Rate year 1950 enters at age 6, but the weakest status along history stays Backcast.
    assert_eq!(cells[6].data_status, DataStatus::Backcast);
    assert_eq!(cells[15].data_status, DataStatus::Backcast);
    assert!(cells.iter().all(|c| c.geography == Geography::National));

    let all_estimates = match compute_lexis_cohort(
        1950,
        &[0.01; 5],
        prob(0.02),
        &vintage,
        Geography::National,
        1950,
    ) {
        Ok(c) => c,
        Err(e) => panic!("expected valid cohort, got {e}"),
    };
    assert!(
        all_estimates
            .iter()
            .all(|c| c.data_status == DataStatus::ModelEstimate)
    );
}

#[test]
fn lexis_cohort_rejects_non_finite_or_out_of_range_qx_fail_closed() {
    let vintage = sample_vintage();
    assert!(matches!(
        compute_lexis_cohort(
            2020,
            &[f64::NAN],
            prob(0.01),
            &vintage,
            Geography::National,
            1950
        ),
        Err(CoreError::InvalidRate { .. })
    ));
    assert!(matches!(
        compute_lexis_cohort(
            2020,
            &[f64::INFINITY],
            prob(0.01),
            &vintage,
            Geography::National,
            1950
        ),
        Err(CoreError::InvalidRate { .. })
    ));
    assert!(matches!(
        compute_lexis_cohort(
            2020,
            &[-0.001],
            prob(0.01),
            &vintage,
            Geography::National,
            1950
        ),
        Err(CoreError::InvalidRate { .. })
    ));
    assert!(matches!(
        compute_lexis_cohort(
            2020,
            &[1.01],
            prob(0.01),
            &vintage,
            Geography::National,
            1950
        ),
        Err(CoreError::InvalidRate { .. })
    ));
    assert!(matches!(
        Prob::new(f64::NAN),
        Err(CoreError::InvalidProb { .. })
    ));
    assert!(matches!(
        Prob::new(-0.001),
        Err(CoreError::InvalidProb { .. })
    ));
    assert!(matches!(
        Prob::new(1.01),
        Err(CoreError::InvalidProb { .. })
    ));
}

#[test]
fn prob_and_pct_points_validate_fail_closed_and_serialize_as_numbers() {
    let p = prob(0.014);
    assert!((p.as_f64() - 0.014).abs() < 1e-12);
    assert_eq!(prob(0.0), Prob::ZERO);
    assert!(Prob::new(f64::INFINITY).is_err());

    let pp = pct(0.5);
    assert!((pp.as_f64() - 0.5).abs() < 1e-12);
    assert_eq!(pct(0.0), PctPoints::ZERO);
    assert!(matches!(
        PctPoints::new(-0.1),
        Err(CoreError::InvalidPctPoints { .. })
    ));
    assert!(matches!(
        PctPoints::new(f64::NAN),
        Err(CoreError::InvalidPctPoints { .. })
    ));

    // 0.493 vs 0.488 is 0.5 percentage points, not 0.005.
    let diff = prob(0.493).abs_diff_pct_points(prob(0.488));
    assert!((diff.as_f64() - 0.5).abs() < 1e-9);

    assert_eq!(serde_json::to_string(&p).unwrap_or_default(), "0.014");
    assert_eq!(serde_json::to_string(&pp).unwrap_or_default(), "0.5");
    assert!(serde_json::from_str::<Prob>("1.5").is_err());
    assert!(serde_json::from_str::<PctPoints>("-0.1").is_err());
    assert_eq!(
        serde_json::from_str::<Prob>("0.25").unwrap_or(Prob::ZERO),
        prob(0.25)
    );
    assert_eq!(
        serde_json::from_str::<PctPoints>("0.5").unwrap_or(PctPoints::ZERO),
        pct(0.5)
    );
}

#[test]
fn data_status_weakest_ordering_is_documented_and_strict() {
    use DataStatus::{Backcast, ModelEstimate, Projection, Registered};
    assert!(Registered.strength() > ModelEstimate.strength());
    assert!(ModelEstimate.strength() > Backcast.strength());
    assert!(Backcast.strength() > Projection.strength());
    assert_eq!(Registered.weakest(ModelEstimate), ModelEstimate);
    assert_eq!(ModelEstimate.weakest(Backcast), Backcast);
    assert_eq!(Backcast.weakest(Projection), Projection);
    assert_eq!(Registered.weakest(Projection), Projection);
    assert_eq!(Backcast.weakest(Backcast), Backcast);
}

#[test]
fn provenance_tags_each_rate_by_its_own_year() {
    let vintage = sample_vintage(); // estimates_end_year = 2023, min_birth_year = 1935

    // Colombian 1949 cohort: age 1 uses the 1949 rate (calendar year c + k), which is Backcast.
    let cells_1949 = match compute_lexis_cohort(
        1949,
        &[0.13, 0.03, 0.02],
        prob(0.02),
        &vintage,
        Geography::National,
        1950,
    ) {
        Ok(c) => c,
        Err(e) => panic!("expected valid cohort, got {e}"),
    };
    assert_eq!(cells_1949[1].data_status, DataStatus::Backcast);
    assert_eq!(cells_1949[2].data_status, DataStatus::Backcast);
    assert_eq!(cells_1949[3].data_status, DataStatus::Backcast);

    // 2023 cohort: age 1 uses 2023 rate (ModelEstimate); age 2 uses 2024 rate (Projection).
    let cells_2023 = match compute_lexis_cohort(
        2023,
        &[0.01, 0.01, 0.01],
        prob(0.008),
        &vintage,
        Geography::National,
        1950,
    ) {
        Ok(c) => c,
        Err(e) => panic!("expected valid cohort, got {e}"),
    };
    assert_eq!(cells_2023[1].data_status, DataStatus::ModelEstimate);
    assert_eq!(cells_2023[2].data_status, DataStatus::Projection);
    assert_eq!(cells_2023[3].data_status, DataStatus::Projection);

    // 2022 cohort: age 3 uses rates 2022, 2023, 2024 -> first projection at age 3, not age 2.
    let cells_2022 = match compute_lexis_cohort(
        2022,
        &[0.01, 0.01, 0.01],
        prob(0.008),
        &vintage,
        Geography::National,
        1950,
    ) {
        Ok(c) => c,
        Err(e) => panic!("expected valid cohort, got {e}"),
    };
    assert_eq!(cells_2022[2].data_status, DataStatus::ModelEstimate);
    assert_eq!(cells_2022[3].data_status, DataStatus::Projection);
}

#[test]
fn national_curve_never_labeled_regional() {
    let vintage = sample_vintage();
    let cells = match compute_lexis_cohort(
        1980,
        &[0.01; 10],
        prob(0.008),
        &vintage,
        Geography::National,
        1950,
    ) {
        Ok(c) => c,
        Err(e) => panic!("expected valid cohort, got {e}"),
    };
    assert!(!cells.is_empty());
    assert!(cells.iter().all(|c| c.geography == Geography::National));
    assert!(
        cells
            .iter()
            .all(|c| c.geography != Geography::RegionalDirect
                && c.geography != Geography::RegionalScaled)
    );
    assert_eq!(
        format_provenance_label(Lang::En, Geography::National, DataStatus::Backcast),
        "National · backcast"
    );
    assert!(provisional_band_note(Lang::Es).contains("provisional"));
}

#[test]
fn scenario_bands_keep_losses_and_gaps_consistent() {
    let vintage = sample_vintage();
    let n = 10_usize;
    let scenarios = RateScenarios {
        low: vec![0.01; n],
        mid: vec![0.02; n],
        high: vec![0.03; n],
    };
    let cells =
        match compute_lexis_cohort_scenarios(1990, &scenarios, &vintage, Geography::National, 1950)
        {
            Ok(c) => c,
            Err(e) => panic!("expected valid scenarios, got {e}"),
        };
    assert_eq!(cells.len(), n + 1);

    // Each bound column is one complete scenario: s_low <- high q, s_mid <- mid q, s_high <- low q.
    for (age, cell) in cells.iter().enumerate() {
        let k = age as i32;
        let low_mortality = 0.99_f64.powi(k) as f32;
        let mid = 0.98_f64.powi(k) as f32;
        let high_mortality = 0.97_f64.powi(k) as f32;
        assert!((cell.s_high - low_mortality).abs() < 1e-5);
        assert!((cell.s_mid - mid).abs() < 1e-5);
        assert!((cell.s_low - high_mortality).abs() < 1e-5);
        assert!(cell.s_low <= cell.s_mid && cell.s_mid <= cell.s_high);
    }
    assert!(
        cells
            .iter()
            .all(|c| c.data_status == DataStatus::ModelEstimate
                && c.geography == Geography::National)
    );

    // Band losses telescope exactly within each scenario and order low <= mid <= high (mortality).
    let (from_age, to_age) = (2_usize, 7_usize);
    let loss_low_mortality = f64::from(cells[from_age].s_high) - f64::from(cells[to_age].s_high);
    let loss_mid = f64::from(cells[from_age].s_mid) - f64::from(cells[to_age].s_mid);
    let loss_high_mortality = f64::from(cells[from_age].s_low) - f64::from(cells[to_age].s_low);
    assert!(loss_low_mortality <= loss_mid + 1e-6);
    assert!(loss_mid <= loss_high_mortality + 1e-6);
    for col in [
        |c: &SurvivalCell| f64::from(c.s_low),
        |c: &SurvivalCell| f64::from(c.s_mid),
        |c: &SurvivalCell| f64::from(c.s_high),
    ] {
        let summed: f64 = (from_age..to_age)
            .map(|age| col(&cells[age]) - col(&cells[age + 1]))
            .sum();
        let span = col(&cells[from_age]) - col(&cells[to_age]);
        assert!((summed - span).abs() < 1e-6);
    }

    // Cross-cohort gap within one scenario stays consistent with per-age losses.
    let mut next = scenarios.clone();
    next.low.iter_mut().for_each(|q| *q += 0.001);
    next.mid.iter_mut().for_each(|q| *q += 0.001);
    next.high.iter_mut().for_each(|q| *q += 0.001);
    let cells_1991 =
        match compute_lexis_cohort_scenarios(1991, &next, &vintage, Geography::National, 1950) {
            Ok(c) => c,
            Err(e) => panic!("expected valid scenarios, got {e}"),
        };
    let gap_at_5 = f64::from(cells[5].s_mid) - f64::from(cells_1991[5].s_mid);
    let summed_gap: f64 = (1..=5)
        .map(|age| {
            (f64::from(cells[age].s_mid) - f64::from(cells[age - 1].s_mid))
                - (f64::from(cells_1991[age].s_mid) - f64::from(cells_1991[age - 1].s_mid))
        })
        .sum();
    assert!((gap_at_5 - summed_gap).abs() < 1e-5);

    // Crossed or malformed scenarios fail closed.
    let crossed = RateScenarios {
        low: vec![0.03, 0.01],
        mid: vec![0.02, 0.01],
        high: vec![0.04, 0.03],
    };
    assert!(matches!(
        compute_lexis_cohort_scenarios(1990, &crossed, &vintage, Geography::National, 1950),
        Err(CoreError::InvalidScenario { age: 0, .. })
    ));
    let mismatched = RateScenarios {
        low: vec![0.01],
        mid: vec![0.01, 0.01],
        high: vec![0.01],
    };
    assert!(matches!(
        compute_lexis_cohort_scenarios(1990, &mismatched, &vintage, Geography::National, 1950),
        Err(CoreError::InvalidScenario { .. })
    ));
    let bad_rate = RateScenarios {
        low: vec![1.2],
        mid: vec![1.2],
        high: vec![1.2],
    };
    assert!(matches!(
        compute_lexis_cohort_scenarios(1990, &bad_rate, &vintage, Geography::National, 1950),
        Err(CoreError::InvalidRate { .. })
    ));
}

#[test]
fn display_hides_headcount_when_births_unreliable() {
    let cell = SurvivalCell {
        s_low: 0.476,
        s_mid: 0.493,
        s_high: 0.510,
        geography: Geography::National,
        data_status: DataStatus::ModelEstimate,
    };
    let unreliable = format_survival_display(
        &cell,
        DotScale::Thousand,
        Some(500_000),
        BirthDataQuality::Unreliable,
    );
    assert_eq!(unreliable.per_n_low, 476);
    assert_eq!(unreliable.per_n_mid, 493);
    assert_eq!(unreliable.per_n_high, 510);
    assert_eq!(unreliable.scale_n, 1000);
    assert_eq!(unreliable.headcount_range, None);

    let reliable = format_survival_display(
        &cell,
        DotScale::Thousand,
        Some(500_000),
        BirthDataQuality::Reliable,
    );
    assert_eq!(reliable.headcount_range, Some((238_000, 255_000)));
}

#[test]
fn crowd_frame_conserves_exact_dot_count() {
    let cell = SurvivalCell {
        s_low: 0.476,
        s_mid: 0.493,
        s_high: 0.510,
        geography: Geography::National,
        data_status: DataStatus::Registered,
    };
    let display = format_survival_display(
        &cell,
        DotScale::Thousand,
        None,
        BirthDataQuality::Unreliable,
    );
    let frame = build_crowd_frame(&display, true);
    assert_eq!(frame.dots.len(), 1000);
    assert_eq!(
        frame.alive_count + frame.uncertain_count + frame.departed_count,
        1000
    );
    assert_eq!(
        frame
            .dots
            .iter()
            .filter(|d| d.kind == DotKind::Subject)
            .count(),
        1
    );
}

#[test]
fn notable_requires_approved_status() {
    let peers = vec![
        // Adversarial unapproved infamous entry (Q2374, Pablo Escobar)
        ApprovedNotablePeer {
            qid: "Q2374".to_string(),
            name: "Pablo Escobar".to_string(),
            iso2: *b"CO",
            admin1_id: Some("CO-ANT".to_string()),
            birth_year: 1949,
            death_year: Some(1993),
            occupation: "criminals".to_string(),
            wikipedia_url: "https://es.wikipedia.org/wiki/Pablo_Escobar".to_string(),
            reviewer: "".to_string(),
            review_date: "".to_string(),
            status: NotableStatus::Pending,
        },
        // Under-21 death must never appear even if accidentally marked approved
        ApprovedNotablePeer {
            qid: "Q999999".to_string(),
            name: "Young Peer".to_string(),
            iso2: *b"CO",
            admin1_id: None,
            birth_year: 1950,
            death_year: Some(1968),
            occupation: "student".to_string(),
            wikipedia_url: "https://es.wikipedia.org/wiki/Example".to_string(),
            reviewer: "editor-a".to_string(),
            review_date: "2026-12-16".to_string(),
            status: NotableStatus::Approved,
        },
        // Legitimate approved living peer
        ApprovedNotablePeer {
            qid: "Q1001".to_string(),
            name: "Approved Living Peer".to_string(),
            iso2: *b"CO",
            admin1_id: Some("CO-DC".to_string()),
            birth_year: 1950,
            death_year: None,
            occupation: "writer".to_string(),
            wikipedia_url: "https://es.wikipedia.org/wiki/Example_Living".to_string(),
            reviewer: "editor-a".to_string(),
            review_date: "2026-12-16".to_string(),
            status: NotableStatus::Approved,
        },
        // Legitimate approved deceased 21+ peer
        ApprovedNotablePeer {
            qid: "Q1002".to_string(),
            name: "Approved Deceased Peer".to_string(),
            iso2: *b"CO",
            admin1_id: Some("CO-ANT".to_string()),
            birth_year: 1951,
            death_year: Some(2015),
            occupation: "artist".to_string(),
            wikipedia_url: "https://es.wikipedia.org/wiki/Example_Deceased".to_string(),
            reviewer: "editor-a".to_string(),
            review_date: "2026-12-16".to_string(),
            status: NotableStatus::Approved,
        },
    ];

    let visible = filter_cohort_notables(&peers, *b"CO", 1950, 2026);
    assert_eq!(visible.len(), 2);
    assert!(
        visible
            .iter()
            .all(|p| p.qid != "Q2374" && p.qid != "Q999999")
    );

    // Hidden below age 21
    let young_cohort = filter_cohort_notables(&peers, *b"CO", 2010, 2026);
    assert!(young_cohort.is_empty());
}

#[test]
fn monitor_event_enum_cannot_serialize_pii() {
    let events = vec![
        MonitorEvent::ViewLoaded,
        MonitorEvent::CountrySelected(*b"CO"),
        MonitorEvent::DotScaleSelected(DotScale::Thousand),
        MonitorEvent::TimelineScrubbed,
        MonitorEvent::TabOpened(TabKind::Widget),
        MonitorEvent::ThemeChanged(ThemeMode::PaperLight),
        MonitorEvent::LangChanged(Lang::Es),
        MonitorEvent::WidgetCreated(WidgetKind::CohortGuess),
        MonitorEvent::WidgetGuessSubmitted(GuessCalibration::WithinRange),
        MonitorEvent::WidgetSupportCtaClicked,
        MonitorEvent::UnsupportedCountryClicked(*b"PE"),
    ];
    for ev in &events {
        let tag = ev.wire_tag();
        assert!(!tag.contains('#'));
        assert!(!tag.contains('?'));
        assert!(!tag.contains(' '));
        assert!(tag.len() <= 48);
    }
    assert_eq!(
        MonitorEvent::CountrySelected(*b"CO").wire_tag(),
        "country_selected:CO"
    );
}

#[test]
fn i18n_formats_integers_by_locale_and_routes_roundtrip() {
    assert_eq!(format_int_locale(1_000, Lang::Es), "1.000");
    assert_eq!(format_int_locale(1_000, Lang::Pt), "1.000");
    assert_eq!(format_int_locale(1_000, Lang::En), "1,000");
    assert_eq!(format_int_locale(255_000, Lang::Es), "255.000");
    assert_eq!(data_as_of_label(Lang::Es, 2026), "Datos a 2026");
    assert_eq!(data_as_of_label(Lang::Pt, 2026), "Dados de 2026");
    assert_eq!(data_as_of_label(Lang::En, 2026), "Data as of 2026");

    assert_eq!(
        parse_route("/es/co/1950"),
        Some(Route::Cohort {
            lang: Lang::Es,
            iso2: *b"CO",
            region: None,
            birth_year: 1950,
        })
    );
    assert_eq!(
        parse_route("/es/co/antioquia/1985"),
        Some(Route::Cohort {
            lang: Lang::Es,
            iso2: *b"CO",
            region: Some("antioquia".to_string()),
            birth_year: 1985,
        })
    );
}

#[test]
fn parse_route_rejects_malformed_years_unbounded_slugs_and_strips_fragments() {
    // Rejects non-4-digit or signed years
    assert_eq!(parse_route("/es/co/+1950"), None);
    assert_eq!(parse_route("/es/co/00001950"), None);
    assert_eq!(parse_route("/es/co/0"), None);
    assert_eq!(parse_route("/es/co/65535"), None);
    // Rejects degenerate or oversized slugs (> 64 chars)
    assert_eq!(parse_route("/es/co/---/1985"), None);
    assert_eq!(parse_route("/es/co/-bad/1985"), None);
    assert_eq!(parse_route("/es/co/bad-/1985"), None);
    let long_slug = "a".repeat(65);
    assert_eq!(parse_route(&format!("/es/co/{long_slug}/1985")), None);
    // Strips #f=v1 and #w=v1 fragments cleanly without failing route parse
    assert_eq!(
        parse_route("/en/co/1990#f=v1&m=Mom:1950:CO"),
        Some(Route::Cohort {
            lang: Lang::En,
            iso2: *b"CO",
            region: None,
            birth_year: 1990,
        })
    );
    // Rejects XSS characters in region slug
    assert_eq!(parse_route("/es/co/<script>/1985"), None);
}

#[test]
fn display_fails_closed_on_non_finite_cell_bounds() {
    let nan_cell = SurvivalCell {
        s_low: f32::NAN,
        s_mid: 0.5,
        s_high: 0.6,
        geography: Geography::National,
        data_status: DataStatus::ModelEstimate,
    };
    let d_nan = format_survival_display(
        &nan_cell,
        DotScale::Thousand,
        Some(500_000),
        BirthDataQuality::Reliable,
    );
    assert_eq!(d_nan.headcount_range, None);

    let inf_cell = SurvivalCell {
        s_low: 0.4,
        s_mid: 0.5,
        s_high: f32::INFINITY,
        geography: Geography::National,
        data_status: DataStatus::ModelEstimate,
    };
    let d_inf = format_survival_display(
        &inf_cell,
        DotScale::Thousand,
        Some(500_000),
        BirthDataQuality::Reliable,
    );
    assert_eq!(d_inf.headcount_range, None);
}

#[test]
fn scrub_readout_labels_exact_scrubbed_year_and_age() {
    let cell = SurvivalCell {
        s_low: 0.799,
        s_mid: 0.813,
        s_high: 0.827,
        geography: Geography::National,
        data_status: DataStatus::ModelEstimate,
    };
    let display = format_survival_display(
        &cell,
        DotScale::Thousand,
        None,
        BirthDataQuality::Unreliable,
    );
    let es = format_scrub_readout(Lang::Es, 1955, 5, &display);
    assert!(es.contains("1955") && es.contains("5") && es.contains("799") && es.contains("827"));
    let en = format_scrub_readout(Lang::En, 1955, 5, &display);
    assert!(en.contains("1955") && en.contains("1,000"));
}

proptest! {
    #[test]
    fn prop_lexis_cohort_always_monotone_and_bounded(
        qx in proptest::collection::vec(0.0f64..=0.45f64, 1..90),
        half_width in 0.0f64..=0.08f64,
    ) {
        let vintage = DatasetVintage {
            wpp_vintage: "Prop".to_string(),
            estimates_end_year: 2023,
            reference_year: 2026,
            min_birth_year: 1926,
        };
        let Ok(hw) = Prob::new(half_width) else {
            return Err(proptest::test_runner::TestCaseError::fail("invalid half width"));
        };
        let cells = compute_lexis_cohort(
            1950,
            &qx,
            hw,
            &vintage,
            Geography::RegionalScaled,
            1950,
        );
        prop_assert!(cells.is_ok());
        if let Ok(cells) = cells {
            prop_assert_eq!(cells.len(), qx.len() + 1);
            for w in cells.windows(2) {
                prop_assert!(w[1].s_mid <= w[0].s_mid + 1e-6);
                prop_assert!(w[0].s_low >= 0.0 && w[0].s_low <= w[0].s_mid && w[0].s_mid <= w[0].s_high && w[0].s_high <= 1.0);
            }
        }
    }
}
