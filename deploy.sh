#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

MODE="--prod"
EXTRA_ARGS=()

for arg in "$@"; do
  if [[ "$arg" == "--draft" ]]; then
    MODE=""
  else
    EXTRA_ARGS+=("$arg")
  fi
done

STAGE_DIR=".netlify/deploy-stage"
cleanup() {
  rm -rf "$STAGE_DIR"
}
trap cleanup EXIT

rm -rf "$STAGE_DIR"
mkdir -p "$STAGE_DIR"

# Copy site files while excluding dotfiles (.git, .netlify, etc.) and this script
for item in *; do
  [[ "$item" == "deploy.sh" ]] && continue
  cp -R "$item" "$STAGE_DIR/"
done

if command -v netlify >/dev/null 2>&1; then
  NETLIFY_CMD=(netlify)
else
  NETLIFY_CMD=(npx --yes netlify-cli)
fi

if [[ -n "$MODE" ]]; then
  "${NETLIFY_CMD[@]}" deploy --prod --dir "$STAGE_DIR" --no-build ${EXTRA_ARGS[@]+"${EXTRA_ARGS[@]}"}
else
  "${NETLIFY_CMD[@]}" deploy --dir "$STAGE_DIR" --no-build ${EXTRA_ARGS[@]+"${EXTRA_ARGS[@]}"}
fi
