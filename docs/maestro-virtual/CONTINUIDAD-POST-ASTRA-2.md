# Continuidad tras la segunda revisión de Astra

18–19 de diciembre de 2026 · Claude. Parte de `REVISION-ASTRA-2.md` (revisión de `b749638`) y del encargo de Luis que la acompañó. Todo está en la rama `claude/maestro-astra2-l3l2`, en un solo PR con un commit por etapa, para revisarlas por separado sin el problema de los PR apilados de la primera ronda. **No está integrado: espera la autorización de Luis.**

| Etapa | Commit | Qué atiende |
|---|---|---|
| 1 | L3 y L2 | Prioridad 1: notas correctas que recibían correcciones (§1.1 y §1.2 de Astra) |
| 2 | L8 | Prioridad 2: armadura en los dos acordes y una nota contra la armadura (§1.3 y §1.4) |
| 3 | Ritmo y L9 | Prioridad 3: silencios, ataques y compases reales en L6–L8; duraciones de L9 (§1.5 y §1.6) |
| 4 | Mensajes y documentos | Prioridad 4: §1.7 y §3 de Astra, pentagrama de soprano (D10) |
| 5 | Variaciones sistemáticas | Plan de pruebas de Luis y los problemas nuevos que encontró |

## 1. Hallazgos reproducidos

Cada uno se reprodujo con una prueba **antes** de corregirlo; con el código anterior esas pruebas fallan (17 en L2–L3, 4 en L8). Están en `lib/maestro-virtual/variantes-astra2.test.ts`.

| Hallazgo de Astra | Reproducción | Corrección |
|---|---|---|
| §1.1 L3: dos correcciones incompatibles para un Sol4 bien escrito | Sol4 intacto y las seis notas siguientes una octava arriba: el Maestro pedía cambiar el Sol | La bajada se mide siempre desde la tónica de llegada de la subida. Toda la bajada desplazada igual: un aviso en la unión. Un tramo desplazado: un aviso «de VI a I», desde la primera nota equivocada (Fa5) hasta la última. Una nota sola: un aviso en su grado |
| §1.2 L2: sin el primer Do, siete señalamientos | Reproducido, igual que el Do repetido al inicio (8) y al cierre (7) | La tónica es la nota que más se repite (14 veces en la tarea; ningún otro grado pasa de 7). Una tónica repetida en la frontera se une al modo vecino como nota de más. **Las 56 omisiones y las 56 repeticiones dan un solo señalamiento, en su modo** |
| §1.2 «Los demás grados están bien» sin revisar grafía ni octava | Sin Mi y con Re escrito Do doble sostenido | Solo lo dice si también la grafía y la octava están bien; si no, «Revisa también: grado II: escribiste Do doble sostenido; corresponde Re» |
| §1.3 L8: armadura de Re adelantada al tiempo 3 del compás 1 aprobaba | Reproducido | La armadura debe regir en los dos acordes del enlace: «Enlace 1: la armadura cambia a la de Re mayor dentro del enlace, en el acorde 2». Retrasada: «la armadura de Re mayor llega tarde, en el acorde 4». Las ocho omisiones individuales siguen dando solo el error de su enlace |
| §1.4 L8: Si♭ en lugar de Si daba cuatro acusaciones y pedía la armadura de Fa | Reproducido | Ver §3 |
| §1.5 Ritmo: huecos de una figura completa sin aviso | Reproducido en L6, L7 y L8 | El aviso revisa que los ataques sean consecutivos desde el compás 1 y dice dónde: «Hay un silencio entre el acorde 1 (compás 1, tiempo 1) y el acorde 2 (compás 3, tiempo 1)». En L8 la información del enlace usa los compases reales («Enlace 1 (compases 1–2)»). Sigue siendo solo aviso (D7) |
| §1.6 L9: la soprano del acorde 2 invadía la cadencia siguiente | Reproducido | Las cuatro voces de cada acorde duran lo mismo y ninguna sigue sonando cuando entra el acorde siguiente. El I final de la última cadencia puede seguir siendo entera |
| §1.7 Documentos contradictorios | Confirmado; además, en `REGLAS.md` la resolución de H7 estaba pegada a H11 y la de H9 al título de una sección | Corregidos `REGLAS.md`, `CONTINUIDAD-POST-ASTRA.md` y `leccion-8-verificacion.md`, con las cifras actuales |
| §3 Redacción | Confirmado | Todas las propuestas de Astra aplicadas (ver §6) |
| Duda: duración desconocida en L6–L8 | Confirmado | Aviso aparte, sin acusar: «No pude comprobar la duración de todas las notas» (pedido por Luis) |
| Duda: pentagrama único de L4 con todo en tenor | Confirmado: ya era error | Enunciados de L1 y L4 y mensajes dicen «únicamente el pentagrama de soprano» (D10) |

## 2. Hallazgos descartados

Ninguno. Una precisión: en L2, si hay empate entre dos notas como «la más repetida», manda la primera nota, como antes.

## 3. Una nota contra la armadura en L8 (el punto que Luis subrayó)

El Maestro ya no presenta una interpretación incierta como un hecho. Cuando el enlace no cabe en la armadura escrita por **una sola nota ajena a ella**, busca la corrección de medio tono que lo convierte en un enlace asignado de esa tonalidad. Después mira **el ejercicio completo**:

- Si la lectura deducida choca con otro enlace (enlace o tonalidad repetidos) y la corrección recupera un enlace que nadie más cubre, en una tonalidad que ningún otro usa, señala **la nota** y nada más. El caso de Astra queda en un solo error:
  > Enlace 1: el Si♭4 de soprano (acorde 1) no está en la armadura de Sol mayor. Con Si♭4, este enlace se oye como II–V de Fa mayor. Con Si4, como pide la armadura, es I–IV en Sol mayor. Es un enlace que falta, en una tonalidad que ningún otro enlace usa: revisa esa nota.

  El resto del enlace se revisa como si la nota estuviera corregida.
- Si el ejercicio no permite decidir (por ejemplo, el enlace solo), da **las dos lecturas** y deja la decisión al alumno: «Pon la armadura de Fa mayor al inicio de este compás. También puede ser una nota: con Si4, como pide la armadura, es I–IV en Sol mayor. Si eso querías, revisa el Si♭4 de soprano (acorde 1)».
- Lo mismo vale cuando la nota deja el enlace sin reconocer o con dos lecturas posibles.

Nueva regla en el catálogo: `LINK_NOTE_AGAINST_KEY`. D8 y D9 no cambian.

## 4. Nuevos problemas encontrados (por las variaciones sistemáticas)

| Problema | Ejemplo | Corrección |
|---|---|---|
| L1 y L3 separaban escalas solo si una nota caía justo donde cambia la armadura | Sin la primera nota de Sol mayor, L1 daba 3 errores y unía dos escalas; en L3 el error se atribuía a la tonalidad anterior | Se usa la armadura vigente en cada nota (`armaduraEnCadaNota`, en `una-voz.ts`), el mismo criterio que L8 y L9 |
| Una grafía equivocada cambiaba la medida de la separación entre voces | En L8, un tenor mal escrito daba además «demasiada separación» | La separación se mide con la grafía que corresponde al acorde |
| Una nota equivocada daba varios errores en cadena en L6–L9 | «Nota ajena» + «falta la tercera» + «no se reconoce el enlace» + «faltan enlaces» | Una sola causa, un solo mensaje: la nota ajena a medio tono del único miembro que falta dice «probablemente es la tercera, Mi, que falta»; el acorde, enlace o cadencia que no se reconoce por un error ya señalado se dice en ese error; un grado, enlace o cadencia que falta y que explica un acorde dudoso, no reconocido o repetido se dice ahí |

## 5. Pruebas añadidas y resultados

- `variantes-astra2.test.ts` (nuevo):
  - Los casos de Astra (§1.1–1.6), cada uno con lo que debe aparecer y lo que **no** debe aparecer.
  - **Variaciones sistemáticas en L1–L3**: cada nota de una tarea correcta real, en cada posición, equivocada, una octava arriba, mal escrita, omitida y añadida. Resultado: **exactamente un señalamiento, en su escala, modo o tonalidad**, en las 120 notas de L1, las 56 de L2 y las 465 de L3.
  - **Variaciones sistemáticas en L6–L9**: cada nota de cada voz, equivocada, una octava arriba y mal escrita. Resultado: **ninguna acusación fuera del acorde (L6), la nota y sus intervalos (L7), el enlace (L8) o la cadencia (L9) donde está el cambio**. Una grafía equivocada da exactamente un error de grafía.
  - Dos errores independientes (L1 y L8): aparecen los dos y nada más.
  - Ejercicios correctos que admiten otra lectura (L6 y L9 en desorden, L6 de Neon en Mi mayor): aprueban.
- Resultado total: **877 pruebas en 41 archivos**, todas aprobadas (antes 698 en 40). Catálogo: **127 reglas**.

Con las variaciones, ahora en L8 una nota equivocada da un solo señalamiento en al menos 57 de 64 casos (antes en uno: lo normal eran 3 o 4). En L9 lo más común pasó de 4 señalamientos a 2, y los restantes son consecuencias reales dentro de la misma cadencia (por ejemplo, un intervalo melódico que la nota equivocada sí vuelve prohibido).

## 6. Respuestas anteriores y nuevas

Cambios en las 40 respuestas de referencia, revisados uno por uno:

| Archivo | Antes | Ahora |
|---|---|---|
| L3 `errores-2611` | «A flat minor harmonic», «melodic↑», «La bemol menor melódica↑» | «A flat harmonic minor», «A flat ascending melodic minor», «La bemol menor melódica ascendente» |
| L8 `Re_mayor_errores`, L9 `cadencias_errores` (quintas) | «Dos quintas justas seguidas en la misma dirección están prohibidas; solo se permiten si alguna no es justa» | «Las quintas paralelas se prohíben cuando las dos son justas, como aquí» |
| L8 `Re_mayor_errores` (enlace 2) | «Dos voces no pueden pasar de octava (o unísono) a octava, ni siquiera por movimiento contrario» | «Contralto y tenor pasan de una 8a justa a un unísono por movimiento contrario, y eso tampoco se permite. Cambia una de las dos notas de llegada» |
| L9 `cadencias_errores` (duración) | «Los acordes 8, 9 no duran una mitad» / «Chords 8, 9 are not a half note» | «Los acordes 8 y 9 deben durar una mitad cada uno, igual en las cuatro voces» / «Chords 8 and 9 should each last a half note, the same in all four voices» |

Ninguna tarea cambió de aprobada a reprobada ni al revés, y ningún conteo de errores de referencia cambió. Las demás mejoras aparecen solo en las variantes (ver §1 y §3).

## 7. Decisiones pedagógicas para Luis

1. **L7: intervalos con una nota ajena a la tonalidad.** Si el alumno escribe un Fa♯ en Do mayor, hoy el Maestro señala la nota ajena y además los intervalos que forma (por ejemplo, una 4a aumentada). Son consecuencias reales de la misma nota. *Recomiendo* dejarlo así: el intervalo prohibido enseña por qué esa nota no funciona. La alternativa es señalar solo la nota y revisar los intervalos cuando la corrija.
2. **La tabla general de enlaces y H11** siguen esperando al capítulo de corales del libro, como se acordó.

Nada más requiere su decisión: lo demás aplica D1–D10 y lo que Luis pidió en el encargo.

## 8. Estado del Maestro Virtual

- Ocho lecciones (L1–L4, L6–L9) se revisan desde su ficha con un solo motor (`motor/`), 127 reglas en el catálogo.
- Criterios compartidos: armadura vigente en cada nota (L1, L3, L8, L9), grafías como prueba de la tonalidad, construcción a cuatro voces, movimiento melódico y armónico, sensible, lectura de una voz y textos de movimiento.
- Principio nuevo en todo el motor: **una causa, un mensaje**. El error original se nombra; sus consecuencias se dicen dentro de él y no se cuentan otra vez.
- Pendiente: H11 (corales y modo menor) y la Tabla general de enlaces, después del libro.

## 9. Instrucciones para una tercera revisión de Astra

1. Trabaja sobre la rama de este PR (o `main`, si ya se integró) en `C:\Users\Luis\Documents\Claude Cowork\nuevo_website\storm-studios\StormStudios`.
2. Lee este documento, `REVISION-ASTRA-2.md` y `REGLAS.md` (D1–D10 son decisiones de Luis).
3. Corre `npx vitest run lib/maestro-virtual app/api/maestro-virtual data/course lib/sequencer`: deben pasar 877 pruebas en 41 archivos.
4. Comprueba cada fila de §1 y §4 con tus propias variaciones, en particular:
   - L2 con tónicas distintas de Do y con dos errores en el mismo modo.
   - L3 con tramos desplazados en la subida (no solo en la bajada).
   - L8: una nota contra la armadura en enlaces distintos del 1, y dos de esos errores a la vez.
   - L6–L9: cambios en dos voces del mismo acorde.
5. Revisa los mensajes nuevos de §3 y §6 en español e inglés.
6. Fuera de alcance: H11, corales, modo menor y la Tabla general de enlaces.
7. Entrega `REVISION-ASTRA-3.md` con errores, dudas pedagógicas y mejoras opcionales.
