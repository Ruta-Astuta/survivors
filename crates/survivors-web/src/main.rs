//! Thin Leptos WASM CSR entrypoint for Survivors (`L2`).
#![forbid(unsafe_code)]

mod app;
mod crowd_canvas;
mod monitor_client;
mod timeline_svg;

fn main() {
    leptos::mount::mount_to_body(app::SurvivorsApp);
}
