# Reglas del Maestro Virtual

Versión 2 · 18 de diciembre de 2026 · inventario hecho sobre `main` (`525a67b`).

Este documento dice **qué revisa el Maestro Virtual en cada lección y de dónde sale cada regla**. Es la referencia para revisar el Maestro, ya sea un agente o una persona, y el punto de partida para migrarlo a un solo motor (sección 6).

Si el código y este documento no coinciden, se reporta la diferencia y **no se corrige ninguno de los dos sin decisión de Luis**. Las reglas marcadas como «decisión de Luis» son deliberadas aunque difieran del Curso Medrano.

## 1. Fuentes

| Fuente | Dónde | Uso |
|---|---|---|
| Curso Medrano, versión mecanografiada de 2024 (62 pp.) | `D:\claude_code\maestro-virtual\docs\curso-medrano\Curso Medrano.pdf` (y `.docx`) | Fuente principal; en conflictos manda esta. Llega hasta la modulación diatónica. |
| Curso completo transcrito (cuadernos y notas de Works 2000) | `H:\Clases\Curso Medrano\01-transcripcion\` (empezar por `INDICE.md`) | Material posterior a la p. 62 y antecedentes. |
| Decisiones de Luis | Guion de la Lección 6 (2025), enunciados publicados de cada lección (`content/course/es/*.mdx`) y la sección 5 de este documento | Valores y criterios de las tareas del sitio. |
| Materiales de producción por lección | `H:\Website Clases\NN Lección N\` | Guiones, encargos y MIDI de prueba. |

## 2. Cómo está construido hoy

```
archivo MIDI ──► midi-parser.ts ──► route.ts ──► validador de la lección ──► mensajes ES/EN
                 (notas, voces,     (elige el     (uno por lección,
                  grafías SP:,       validador     usa las piezas comunes)
                  armaduras,         según
                  compases)          lesson-configs.ts)
```

**Piezas comunes** (`lib/maestro-virtual/`):

| Pieza | Qué hace | La usan |
|---|---|---|
| `midi-parser.ts` | Lee el MIDI del secuenciador: notas por voz (canal 0–3 = S, A, T, B), grafía de cada nota (meta `SP:`), armaduras, compases y duración. | Todas |
| `spelling.ts` | Grafías: distingue Fa♯ de Sol♭ y da los nombres en español e inglés. | Todas |
| `music-theory-core.ts` | Teoría: escalas, modos, tríadas y armonización por grado. | L1, L2, L4, L6, L7 |
| `voice-leading.ts` | Intervalos por grafía, movimientos melódicos y armónicos (Medrano pp. 13–15). | L7, L8, L9 |
| `satb-chords-validator.ts` → `analyzeSatbChords` | Construcción de un acorde a cuatro voces (sección 3.5). | L6, L8, L9 |
| `harmonic-material.ts` | Cifrado de grados (I, V6/3…) y la Tabla general de enlaces en modo mayor (Medrano pp. 15–17). | L8, L9 (solo el cifrado) |

**Validadores por lección:** `scale-validator.ts` (L1), `modes-validator.ts` (L2), `minor-scale-validator.ts` (L3), `complete-triads-validator.ts` + `triads-validator.ts` (L4), `satb-chords-validator.ts` (L6), `melodic-lines-validator.ts` (L7), `satb-links-validator.ts` (L8), `cadences-validator.ts` (L9).

**Formato de respuesta:** el sitio no da puntuación. Dice «¡Excelente! Tu ejercicio está correcto.» o «Hay N cosas por corregir.» y lista los errores. En L6–L9 añade la descripción informativa de cada acorde, enlace o cadencia.

## 3. Catálogo de reglas

Cada regla tiene un identificador (el que aparece en el código), lo que revisa, su fuente y las lecciones que la usan.

### 3.1 Archivo

| Regla | Revisa | Fuente | Lecciones |
|---|---|---|---|
| `*_NO_CHORDS`, `MELODY_NO_NOTES`, `MODE_COUNT` (sin notas) | El archivo trae notas. | Técnica | Todas |
| `*_FILE_LIMIT` | Tamaño máximo (64 acordes o notas; L4: 1200 posiciones). | Técnica, protege el servidor | L4, L6–L9 |
| `SCALE_MISSING_KEYSIG`, `MINOR_MISSING_KEYSIG` | Hay armaduras; L1 y L3 identifican cada escala por su armadura. | Diseño del secuenciador | L1, L3 |
| `SATB_VOICE_NOTES`, `MELODY_SIMULTANEOUS_NOTES` | Una sola nota por voz en cada ataque. | Técnica | L6–L9 |
| `SATB_MISSING_VOICE` | Las cuatro voces atacan juntas. | Medrano p. 12 (cuarteto) | L6, L8, L9 |
| `MELODY_SEVERAL_VOICES` | En L7, una sola voz por archivo. | Enunciado L7 | L7 |

### 3.2 Grafía

| Regla | Revisa | Fuente | Lecciones |
|---|---|---|---|
| `SCALE_ENHARMONIC`, `MODE_ENHARMONIC`, `MINOR_ENHARMONIC`, `TRIAD_ENHARMONIC`, `SATB_ENHARMONIC`, `MELODY_ENHARMONIC` | La nota suena bien pero está mal escrita (Mi♯ en lugar de Fa). | Decisión de diseño de Luis: «en armonía, Fa♯ y Sol♭ no son lo mismo» | L1–L4, L6–L9 |
| `SCALE_MISSING_SPELLING`, `MODE_MISSING_SPELLING`, `MINOR_MISSING_SPELLING`, `TRIAD_MISSING_SPELLING`, `SATB_MISSING_SPELLING`, `MELODY_MISSING_SPELLING` | El MIDI trae grafías, es decir, viene del secuenciador de Storm Studios. Es error: sin grafías la tarea no aprueba (a diferencia del aviso de ritmo, D7). | Misma decisión (D3) | L1–L4, L6–L9 |

### 3.3 Escalas y modos (una voz)

| Regla | Revisa | Fuente | Lecciones |
|---|---|---|---|
| `SCALE_COUNT`, `SCALE_MISSING_KEY`, `SCALE_DUPLICATE_KEY`, `SCALE_UNKNOWN_KEY` | Las 15 escalas mayores, una vez cada una, **en cualquier orden**. | Enunciado L1 | L1 |
| `MODE_COUNT`, `MODE_ORDER`, `MODE_WRONG_TONIC`, `MODE_BUILD_ERROR` | 56 notas: los 7 modos paralelos desde una misma tónica, **en orden** jónico → locrio. | Enunciado L2 | L2 |
| `MINOR_COUNT`, `MINOR_ORDER` | Las 15 tonalidades menores **en el orden del enunciado** (Am, Em… A♯m; Dm… A♭m). | Enunciado L3 | L3 |
| `*_NOTE_COUNT` | Notas por escala: 8 (L1, L2); 31 por tonalidad menor (natural 8 + armónica 8 + melódica ↑ 8 + melódica ↓ 7). | Enunciados | L1–L3 |
| `*_WRONG_NOTE` | Cada grado tiene la altura correcta. | Teoría (core; L3 usa tablas propias) | L1–L3 |
| `*_DIRECTION` | Escalas ascendentes; melódica menor descendente hacia abajo. | Enunciados | L1–L3 |
| `SCALE_TONIC_CLOSURE`, `MODE_TONIC_CLOSURE` | Cierra en la tónica una octava arriba. Una nota mal en el I genera también este error; se aceptó así. | Enunciados | L1, L2 |

### 3.4 Tríadas en estado fundamental (L4)

| Regla | Revisa | Fuente |
|---|---|---|
| `TRIAD_MISSING_SCALE`, `TRIAD_DUPLICATE_SCALE` | Las 72 series (12 tónicas × 6 variantes), una vez cada una, en cualquier orden entre series. | Enunciado L4; tónicas confirmadas por Luis |
| `TRIAD_UNRECOGNIZED`, `TRIAD_AMBIGUOUS_SCALE` | Series no reconocibles o ambiguas: se explican y no se cuentan como confirmadas. | Decisión de diseño |
| `TRIAD_MISSING_CHORD`, `TRIAD_EXTRA_CHORD` | Dentro de cada serie, el recorrido I–II–…–VII–I′ (la bajada melódica, de 7 u 8 acordes). | Enunciado L4 |
| `TRIAD_NOTE_COUNT`, `TRIAD_WRONG_NOTE` | Tres notas simultáneas, posición fundamental y cerrada, **en cualquier octava** (registro libre, PR #115). Los errores indican compás y tiempo (PR #116). | Enunciado L4; decisión de Luis |

### 3.5 Construcción de acordes a cuatro voces (`analyzeSatbChords`)

| Regla | Revisa | Fuente | Lecciones |
|---|---|---|---|
| `SATB_UNRECOGNIZED`, `SATB_FOREIGN_NOTE` | El acorde es un grado de la tonalidad y no tiene notas ajenas. | Medrano p. 12 | L6, L8, L9 |
| `SATB_MISSING_ROOT`, `SATB_MISSING_THIRD` | Nunca se suprimen el fundamental ni la 3a. | Medrano p. 12 (supresiones: solo la 5a en acordes mayores y menores) | L6, L8, L9 |
| `SATB_INCOMPLETE_DIMINISHED` | Los disminuidos y aumentados van completos. | Medrano p. 12 | L6, L8, L9 |
| `SATB_LEADING_TONE_DOUBLED` | La sensible no se duplica. | Medrano p. 12 | L6, L8, L9 |
| `SATB_RANGE` | Tesituras con sus extensiones: S Do4–Sol5, A Sol3–Re5, T Si2–Sol4, B Fa2–Si3. | Medrano PDF 2024, figura de la p. 12 (notas negras y extensiones en rojo); guion de Luis 2025. Ver D1 | L6, L8, L9 (y L7 por voz) |
| `SATB_VOICE_CROSSING` | Sin cruce entre voces vecinas. | Medrano p. 12 | L6, L8, L9 |
| `SATB_SPACING` | Separación máxima: S–A una 12a, A–T una 10a, T–B una 15a. | Medrano PDF 2024, figura de la p. 12 (máximos entre paréntesis); guion de Luis 2025. Ver D2 | L6, L8, L9 |
| `SATB_CHORD_INFO` (informativo) | Estado, posición melódica, disposición y duplicaciones de cada acorde. | Medrano pp. 12–13 | L6, L8, L9 |

### 3.6 Movimiento melódico (`voice-leading.ts`)

| Regla | Revisa | Fuente | Lecciones |
|---|---|---|---|
| `MELODIC_FORBIDDEN_INTERVAL` | Solo 2as, 3as, 4a J, 5a J, 6as y 8a J; sin aumentados, 7as ni más de una 8a. | Medrano p. 13, movimientos melódicos §1 | L7, L8, L9 |
| `MELODIC_LEADING_TONE_OCTAVE` | No se salta una 8a con la sensible. | Medrano p. 13 §3 | L7, L8, L9 |
| `MELODIC_DIMINISHED_UNRESOLVED` | 4a, 5a o 7a disminuida solo si la voz cambia luego de dirección. En L8, con un enlace aislado, siempre es error. | Medrano pp. 13–14 §4 | L7, L8, L9 |
| `MELODIC_SUCCESSIVE_LEAPS` | No dos saltos seguidos en la misma dirección, salvo 4a + 5a o 5a + 4a. | Medrano p. 14 §5 | L7, L9 (L8 no aplica: un solo intervalo por voz) |
| `MELODIC_REPEATED_NOTE` | Nota repetida: prohibida en las melodías de L7, permitida en enlaces y cadencias. | Decisión de diseño (enunciado L7) | L7 |

### 3.7 Movimiento armónico (`voice-leading.ts`)

| Regla | Revisa | Fuente | Lecciones |
|---|---|---|---|
| `HARMONIC_PARALLEL_OCTAVES`, `HARMONIC_CONTRARY_OCTAVES` | Sin 8as (ni unísonos) paralelas o contrarias entre cualquier par de voces. | Medrano p. 14, movimientos armónicos §1 | L8, L9 |
| `HARMONIC_PARALLEL_FIFTHS` | Sin 5as justas paralelas; se permiten si una de las dos no es justa. | Medrano p. 14 §1–2 | L8, L9 |
| `HARMONIC_CONTRARY_FIFTHS` | 5as contrarias prohibidas entre voces extremas (S–B), aunque alguna no sea justa (D6); permitidas en voces interiores. | Medrano p. 14 §§1 y 3; D6 | L8, L9 |
| `HARMONIC_SIMULTANEOUS_LEAPS` | No dos saltos simultáneos en la misma dirección, salvo dos 4as justas. | Medrano p. 15 §4 | L8, L9 |
| `LINK_LEADING_TONE_SOPRANO`, `CADENCE_LEADING_TONE_SOPRANO` | Si el soprano tiene la sensible y el acorde siguiente contiene la tónica, sube un semitono (excepto III–IV). | Medrano p. 17 §7 | L8, L9 |

### 3.8 Tareas de enlaces y cadencias

| Regla | Revisa | Fuente | Lección |
|---|---|---|---|
| `LINK_*` | 8 enlaces asignados de dos acordes (I–IV, IV–V, V–I, II–V, V–VI, VI–II, I–VII6/3, IV6/3–V), una tonalidad mayor por enlace, en cualquier orden. Sin revisión entre enlaces. Tonalidad ambigua sin armadura: se explica y no se cuenta. Repetir tonalidad es error (D9). La armadura rige en los dos acordes del enlace, desde el inicio del compás (D8). Si una sola nota ajena a la armadura convierte el enlace en otro de otra tonalidad y corregirla recupera el enlace que falta, se señala esa nota (`LINK_NOTE_AGAINST_KEY`) y no sus consecuencias; si el ejercicio no permite decidir, se dan las dos lecturas. | Medrano pp. 15–17 y Tabla general de enlaces; enunciado L8 | L8 |
| `CADENCE_*` | 4 cadencias (auténtica V–I, plagal IV–I, completa, ampliada con I6/4), 2 + 2 + 3 + 4 = 11 acordes; cada una empieza en compás nuevo; mitades, iguales en las cuatro voces y sin que ninguna siga sonando cuando entra el acorde siguiente (el I final puede ser entera); dos últimos acordes en estado fundamental; I6/4 en tiempo 1 o 3 y solo antes de V–I en la ampliada. | Medrano PDF p. 20; cuaderno vol. I pp. 15–16 | L9 |

## 4. Fichas por lección

| Lección | Tarea | Validador | Reglas | Estado |
|---|---|---|---|---|
| 1 · Escalas mayores | 15 escalas mayores ascendentes, en cualquier orden, una armadura por escala. | `major-scales` | 3.1–3.3 | Publicada |
| 2 · Modos | Una tónica libre y los 7 modos paralelos en orden, 56 notas. | `modes` | 3.1–3.3 | Publicada |
| 3 · Escalas menores | 15 tonalidades menores en el orden del enunciado; 31 notas cada una; armadura de la relativa mayor. | `minor-scales` | 3.1–3.3 | Publicada |
| 4 · Acordes de 5a | 72 series de tríadas en un solo MIDI, en cualquier orden entre series; registro libre. | `triads` | 3.1, 3.2, 3.4 | Publicada |
| 5 · Grados, acordes y tonalidad | Solo teoría; sin tarea MIDI. | — | — | Publicada |
| 6 · Cuarteto vocal armónico | 7 acordes, uno por grado de una tonalidad mayor, en cualquier orden, estado y disposición. | `satb-chords` | 3.1, 3.2, 3.5 + conteo de grados | Publicada |
| 7 · Movimientos melódicos | 4 melodías de 8 notas (una por voz, un archivo cada una), en tonalidad mayor, empiezan y terminan en el I. | `melodic-lines` | 3.1, 3.2, 3.6, tesitura de 3.5 | Publicada |
| 8 · Material armónico y enlaces | 8 enlaces asignados de dos acordes, 16 acordes. | `satb-links` | 3.1, 3.2, 3.5–3.8 | Publicada |
| 9 · Cadencias | 4 cadencias, 11 acordes. | `cadences` | 3.1, 3.2, 3.5–3.8 | En construcción |

Las listas exactas de identificadores por lección están en `data/course/lessons/lesson-configs.ts` (`activeRules`), pero ver H1.

## 5. Decisiones de Luis y precisiones frente al texto de Medrano

No se «corrigen» para que coincidan con otra fuente. D1 y D2 vienen de las figuras del PDF de 2024, más precisas que su texto; D3–D5 son decisiones de diseño del sitio.

| # | Tema | Curso Medrano | Sitio |
|---|---|---|---|
| D1 | Tesituras | La figura de la p. 12 del PDF de 2024 da la tesitura habitual en negro (S Do4–Fa5, A Sol3–Si4, T Do3–Mi4, B Fa2–Si3) y las extensiones en rojo (S Sol5, A Re5, T Si2 y Sol4). | El sitio acepta la tesitura con extensiones: S Do4–Sol5, A Sol3–Re5, T Si2–Sol4, B Fa2–Si3. Coincide con el PDF de 2024. **El core (H3) tiene otros valores, más antiguos: no usarlos.** |
| D2 | Separación entre voces | El texto dice «por lo general no rebasan la octava», la más estricta A–T, y T–B hasta doble octava. La figura de la p. 12 da los valores habituales y, entre paréntesis, los máximos: S–A 10a (12a), A–T 8a (10a), T–B 12a (15a). | El sitio exige los máximos entre paréntesis: S–A 12a, A–T 10a, T–B 15a. |
| D3 | Grafía | En papel la grafía siempre está escrita; un MIDI normal no la guarda. | Siempre se revisa; el MIDI debe venir del secuenciador de Storm Studios. |
| D4 | Registro en L4 | — | Cada acorde en cualquier octava. |
| D5 | Nota repetida | La tabla de intervalos melódicos (p. 13) no la menciona; al repetir acorde «no existe técnica de enlace» (p. 16). | Prohibida en las melodías de práctica de L7; permitida en L8 y L9. |
| D6 | 5as contrarias con una no justa | La p. 14 permite 5as *paralelas* si alguna no es justa (§2) y 5as *contrarias* en voces no extremas (§3); no dice nada de 5as contrarias extremas con una no justa. | Rige la regla general (§1): prohibidas entre soprano y bajo aunque alguna no sea justa. Decisión de Luis, 18-dic-2026. |

| D7 | Ritmo en L6–L8 | Los enunciados piden enteras (L6), cuartos (L7) y dos mitades por compás (L8), en 4/4. | Un ritmo distinto da un aviso que no cuenta como error (`SATB_RHYTHM`, `MELODY_RHYTHM`, `LINK_RHYTHM`): dice qué encontró (silencios, ataques adelantados, figuras de otra duración, compás) con compás y tiempo. Si el archivo no trae duraciones, avisa que no pudo comprobarlas. Decisión de Luis, 18-dic-2026. |
| D8 | Armaduras en L8 | El enunciado pide la armadura de su tonalidad al inicio de cada compás. | Si un enlace reconocido no está en la tonalidad de la armadura vigente en sus dos acordes, es error (`LINK_KEY_SIGNATURE`): falta, llega tarde o cambia dentro del enlace. Decisión de Luis, 18-dic-2026. |
| D9 | Tonalidad repetida | L8 pide «una tonalidad mayor distinta» por enlace; L9 tiene cuatro cadencias. | Error en L8 y L9 (`LINK_REPEATED_KEY`, `CADENCE_REPEATED_KEY`). Decisión de Luis, 18-dic-2026. |
| D10 | Un solo pentagrama | La tarea y el video de L1–L4 piden un solo pentagrama: el de soprano. | Notas en otra voz son error en L1–L3 y también en L4 (`TRIAD_SEVERAL_VOICES`, que revisa igual los acordes). Decisión de Luis, 18-dic-2026. |
## 6. Hallazgos para la migración a un solo motor

Ninguno afecta hoy al alumno. Son el punto de partida para unificar.

- **H1 · Las «reglas activas» no se usan.** *Resuelto:* ahora salen de la ficha de cada lección y el motor solo deja pasar esas reglas. `lesson-configs.ts` lista las reglas de cada lección, pero el servidor no las lee: cada validador decide por su cuenta. Los archivos `data/course/lessons/NN-leccion-N.ts` tienen además un `activeRules: []` vacío. Es el lugar natural para las fichas del motor único.
- **H2 · Motor de reglas sin terminar.** *Resuelto:* se retiró el esqueleto `rule-engine.ts`. El tipo `'satb'` queda solo para probar que un validador sin ruta responde 501.
- **H3 · Segundo juego de reglas SATB sin uso y en conflicto.** *Resuelto:* se retiró de `music-theory-core.ts` (`VOICE_RANGES`, `MAX_VOICE_SPACING`, `analyzeSATBChord`, `validateSATBVoicing`, `validateMelodicMovement`, `validateHarmonicMovement` y tablas melódicas), que tenía tesituras antiguas (S Do4–La5, A Sol3–Mi5, T Do3–La4, B Mi2–Do4) y una separación A–T de una octava. Ningún validador lo usaba.
- **H4 · Regla de la sensible en soprano escrita dos veces** (L8 y L9), con código distinto y el mismo efecto. *Resuelto:* una sola función, `sensibleSopranoSinResolver` en `voice-leading.ts`.
- **H5 · La Tabla general de enlaces ya está programada pero sin uso.** `checkProgression` (enlaces permitidos y continuaciones obligatorias, Medrano pp. 15–17) no se llama en ninguna lección. Servirá para corales.
- **H6 · L1–L3 no avisan si faltan las grafías.** Aceptan en silencio un MIDI sin grafías, mientras que L4 y L6–L9 lo marcan. En L1–L2, el mensaje en inglés de «nota incorrecta» usa el nombre español de la nota tocada. *Resuelto:* L1–L3 avisan una vez por archivo si faltan grafías (D3) y nombran las notas en el idioma del mensaje.
- **H7 · Seis formas distintas de reconocer la tonalidad:** por armadura (L1, L3), por la primera nota (L2), por ajuste de acordes (L6), por ajuste melódico (L7), por enlace (L8) y por cadencia (L9). Un motor único tendría una sola, con las variantes como opciones. *Resuelto (como recomendó Astra, sin forzar una sola manera):* cada lección conserva su lectura, y los criterios compartidos viven en `motor/tonalidad.ts`: armadura vigente (L8, L9), grafías como prueba de la tonalidad (L6–L9) y desempate por prioridades (L6, L7). L2 toma ahora la tónica de la nota que más se repite (segunda revisión de Astra).
- **H8 · L2 corta cada 8 notas.** Una nota de más o de menos desplaza todos los modos siguientes. L4 ya resolvió este problema con un alineamiento tolerante. *Resuelto:* los modos se agrupan por su forma; la nota que falta o sobra se localiza en su modo y los demás quedan intactos.
- **H9 · L3 no usa el motor de teoría**: tiene sus propias tablas de intervalos. *Resuelto:* L3 toma grafías y distancias de `buildScale` (`minorScale`); comprobado nota por nota en las 15 tonalidades y las 4 formas (`minor-scale-core.test.ts`).
- **H10 · `leccion-8-verificacion.md` todavía habla de «score»**, de antes de quitar la puntuación numérica. *Resuelto:* el documento informa aprobado y número de errores.
- **H11 · Reglas de Medrano que aún no están programadas:** el coral empieza y termina en I fundamental, con anacrusa opcional de V (p. 17 §4); los 6/4 no se emplean libremente (p. 16 §2); y los casos especiales del modo menor (p. 17), por ejemplo que en III–VI la sensible sube a la tónica en cualquier voz, o que II y III van completos en menor. Entrarán con los corales y el modo menor.

### Diseño del motor único

Todo vivirá en `lib/maestro-virtual/motor/`:

| Pieza | Contenido |
|---|---|
| `reglas/` | Una regla por archivo, tal como en la sección 3: identificador, ámbito (nota, acorde, enlace, línea o tarea), parámetros, comprobación y mensajes ES/EN. Las reglas que ya existen se mueven sin cambiar su lógica. |
| `lecturas.ts` | Cómo se agrupa el archivo: segmentos por armadura (L1, L3), bloques de notas (L2), series de tríadas con alineamiento tolerante (L4), acordes (L6), una melodía (L7), parejas (L8), cadencias (L9). |
| `tonalidad.ts` | Un solo reconocedor de tonalidad con estrategias (armadura, primera nota, ajuste de acordes, ajuste melódico); sustituye las seis formas actuales (H7). |
| `fichas/` | Una ficha por lección, solo datos: lectura, estrategia de tonalidad, lo que pide la tarea (conteos, orden, tipos) y reglas activas con sus valores. Sustituye a `activeRules` de `lesson-configs.ts` (H1). |
| `motor.ts` | Lee el MIDI, aplica la ficha y devuelve errores y descripciones en el formato actual del servidor. |

Ejemplo de ficha (L6):

```ts
{
  lectura: 'acordes',
  tonalidad: 'ajuste-de-acordes',
  tarea: { acordes: 7, gradosMayores: 'uno-de-cada', orden: 'libre' },
  reglas: {
    'grafia': {}, 'construccion-satb': {},
    'tesitura': { S: 'Do4–Sol5', A: 'Sol3–Re5', T: 'Si2–Sol4', B: 'Fa2–Si3' },
    'separacion': { SA: 12, AT: 10, TB: 15 },
  },
}
```

### Plan de migración

Cada paso es un PR y no cambia lo que ve el alumno.

0. **Limpieza** (hecho): retirar el código muerto (H2, H3).
1. **Pruebas de referencia («fotografías»)** (hecho: `lib/maestro-virtual/referencia.test.ts`, 40 archivos, respuestas en `__snapshots__/referencia/`): guardar la respuesta exacta del Maestro actual para todos los MIDI de prueba de `__fixtures__` y de `H:\Website Clases\`, copiados al repositorio. A partir de aquí, cualquier cambio de respuesta hace fallar las pruebas.
2. **Catálogo** (primera parte hecha: `lib/maestro-virtual/motor/catalogo.ts` lista las 111 reglas con tema, fuente y tipo; `catalogo.test.ts` impide que una regla quede fuera o sobre): mover las reglas existentes a `motor/reglas/` sin cambiar su lógica; los validadores actuales las llaman desde ahí.
3. **L6 con ficha** (hecho: `motor/fichas.ts` define `FICHA_LECCION_6` con la tarea, el límite, las tesituras y separaciones de `motor/parametros.ts` y las reglas activas; solo esas llegan al alumno. `lesson-configs.ts` toma de ahí sus `activeRules`. Las 40 respuestas de referencia no cambiaron.)
4. **L8, L9 y L7** con fichas (hecho: número de acordes o notas, límite, valores del cuarteto, nota repetida en L7 y reglas activas).
5. **L1–L4** con fichas (hecho: fichas con su lectura y reglas activas, sin cambiar mensajes). Pendiente: H6, H8 y H9, que sí cambian mensajes y requieren el visto bueno de Luis.
6. **El servidor lee la ficha** (hecho: `route.ts` llama a `revisar(datos, fichaDe(lección))` de `motor/motor.ts`; una lección sin ficha responde 501). Los antiguos validadores por lección quedan como **lecturas** del motor: cada una agrupa el archivo a su modo (escalas, modos, series, acordes, melodía, enlaces, cadencias) y llama a las reglas comunes. Pendiente, sin prisa: mudar la lógica de esas lecturas a `motor/lecturas/` y unificar el reconocimiento de tonalidad (H7) y la sensible del soprano (H4); las fotografías de §7 garantizan que nada cambie para el alumno.

## 7. Pruebas de referencia

- **Fotografías:** `lib/maestro-virtual/referencia.test.ts` guarda la respuesta exacta del Maestro (resumen, errores y descripciones en ES/EN) para 40 MIDI de prueba (lecciones 1–4 y 6–9; los de `H:` están copiados en `__fixtures__/referencia/`). Un cambio aprobado se registra con `npx vitest run -u` y se revisa en el diff.

- Pruebas automáticas: `lib/maestro-virtual/**/*.test.ts` y `app/api/maestro-virtual/check/route.test.ts`. Con `npx vitest run lib/maestro-virtual app/api/maestro-virtual data/course lib/sequencer`: **845 pruebas en 41 archivos** (19-dic-2026). Las variaciones sistemáticas de la segunda revisión de Astra están en `variantes-astra2.test.ts`.
- MIDI de prueba en el repositorio: `lib/maestro-virtual/__fixtures__/`.
- Tareas de prueba de Luis, por lección: `H:\Website Clases\NN Lección N\`. Por ejemplo, para L6: `Leccion_6_La_mayor_correcta` (sin errores) y `Leccion_6_Si_bemol_mayor_errores` (7 errores, uno por regla).
- Prueba en vivo: `POST https://www.stormstudios.com.mx/api/maestro-virtual/check` con `midi`, `lessonId` (por ejemplo `07-leccion-6`) y `locale`.

## 8. Continuación tras la revisión de Astra (dic. 2026)

Ver `CONTINUIDAD-POST-ASTRA.md` (primera revisión: fases 1–4 y las decisiones D6–D10 de Luis) y `CONTINUIDAD-POST-ASTRA-2.md` (segunda revisión). El catálogo tiene hoy **127 reglas**.
