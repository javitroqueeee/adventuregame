#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
required=(
  index.html css/estilos.css js/cargar_motor.js js/juego.js.gz.b64
  assets/icons/icono.svg assets/images/portada_circuitos.svg
  assets/worlds/circuitos.svg assets/worlds/jungla.svg
  assets/worlds/neon.svg assets/worlds/oceano.svg assets/worlds/fabrica.svg
  Jugar_en_LliureX.sh Instalar_acceso_directo.sh
)
for file in "${required[@]}"; do
  [[ -s "$ROOT/$file" ]] || { echo "FALTA: $file" >&2; exit 1; }
  echo "OK  $file"
done
bash -n "$ROOT/Jugar_en_LliureX.sh"
bash -n "$ROOT/Instalar_acceso_directo.sh"
bash -n "$ROOT/Comprobar_3D.sh"
bash -n "$ROOT/Detener_Aventura_3D.sh"
python3 - "$ROOT" <<'PY'
from pathlib import Path
import base64, gzip, sys
root = Path(sys.argv[1])
encoded = (root / "js/juego.js.gz.b64").read_text().strip()
source = gzip.decompress(base64.b64decode(encoded)).decode("utf-8")
checks = {
    "cinco mundos": "const worldDefs=[" in source,
    "tres piezas por nivel": "const PIECES_PER_WORLD=3" in source,
    "transición secuencial": "mode='transition'" in source and "loadWorld(transitionTarget)" in source,
    "victoria final": "¡HAS SUPERADO LOS CINCO MUNDOS!" in source,
    "cámara orbital": "camYaw" in source,
}
for name, ok in checks.items():
    print(("OK  " if ok else "FALLO ") + name)
if not all(checks.values()):
    raise SystemExit(1)
print(f"OK: motor descomprimido ({len(source)} caracteres)")
PY
if command -v node >/dev/null 2>&1; then
  python3 - "$ROOT" <<'PY'
from pathlib import Path
import base64,gzip,sys
root=Path(sys.argv[1])
js=gzip.decompress(base64.b64decode((root/'js/juego.js.gz.b64').read_text().strip()))
(root/'js/.motor_temporal.js').write_bytes(js)
PY
  node --check "$ROOT/js/.motor_temporal.js"
  rm -f "$ROOT/js/.motor_temporal.js"
fi
echo "OK: publicación, motor y scripts comprobados."
