# Javier y los Mundos 3D

Aventura de plataformas 3D para navegador con cinco niveles independientes: Circuito Central, Jungla Digital, Ciudad Neón, Océano de Cristal y Fábrica de Juguetes.

## Jugar online

https://javitroqueeee.github.io/adventuregame/

En cada nivel recoges 3 piezas y alcanzas una meta para desbloquear el siguiente mundo.

## Jugar en LliureX

1. Descarga el repositorio como ZIP y extrae todos sus archivos.
2. Ejecuta `./Jugar_en_LliureX.sh`. El abridor inicia un servidor local para que el navegador pueda cargar el motor comprimido.
3. Para crear un acceso directo en el escritorio, ejecuta `./Instalar_acceso_directo.sh`.
4. Para detener el servidor local, ejecuta `./Detener_Aventura_3D.sh`.

## Controles

- WASD o flechas: moverse.
- Espacio: saltar.
- Mayús: correr.
- Q: impulso turbo.
- Ratón arrastrando: girar cámara.
- Rueda del ratón: acercar/alejar cámara.
- C: centrar cámara.
- Esc: pausar.
- M: sonido.
- F: pantalla completa.

El juego utiliza WebGL 1 y geometría 3D generada localmente. No necesita librerías externas ni conexión a Internet para jugar en local.

## Mundos

1. Circuito Central
2. Jungla Digital
3. Ciudad Neón
4. Océano de Cristal
5. Fábrica de Juguetes

## Carpetas

- `index.html`: entrada del juego y GitHub Pages.
- `css/`: estilos.
- `js/`: cargador y motor 3D comprimido.
- `assets/`: iconos e ilustraciones.
- `docs/`: controles y descripción de los mundos.
- `pruebas/`: validador del paquete.
- Scripts `.sh`: ejecución y accesos directos para LliureX.
