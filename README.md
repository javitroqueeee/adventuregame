# Javier y los Mundos 3D

Aventura de plataformas 3D para navegador, pensada para ejecutarse también en LliureX.

## Jugar online

Cuando se publique con GitHub Pages, el juego se abrirá desde `index.html` en la raíz del repositorio.

## Jugar en local (LliureX)

1. Extrae o descarga el repositorio completo.
2. Ejecuta `./Jugar_en_LliureX.sh`.
3. Si el navegador no inicia WebGL, ejecuta `./Comprobar_3D.sh` y consulta `Diagnostico_3D.html`.

También se puede abrir `index.html` directamente en Firefox o Chromium.

## Controles

- `WASD` o flechas: moverse.
- `Espacio`: saltar.
- `Mayús`: correr.
- `Q`: impulso turbo.
- Ratón arrastrando: girar cámara.
- Rueda del ratón: acercar/alejar cámara.
- `C`: centrar cámara.
- `Esc`: pausar.
- `M`: sonido.

## Mundos

1. Circuito Central
2. Jungla Digital
3. Ciudad Neón
4. Océano de Cristal
5. Fábrica de Juguetes

Reúne las piezas repartidas por los mundos, supera los obstáculos y llega al portal final.

## Estructura

- `index.html`: página principal del juego (entrada para GitHub Pages).
- `css/`: estilos.
- `js/`: motor y lógica del juego.
- `assets/`: portada, iconos y gráficos de cada mundo.
- `docs/`: controles, estructura y descripción de mundos.
- `pruebas/`: comprobaciones automatizadas.
- `Jugar_en_LliureX.sh`: abridor para LliureX.
- `Instalar_acceso_directo.sh`: crea un acceso directo en el escritorio.

## Requisitos

Navegador moderno con WebGL habilitado. El juego no necesita descargar bibliotecas externas para arrancar.
