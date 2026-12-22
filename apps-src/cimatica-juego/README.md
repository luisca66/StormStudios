# Cimática

Juego 3D de grados de la escala menor. Sustituyó a El Cometa el 2026-12-22 (su código está en `archive/apps/grados-menores-juego`).

## Reglas que decidió Luis
- La mecánica pedagógica es la de grados menores: tonalidad, un grado, reconocerlo. 20 aciertos, dos de retroceso por error, repetir gratis, tres tónicas.
- El alumno elige sus grados entre los 12; no hay preajustes por escala. Un principiante puede empezar solo con I y II.
- Nunca sale la misma nota dos veces seguidas, tampoco con dos grados.
- Hay opción de tiempo libre, sin reloj.
- Sin música de fondo. Notas con los samples de R2 de los demás juegos.
- Cadencia lenta: cada acorde se apaga antes de que entre el siguiente.
- Los grados se rotulan como en el curso: VIIst (subtónica), VIIsen (sensible).
- Incluye IIImaj, la tercera de picardía, y la compara con III cuando el alumno las confunde.

## Código
`degrees.ts` y `selector.ts` son la teoría y el sorteo de El Cometa, con IIImaj añadida. `game.ts` tiene las reglas; `field.ts`, las figuras; `sand.ts`, la arena en GPU; `world.ts`, el templo; `audio.ts`, el sonido.

Las figuras son un modelo simplificado de las de Chladni: la simetría es el número del grado. La arena se alisa antes de cada pregunta para que no delate la respuesta.

`npm run dev` abre en el puerto 5197. Para publicar cambios, `npm run deploy` y después commit de `public/apps/cimatica-juego`.
