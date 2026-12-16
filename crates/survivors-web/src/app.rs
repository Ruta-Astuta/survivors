//! Root `SurvivorsApp` walking skeleton component (Task 1 — same-origin `/packs/CO.json`).

use leptos::prelude::*;
use wasm_bindgen::JsCast;
use wasm_bindgen_futures::JsFuture;
use web_sys::Response;

use survivors_core::crowd::build_crowd_frame;
use survivors_core::i18n::{data_as_of_label, format_cohort_headline};
use survivors_core::lexis::format_survival_display;
use survivors_core::monitor::{MonitorEvent, ThemeMode};
use survivors_core::route::Lang;
use survivors_core::types::{BirthDataQuality, CellSource, CountryPack, DotScale, SurvivalCell};
use survivors_core::vintage::DatasetVintage;

use crate::crowd_canvas::CrowdStage;
use crate::monitor_client::SessionMonitor;
use crate::timeline_svg::TimelineStage;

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
    let (lang, set_lang) = signal(detect_browser_lang());
    let (dark_theme, set_dark_theme) = signal(false);
    let (birth_year, set_birth_year) = signal(1950_u16);
    let (dot_scale, set_dot_scale) = signal(DotScale::Thousand);
    let (scrub_age, set_scrub_age) = signal(76_usize);
    let (pack_state, set_pack_state) = signal::<Option<Result<CountryPack, String>>>(None);

    let (monitor, set_monitor) = signal(SessionMonitor::new());
    set_monitor.update(|m| m.record(MonitorEvent::ViewLoaded));

    Effect::new(move |_| {
        if pack_state.get_untracked().is_some() {
            return;
        }
        wasm_bindgen_futures::spawn_local(async move {
            let res = fetch_country_pack("/packs/CO.json").await;
            if let Ok(ref p) = res {
                let default_yr = 1950_u16.max(p.vintage.min_birth_year);
                set_birth_year.set(default_yr);
                set_scrub_age.set(usize::from(
                    p.vintage.reference_year.saturating_sub(default_yr),
                ));
            }
            set_pack_state.set(Some(res));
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
        let by = birth_year.get();
        match pack_state.get() {
            Some(Ok(pack)) => pack
                .cohorts
                .into_iter()
                .find(|c| c.birth_year == by)
                .map(|c| c.cells)
                .unwrap_or_default(),
            _ => Vec::new(),
        }
    });

    let current_display = Signal::derive(move || {
        let cells = current_cells.get();
        let idx = scrub_age.get().min(cells.len().saturating_sub(1));
        let cell = cells.get(idx).copied().unwrap_or(SurvivalCell {
            s_low: 0.0,
            s_mid: 0.0,
            s_high: 0.0,
            source: CellSource::UnProjection,
        });
        format_survival_display(&cell, dot_scale.get(), None, BirthDataQuality::Unreliable)
    });

    let crowd_frame = Signal::derive(move || build_crowd_frame(&current_display.get(), true));

    let vintage_sig = Signal::derive(move || match pack_state.get() {
        Some(Ok(pack)) => pack.vintage,
        _ => DatasetVintage {
            wpp_vintage: "UN WPP 2024".to_string(),
            estimates_end_year: 2023,
            reference_year: 2026,
            min_birth_year: 1935,
        },
    });

    let select_birth_year = move |yr: u16| {
        let v = vintage_sig.get_untracked();
        let clamped = yr.clamp(v.min_birth_year, v.reference_year.saturating_sub(1));
        set_birth_year.set(clamped);
        set_scrub_age.set(usize::from(v.reference_year.saturating_sub(clamped)));
    };

    view! {
        <main class="container">
            <header class="card">
                <div class="controls">
                    <span class="badge">
                        {move || data_as_of_label(lang.get(), vintage_sig.get().reference_year)}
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

                {move || match pack_state.get() {
                    None => view! { <p>"Cargando datos demográficos reales…"</p> }.into_any(),
                    Some(Err(err)) => view! { <p>{format!("Error cargando pack: {err}")}</p> }.into_any(),
                    Some(Ok(pack)) => {
                        let place = match lang.get() {
                            Lang::Es => pack.name_es,
                            Lang::Pt => pack.name_pt,
                            Lang::En => pack.name_en,
                        };
                        let ref_yr = pack.vintage.reference_year;
                        let min_yr = pack.vintage.min_birth_year;
                        view! {
                            <div>
                                <h1 class="headline">
                                    {format_cohort_headline(
                                        lang.get(),
                                        &place,
                                        birth_year.get(),
                                        ref_yr,
                                        &current_display.get(),
                                    )}
                                </h1>
                                <div class="controls">
                                    <label>
                                        <span>
                                            {match lang.get() {
                                                Lang::Es => format!("Año de nacimiento: {} ", birth_year.get()),
                                                Lang::Pt => format!("Ano de nascimento: {} ", birth_year.get()),
                                                Lang::En => format!("Birth year: {} ", birth_year.get()),
                                            }}
                                        </span>
                                        <input
                                            type="range"
                                            min=min_yr.to_string()
                                            max=ref_yr.saturating_sub(1).to_string()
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
                                    >"1.000"</button>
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
                            </div>
                        }.into_any()
                    }
                }}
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
                    <TimelineStage
                        birth_year=birth_year.into()
                        scrub_age=scrub_age.into()
                        cells=current_cells
                        vintage=vintage_sig.get_untracked()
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
                    {move || match pack_state.get() {
                        Some(Ok(pack)) => pack.source_note,
                        _ => "UN WPP 2024".to_string(),
                    }}
                    {" · "}
                    {move || format!("Local zero-PII session events: {}", monitor.get().total_events())}
                </p>
            </footer>
        </main>
    }
}
