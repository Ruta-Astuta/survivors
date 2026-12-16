# Survivors contributor automation (`just --list`)

default: check

fmt:
    cargo fmt --all -- --check

clippy:
    cargo clippy --workspace --all-targets -- -D warnings

test:
    cargo nextest run --workspace

deny:
    cargo deny check

build-web:
    cd crates/survivors-web && trunk build --release

check-size: build-web
    ./scripts/check_size.sh crates/survivors-web/dist

check: fmt clippy test

prototype:
    python3 -m http.server 8080 --bind 127.0.0.1 -d prototype

feedback-digest:
    python3 scripts/review_feedback.py --out docs/reviews/feedback_digest.md
