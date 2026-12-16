//! Pinned domain invariant & property tests for `survivors-core` (Task 1 TDD).
#![forbid(unsafe_code)]

use proptest::prelude::*;
use survivors_core::crowd::{DotKind, build_crowd_frame};
use survivors_core::i18n::{data_as_of_label, format_int_locale, format_scrub_readout};
use survivors_core::lexis::{compute_lexis_cohort, format_survival_display};
use survivors_core::monitor::{GuessCalibration, MonitorEvent, TabKind, ThemeMode, WidgetKind};
use survivors_core::notables::{ApprovedNotablePeer, NotableStatus, filter_cohort_notables};
use survivors_core::route::{Lang, Route, parse_route};
use survivors_core::types::{BirthDataQuality, CellSource, CoreError, DotScale, SurvivalCell};
use survivors_core::vintage::DatasetVintage;

fn sample_vintage() -> DatasetVintage {
    DatasetVintage {
        wpp_vintage: "UN WPP 2024".to_string(),
        estimates_end_year: 2023,
        reference_year: 2026,
        min_birth_year: 1935,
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
    // Birth year 2019 -> ages 0 (2019), 1 (2020), 2 (2021), 3 (2022 proj), 4 (2023 proj), 5 (2024 proj)
    let qx = vec![0.02, 0.005, 0.004, 0.003, 0.002];
    let cells = match compute_lexis_cohort(2019, &qx, 0.01, &vintage, true, 1950) {
        Ok(c) => c,
        Err(e) => panic!("expected valid cohort, got {e}"),
    };
    assert_eq!(cells.len(), 6);
    assert!((cells[0].s_mid - 1.0).abs() < 1e-6);
    for w in cells.windows(2) {
        assert!(w[1].s_mid <= w[0].s_mid + 1e-6);
        assert!(w[0].s_low <= w[0].s_mid && w[0].s_mid <= w[0].s_high);
    }
    assert_eq!(cells[0].source, CellSource::DirectRegional);
    assert_eq!(cells[2].source, CellSource::DirectRegional); // 2021 <= estimates_end_year
    assert_eq!(cells[3].source, CellSource::UnProjection); // 2022 > estimates_end_year
    assert_eq!(cells[5].source, CellSource::UnProjection);
}

#[test]
fn lexis_cohort_tags_modeled_backcast_before_cutoff_year() {
    let vintage = sample_vintage();
    let qx = vec![0.05; 15]; // 1945 -> 1960
    let cells = match compute_lexis_cohort(1945, &qx, 0.02, &vintage, false, 1950) {
        Ok(c) => c,
        Err(e) => panic!("expected valid cohort, got {e}"),
    };
    assert_eq!(cells[0].source, CellSource::ModeledBackcast); // 1945
    assert_eq!(cells[4].source, CellSource::ModeledBackcast); // 1949
    assert_eq!(cells[5].source, CellSource::NationalScaledRegional); // 1950
}

#[test]
fn lexis_cohort_rejects_non_finite_or_out_of_range_qx_fail_closed() {
    let vintage = sample_vintage();
    assert!(matches!(
        compute_lexis_cohort(2020, &[f64::NAN], 0.01, &vintage, true, 1950),
        Err(CoreError::InvalidRate { .. })
    ));
    assert!(matches!(
        compute_lexis_cohort(2020, &[f64::INFINITY], 0.01, &vintage, true, 1950),
        Err(CoreError::InvalidRate { .. })
    ));
    assert!(matches!(
        compute_lexis_cohort(2020, &[-0.001], 0.01, &vintage, true, 1950),
        Err(CoreError::InvalidRate { .. })
    ));
    assert!(matches!(
        compute_lexis_cohort(2020, &[1.01], 0.01, &vintage, true, 1950),
        Err(CoreError::InvalidRate { .. })
    ));
    assert!(matches!(
        compute_lexis_cohort(2020, &[0.01], f64::NAN, &vintage, true, 1950),
        Err(CoreError::InvalidHalfWidth)
    ));
}

#[test]
fn display_hides_headcount_when_births_unreliable() {
    let cell = SurvivalCell {
        s_low: 0.476,
        s_mid: 0.493,
        s_high: 0.510,
        source: CellSource::NationalScaledRegional,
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
        source: CellSource::DirectRegional,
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
        source: CellSource::DirectRegional,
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
        source: CellSource::DirectRegional,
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
        source: CellSource::NationalScaledRegional,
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
        let cells = compute_lexis_cohort(1950, &qx, half_width, &vintage, true, 1950);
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
