# Continuidad tras la revisión de Astra

18 de diciembre de 2026 · Claude. Parte de `REVISION-ASTRA.md` (revisión de `2436f4c`).
**Todo integrado y publicado** con autorización de Luis: fase 1 en [#128](https://github.com/luisca66/StormStudios/pull/128); fases 2–4 en [#132](https://github.com/luisca66/StormStudios/pull/132) (reúne #129–#131); decisiones de Luis en [#133](https://github.com/luisca66/StormStudios/pull/133); grafía corregida de L7, «connection» en L8 y H9 en [#134](https://github.com/luisca66/StormStudios/pull/134); H7 en [#135](https://github.com/luisca66/StormStudios/pull/135). La segunda revisión de Astra sigue en `CONTINUIDAD-POST-ASTRA-2.md`.

## 1. Hallazgos confirmados

Todos se reprodujeron con una prueba **antes** de corregirlos (`variantes-una-voz.test.ts`, `variantes-cadencias.test.ts`, `voice-leading.test.ts`).

| Hallazgo de Astra | Comprobación | Corrección |
|---|---|---|
| L1–L3: el cierre solo compara el nombre de la nota (Do6 por Do5 aprueba) | Reproducido en L1, L2 y L3 | Cada grado se comprueba en su octava; la tónica de referencia es la que explica más grados, así una nota desplazada recibe **un** aviso en su grado |
| L3: la bajada melódica una octava arriba aprueba (La4 → Sol5 sube una 7a) | Reproducido | La bajada parte de la octava de la melódica ascendente; si toda quedó en otra octava, un aviso en la unión |
| H8: una nota omitida en L2 producía 12 señalamientos | Reproducido (omitir y añadir, modos 1, 3 y 7; modo entero) | Agrupación por la forma de los modos; «Falta el grado III (Mi)», «Sobra Fa♯4»; si falta un modo, se nombra |
| H6: sin grafías, L1–L3 aprueban | Reproducido | Aviso único por archivo (D3) |
| L1–L3 solo leen soprano; notas simultáneas o en otra voz aprueban | Reproducido (incluidos los 56 ataques juntos en L2) | `*_SEVERAL_VOICES` y `*_SIMULTANEOUS_NOTES`; las simultáneas detienen la revisión |
| Mensajes en inglés con nombres españoles; «pitch class», números MIDI | Confirmado en L1, L2, L3, L4 y L6 | Nombres por idioma, con símbolo y octava (Mi♭3, E♭3) |
| L8/L9: mensajes de movimiento genéricos | Confirmado | `mensajes-movimiento.ts`: voces, notas y regla concreta |
| L9: 3/4 y duraciones desconocidas aprueban | Reproducido | `CADENCE_TIME_SIGNATURE` (se detiene) y aviso de duración no medible |
| Redundancias (conteo + grado faltante en L6; V6/3–I doble en L9; duraciones repetidas) | Confirmado | Un solo mensaje por causa |
| H4, H10, citas del catálogo | Confirmado | Función única de la sensible; documento L8 sin «score»; citas corregidas |

## 2. Discrepancias con el diagnóstico de Astra

- **Grafía corregida en L7 (tenor en Re).** Astra sugiere no presentar como falta adicional una grafía que el Maestro ya corrigió para medir el intervalo. Discrepo en parte: escribir Re♭ donde va Do♯ es una falta real (D3) y debe contarse. Lo que sí conviene, y queda pendiente menor, es que el mensaje de la 5a disminuida diga «con la grafía corregida, Sol–Do♯…».
- **Una sola voz en L1–L3 como error.** Astra lo describe como problema; lo implementé como error porque la tarea pide un solo pentagrama. Ninguna de las 40 tareas reales tenía notas en otras voces. Si Luis prefiere un aviso que no reste, es un cambio de una línea (ver decisiones).
- **H9 y H7.** Astra recomendaba H9 «después» y H7 «sin prisa»; quedaron para el final y ya están resueltos (#134, #135; ver §7). Las correcciones urgentes de L3 (unión y mensajes) no esperaron esa reorganización.

## 3. Correcciones por fase

1. **Fase 1 · #128** — L1–L3: registro y cierre, unión de la menor melódica, H8, una sola voz, H6. Nuevo módulo `una-voz.ts`.
2. **Fase 2 · #129** — Mensajes: `mensajes-movimiento.ts`; nombres de nota y tonalidad por idioma; L9 «compás 1» y un aviso de duración por cadencia; L6 sin conteo redundante; L4 serie faltante con explicación; inglés «are an 11th apart».
3. **Fase 3 · #130** — Quintas contrarias extremas (D6), H4, citas del catálogo, H10.
4. **Fase 4** — L9: compás 4/4, duraciones medibles, cadencia invertida explicada una sola vez.

## 4. Pruebas añadidas

- `variantes-una-voz.test.ts`: **25 casos** sobre tareas correctas reales de L1–L3. Cada caso dice qué se sembró, dónde, qué regla debe aparecer y que **ninguna otra** aparezca. Cubre: octava desplazada (grado intermedio, cierre, bajada entera), notas omitidas y añadidas en tres modos distintos, modo completo ausente, grafías ausentes (todas y una), notas en otra voz, notas simultáneas, tarea entera una octava arriba (no debe haber errores) y limpieza de mensajes (sin números internos ni nombres españoles en inglés).
- `variantes-cadencias.test.ts`: 4 casos de compás y duración en L9.
- `voice-leading.test.ts`: quintas contrarias extremas con una no justa (y en voces interiores, permitidas); sensible con tónica presente/ausente, III–IV, soprano que baja y que sube a otra octava.
- Total al cerrar esta etapa: 623 pruebas en 37 archivos (antes 592 en 35). Hoy: **845 pruebas en 41 archivos** (ver `CONTINUIDAD-POST-ASTRA-2.md`).

Las variantes se generan en memoria a partir de los MIDI reales; no hace falta un archivo por caso y la lista de errores esperados queda junto a cada caso.

## 5. Cambios en las respuestas al alumno

Cada cambio de las 40 respuestas de referencia se revisó a mano antes de aceptarlo:

| Archivo | Antes | Ahora | Por qué es mejor |
|---|---|---|---|
| L1 `leccion1.mid` | Aprobado | 1 aviso: faltan grafías | MIDI antiguo; antes se certificaba algo que no se podía leer (H6) |
| L2 `errores-2611`, `tarea-errores` | «expected Eb, got Mi», «got Si bemol» | «got E», «got B flat» | Nombres en el idioma del mensaje |
| L3 `errores-2611` | «pitch class esperado 7, tocado 6» | «En el grado VII escribiste Sol bemol; en la armónica de La bemol menor va Sol» | Sin números internos |
| L1–L3 (títulos) | «Sib Mayor», «Lab menor» | «Si bemol mayor», «La bemol menor» | Igual que L6–L9 |
| L4 `leccion4-errores` | Explicación = título | Qué escribir | Orienta al alumno |
| L6 (varios) | «Mi bemol3», «There is a 12th» | «Mi♭3», «The alto and tenor are a 12th apart» | Legible y correcto en inglés |
| L6 `Do_mayor_errores` | 8 avisos | 7 | El conteo «6 acordes» repetía el grado faltante |
| L8 `Re_mayor_errores` | «5as paralelas · contralto y bajo: 5a justa → 5a justa» | «Contralto y bajo: quintas paralelas. Re3–La3 → Sol3–Re4…» | Voces, notas y regla concreta |
| L9 `cadencias_errores` | 8 avisos | 6 | Duración: un aviso por cadencia; V6/3–I: un solo mensaje que dice que sería auténtica |
| L9 (todos) | «compases 1–1» | «compás 1» | Redacción |

Ninguna tarea correcta dejó de aprobar, salvo `leccion1.mid` por la falta de grafías.

## 6. Decisiones que se le presentaron a Luis

Ya decididas: ver «Lo que decidió Luis» abajo. Se conserva la propuesta original de cada una.

1. **Ritmo y compás en L6–L8.** Hoy no se califican: una tarea de L6 con octavos en 3/4 aprueba aunque la tarea pide enteras en 4/4. *Recomiendo* un aviso informativo que no cuente como error: «Los acordes están bien. Revisa también el ritmo: la tarea pide enteras en 4/4.»
2. **Armaduras deducidas en L8.** `Leccion_8_sin_armaduras_ambiguo.mid` solo tiene Sol mayor al inicio y aprueba con ocho tonalidades deducidas. *Recomiendo* informar qué tonalidad dedujo el Maestro en cada enlace y pedir la armadura donde la tonalidad cambie, sin exigir repetir una armadura vigente.
3. **Repetir tonalidad (L8, L9).** Hoy es un aviso que no resta, como pide el encargo. *Recomiendo* mantenerlo.
4. **Notas en otra voz en L1–L3.** Hoy es un error. Si prefieres un aviso que no reste, se cambia en una línea. *Recomiendo* dejarlo como error: la tarea es de una sola voz.
5. **L4 en varios canales.** El Maestro junta las notas de todos los canales (una tarea con las terceras en otro canal aprueba). *Recomiendo* tolerarlo como instrucción de escritura.
6. **Tabla general de enlaces (antes de los corales).** En `harmonic-material.ts`: I–I aparece prohibido aunque p. 16 §3 exime la repetición; I6/3–III, II6/3–IV y V6/3–VII6/3 no tienen continuación y pasan; se acepta VI–I–II6/3 donde la flecha de la tabla señala II. Hay que confirmar contigo los estados exactos de llegada antes de activar estas reglas (hoy inactivas).
7. **Enunciado de L1.** *Recomiendo* decir expresamente que se cambie la armadura al iniciar cada escala (el Maestro separa las escalas por armadura).
8. **L7: las cuatro entregas.** No se comprueba que el alumno entregue las cuatro voces distintas; cada archivo se revisa solo. *Recomiendo* dejarlo así.

### Lo que decidió Luis (18-dic-2026)

| # | Decisión | Estado |
|---|---|---|
| 1 | Ritmo en L6–L8: aviso que no cuenta como error | Programado (D7) |
| 2 | Armadura faltante en un enlace de L8 que cambia de tonalidad: error | Programado (D8) |
| 3 | Tonalidad repetida: error en L8 (el enunciado ya pedía tonalidades distintas) y en L9 | Programado (D9) |
| 4 | Notas en otra voz en L1–L3: sigue siendo error | Sin cambios |
| 5 | L4 en varias voces: error, como piden la tarea y el video | Programado (D10) |
| 6 | Tabla general de enlaces | Se revisa con Luis al escribir el capítulo de corales |
| 7 | Enunciado de L1: «Cambia la armadura al iniciar cada escala» | Programado (ES/EN) |
| 8 | L7: cada archivo se revisa solo | Sin cambios |

Respuestas de referencia que cambian con estas decisiones (revisadas una por una):
- `Leccion_8_Do_mayor_correcta` y `Leccion_8_Re_mayor_errores`: todos los enlaces en una tonalidad → un error de tonalidad repetida.
- `Leccion_8_sin_armaduras_ambiguo`: solo la armadura de Sol al inicio → 7 errores de armadura, uno por enlace que no está en Sol, con la armadura que falta.
- `Leccion_9_cadencias_misma_tonalidad`: cuatro cadencias en Do → un error de tonalidad repetida.
- Los dos MIDI sintéticos de L4 de octubre repartían las notas en tres voces; se pasaron a una sola voz y su respuesta no cambia. Las tareas reales de L4 ya usaban una sola voz.
- Ninguna tarea correcta real de L6–L8 recibe aviso de ritmo.

## 7. Estado del motor único y próximos pasos

- Las ocho lecciones se revisan desde su ficha (`motor/fichas.ts`) con `revisar()`. El catálogo tenía 121 reglas al cerrar las fases 1–4, 126 tras las decisiones de Luis y hoy **127** (`LINK_NOTE_AGAINST_KEY`, segunda revisión).
- Lo común ya compartido: construcción a cuatro voces, movimiento melódico y armónico, sensible en soprano (H4), grafías, lectura de una voz (`una-voz.ts`) y textos de movimiento (`mensajes-movimiento.ts`).
- **H9 resuelto:** L3 toma sus escalas de `buildScale`; coinciden nota por nota con el cálculo anterior en las 15 tonalidades y las 4 formas, dobles alteraciones incluidas. Ninguna respuesta al alumno cambió.
- **H7 resuelto:** `motor/tonalidad.ts` reúne la armadura vigente, el conteo de grafías y el desempate por prioridades; cada lección conserva su manera de leer la tarea. Ninguna respuesta al alumno cambió.
- **Pendiente H11:** reglas para corales y modo menor (pp. 15–17). Entran después de escribir y confirmar el capítulo del libro, junto con la revisión de la Tabla general de enlaces (decisión 6).
- *Hecho:* L7 dice «Con la grafía corregida (nota N)» cuando un intervalo se mide con la grafía corregida, y los mensajes en inglés de L8 dicen «connection», como la lección.
