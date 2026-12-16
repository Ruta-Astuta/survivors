//! Main-thread Canvas2D dot-crowd renderer + WCAG 2.2 AA accessible text/table alternative.

use leptos::prelude::*;
use wasm_bindgen::JsCast;
use web_sys::{CanvasRenderingContext2d, HtmlCanvasElement};

use survivors_core::crowd::{CrowdFrame, DotKind};
use survivors_core::i18n::format_int_locale;
use survivors_core::route::Lang;

fn draw_crowd_on_canvas(canvas: &HtmlCanvasElement, frame: &CrowdFrame, dark_theme: bool) {
    let Ok(Some(ctx_obj)) = canvas.get_context("2d") else {
        return;
    };
    let Ok(ctx) = ctx_obj.dyn_into::<CanvasRenderingContext2d>() else {
        return;
    };

    let width = f64::from(canvas.width());
    let height = f64::from(canvas.height());
    ctx.clear_rect(0.0, 0.0, width, height);

    let pad_x = 18.0;
    let pad_y = 18.0;
    let cols = f64::from(frame.cols.max(1));
    let rows = f64::from(frame.rows.max(1));
    let step_x = (width - 2.0 * pad_x) / cols;
    let step_y = (height - 2.0 * pad_y) / rows;
    let radius = (step_x.min(step_y) * 0.36).clamp(2.2, 11.0);

    let (alive_col, subject_col, departed_col) = if dark_theme {
        ("#4db3ae", "#f09a4e", "#3a4652")
    } else {
        ("#1d6b68", "#c4681c", "#d2d6da")
    };

    for dot in &frame.dots {
        let cx = pad_x + (f64::from(dot.col) + 0.5) * step_x;
        let cy = pad_y + (f64::from(dot.row) + 0.5) * step_y;
        ctx.begin_path();
        let _ = ctx.arc(cx, cy, radius, 0.0, core::f64::consts::TAU);
        match dot.kind {
            DotKind::Subject => {
                ctx.set_fill_style_str(subject_col);
                ctx.fill();
            }
            DotKind::Alive => {
                ctx.set_fill_style_str(alive_col);
                ctx.fill();
            }
            DotKind::Uncertain => {
                ctx.set_stroke_style_str(alive_col);
                ctx.set_line_width((radius * 0.34).max(1.1));
                ctx.stroke();
            }
            DotKind::Departed => {
                ctx.set_fill_style_str(departed_col);
                ctx.fill();
            }
        }
    }
}

/// Renders the Canvas2D dot crowd alongside its required accessible table alternative.
#[component]
pub fn CrowdStage(
    frame: Signal<CrowdFrame>,
    lang: Signal<Lang>,
    dark_theme: Signal<bool>,
) -> impl IntoView {
    let canvas_ref = NodeRef::<leptos::html::Canvas>::new();

    Effect::new(move |_| {
        let current_frame = frame.get();
        let is_dark = dark_theme.get();
        if let Some(el) = canvas_ref.get() {
            let canvas: &HtmlCanvasElement = &el;
            draw_crowd_on_canvas(canvas, &current_frame, is_dark);
        }
    });

    let summary_label = move || match lang.get() {
        Lang::Es => "Ver tabla accesible (alternativa textual al gráfico)",
        Lang::Pt => "Ver tabela acessível (alternativa textual ao gráfico)",
        Lang::En => "View accessible summary table (text alternative to chart)",
    };

    view! {
        <div>
            <canvas
                node_ref=canvas_ref
                width="560"
                height="340"
                aria-hidden="true"
            />
            <details>
                <summary>{summary_label}</summary>
                <table class="a11y-table">
                    <thead>
                        <tr>
                            <th>
                                {move || match lang.get() {
                                    Lang::Es => "Grupo",
                                    Lang::Pt => "Grupo",
                                    Lang::En => "Group",
                                }}
                            </th>
                            <th>
                                {move || {
                                    let l = lang.get();
                                    let n = format_int_locale(u64::from(frame.get().scale.as_u16()), l);
                                    match l {
                                        Lang::Es => format!("De cada {n} nacidos"),
                                        Lang::Pt => format!("Em cada {n} nascidos"),
                                        Lang::En => format!("Per {n} born"),
                                    }
                                }}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>
                                {move || match lang.get() {
                                    Lang::Es => "Siguen aquí (piso seguro)",
                                    Lang::Pt => "Continuam aqui (piso seguro)",
                                    Lang::En => "Still here (lower bound)",
                                }}
                            </td>
                            <td>{move || format_int_locale(u64::from(frame.get().alive_count), lang.get())}</td>
                        </tr>
                        <tr>
                            <td>
                                {move || match lang.get() {
                                    Lang::Es => "Banda de incertidumbre",
                                    Lang::Pt => "Faixa de incerteza",
                                    Lang::En => "Uncertainty band",
                                }}
                            </td>
                            <td>{move || format_int_locale(u64::from(frame.get().uncertain_count), lang.get())}</td>
                        </tr>
                        <tr>
                            <td>
                                {move || match lang.get() {
                                    Lang::Es => "Ya partieron",
                                    Lang::Pt => "Já partiram",
                                    Lang::En => "No longer here",
                                }}
                            </td>
                            <td>{move || format_int_locale(u64::from(frame.get().departed_count), lang.get())}</td>
                        </tr>
                    </tbody>
                </table>
            </details>
        </div>
    }
}
