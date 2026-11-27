#!/usr/bin/env bash
set -euo pipefail
APP_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
LAUNCHER="$APP_DIR/Jugar_en_LliureX.sh"
ICON="$APP_DIR/assets/icons/icono.svg"
DESKTOP_DIR="${XDG_DESKTOP_DIR:-$HOME/Escritorio}"
if [[ ! -d "$DESKTOP_DIR" ]]; then DESKTOP_DIR="$HOME/Desktop"; fi
mkdir -p "$DESKTOP_DIR"
OUT="$DESKTOP_DIR/Mundo_de_los_Circuitos.desktop"

# Escapa comillas y barras para el formato Desktop Entry.
escape_desktop() { local value="$1"; value=${value//\\/\\\\}; value=${value//\"/\\\"}; printf '%s' "$value"; }
LAUNCHER_ESCAPED="$(escape_desktop "$LAUNCHER")"
ICON_ESCAPED="$(escape_desktop "$ICON")"
cat > "$OUT" <<DESKTOP
[Desktop Entry]
Version=1.0
Type=Application
Name=Javier y el Mundo de los Circuitos
Comment=Aventura 3D de plataformas
Exec="$LAUNCHER_ESCAPED"
Icon=$ICON_ESCAPED
Terminal=false
Categories=Game;KidsGame;
StartupNotify=true
DESKTOP
chmod +x "$OUT"
echo "Acceso directo creado: $OUT"
echo "En LliureX, si aparece un aviso, elige «Permitir ejecutar» o «Confiar y ejecutar»."
