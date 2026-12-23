# Synth-Kong · notas de diseño

Renovación completa del 22 de diciembre de 2026. Esencia: retro y simple.

## Lo que no cambia

- Escuchar un intervalo, elegir la respuesta. Acierto sube un sector, error baja uno, se gana en el 20.
- Los mismos grupos de intervalos, instrumentos, modos y grabaciones. Sin música durante la partida: solo suena en la portada.
- Repetir no tiene límite.

## El mundo

- Kong es un gorila robot. Hereda los rasgos de la nave original: visera rosa, orejas amarillas, antena y cuerpo turquesa.
- Los enemigos son aparatos de audio desafinados, uno por zona: vinilo, casete, bocina, medusa de cables y metrónomo.
- Cinco zonas de cuatro sectores. El planeta crece con cada acierto.
- Tres aciertos seguidos: Kong levanta el puño y dispara doble. Seis: triple.

## Cómo está hecho

- `src/art/Sculpt.ts` esculpe cada sprite con volúmenes simples y lo reduce a rampas de seis colores. No hay archivos de imagen.
- `src/art/palette.ts` es la paleta única. `kong.ts`, `ships.ts` y `scenery.ts` contienen los dibujos.
- `src/scene/World.ts` pinta a unas 250 líneas de alto y amplía en múltiplos enteros. Solo dibuja; no conoce las reglas.
- `src/ui/Game.ts` lleva la partida, los controles y el teclado. Las reglas están en `src/game/`.
- `taller.html` muestra todos los sprites en desarrollo (`npm run dev`). No se publica.
- En desarrollo, `window.game` da acceso a la partida para revisar otros sectores.

## Detalles que conviene respetar

- Cada pregunta fija instrumento y dirección al crearse, para que Repetir suene idéntico.
- 4J y 5J aparecen en dos grupos; se unen sin duplicar para que no salgan el doble.
- Los dibujos se preparan mientras el alumno escucha (`pending`), no durante la acción.
- El récord se guarda por combinación de intervalos, instrumento y modo.
- Con «reducir movimiento» activado no hay sacudidas, destellos ni interferencia.
