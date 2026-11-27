#!/usr/bin/env bash
set -euo pipefail

APP_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PAGE="$APP_DIR/index.html"

if [[ ! -f "$PAGE" ]]; then
  echo "No encuentro index.html en: $APP_DIR" >&2
  read -r -p "Pulsa Intro para salir… " _ || true
  exit 1
fi

# Navegadores habituales en LliureX y distribuciones derivadas de Debian/Ubuntu.
for browser in firefox firefox-esr chromium chromium-browser google-chrome google-chrome-stable brave-browser; do
  if command -v "$browser" >/dev/null 2>&1; then
    exec "$browser" --new-window "$PAGE"
  fi
done

if command -v xdg-open >/dev/null 2>&1; then
  exec xdg-open "$PAGE"
fi
if command -v gio >/dev/null 2>&1; then
  exec gio open "$PAGE"
fi

echo "No se ha encontrado Firefox, Chromium ni un abridor de archivos." >&2
echo "Abre manualmente: $PAGE" >&2
read -r -p "Pulsa Intro para salir… " _ || true
exit 2
