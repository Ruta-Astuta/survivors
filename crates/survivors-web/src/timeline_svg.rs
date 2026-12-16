//! Scrubbable SVG cohort survival timeline with reactive `DatasetVintage` bounds & CSP-safe SVG coverage stripe.

use leptos::prelude::*;

use survivors_core::route::Lang;
use survivors_core::types::{DataStatus, SurvivalCell};
use survivors_core::vintage::DatasetVintage;

#[derive(Clone, PartialEq)]
struct StripeGeometry {
    backcast_w: f64,
    registered_w: f64,
    estimate_w: f64,
    projection_w: f64,
}

#[derive(Clone, PartialEq)]
struct TimelineGeometry {
    backcast_d: String,
    obs_d: String,
    proj_d: String,
    est_x: f64,
    today_x: f64,
    show_est: bool,
    stripe: StripeGeometry,
}

/// Renders the SVG Lexis survivorship curve, dotted `Last data` divider, colored `Today*` line,
/// `*` projection footnote, and CSP-safe SVG provenance coverage stripe (zero inline `style`).
#[component]
pub fn TimelineStage(
    birth_year: Signal<u16>,
    scrub_age: Signal<usize>,
    cells: Signal<Vec<SurvivalCell>>,
    vintage: Signal<DatasetVintage>,
    lang: Signal<Lang>,
) -> impl IntoView {
    // Memoize curve geometry & coverage counts so scrubbing only moves the cursor circle.
    let geometry = Memo::new(move |_| {
        let data = cells.get();
        let by = birth_year.get();
        let v = vintage.get();
        let max_age = data.len().saturating_sub(1).max(1);
        let pad_l = 44.0_f64;
        let pad_r = 24.0_f64;
        let pad_t = 28.0_f64;
        let pad_b = 26.0_f64;
        let plot_w = 560.0 - pad_l - pad_r;
        let plot_h = 240.0 - pad_t - pad_b;

        let x_of = |age: usize| -> f64 { pad_l + (age as f64 / max_age as f64) * plot_w };
        let y_of = |s: f32| -> f64 { pad_t + (1.0 - f64::from(s).clamp(0.0, 1.0)) * plot_h };

        let mut backcast_d = String::new();
        let mut obs_d = String::new();
        let mut proj_d = String::new();
        let mut backcast_cnt = 0_usize;
        let mut registered_cnt = 0_usize;
        let mut estimate_cnt = 0_usize;
        let mut proj_cnt = 0_usize;

        for (age, cell) in data.iter().enumerate() {
            match cell.data_status {
                DataStatus::Backcast => backcast_cnt += 1,
                DataStatus::Registered => registered_cnt += 1,
                DataStatus::ModelEstimate => estimate_cnt += 1,
                DataStatus::Projection => proj_cnt += 1,
            }
            if age == 0 {
                continue;
            }
            let prev = data[age - 1];
            let seg = format!(
                "M {:.1} {:.1} L {:.1} {:.1} ",
                x_of(age - 1),
                y_of(prev.s_mid),
                x_of(age),
                y_of(cell.s_mid)
            );
            match cell.data_status {
                DataStatus::Backcast => backcast_d.push_str(&seg),
                DataStatus::Registered | DataStatus::ModelEstimate => obs_d.push_str(&seg),
                DataStatus::Projection => proj_d.push_str(&seg),
            }
        }

        let est_age = usize::from(v.estimates_end_year.saturating_sub(by)).min(max_age);
        let show_est = by <= v.estimates_end_year && est_age < max_age;

        let tot = (backcast_cnt + registered_cnt + estimate_cnt + proj_cnt).max(1) as f64;
        let stripe = StripeGeometry {
            backcast_w: (backcast_cnt as f64 / tot) * 100.0,
            registered_w: (registered_cnt as f64 / tot) * 100.0,
            estimate_w: (estimate_cnt as f64 / tot) * 100.0,
            projection_w: (proj_cnt as f64 / tot) * 100.0,
        };

        TimelineGeometry {
            backcast_d,
            obs_d,
            proj_d,
            est_x: x_of(est_age),
            today_x: x_of(max_age),
            show_est,
            stripe,
        }
    });

    let cursor_pos = move || {
        let data = cells.get();
        let max_age = data.len().saturating_sub(1).max(1);
        let cur_age = scrub_age.get().min(max_age);
        let cur_s = data.get(cur_age).map_or(0.0, |c| c.s_mid);
        let pad_l = 44.0_f64;
        let pad_r = 24.0_f64;
        let pad_t = 28.0_f64;
        let pad_b = 26.0_f64;
        let plot_w = 560.0 - pad_l - pad_r;
        let plot_h = 240.0 - pad_t - pad_b;
        let cx = pad_l + (cur_age as f64 / max_age as f64) * plot_w;
        let cy = pad_t + (1.0 - f64::from(cur_s).clamp(0.0, 1.0)) * plot_h;
        (cx, cy)
    };

    view! {
        <div>
            <svg class="timeline" viewBox="0 0 560 240" role="img" aria-label="Cohort survival timeline">
                <line x1="44" y1="28" x2="536" y2="28" stroke="var(--border)" stroke-dasharray="2 3" />
                <line x1="44" y1="121" x2="536" y2="121" stroke="var(--border)" stroke-dasharray="2 3" />
                <line x1="44" y1="214" x2="536" y2="214" stroke="var(--border)" />

                <path
                    d=move || geometry.get().backcast_d
                    fill="none"
                    stroke="var(--model-stripe)"
                    stroke-width="2.6"
                    stroke-dasharray="4 3"
                />
                <path
                    d=move || geometry.get().obs_d
                    fill="none"
                    stroke="var(--alive)"
                    stroke-width="2.6"
                />
                <path
                    d=move || geometry.get().proj_d
                    fill="none"
                    stroke="var(--proj-stripe)"
                    stroke-width="2.8"
                    stroke-dasharray="5 3"
                />

                {move || {
                    let geo = geometry.get();
                    let est_x = geo.est_x;
                    let today_x = geo.today_x;
                    let show_est = geo.show_est;
                    let est_end = vintage.get().estimates_end_year;
                    let l = lang.get();
                    let last_lbl = match l {
                        Lang::Es => format!("Último dato ({est_end})"),
                        Lang::Pt => format!("Último dado ({est_end})"),
                        Lang::En => format!("Last data ({est_end})"),
                    };
                    let today_lbl = match l {
                        Lang::Es => "Hoy*",
                        Lang::Pt => "Hoje*",
                        Lang::En => "Today*",
                    };
                    view! {
                        <g>
                            {show_est.then(|| view! {
                                <g>
                                    <line
                                        x1=format!("{est_x:.1}")
                                        x2=format!("{est_x:.1}")
                                        y1="28"
                                        y2="214"
                                        stroke="var(--ink-muted)"
                                        stroke-width="1.6"
                                        stroke-dasharray="2 3"
                                    />
                                    <text
                                        x=format!("{:.1}", est_x - 6.0)
                                        y="18"
                                        text-anchor="end"
                                        font-size="10.5"
                                        fill="var(--ink-muted)"
                                    >{last_lbl}</text>
                                </g>
                            })}
                            <line
                                x1=format!("{today_x:.1}")
                                x2=format!("{today_x:.1}")
                                y1="28"
                                y2="214"
                                stroke="var(--subject)"
                                stroke-width="2.2"
                            />
                            <text
                                x=format!("{today_x:.1}")
                                y="18"
                                text-anchor="middle"
                                font-size="11.5"
                                font-weight="700"
                                fill="var(--subject)"
                            >{today_lbl}</text>
                        </g>
                    }
                }}

                <circle
                    cx=move || format!("{:.1}", cursor_pos().0)
                    cy=move || format!("{:.1}", cursor_pos().1)
                    r="5.5"
                    fill="var(--subject)"
                    stroke="var(--surface)"
                    stroke-width="2"
                />
            </svg>

            // CSP-safe 4-segment SVG coverage stripe by DataStatus (zero inline `style`).
            <svg
                class="stripe-svg"
                viewBox="0 0 100 10"
                preserveAspectRatio="none"
                role="img"
                aria-label="Data coverage stripe"
            >
                <rect
                    x="0"
                    y="0"
                    height="10"
                    width=move || format!("{:.2}", geometry.get().stripe.backcast_w)
                    class="stripe-model"
                />
                <rect
                    x=move || format!("{:.2}", geometry.get().stripe.backcast_w)
                    y="0"
                    height="10"
                    width=move || format!("{:.2}", geometry.get().stripe.registered_w)
                    class="stripe-reg"
                />
                <rect
                    x=move || format!("{:.2}", geometry.get().stripe.backcast_w + geometry.get().stripe.registered_w)
                    y="0"
                    height="10"
                    width=move || format!("{:.2}", geometry.get().stripe.estimate_w)
                    class="stripe-est"
                />
                <rect
                    x=move || format!("{:.2}", geometry.get().stripe.backcast_w + geometry.get().stripe.registered_w + geometry.get().stripe.estimate_w)
                    y="0"
                    height="10"
                    width=move || format!("{:.2}", geometry.get().stripe.projection_w)
                    class="stripe-proj"
                />
            </svg>

            <p class="footnote">
                {move || {
                    let v = vintage.get();
                    let ref_year = v.reference_year;
                    let est_end = v.estimates_end_year;
                    let wpp = v.wpp_vintage;
                    match lang.get() {
                        Lang::Es => format!(
                            "* Hoy ({ref_year}): los años {}–{ref_year} son proyecciones oficiales de variante media ({wpp}), ya que los datos observados concluyen en {est_end}.",
                            est_end + 1
                        ),
                        Lang::Pt => format!(
                            "* Hoje ({ref_year}): os anos {}–{ref_year} são projeções oficiais de variante média ({wpp}), pois os dados observados encerram em {est_end}.",
                            est_end + 1
                        ),
                        Lang::En => format!(
                            "* Today ({ref_year}): years {}–{ref_year} are official medium-variant projections ({wpp}), as observed estimates end in {est_end}.",
                            est_end + 1
                        ),
                    }
                }}
            </p>
        </div>
    }
}
