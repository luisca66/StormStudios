# PLAN — Cosmic Ear: rediseño completo

## Renovación «La orquesta dormida» (2026-12-22, vigente)

Luis pidió rehacerlo con calidad AAA, conservando pedagogía, afinador y samples. Lo de abajo es historia.

- **Idea**: los mundos perdieron su música. Cada nota cantada rompe su luna y despierta una parte del mundo;
  el acorde completo lo devuelve a la vida y lo une a los demás con una cuerda de luz.
- **Código** (`src/scene/`): `stage.js` dirige menú, vuelo, canto, salto y final. `worlds.js` hornea las
  superficies; `rings.js`, un anillo por instrumento; `planets.js`, acorde y lunas; `spaceship.js`, la nave
  Diapasón; `sky.js`, cuatro sistemas; `effects.js`, `asteroids.js`, `whale.js` y `post.js`. Todo se genera al
  cargar: los modelos de `art/blender/` ya no se usan.
- **Rendimiento**: la PC de Luis tiene gráfica integrada (UHD 770). Por eso el detalle se hornea una vez en
  cubos de textura. En los horneados, `uZero` evita que Windows desenrolle los ciclos: sin él la carga pasa de
  2 a 40 segundos.
- **Gusto de Luis**: anillos finos y elegantes. El primer anillo de Piano, con teclas, le pareció «muy bruto»;
  quedó con hilos dorados agrupados de tres en tres. Luz contenida, nada quemado.
- **Sin pistas de altura a propósito**: la interfaz solo muestra volumen y acierto, nunca si la voz va alta o baja.
- **Repetir el acorde** (R), sin límite y sin perder lunas; el alumno puede silenciar las notas que quiera (bocina de
  cada luna o teclas 1 a 6). Luis rechazó un botón que tocaba la luna suelta: «el chiste es que la desglosen». El
  afinador descansa mientras suena; si queda una sola nota audible, se apaga antes de escuchar.
- **Velocidad de paseo** (lo pidió Luis para disfrutar los escenarios): avance 33, turbo 80, piloto automático 46.
- **Sonido del salto** (`audio/warp-sound.js`): sintetizado y sin tonalidad, para no contaminar el oído. El ascenso es
  continuo porque la carga no dura siempre lo mismo; el trueno cae en el cuadro del destello.
- **Al terminar un sistema** (15 mundos) se salta a otro; antes el jugador se quedaba sin nada que cantar.

Decidido por Luis el 2026-09-26: después de La Pradera, **Cosmic Ear se rediseña completo**. Escrito por
Claude el mismo día. Reparto y flujo: `plantillas-blender/REPARTO-AGENTES.md` (modo automático).
Registro de avance: `REGISTRO-RENOVACION-3D.md` (raíz).

## 1. Qué es hoy

App «Desglose auditivo»: el alumno pilotea una nave entre planetas; al hacer clic en uno suena un
**acorde** (el planeta y sus lunas son las notas) y debe **cantar cada nota** con el micrófono (afinador
propio `PitchTrackerV2`). Opciones: instrumento, número de lunas (1–6 = notas extra), duración.

| Punto | Hoy |
|---|---|
| Código | `src/main.jsx`, 1 740 líneas: React (HUD y menús) + Three (escena) + audio + afinador juntos |
| Three | ✅ **0.160.1 desde 2026-09-26** (antes r128), con `useLegacyLights` y color lineal para verse igual |
| Arte | ~70 mallas de primitivas: nave de cajas y conos, planetas y lunas esferas, estrellas en `Points` |
| Cámara | tercera persona detrás de la nave (0, 3, 10) |

## 2. Fases

| Fase | Qué | Quién | Estado |
|---|---|---|---|
| 1a | Three r128 → 0.160 | Claude | ✅ 2026-09-26; misión probada con micrófono simulado: nave, planetas y HUD sin errores |
| 1b | Partir `main.jsx` en módulos. **Paso 1 ✅** (2026-09-26): `i18n.js`, `config.js`, `ui/icons.jsx`, `pitch/pitch-tracker.js`, `scene/sky.js`, `scene/spaceship.js`, `scene/effects.js`, `scene/planets.js`; `main.jsx` queda con `App` (966 líneas). **Paso 2 ✅** (2026-09-26): `scene/cosmic-scene.js` (clase `CosmicScene`: escena, controles, bucle), `audio/sound-bank.js` (muestras, acordes, música, motor) y `audio/microphone.js`; `App` queda con el estado de React y el afinador (550 líneas) | Claude | ✅ |
| 1c | Conectar `shared-3d` y quitar los modos «legacy» | Claude | ✅ 2026-09-26 |
| 2 | Dirección visual (§3), luz y cielo nuevos | Claude | ✅ 2026-09-26 (luz cálida, nebulosa violeta, estrellas cálidas) |
| 3 | Modelos (§4) en modo automático. ✅ Nave (Claude, 3 372 tri), ✅ 5 planetas-instrumento con anillo que gira (Astra, 21 672 tri), ✅ lunas teñidas por nota (Gemini vía agy, 2 640 tri), ✅ asteroides instanciados (Gemini vía agy, 1 280 tri), ✅ estación de salida bajo la nave (Claude, 6 508 tri) | Claude, Astra, Gemini | ✅ 2026-09-26 |
| 4 | Integración, prueba con micrófono, FPS, publicar | Claude + Luis | ✅ publicado el 2026-09-26 tras la misión real de Luis |

## 3. Dirección visual — **Propuesta** (Claude decide si Luis no la cambia)

**«Sistema solar de juguete musical».** Planetas como instrumentos-mundo: cada uno con anillos que vibran
cuando suena su acorde y lunas que brillan del color de su nota al cantarla (los 12 colores de
`NOTE_COLORS` ya existen). Nebulosa violeta y dorada, estrellas cálidas.

Qué lo distingue: **El Cometa** es hielo, cian y soledad; **El Cosmos** (Walking AP Multi, nivel 3) será
otro espacio. Cosmic Ear es **cálido, colorido y lleno de vida**: violeta `#2a1650` → índigo `#120a2e` de
fondo, acentos dorado `#ffcf5a`, magenta `#ff6fb5`, turquesa `#3fd2c7`.

## 4. Piezas y reparto (propuesta)

| Pieza | Quién | Por qué |
|---|---|---|
| Nave del jugador (partes: casco, cabina, motor con brillo, alerones que se inclinan al alabear) | **Claude** | Protagonista en pantalla todo el tiempo: tiene que ser hermosa |
| Kit de 5 planetas-instrumento (piano, cello, corno, coro, fagot: forma y anillos inspirados en cada uno) | **Astra** | Complejo y creativo, en paralelo a la nave |
| Kit de lunas (3 formas, la nota las tiñe) | Gemini | Simple, receta |
| Asteroides y polvo decorativo (kit instanciado) | Gemini | Simple, receta |
| Estación/baliza de inicio | Gemini | Simple, receta |
| Nebulosa, estrellas, estela del motor | Claude, código | Son efectos |

## 5. Riesgos

- El afinador y el audio no se tocan en la fase 1b: solo se mueven de archivo. Probar cantando.
- React + Three en el mismo componente: la escena pasa a una clase `CosmicScene` que React crea y destruye.
