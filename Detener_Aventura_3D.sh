#!/usr/bin/env bash
set -euo pipefail
PID_FILE="${XDG_CACHE_HOME:-$HOME/.cache}/aventura3d/http-server.pid"
if [[ ! -f "$PID_FILE" ]]; then
  echo "No hay un servidor del juego registrado."
  exit 0
fi
PID="$(cat "$PID_FILE")"
if [[ "$PID" =~ ^[0-9]+$ ]] && kill -0 "$PID" 2>/dev/null; then
  kill "$PID"
  echo "Servidor de Aventura 3D detenido."
else
  echo "El servidor ya estaba detenido."
fi
rm -f "$PID_FILE"
