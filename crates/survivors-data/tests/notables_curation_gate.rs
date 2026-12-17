//! Adversarial notables curation gate (Task 3, P0 invariant).
#![forbid(unsafe_code)]

use std::path::PathBuf;

use serde_json::{Value, json};
use survivors_core::notables::{NotableStatus, filter_cohort_notables};
use survivors_core::vintage::DatasetVintage;
use survivors_data::ingest_real::parse_sources_lock;
use survivors_data::notables::curation::{LedgerEntry, parse_candidates_csv, valid_iso_date};
use survivors_data::notables::spatial::{
    Admin1Area, Coordinates, parse_p625, point_in_polygon, tag_admin1,
};
use survivors_data::notables::{
    Gender, NotableCandidate, build_candidate_queue, compile_approved, load_ledger_csv,
    parse_status, render_compiled_json, write_candidates_csv,
};

fn workspace_root() -> PathBuf {
    let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    manifest_dir
        .parent()
        .and_then(|p| p.parent())
        .map(PathBuf::from)
        .unwrap_or(manifest_dir)
}

fn fixture_vintage() -> DatasetVintage {
    let lock_path = workspace_root().join("sources.lock.json");
    match parse_sources_lock(&lock_path) {
        Ok(lock) => lock.vintage,
        Err(e) => panic!("failed to load {}: {e}", lock_path.display()),
    }
}

fn lit(value: &str) -> Value {
    json!({ "type": "literal", "value": value })
}

fn uri(value: &str) -> Value {
    json!({ "type": "uri", "value": value })
}

#[allow(clippy::too_many_arguments)]
fn row(
    qid: &str,
    name: &str,
    iso2: &str,
    birth: &str,
    death: Option<&str>,
    gender_qid: &str,
    occupation: &str,
    admin1: Option<&str>,
    coord: Option<&str>,
    article: &str,
) -> Value {
    let mut obj = serde_json::Map::new();
    obj.insert(
        "item".to_string(),
        uri(&format!("http://www.wikidata.org/entity/{qid}")),
    );
    obj.insert("name".to_string(), lit(name));
    obj.insert("iso2".to_string(), lit(iso2));
    obj.insert("birth".to_string(), lit(birth));
    if let Some(death) = death {
        obj.insert("death".to_string(), lit(death));
    }
    obj.insert(
        "gender".to_string(),
        uri(&format!("http://www.wikidata.org/entity/{gender_qid}")),
    );
    obj.insert("occupationLabel".to_string(), lit(occupation));
    if let Some(admin1) = admin1 {
        obj.insert("admin1".to_string(), lit(admin1));
    }
    if let Some(coord) = coord {
        obj.insert("coord".to_string(), lit(coord));
    }
    obj.insert("article".to_string(), lit(article));
    Value::Object(obj)
}

fn twin_sparql_json(vintage: &DatasetVintage) -> String {
    let ref_year = i64::from(vintage.reference_year);
    let date = |year: i64| format!("{year:04}-06-15T00:00:00Z");
    let female = "Q6581072";
    let male = "Q6581097";

    let mut q2374 = row(
        "Q2374",
        "Pablo Escobar",
        "CO",
        "1949-12-01T00:00:00Z",
        Some("1993-12-02T00:00:00Z"),
        male,
        "drug lord",
        Some("Antioquia Department"),
        Some("Point(-75.363 6.155)"),
        "https://es.wikipedia.org/wiki/Pablo_Escobar",
    );
    if let Value::Object(map) = &mut q2374 {
        map.insert("cause_of_death".to_string(), lit("gunshot wound"));
        map.insert("manner_of_death".to_string(), lit("homicide"));
    }

    let underage_birth = ref_year - 60;
    let mut underage = row(
        "Q900001",
        "Young Deceased Peer",
        "CO",
        &date(underage_birth),
        Some(&date(underage_birth + 18)),
        female,
        "writer",
        Some("Antioquia Department"),
        Some("Point(-75.5 6.2)"),
        "https://es.wikipedia.org/wiki/Young_Peer",
    );
    if let Value::Object(map) = &mut underage {
        map.insert("cause_of_death".to_string(), lit("accident"));
        map.insert("manner_of_death".to_string(), lit("unintentional"));
    }

    // CO twin pool is deliberately male-skewed: one living woman, several men living/deceased.
    let living_female = row(
        "Q900002",
        "Living Writer",
        "CO",
        &date(ref_year - 35),
        None,
        female,
        "writer",
        Some("Antioquia Department"),
        Some("Point(-75.5 6.2)"),
        "https://es.wikipedia.org/wiki/Living_Writer",
    );
    let living_male_1 = row(
        "Q900003",
        "Living Physicist",
        "CO",
        &date(ref_year - 35),
        None,
        male,
        "physicist",
        Some("Cundinamarca Department"),
        Some("Point(-74.1 4.6)"),
        "https://es.wikipedia.org/wiki/Living_Physicist",
    );
    let living_male_2 = row(
        "Q900004",
        "Living Footballer",
        "CO",
        &date(ref_year - 40),
        None,
        male,
        "footballer",
        Some("Valle del Cauca Department"),
        Some("Point(-76.5 3.4)"),
        "https://es.wikipedia.org/wiki/Living_Footballer",
    );
    let deceased_male_painter = row(
        "Q900005",
        "Deceased Painter",
        "CO",
        &date(ref_year - 70),
        Some(&date(ref_year - 20)),
        male,
        "painter",
        Some("Bolívar Department"),
        Some("Point(-75.5 10.4)"),
        "https://es.wikipedia.org/wiki/Deceased_Painter",
    );
    let deceased_male_politician = row(
        "Q900006",
        "Deceased Politician",
        "CO",
        &date(ref_year - 72),
        Some(&date(ref_year - 32)),
        male,
        "politician",
        Some("Valle del Cauca Department"),
        Some("Point(-76.5 3.4)"),
        "https://es.wikipedia.org/wiki/Deceased_Politician",
    );
    let living_male_3 = row(
        "Q900007",
        "Living Engineer",
        "CO",
        &date(ref_year - 38),
        None,
        male,
        "engineer",
        Some("Cundinamarca Department"),
        Some("Point(-74.1 4.6)"),
        "https://es.wikipedia.org/wiki/Living_Engineer",
    );
    // Second country to assert per-country balance.
    let us_living_female = row(
        "Q900008",
        "US Living Scientist",
        "US",
        &date(ref_year - 30),
        None,
        female,
        "scientist",
        Some("California"),
        Some("Point(-122.4 37.7)"),
        "https://en.wikipedia.org/wiki/US_Living_Scientist",
    );
    let us_deceased_male = row(
        "Q900009",
        "US Deceased Politician",
        "US",
        &date(ref_year - 65),
        Some(&date(ref_year - 20)),
        male,
        "politician",
        Some("New York"),
        Some("Point(-74.0 40.7)"),
        "https://en.wikipedia.org/wiki/US_Deceased_Politician",
    );
    // Hotlinked Wikimedia thumbnail must be rejected fail-closed.
    let hotlinked_thumbnail = row(
        "Q900010",
        "Thumbnail Peer",
        "CO",
        &date(ref_year - 40),
        None,
        male,
        "singer",
        None,
        None,
        "https://upload.wikimedia.org/wikipedia/commons/thumb/example.jpg",
    );

    json!({
        "head": { "vars": ["item", "name", "iso2", "birth", "death", "gender", "occupationLabel", "admin1", "coord", "article"] },
        "results": { "bindings": [
            q2374,
            underage,
            living_female,
            living_male_1,
            living_male_2,
            deceased_male_painter,
            deceased_male_politician,
            living_male_3,
            us_living_female,
            us_deceased_male,
            hotlinked_thumbnail
        ]}
    })
    .to_string()
}

fn assert_no_cause_bytes(label: &str, text: &str) {
    let lowered = text.to_ascii_lowercase();
    for forbidden in [
        "cause_of_death",
        "manner_of_death",
        "cause of death",
        "manner of death",
        "gunshot",
        "homicide",
        "accident",
        "drug lord",
        "upload.wikimedia.org",
        "special:filepath",
        "thumbnail",
    ] {
        assert!(
            !lowered.contains(forbidden),
            "{label} leaked forbidden bytes {forbidden:?}"
        );
    }
}

#[test]
fn curation_blocks_unapproved_and_strips_cause_of_death() {
    let vintage = fixture_vintage();
    let ref_year = vintage.reference_year;
    let sparql_json = twin_sparql_json(&vintage);

    // 1. Candidate queue: fail-closed filters + gender/field/living balance per country.
    let queue = match build_candidate_queue(&sparql_json, &vintage, 2) {
        Ok(q) => q,
        Err(e) => panic!("candidate queue failed: {e}"),
    };
    assert_eq!(queue.len(), 4, "2 balanced candidates per country (CO, US)");
    let co: Vec<&NotableCandidate> = queue.iter().filter(|c| c.iso2 == "CO").collect();
    let us: Vec<&NotableCandidate> = queue.iter().filter(|c| c.iso2 == "US").collect();
    assert_eq!(co.len(), 2);
    assert_eq!(us.len(), 2);

    for (country, group) in [("CO", &co), ("US", &us)] {
        let living = group.iter().filter(|c| c.death_year.is_none()).count();
        let deceased = group.iter().filter(|c| c.death_year.is_some()).count();
        let female = group.iter().filter(|c| c.gender == Gender::Female).count();
        assert_eq!(living, 1, "{country} should balance living/deceased");
        assert_eq!(deceased, 1, "{country} should balance living/deceased");
        assert_eq!(female, 1, "{country} should counter male skew");
        assert_ne!(group[0].field, group[1].field, "{country} field balance");
        for candidate in group {
            assert_eq!(candidate.status, NotableStatus::Pending);
            assert!(candidate.reviewer.is_empty() && candidate.review_date.is_empty());
            assert!(
                candidate.admin1_id.is_some(),
                "Admin-1 P131 fallback tagged"
            );
            if let Some(death_year) = candidate.death_year {
                assert!(death_year - candidate.birth_year >= 21);
            }
            assert!(!matches!(
                candidate.qid.as_str(),
                "Q2374" | "Q900001" | "Q900010"
            ));
        }
    }
    assert!(queue.iter().all(|c| c.qid != "Q2374" && c.qid != "Q187447"));
    assert!(queue.iter().all(|c| c.qid != "Q900010"));
    assert!(
        co.iter()
            .any(|c| c.admin1_id.as_deref() == Some("Antioquia Department"))
    );

    // 2. Candidate CSV is pending-only and strips all cause-of-death / thumbnail bytes.
    let queue_csv = write_candidates_csv(&queue);
    assert_no_cause_bytes("candidate CSV", &queue_csv);
    assert!(queue_csv.contains(",pending,,"));
    let reparsed = match parse_candidates_csv(&queue_csv) {
        Ok(c) => c,
        Err(e) => panic!("candidate CSV roundtrip failed: {e}"),
    };
    assert_eq!(reparsed, queue);

    // 3. Header-only ledger (fail-closed default) compiles zero peers.
    let empty_ledger = "qid,status,reviewer,review_date,notes\n";
    let none = match compile_approved(empty_ledger, &queue_csv, &vintage) {
        Ok(p) => p,
        Err(e) => panic!("empty-ledger compile failed: {e}"),
    };
    assert!(
        none.is_empty(),
        "no auto-approval: header-only ledger emits nothing"
    );

    // 4. Adversarial candidate CSV including Q2374 + under-21 death; ledger tries to approve
    // them along with valid entries, plus pending/rejected/blank-reviewer/missing-date rows.
    let mut pool = queue.clone();
    pool.push(NotableCandidate {
        qid: "Q2374".to_string(),
        name: "Pablo Escobar".to_string(),
        iso2: "CO".to_string(),
        admin1_id: Some("Antioquia Department".to_string()),
        birth_year: 1949,
        death_year: Some(1993),
        gender: Gender::Male,
        field: survivors_data::notables::Field::Other,
        occupation: "drug lord".to_string(),
        wikipedia_url: "https://es.wikipedia.org/wiki/Pablo_Escobar".to_string(),
        status: NotableStatus::Pending,
        reviewer: String::new(),
        review_date: String::new(),
    });
    pool.push(NotableCandidate {
        qid: "Q900001".to_string(),
        name: "Young Deceased Peer".to_string(),
        iso2: "CO".to_string(),
        admin1_id: Some("Antioquia Department".to_string()),
        birth_year: ref_year - 60,
        death_year: Some(ref_year - 42),
        gender: Gender::Female,
        field: survivors_data::notables::Field::Arts,
        occupation: "writer".to_string(),
        wikipedia_url: "https://es.wikipedia.org/wiki/Young_Peer".to_string(),
        status: NotableStatus::Pending,
        reviewer: String::new(),
        review_date: String::new(),
    });
    let pool_csv = write_candidates_csv(&pool);
    assert!(pool_csv.contains("Q2374") && pool_csv.contains("Q900001"));

    let review_date = "2025-01-15";
    let ledger = format!(
        "qid,status,reviewer,review_date,notes\n\
         Q2374,approved,editor-a,{review_date},excluded list must still block\n\
         Q900001,approved,editor-a,{review_date},under-21 death must be blocked\n\
         Q900002,approved,editor-a,{review_date},approved living writer\n\
         Q900003,pending,editor-a,{review_date},pending does not approve\n\
         Q900004,approved,,{review_date},blank reviewer does not approve\n\
         Q900005,rejected,editor-a,{review_date},explicitly rejected\n\
         Q900006,approved,editor-b,{review_date},approved deceased politician\n\
         Q900007,approved,editor-b,,missing review date does not approve\n\
         Q900008,approved,editor-c,{review_date},approved US living scientist\n\
         Q900009,rejected,editor-c,{review_date},rejected US deceased\n"
    );
    let compiled = match compile_approved(&ledger, &pool_csv, &vintage) {
        Ok(p) => p,
        Err(e) => panic!("compile-approved failed: {e}"),
    };
    let qids: Vec<&str> = compiled.iter().map(|p| p.qid.as_str()).collect();
    assert_eq!(qids, vec!["Q900002", "Q900006", "Q900008"]);
    assert!(compiled.iter().all(|p| p.status == NotableStatus::Approved));
    assert!(compiled.iter().all(|p| !p.reviewer.trim().is_empty()));
    assert!(compiled.iter().all(|p| valid_iso_date(&p.review_date)));
    assert!(
        compiled.iter().any(|p| p.death_year.is_none()),
        "living approved survives"
    );
    assert!(
        compiled.iter().any(|p| p.death_year.is_some()),
        "deceased 21+ approved survives"
    );
    assert!(
        compiled
            .iter()
            .all(|p| p.qid != "Q2374" && p.qid != "Q900001")
    );
    assert_eq!(
        compiled[0].admin1_id.as_deref(),
        Some("Antioquia Department")
    );

    let compiled_json = match render_compiled_json(&compiled) {
        Ok(j) => j,
        Err(e) => panic!("render compiled JSON failed: {e}"),
    };
    assert_no_cause_bytes("compiled JSON", &compiled_json);
    assert!(!compiled_json.contains("Q2374") && !compiled_json.contains("Q900001"));
    assert!(!compiled_json.contains("Q900005") && !compiled_json.contains("Q900009"));

    // 5. Core cohort visibility contract: <21 cohorts hidden; 21+ shows approved CO peer.
    let cohort_birth = ref_year - 35; // matches Q900002 living writer
    let visible = filter_cohort_notables(&compiled, *b"CO", cohort_birth, ref_year);
    assert_eq!(visible.len(), 1);
    assert_eq!(visible[0].qid, "Q900002");
    let hidden_cohort = ref_year - 18; // cohort age 18 < 21
    assert!(filter_cohort_notables(&compiled, *b"CO", hidden_cohort, ref_year).is_empty());

    // 6. Ledger/parser fail-closed helpers.
    assert!(load_ledger_csv("qid,status\n").is_err());
    assert!(
        load_ledger_csv("qid,status,reviewer,review_date,notes\nQ1,bogus,a,2025-01-15,\n").is_err()
    );
    assert!(load_ledger_csv(&format!(
        "qid,status,reviewer,review_date,notes\nQ1,approved,a,{review_date},\nQ1,rejected,b,{review_date},\n"
    ))
    .is_err());
    assert!(parse_status("Approved").is_none());
    assert_eq!(parse_status("approved"), Some(NotableStatus::Approved));
    assert!(
        !LedgerEntry {
            qid: "Q1".to_string(),
            status: NotableStatus::Approved,
            reviewer: " ".to_string(),
            review_date: review_date.to_string(),
            notes: String::new(),
        }
        .is_valid_approval()
    );

    // 7. Spatial P625 parsing + point-in-polygon tagging + P131 fallback.
    let point = match parse_p625("Point(-75.363 6.155)") {
        Some(c) => c,
        None => panic!("valid P625 rejected"),
    };
    assert!((point.lat - 6.155).abs() < 1e-9);
    assert!((point.lon - -75.363).abs() < 1e-9);
    assert_eq!(parse_p625("Point(200 95)"), None);
    assert_eq!(parse_p625("not-a-point"), None);
    let ring = vec![(-76.0, 5.8), (-75.0, 5.8), (-75.0, 6.5), (-76.0, 6.5)];
    assert!(point_in_polygon(-75.363, 6.155, &ring));
    let areas = vec![Admin1Area {
        code: "CO-ANT".to_string(),
        ring: ring.clone(),
    }];
    let resolved = tag_admin1(Some(point), Some("P131 Fallback"), &areas);
    assert_eq!(resolved.as_deref(), Some("CO-ANT"));
    let outside = Coordinates {
        lat: 4.6,
        lon: -74.1,
    };
    assert_eq!(
        tag_admin1(Some(outside), Some("P131 Fallback"), &areas).as_deref(),
        Some("P131 Fallback")
    );
    assert_eq!(
        tag_admin1(None, Some("Cundinamarca Department"), &areas).as_deref(),
        Some("Cundinamarca Department")
    );
    assert_eq!(tag_admin1(None, None, &areas), None);
}

#[test]
fn committed_notables_ledger_compiles_exactly_twenty_approved_peers() {
    let root = workspace_root();
    let vintage = fixture_vintage();
    let ledger = match std::fs::read_to_string(root.join("data/curation/notables_approved.csv")) {
        Ok(text) => text,
        Err(e) => panic!("read ledger failed: {e}"),
    };
    let candidates =
        match std::fs::read_to_string(root.join("data/curation/notables_candidates.csv")) {
            Ok(text) => text,
            Err(e) => panic!("read candidates failed: {e}"),
        };
    let peers = match compile_approved(&ledger, &candidates, &vintage) {
        Ok(p) => p,
        Err(e) => panic!("committed ledger compile failed: {e}"),
    };
    assert_eq!(peers.len(), 20);
    assert!(peers.iter().all(|p| p.status == NotableStatus::Approved));
    assert!(
        peers
            .iter()
            .all(|p| !p.reviewer.trim().is_empty() && valid_iso_date(&p.review_date))
    );
    assert!(peers.iter().all(|p| p.qid != "Q2374"));
    let json = match render_compiled_json(&peers) {
        Ok(text) => text,
        Err(e) => panic!("committed pool serialization failed: {e}"),
    };
    assert_no_cause_bytes("committed approved pool", &json);
}
