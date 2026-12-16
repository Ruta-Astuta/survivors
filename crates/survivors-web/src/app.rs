//! Root `SurvivorsApp` walking skeleton component (Task 1 — same-origin `/packs/CO.json`).

use leptos::prelude::*;
use wasm_bindgen::JsCast;
use wasm_bindgen_futures::JsFuture;
use web_sys::Response;

use survivors_core::crowd::build_crowd_frame;
use survivors_core::i18n::{
    data_as_of_label, format_cohort_headline, format_int_locale, format_provenance_label,
    format_scrub_readout, provisional_band_note,
};
use survivors_core::lexis::format_survival_display;
use survivors_core::monitor::{MonitorEvent, ThemeMode};
use survivors_core::route::{Lang, Route, parse_route};
use survivors_core::types::{
    BirthDataQuality, CountryPack, DataStatus, DotScale, Geography, SurvivalCell,
};
use survivors_core::vintage::DatasetVintage;

use crate::crowd_canvas::CrowdStage;
use crate::monitor_client::SessionMonitor;
use crate::timeline_svg::TimelineStage;

#[derive(Debug, Clone, PartialEq, Eq)]
enum PackStatus {
    Loading,
    Ready,
    Error(String),
}

fn detect_browser_lang() -> Lang {
    let Some(win) = web_sys::window() else {
        return Lang::Es;
    };
    let nav_lang = win
        .navigator()
        .language()
        .unwrap_or_default()
        .to_ascii_lowercase();
    if nav_lang.starts_with("pt") {
        Lang::Pt
    } else if nav_lang.starts_with("en") {
        Lang::En
    } else {
        Lang::Es
    }
}

fn initial_route_defaults() -> (Lang, u16) {
    let fallback_lang = detect_browser_lang();
    let Some(path) = web_sys::window().and_then(|w| w.location().pathname().ok()) else {
        return (fallback_lang, 1950);
    };
    match parse_route(&path) {
        Some(Route::Cohort {
            lang, birth_year, ..
        }) => (lang, birth_year),
        Some(Route::Home { lang } | Route::WhatsNew { lang }) => (lang, 1950),
        _ => (fallback_lang, 1950),
    }
}

async fn fetch_country_pack(url: &str) -> Result<CountryPack, String> {
    let win = web_sys::window().ok_or_else(|| "window unavailable".to_string())?;
    let resp_val = JsFuture::from(win.fetch_with_str(url))
        .await
        .map_err(|_| "network fetch failed".to_string())?;
    let resp: Response = resp_val
        .dyn_into()
        .map_err(|_| "invalid fetch response".to_string())?;
    if !resp.ok() {
        return Err(format!("HTTP {}", resp.status()));
    }
    let text_promise = resp.text().map_err(|_| "response text error".to_string())?;
    let text_val = JsFuture::from(text_promise)
        .await
        .map_err(|_| "response text await error".to_string())?;
    let text = text_val
        .as_string()
        .ok_or_else(|| "non-string payload".to_string())?;
    serde_json::from_str::<CountryPack>(&text).map_err(|e| format!("pack decode error: {e}"))
}

/// Thin pure-Rust walking skeleton loading real `/packs/CO.json` from same-origin CDN.
#[component]
pub fn SurvivorsApp() -> impl IntoView {
    let (init_lang, init_year) = initial_route_defaults();

    let (lang, set_lang) = signal(init_lang);
    let (dark_theme, set_dark_theme) = signal(false);
    let (birth_year, set_birth_year) = signal(init_year);
    let (dot_scale, set_dot_scale) = signal(DotScale::Thousand);
    let (scrub_age, set_scrub_age) = signal(0_usize);

    // Store large CountryPack once without cloning on every slider/scrub tick.
    let pack_store: StoredValue<Option<CountryPack>> = StoredValue::new(None);
    let (pack_status, set_pack_status) = signal(PackStatus::Loading);
    let (vintage, set_vintage) = signal(DatasetVintage {
        wpp_vintage: "UN WPP 2024".to_string(),
        estimates_end_year: 2023,
        reference_year: 2026,
        min_birth_year: 1935,
    });

    let (monitor, set_monitor) = signal(SessionMonitor::new());
    set_monitor.update(|m| m.record(MonitorEvent::ViewLoaded));

    Effect::new(move |_| {
        if pack_status.get_untracked() != PackStatus::Loading {
            return;
        }
        wasm_bindgen_futures::spawn_local(async move {
            match fetch_country_pack("/packs/CO.json").await {
                Ok(pack) => {
                    let v = pack.vintage.clone();
                    let clamped_yr = birth_year
                        .get_untracked()
                        .clamp(v.min_birth_year, v.reference_year.saturating_sub(1));
                    pack_store.set_value(Some(pack));
                    set_vintage.set(v.clone());
                    set_birth_year.set(clamped_yr);
                    set_scrub_age.set(usize::from(v.reference_year.saturating_sub(clamped_yr)));
                    set_pack_status.set(PackStatus::Ready);
                }
                Err(err) => {
                    set_pack_status.set(PackStatus::Error(err));
                }
            }
        });
    });

    Effect::new(move |_| {
        if let Some(doc) = web_sys::window().and_then(|w| w.document())
            && let Some(root) = doc.document_element()
        {
            let _ = root.set_attribute(
                "data-theme",
                if dark_theme.get() { "dark" } else { "light" },
            );
            let _ = root.set_attribute("lang", lang.get().as_str());
        }
    });

    let current_cells = Signal::derive(move || {
        if pack_status.get() != PackStatus::Ready {
            return Vec::new();
        }
        let by = birth_year.get();
        pack_store.with_value(|opt| {
            opt.as_ref()
                .and_then(|p| p.cohorts.iter().find(|c| c.birth_year == by))
                .map(|c| c.cells.clone())
                .unwrap_or_default()
        })
    });

    // Headline is ALWAYS pinned to the final `reference_year` cell so historical scrubbing never
    // displays e.g. 1955 figures labeled "in 2026".
    let reference_display = Signal::derive(move || {
        let cells = current_cells.get();
        let cell = cells.last().copied().unwrap_or(SurvivalCell {
            s_low: 0.0,
            s_mid: 0.0,
            s_high: 0.0,
            geography: Geography::National,
            data_status: DataStatus::ModelEstimate,
        });
        format_survival_display(&cell, dot_scale.get(), None, BirthDataQuality::Unreliable)
    });

    // Crowd + timeline readout track the active scrubbed age.
    let scrub_display = Signal::derive(move || {
        let cells = current_cells.get();
        let idx = scrub_age.get().min(cells.len().saturating_sub(1));
        let cell = cells.get(idx).copied().unwrap_or(SurvivalCell {
            s_low: 0.0,
            s_mid: 0.0,
            s_high: 0.0,
            geography: Geography::National,
            data_status: DataStatus::ModelEstimate,
        });
        format_survival_display(&cell, dot_scale.get(), None, BirthDataQuality::Unreliable)
    });

    let scrub_provenance = Signal::derive(move || {
        let cells = current_cells.get();
        let idx = scrub_age.get().min(cells.len().saturating_sub(1));
        cells
            .get(idx)
            .map_or((Geography::National, DataStatus::ModelEstimate), |cell| {
                (cell.geography, cell.data_status)
            })
    });

    let crowd_frame = Signal::derive(move || build_crowd_frame(&scrub_display.get(), true));

    let place_name = move || {
        let l = lang.get();
        pack_store.with_value(|opt| match opt {
            Some(p) => match l {
                Lang::Es => p.name_es.clone(),
                Lang::Pt => p.name_pt.clone(),
                Lang::En => p.name_en.clone(),
            },
            None => "Colombia".to_string(),
        })
    };

    let select_birth_year = move |yr: u16| {
        let v = vintage.get_untracked();
        let clamped = yr.clamp(v.min_birth_year, v.reference_year.saturating_sub(1));
        set_birth_year.set(clamped);
        set_scrub_age.set(usize::from(v.reference_year.saturating_sub(clamped)));
    };

    view! {
        <main class="container">
            <header class="card">
                <div class="controls">
                    <span class="badge">
                        {move || data_as_of_label(lang.get(), vintage.get().reference_year)}
                    </span>
                    <button
                        type="button"
                        class="btn"
                        aria-pressed=move || (lang.get() == Lang::Es).to_string()
                        on:click=move |_| {
                            set_lang.set(Lang::Es);
                            set_monitor.update(|m| m.record(MonitorEvent::LangChanged(Lang::Es)));
                        }
                    >"ES"</button>
                    <button
                        type="button"
                        class="btn"
                        aria-pressed=move || (lang.get() == Lang::Pt).to_string()
                        on:click=move |_| {
                            set_lang.set(Lang::Pt);
                            set_monitor.update(|m| m.record(MonitorEvent::LangChanged(Lang::Pt)));
                        }
                    >"PT"</button>
                    <button
                        type="button"
                        class="btn"
                        aria-pressed=move || (lang.get() == Lang::En).to_string()
                        on:click=move |_| {
                            set_lang.set(Lang::En);
                            set_monitor.update(|m| m.record(MonitorEvent::LangChanged(Lang::En)));
                        }
                    >"EN"</button>
                    <button
                        type="button"
                        class="btn"
                        aria-pressed=move || dark_theme.get().to_string()
                        on:click=move |_| {
                            let next = !dark_theme.get();
                            set_dark_theme.set(next);
                            set_monitor.update(|m| {
                                m.record(MonitorEvent::ThemeChanged(if next {
                                    ThemeMode::Dark
                                } else {
                                    ThemeMode::PaperLight
                                }));
                            });
                        }
                    >
                        {move || if dark_theme.get() { "Paper Light" } else { "Dark" }}
                    </button>
                </div>

                <h1 class="headline">
                    {move || match pack_status.get() {
                        PackStatus::Loading => match lang.get() {
                            Lang::Es => "Cargando datos demográficos reales…".to_string(),
                            Lang::Pt => "Carregando dados demográficos reais…".to_string(),
                            Lang::En => "Loading real demographic data…".to_string(),
                        },
                        PackStatus::Error(err) => format!("Error: {err}"),
                        PackStatus::Ready => format_cohort_headline(
                            lang.get(),
                            &place_name(),
                            birth_year.get(),
                            vintage.get().reference_year,
                            &reference_display.get(),
                        ),
                    }}
                </h1>

                // Controls stay permanently mounted across all signal updates (preserving focus & drag)
                <div class="controls">
                    <label>
                        <span>
                            {move || match lang.get() {
                                Lang::Es => format!("Año de nacimiento: {} ", birth_year.get()),
                                Lang::Pt => format!("Ano de nascimento: {} ", birth_year.get()),
                                Lang::En => format!("Birth year: {} ", birth_year.get()),
                            }}
                        </span>
                        <input
                            type="range"
                            min=move || vintage.get().min_birth_year.to_string()
                            max=move || vintage.get().reference_year.saturating_sub(1).to_string()
                            prop:value=move || birth_year.get().to_string()
                            on:input=move |ev| {
                                if let Ok(v) = event_target_value(&ev).parse::<u16>() {
                                    select_birth_year(v);
                                }
                            }
                        />
                    </label>
                    <button type="button" class="btn" on:click=move |_| select_birth_year(1938)>"1938"</button>
                    <button type="button" class="btn" on:click=move |_| select_birth_year(1950)>"1950"</button>
                    <button type="button" class="btn" on:click=move |_| select_birth_year(1990)>"1990"</button>
                    <button
                        type="button"
                        class="btn"
                        aria-pressed=move || (dot_scale.get() == DotScale::Thousand).to_string()
                        on:click=move |_| {
                            set_dot_scale.set(DotScale::Thousand);
                            set_monitor.update(|m| m.record(MonitorEvent::DotScaleSelected(DotScale::Thousand)));
                        }
                    >{move || format_int_locale(1_000, lang.get())}</button>
                    <button
                        type="button"
                        class="btn"
                        aria-pressed=move || (dot_scale.get() == DotScale::Hundred).to_string()
                        on:click=move |_| {
                            set_dot_scale.set(DotScale::Hundred);
                            set_monitor.update(|m| m.record(MonitorEvent::DotScaleSelected(DotScale::Hundred)));
                        }
                    >"100"</button>
                </div>
            </header>

            <section class="stage-grid">
                <article class="card">
                    <CrowdStage
                        frame=crowd_frame
                        lang=lang.into()
                        dark_theme=dark_theme.into()
                    />
                </article>
                <article class="card">
                    <p class="footnote">
                        {move || {
                            let age = u16::try_from(scrub_age.get()).unwrap_or(u16::MAX);
                            let cal_yr = birth_year.get().saturating_add(age);
                            let (geography, status) = scrub_provenance.get();
                            format!(
                                "{} · {}",
                                format_scrub_readout(lang.get(), cal_yr, age, &scrub_display.get()),
                                format_provenance_label(lang.get(), geography, status)
                            )
                        }}
                    </p>
                    <TimelineStage
                        birth_year=birth_year.into()
                        scrub_age=scrub_age.into()
                        cells=current_cells
                        vintage=vintage.into()
                        lang=lang.into()
                    />
                    <div class="controls">
                        <label>
                            <span>
                                {move || {
                                    let age = scrub_age.get();
                                    let yr = birth_year.get().saturating_add(age as u16);
                                    match lang.get() {
                                        Lang::Es => format!("Explorar edad ({yr}, {age} años): "),
                                        Lang::Pt => format!("Explorar idade ({yr}, {age} anos): "),
                                        Lang::En => format!("Scrub age ({yr}, age {age}): "),
                                    }
                                }}
                            </span>
                            <input
                                type="range"
                                min="0"
                                max=move || current_cells.get().len().saturating_sub(1).to_string()
                                prop:value=move || scrub_age.get().to_string()
                                on:input=move |ev| {
                                    if let Ok(v) = event_target_value(&ev).parse::<usize>() {
                                        set_scrub_age.set(v);
                                        set_monitor.update(|m| m.record(MonitorEvent::TimelineScrubbed));
                                    }
                                }
                            />
                        </label>
                    </div>
                </article>
            </section>

            <footer class="card">
                <p class="footnote">
                    {move || {
                        let note = if pack_status.get() == PackStatus::Ready {
                            pack_store.with_value(|opt| {
                                opt.as_ref().map(|p| p.source_note.clone()).unwrap_or_default()
                            })
                        } else {
                            vintage.get().wpp_vintage
                        };
                        format!("{note} · Local zero-PII session events: {}", monitor.get().total_events())
                    }}
                </p>
                <p class="footnote">
                    {move || provisional_band_note(lang.get())}
                </p>
            </footer>
        </main>
    }
}
