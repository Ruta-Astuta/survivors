//! CLI entrypoint for `survivors-data` (`L1`).
#![forbid(unsafe_code)]

use std::env;
use std::io::Read;
use std::path::{Path, PathBuf};
use std::process::ExitCode;

use survivors_core::vintage::DatasetVintage;
use survivors_data::hmd_run::{
    check_hmd_country, load_wpp_qx, parse_hmd_lexis_pair, parse_hmd_period_qx,
};
use survivors_data::ingest_real::{
    CountrySpec, build_country_pack_from_wpp_files, parse_sources_lock, write_country_pack_atomic,
};
use survivors_data::notables::{
    build_candidate_queue, compile_approved, render_compiled_json, write_candidates_csv,
};
use survivors_data::wpp_early::{WppEarlyLife, check_hmd_early_age_corrected};

fn usage() {
    eprintln!(
        "Usage:\n  survivors-data build-co-pack <wpp_csv_or_gz> <out_json>\n  survivors-data verify-lock <sources.lock.json>\n  survivors-data hmd-cohort-check <iso2> <deaths_lexis.txt> <exposures_lexis.txt> <sources.lock.json> <wpp_csv_or_gz>...\n  survivors-data hmd-period-diagnostic <iso2> <bltper_1x1.txt> <deaths_lexis.txt> <exposures_lexis.txt> <sources.lock.json>\n  survivors-data hmd-early-age-diagnostic <iso2> <deaths_lexis.txt> <exposures_lexis.txt> <sources.lock.json> <wpp_deaths_1950_2023.csv.gz> <wpp_deaths_2024_2100.csv.gz> <wpp_exposure_1950_2023.csv.gz> <wpp_exposure_2024_2100.csv.gz> <wpp_indicators_medium.csv.gz> <wpp_lt_1950_2023.csv.gz> <wpp_lt_2024_2100.csv.gz>\n  survivors-data notables candidate-queue <sparql_json_or_-> <out_csv> [--lockfile sources.lock.json] [--per-country 2]\n  survivors-data notables compile-approved <ledger_csv> <candidates_csv> <out_json> [--lockfile sources.lock.json]"
    );
}

struct NotablesArgs {
    positionals: Vec<String>,
    lockfile: String,
    per_country: usize,
}

fn parse_notables_args(args: &[String]) -> Result<NotablesArgs, String> {
    let mut positionals = Vec::new();
    let mut lockfile = "sources.lock.json".to_string();
    let mut per_country = 2_usize;
    let mut index = 0;
    while index < args.len() {
        match args[index].as_str() {
            "--lockfile" => {
                index += 1;
                let value = args
                    .get(index)
                    .ok_or_else(|| "missing value for --lockfile".to_string())?;
                lockfile = value.clone();
            }
            "--per-country" => {
                index += 1;
                let value = args
                    .get(index)
                    .ok_or_else(|| "missing value for --per-country".to_string())?;
                per_country = value
                    .parse::<usize>()
                    .map_err(|_| format!("invalid --per-country value: {value:?}"))?;
            }
            other if other.starts_with("--") => {
                return Err(format!("unknown flag: {other}"));
            }
            other => positionals.push(other.to_string()),
        }
        index += 1;
    }
    Ok(NotablesArgs {
        positionals,
        lockfile,
        per_country,
    })
}

fn load_vintage(lockfile: &str) -> Result<DatasetVintage, String> {
    parse_sources_lock(Path::new(lockfile))
        .map(|lock| lock.vintage)
        .map_err(|e| format!("failed to load lockfile {lockfile}: {e}"))
}

fn run_notables(args: &[String]) -> Result<String, String> {
    let subcommand = args
        .first()
        .map(String::as_str)
        .ok_or_else(|| "missing notables subcommand".to_string())?;
    let parsed = parse_notables_args(args.get(1..).unwrap_or(&[]))?;
    match subcommand {
        "candidate-queue" => {
            let (input, out) = match parsed.positionals.as_slice() {
                [input, out] => (input.as_str(), out.as_str()),
                _ => {
                    return Err("candidate-queue expects <sparql_json_or_-> <out_csv>".to_string());
                }
            };
            let json = if input == "-" {
                let mut buffer = String::new();
                std::io::stdin()
                    .read_to_string(&mut buffer)
                    .map_err(|e| format!("failed to read stdin: {e}"))?;
                buffer
            } else {
                std::fs::read_to_string(input)
                    .map_err(|e| format!("failed to read {input}: {e}"))?
            };
            let vintage = load_vintage(&parsed.lockfile)?;
            let candidates = build_candidate_queue(&json, &vintage, parsed.per_country)
                .map_err(|e| format!("candidate-queue failed: {e}"))?;
            let csv = write_candidates_csv(&candidates);
            std::fs::write(out, csv).map_err(|e| format!("failed to write {out}: {e}"))?;
            Ok(format!(
                "Wrote {} pending unapproved candidates -> {out}",
                candidates.len()
            ))
        }
        "compile-approved" => {
            let (ledger_path, candidates_path, out) = match parsed.positionals.as_slice() {
                [ledger, candidates, out] => (ledger.as_str(), candidates.as_str(), out.as_str()),
                _ => {
                    return Err(
                        "compile-approved expects <ledger_csv> <candidates_csv> <out_json>"
                            .to_string(),
                    );
                }
            };
            let ledger = std::fs::read_to_string(ledger_path)
                .map_err(|e| format!("failed to read {ledger_path}: {e}"))?;
            let candidates = std::fs::read_to_string(candidates_path)
                .map_err(|e| format!("failed to read {candidates_path}: {e}"))?;
            let vintage = load_vintage(&parsed.lockfile)?;
            let peers = compile_approved(&ledger, &candidates, &vintage)
                .map_err(|e| format!("compile-approved failed: {e}"))?;
            let json = render_compiled_json(&peers)
                .map_err(|e| format!("compile-approved serialization failed: {e}"))?;
            std::fs::write(out, json).map_err(|e| format!("failed to write {out}: {e}"))?;
            Ok(format!(
                "Wrote {} explicitly approved peers -> {out}",
                peers.len()
            ))
        }
        other => Err(format!("unknown notables subcommand: {other}")),
    }
}

fn main() -> ExitCode {
    let args: Vec<String> = env::args().collect();
    match args.get(1).map(String::as_str) {
        Some("build-co-pack") => {
            let (Some(in_arg), Some(out_arg)) = (args.get(2), args.get(3)) else {
                usage();
                return ExitCode::from(2);
            };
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
            match build_country_pack_from_wpp_files(&spec, &[PathBuf::from(in_arg)], &vintage) {
                Ok(pack) => match write_country_pack_atomic(&pack, &PathBuf::from(out_arg)) {
                    Ok(()) => {
                        println!(
                            "Wrote {} ({} cohorts, {}-{}) -> {}",
                            pack.iso2,
                            pack.cohorts.len(),
                            pack.vintage.min_birth_year,
                            pack.vintage.reference_year,
                            out_arg
                        );
                        ExitCode::SUCCESS
                    }
                    Err(e) => {
                        eprintln!("write failed: {e}");
                        ExitCode::FAILURE
                    }
                },
                Err(e) => {
                    eprintln!("build failed: {e}");
                    ExitCode::FAILURE
                }
            }
        }
        Some("verify-lock") => {
            let Some(lock_arg) = args.get(2) else {
                usage();
                return ExitCode::from(2);
            };
            match parse_sources_lock(&PathBuf::from(lock_arg)) {
                Ok(lock) => {
                    println!(
                        "Valid sources.lock.json: {} ({} sources, {}-{})",
                        lock.vintage.wpp_vintage,
                        lock.sources.len(),
                        lock.vintage.min_birth_year,
                        lock.vintage.reference_year
                    );
                    ExitCode::SUCCESS
                }
                Err(e) => {
                    eprintln!("invalid sources.lock.json: {e}");
                    ExitCode::FAILURE
                }
            }
        }
        Some("hmd-cohort-check") => {
            if args.len() < 7 {
                usage();
                return ExitCode::from(2);
            }
            let iso2 = &args[2];
            let run = || -> Result<String, survivors_data::ingest_real::DataError> {
                let deaths = std::fs::read_to_string(&args[3])?;
                let exposures = std::fs::read_to_string(&args[4])?;
                let lock = parse_sources_lock(&PathBuf::from(&args[5]))?;
                let observations = parse_hmd_lexis_pair(&deaths, &exposures)?;
                let wpp_files: Vec<PathBuf> = args[6..].iter().map(PathBuf::from).collect();
                let qx_map = load_wpp_qx(iso2, &wpp_files, &lock.vintage)?;
                let report = check_hmd_country(iso2, &observations, &qx_map, &lock.vintage)?;
                serde_json::to_string_pretty(&report)
                    .map_err(survivors_data::ingest_real::DataError::from)
            };
            match run() {
                Ok(json) => {
                    println!("{json}");
                    ExitCode::SUCCESS
                }
                Err(e) => {
                    eprintln!("hmd-cohort-check failed: {e}");
                    ExitCode::FAILURE
                }
            }
        }
        Some("hmd-period-diagnostic") => {
            if args.len() < 7 {
                usage();
                return ExitCode::from(2);
            }
            let iso2 = &args[2];
            let run = || -> Result<String, survivors_data::ingest_real::DataError> {
                let period_text = std::fs::read_to_string(&args[3])?;
                let deaths = std::fs::read_to_string(&args[4])?;
                let exposures = std::fs::read_to_string(&args[5])?;
                let lock = parse_sources_lock(&PathBuf::from(&args[6]))?;
                let observations = parse_hmd_lexis_pair(&deaths, &exposures)?;
                let period_qx = parse_hmd_period_qx(&period_text)?;
                let last_hmd_year = observations
                    .iter()
                    .map(|cell| cell.calendar_year)
                    .max()
                    .ok_or(
                        survivors_data::ingest_real::DataError::InvalidHmdPeriodRow { line: 1 },
                    )?;
                let min_year = period_qx.keys().map(|(year, _)| *year).min().unwrap_or(0);
                let max_year = period_qx.keys().map(|(year, _)| *year).max().unwrap_or(0);
                let mut diagnostic_vintage = lock.vintage.clone();
                diagnostic_vintage.min_birth_year = survivors_data::ingest_real::UN_WPP_START_YEAR;
                diagnostic_vintage.reference_year = last_hmd_year;
                let report =
                    check_hmd_country(iso2, &observations, &period_qx, &diagnostic_vintage)?;
                let payload = serde_json::json!({
                    "driver": "hmd_bltper_1x1",
                    "iso2": iso2,
                    "period_table_year_range": [min_year, max_year],
                    "last_hmd_year": last_hmd_year,
                    "report": report,
                });
                serde_json::to_string_pretty(&payload)
                    .map_err(survivors_data::ingest_real::DataError::from)
            };
            match run() {
                Ok(json) => {
                    println!("{json}");
                    ExitCode::SUCCESS
                }
                Err(e) => {
                    eprintln!("hmd-period-diagnostic failed: {e}");
                    ExitCode::FAILURE
                }
            }
        }
        Some("hmd-early-age-diagnostic") => {
            if args.len() < 13 {
                usage();
                return ExitCode::from(2);
            }
            let iso2 = &args[2];
            let run = || -> Result<String, survivors_data::ingest_real::DataError> {
                let deaths = std::fs::read_to_string(&args[3])?;
                let exposures = std::fs::read_to_string(&args[4])?;
                let lock = parse_sources_lock(&PathBuf::from(&args[5]))?;
                let observations = parse_hmd_lexis_pair(&deaths, &exposures)?;
                let last_hmd_year = observations
                    .iter()
                    .map(|cell| cell.calendar_year)
                    .max()
                    .ok_or(
                        survivors_data::ingest_real::DataError::InvalidHmdPeriodRow { line: 1 },
                    )?;
                let early_deaths = vec![PathBuf::from(&args[6]), PathBuf::from(&args[7])];
                let early_exposure = vec![PathBuf::from(&args[8]), PathBuf::from(&args[9])];
                let indicators = PathBuf::from(&args[10]);
                let lt_files = vec![PathBuf::from(&args[11]), PathBuf::from(&args[12])];
                let base_qx = load_wpp_qx(iso2, &lt_files, &lock.vintage)?;
                let early = WppEarlyLife::load(
                    iso2,
                    &early_deaths,
                    &early_exposure,
                    &indicators,
                    last_hmd_year,
                )?;
                let mut diagnostic_vintage = lock.vintage.clone();
                diagnostic_vintage.min_birth_year = survivors_data::ingest_real::UN_WPP_START_YEAR;
                diagnostic_vintage.reference_year = last_hmd_year;
                let report = check_hmd_early_age_corrected(
                    iso2,
                    &observations,
                    &base_qx,
                    &early,
                    &diagnostic_vintage,
                    last_hmd_year,
                )?;
                let payload = serde_json::json!({
                    "driver": "wpp_2024_early_cohort_correction",
                    "status": "experimental_pending_demographer_review",
                    "iso2": iso2,
                    "last_hmd_year": last_hmd_year,
                    "report": report,
                });
                serde_json::to_string_pretty(&payload)
                    .map_err(survivors_data::ingest_real::DataError::from)
            };
            match run() {
                Ok(json) => {
                    println!("{json}");
                    ExitCode::SUCCESS
                }
                Err(e) => {
                    eprintln!("hmd-early-age-diagnostic failed: {e}");
                    ExitCode::FAILURE
                }
            }
        }
        Some("notables") => {
            let rest: Vec<String> = args.get(2..).map(<[String]>::to_vec).unwrap_or_default();
            match run_notables(&rest) {
                Ok(message) => {
                    println!("{message}");
                    ExitCode::SUCCESS
                }
                Err(e) => {
                    eprintln!("notables failed: {e}");
                    usage();
                    ExitCode::FAILURE
                }
            }
        }
        _ => {
            usage();
            ExitCode::from(2)
        }
    }
}
