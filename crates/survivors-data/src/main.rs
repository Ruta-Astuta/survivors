//! CLI entrypoint for `survivors-data` (`L1`).
#![forbid(unsafe_code)]

use std::env;
use std::path::PathBuf;
use std::process::ExitCode;

use survivors_core::vintage::DatasetVintage;
use survivors_data::ingest_real::{
    CountrySpec, build_country_pack_from_wpp_files, parse_sources_lock, write_country_pack_atomic,
};

fn usage() {
    eprintln!(
        "Usage:\n  survivors-data build-co-pack <wpp_csv_or_gz> <out_json>\n  survivors-data verify-lock <sources.lock.json>"
    );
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
        _ => {
            usage();
            ExitCode::from(2)
        }
    }
}
