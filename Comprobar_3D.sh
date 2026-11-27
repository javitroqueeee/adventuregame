#!/usr/bin/env bash
set -euo pipefail
APP_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PAGE="$APP_DIR/Diagnostico_3D.html"
for browser in firefox firefox-esr chromium chromium-browser google-chrome google-chrome-stable brave-browser; do
  if command -v "$browser" >/dev/null 2>&1; then exec "$browser" --new-window "$PAGE"; fi
done
if command -v xdg-open >/dev/null 2>&1; then exec xdg-open "$PAGE"; fi
echo "No se ha encontrado un navegador compatible." >&2
exit 2
