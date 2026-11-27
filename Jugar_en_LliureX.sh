#!/usr/bin/env bash
set -euo pipefail

APP_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PAGE="$APP_DIR/index.html"

if [[ ! -f "$PAGE" ]]; then
  echo "No encuentro index.html en: $APP_DIR" >&2
  exit 1
fi
if ! command -v python3 >/dev/null 2>&1; then
  echo "Necesitas Python 3 para abrir el juego con su servidor local." >&2
  exit 2
fi

# El motor se carga desde un archivo gzip en base64; un servidor local
# evita las restricciones de seguridad que aplican al abrir index.html como file://.
PORT="$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1",0)); print(s.getsockname()[1]); s.close()')"
CACHE_DIR="${XDG_CACHE_HOME:-$HOME/.cache}/aventura3d"
mkdir -p "$CACHE_DIR"
PID_FILE="$CACHE_DIR/http-server.pid"
LOG_FILE="$CACHE_DIR/http-server.log"

if [[ -f "$PID_FILE" ]]; then
  OLD_PID="$(cat "$PID_FILE" 2>/dev/null || true)"
  if [[ "$OLD_PID" =~ ^[0-9]+$ ]] && kill -0 "$OLD_PID" 2>/dev/null; then
    kill "$OLD_PID" 2>/dev/null || true
  fi
fi

nohup python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$APP_DIR" >"$LOG_FILE" 2>&1 </dev/null &
SERVER_PID=$!
echo "$SERVER_PID" > "$PID_FILE"
sleep 0.7

URL="http://127.0.0.1:$PORT/index.html"
if command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$URL" >/dev/null 2>&1 &
elif command -v firefox >/dev/null 2>&1; then
  firefox --new-window "$URL" >/dev/null 2>&1 &
elif command -v chromium >/dev/null 2>&1; then
  chromium --new-window "$URL" >/dev/null 2>&1 &
else
  echo "Servidor iniciado en: $URL"
  echo "Abre esa dirección en Firefox o Chromium."
fi

echo "Juego iniciado: $URL"
echo "El servidor local sigue activo mientras juegas."
echo "Para detenerlo, ejecuta Detener_Aventura_3D.sh."
