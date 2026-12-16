//! Thin Leptos WASM CSR entrypoint for Survivors (`L2`).
#![forbid(unsafe_code)]

use leptos::prelude::*;

fn main() {
    leptos::mount::mount_to_body(|| view! { <main>"Survivors walking skeleton"</main> });
}
