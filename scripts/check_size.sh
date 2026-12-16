#!/usr/bin/env bash
set -euo pipefail

# Measures Brotli-compressed wire size of the Trunk release WASM bundle.
# Spec Rev 2.1 budget: survivors_web.wasm.br <= 300,000 bytes (300 KB).
DIST_DIR="${1:-crates/survivors-web/dist}"
MAX_BYTES="${MAX_WASM_BR_BYTES:-300000}"

WASM_FILE="$(find "$DIST_DIR" -maxdepth 2 \( -name '*_bg.wasm' -o -name 'survivors-web.wasm' -o -name 'survivors_web.wasm' \) | head -n 1)"
if [[ -z "${WASM_FILE}" ]]; then
  echo "ERROR: no compiled .wasm found under ${DIST_DIR}" >&2
  exit 1
fi

TMP_BR="$(mktemp)"
trap 'rm -f "$TMP_BR"' EXIT
brotli -9 -c "$WASM_FILE" > "$TMP_BR"

RAW_BYTES="$(wc -c < "$WASM_FILE" | tr -d ' ')"
BR_BYTES="$(wc -c < "$TMP_BR" | tr -d ' ')"
echo "WASM raw:    ${RAW_BYTES} bytes (${WASM_FILE})"
echo "WASM brotli: ${BR_BYTES} bytes (budget <= ${MAX_BYTES} bytes)"

if (( BR_BYTES > MAX_BYTES )); then
  echo "FAIL: Brotli WASM size ${BR_BYTES} exceeds budget ${MAX_BYTES}" >&2
  exit 1
fi
echo "PASS: Brotli WASM size within budget."
