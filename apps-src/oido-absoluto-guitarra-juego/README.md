# Resonancia — juego 3D de Oído Absoluto Guitarra

Modo juego de la app de oído absoluto con guitarra. Se publica en
`public/apps/oido-absoluto-guitarra-juego` y se abre en
`/apps/oido-absoluto-guitarra/juego`.

```powershell
npm install
npm run dev
npm run build
```

URL local: `http://127.0.0.1:5178/`

Las muestras se reproducen desde el mismo bucket R2 que usa `apps-src/ap-guitar`.

El progreso se guarda en el navegador: respuestas correctas y totales por
altura y cuerda, sesiones, mejor racha y niveles completados. La pantalla
**Bitácora del luthier** resume estos datos sin requerir una cuenta.

El juego está en español e inglés: el sitio lo abre con `?lang=es` o `?lang=en`, y cada texto
lleva sus dos versiones en `t("…", "…")` (`src/i18n.ts`).

## Verificación local

Durante desarrollo, `http://127.0.0.1:5178/?qa=1` reduce temporalmente la meta
a tres aciertos y muestra controles de prueba para recorrer error, repetición,
apertura del rosetón y victoria. Ese panel no se incluye en builds de producción.
También usa una clave de almacenamiento separada, por lo que las pruebas no
alteran la bitácora normal.

## Paisajes (rediseño de diciembre de 2026)

Cada timbre tiene su lugar, y la racha lo enciende: 20 lámparas, las cuerdas del
cielo y el rosetón. Un error apaga todo.

| Timbre | Lugar |
| --- | --- |
| Guitarra | Patio bajo la luna; el fondo es la guitarra y su boca, el rosetón |
| Corno | Bosque de otoño; el tubo serpentea entre los árboles hasta la campana |
| Piano | Lago helado; un piano de cola con la tapa abierta a la aurora |
| Fagot | Cañaveral; el fagot baja su tudel hasta la caña del rosetón |
| Coro | Catedral en ruinas; dos atriles monumentales, sillas y atriles |
| Cello | Cañón; el puente es un arco sobre el camino y la voluta asoma arriba |

- `src/art/`: luz, bruma, cielo, posproceso, suelos y vegetación. `worlds.ts` es la
  tabla de luz de los seis; para cambiar el ambiente de uno, se empieza ahí.
- `src/worlds/`: `garden.ts` (patio, bosque, cañaveral), `stone.ts` (lago, catedral,
  cañón) y `common.ts` (muros, lámparas, cuerdas, rosetón y nodo).
- `src/worlds/instruments.ts`: los seis instrumentos. `awaken` les da la luz que sube con
  la racha; `gain` es cuánto se encienden (Luis prefiere luz contenida).
- Todo es procedural. Los `mundo-*.glb` anteriores ya no se usan; sus fuentes siguen
  en `art/blender/`.
- La calidad gráfica se ajusta sola y también se elige en el menú. Medido en una Intel
  UHD 770 a 1440×810: entre 47 y 54 fps.
- El ajuste de resolución va antes de dibujar: después, deja un cuadro negro.

## Autómata luthier (Blender)

Modelado por Claude con bpy (2026-09-14). Fuente y renders en `art/blender/robot/`.

- `modelar-robot.py` genera `robot.json` (kit.export_parts, 21 548 tri, 16 partes), `robot.glb`,
  `robot.blend` y tres renders. Frente hacia −Z; pies en y = −0.45.
- Partes con pivote en su articulación: `torso` (cadera), `pack` (mochila con forma de caja de
  guitarra), `core` (boca luminosa), `head`, `eyes`, `halo` 0–2, `upperArm`/`forearm` (hombro y codo)
  y `thigh`/`shin` (cadera y rodilla), con `segment` 0 = lado +X. `meta.parents` define la jerarquía.
- `src/robot.ts` arma la jerarquía y anima el paso: muslo y brazo opuestos, rodilla que se dobla en
  el avance, codo flexionado, balanceo de cadera y mochila. `animateRobot` devuelve `true` en cada
  pisada.
- Pisadas: `pasos-robot.mp3` en R2 (bucket `samples-guitarra`, `https://musica.stormstudios.com.mx/pasos-robot.mp3`;
  37 KB, 6 variaciones de 0.33 s cada 0.5 s, caché de un año), recortadas del
  WAV de pasos. `GuitarAudio.playFootstep` las reproduce con Web Audio, sin repetir la anterior y
  con ±7 % de tono; el volumen sigue a la velocidad. El contexto se habilita en el primer clic.
- El JSON se copia a `src/assets/robot.json`: al regenerar, volver a copiarlo.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\Users\Luis\blender-bpy\bpy-run.ps1 apps-src\oido-absoluto-guitarra-juego\art\blender\robot\modelar-robot.py
```

Las miniaturas del menú (`src/assets/miniaturas/*.webp`, 400×360) son capturas de cada mundo con la racha a medias; hay que rehacerlas si cambia el paisaje.
