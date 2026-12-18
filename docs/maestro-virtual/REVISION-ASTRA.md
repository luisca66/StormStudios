# Revisión del Maestro Virtual · Storm Studios Learning

18 de diciembre de 2026 · Astra · [Versión de main revisada](https://github.com/luisca66/StormStudios/tree/2436f4cc354eae6a7cab8b80f3602747f4ae554a)

**Mi prioridad sería corregir la lectura de escalas y modos antes de ampliar el Maestro.** Hoy puede felicitar a quien termina dos octavas arriba y señalar doce problemas a quien omitió una sola nota. En cambio, los siete errores del cuarteto en Si♭ y los ocho avisos previstos en los enlaces en Re están bien localizados.

Revisé las 111 entradas del catálogo, las ocho fichas, las tareas en ambos idiomas y las 40 respuestas de referencia. Pasaron las **592 pruebas de 35 archivos**. De los 40 MIDI, 25 fueron aprobados y 15 recibieron 61 señalamientos. Una misma causa puede producir varios. Las pruebas confirman que se conservan las respuestas guardadas. Para juzgarlas musicalmente también leí las notas, las grafías, las voces y los tiempos e hice variaciones en memoria.

La rama local estaba atrasada. Usé una copia temporal de los archivos necesarios de `origin/main` local, completada con los 11 archivos que cambiaron hasta `2436f4c`, verificado en GitHub. Ejecuté `npx vitest run lib/maestro-virtual app/api/maestro-virtual data/course lib/sequencer` allí. No actualicé la rama local, las respuestas guardadas ni los MIDI. No publiqué nada.

Las páginas son las del PDF de 2024. Consulté también el volumen I transcrito, los encargos de producción y los textos que ve el alumno en `content/course/{es,en}/`. Los archivos de `data/course/lessons/` por sí solos no contienen todas las instrucciones. Las rutas cortas de los archivos del corrector parten de `lib/maestro-virtual/`.

## 1. Errores comprobados

### Lo que puede cambiar el resultado del alumno

| Prioridad y archivo | Regla y fuente | Qué comprobé |
|---|---|---|
| Alta · L1 y L2 · `scale-validator.ts` línea 306 y `modes-validator.ts` línea 266 | `SCALE_TONIC_CLOSURE`, `MODE_TONIC_CLOSURE`. Enunciados y catálogo. Medrano pp. 4–5 como contexto | En los dos archivos correctos de noviembre cambié únicamente el Do5 final del primer grupo por Do6, partiendo de Do4. Los dos aprobaron. Se compara el nombre sonoro de la nota y se pierde la octava. Debe haber exactamente 12 semitonos entre extremos. |
| Alta · L3 · `minor-scale-validator.ts` líneas 249–320 | `MINOR_WRONG_NOTE`, `MINOR_DIRECTION`. Medrano p. 7 §§2–3 y tarea L3 | La menor natural de La3 a La5 también aprueba. Más grave aún, subí una octava las siete notas de la bajada melódica. El paso de La4 a Sol5 **sube una séptima** y el Maestro aprueba. Empieza a revisar la bajada después de ese paso. Hay que incluir la tónica compartida al comprobar la dirección y el registro. |
| Alta · L2 · `modes-validator.ts` líneas 144–150 | H8 · `MODE_COUNT`, `MODE_NOTE_COUNT`, `MODE_WRONG_TONIC`, `MODE_DIRECTION`, `MODE_WRONG_NOTE`. Tarea L2, contexto p. 5 | Al quitar el Mi del primer jónico de Do de `correcta-2611.mid` obtuve 12 señalamientos. Uno de cantidad, cinco de nota, uno de dirección y cinco de tónica. Los seis modos siguientes seguían intactos. El último quedó sin revisar completo. La regla de ocho notas por modo figura en el catálogo pero no se emite. Recomiendo localizar primero la omisión y retomar donde vuelva a reconocerse un modo. Si hay duda, pedir que se corrija la cantidad antes de juzgar el resto. |
| Alta · L1–L3 · `scale-validator.ts`, `modes-validator.ts`, `minor-scale-validator.ts`, `motor/fichas.ts` | H6 · familias `SCALE_ENHARMONIC`, `MODE_ENHARMONIC`, `MINOR_ENHARMONIC`. D3, sin página de Medrano | Al quitar todas las grafías de tres ejercicios correctos, los tres aprobaron. El Maestro certifica algo que no pudo leer. Aplicaría D3 con un solo aviso por archivo, también si falta la grafía de una parte. «No puedo comprobar cómo escribiste las notas. Vuelve a exportar el MIDI desde Storm Sequencer». |
| Media · L1–L3 · los mismos tres archivos, L1 línea 91, L2 línea 103 y L3 línea 126 | Lectura de una sola voz, sin regla específica. Fichas de ejercicio y enunciados, sin página de Medrano | Añadí una nota de contralto a cada tarea correcta. Las tres aprobaron porque solo se lee soprano. En L2 también hice coincidir los 56 ataques conservando su orden y el motor aprobó. Una colección de notas simultáneas no es una escala ascendente. |
| Antes de publicar L9 · `cadences-validator.ts` líneas 35–52 y 110–121 | `CADENCE_START_MEASURE`, `CADENCE_SIX_FOUR_WEAK_BEAT`, `CADENCE_DURATION`. Medrano p. 20 §4 y contrato L9 | Cambié el compás declarado de 4/4 a 3/4 en la tarea correcta. Aprobó porque se cuentan siempre grupos de cuatro pulsos. También aprobó una nota sin duración conocida. Primero comprobaría que la tarea está en 4/4 y que se pueden medir las cuatro voces. No extendería «1 o 3» a otros compases. |

### Mensajes que inducen a error o dejan al alumno sin saber qué corregir

| Archivo y regla | Problema y redacción recomendada |
|---|---|
| `scale-validator.ts` línea 323 y `modes-validator.ts` línea 283 · `SCALE_WRONG_NOTE`, `MODE_WRONG_NOTE` · H6, sin página | Comprobé «expected E, got Fa» en L1. En las respuestas de L2 aparecen «expected Eb, got Mi» y «expected B, got Si bemol». Usar «Expected E, got F», «Expected E♭, got E» y «Expected B, got B♭». |
| `minor-scale-validator.ts` líneas 279–282 · `MINOR_WRONG_NOTE` · p. 7 | «Pitch class esperado 7, tocado 6» confunde el número interno del sonido con el grado. En ambos errores de La♭ menor diría «En el VII grado escribiste Sol♭. Debe ser Sol natural». En inglés, «You wrote G♭ on degree VII. It should be G natural.» Indicar armónica o melódica ascendente en el título. |
| `satb-links-validator.ts` líneas 152–161 · `HARMONIC_SIMULTANEOUS_LEAPS` · p. 15 §4 | Enlace 5 en Re. La flecha «4a justa → 5a justa» parece una sucesión permitida por la p. 14. Son dos voces a la vez. «La contralto sube de La3 a Re4 y el tenor de Mi3 a Si3. Ambos saltan hacia arriba. Solo se permiten dos cuartas justas simultáneas en esa dirección». En inglés, «The alto rises a perfect fourth while the tenor rises a perfect fifth. When both voices leap in the same direction, both leaps must be perfect fourths.» |
| `cadences-validator.ts` líneas 119–150 · `HARMONIC_PARALLEL_FIFTHS`, `CADENCE_DURATION` · pp. 14 y 20, duraciones del contrato | La L9 enumera varias prohibiciones en vez de identificar la que ocurrió. «Compás 3, soprano y bajo. Hay quintas paralelas, Sol3–Re5 y La3–Mi5». En inglés, «Measure 3. The soprano and bass move in parallel fifths, G3–D5 to A3–E5.» Son doceavas, quintas compuestas. Los dos avisos idénticos de duración podrían reunirse en «Compás 5. Escribiste el IV y el I6/4 en cuartos. Usa mitades». |

### Qué pasó en los 15 archivos señalados

La columna central cuenta mensajes de error. Contrasté las indicaciones con los MIDI de `__fixtures__/` y `__fixtures__/referencia/`. Donde hay una lista previa de errores pude comprobar la intención. En los demás casos puedo confirmar lo escrito, pero no atribuir al autor la intención de cada nota.

| Lección y archivo MIDI | Avisos | Resultado del contraste |
|---|---:|---|
| 1 · `leccion1-errores` | 1 | Correcto. La doble sostenido por Si en Do mayor. Suena igual y está mal escrito. |
| 2 · `errores-2611` | 1 | Mi natural por Mi♭, III de Do eólico. Correcto. |
| 2 · `tarea-errores` | 2 | El primer grupo es La mixolidio donde va jónico. En La dórico hay Si♭ por Si. Diagnóstico válido. Cambiar Sol por Sol♯ en el primer grupo basta, sin mover modos. |
| 3 · `errores-2611` | 2 | Sol♭ por Sol natural en el VII de La♭ menor armónica y melódica ascendente. La bajada sí lleva Sol♭. |
| 4 · `error` | 1 | En el VII de Do mayor armónica hay Sol–La♯–Do♯ en lugar de Si–Re–Fa. El tiempo 7 es real, el archivo está en 8/4. |
| 4 · `leccion4-errores` | 2 | Mi–Sol♯–Si por Mi–Sol–Si en el III de Do mayor armónica. Falta la serie descendente de Si menor melódica. |
| 4 · `Leccion_4_Luis_registro_libre` | 6 | Confirmé seis acordes con ocho notas equivocadas. En los compases 58, 70, 130 y 142 falta elevar el VI de Mi, Fa, Si♭ y Si menores melódicas ascendentes. En el 117 deben quedar Si–Re–Fa♯ y Re–Fa♯–La. Ninguno es un castigo por la octava elegida. |
| 6 · `Leccion_6_Do_mayor_errores` | 8 | Seis acordes, falta III. Además faltan la tercera del I y la quinta del VII, hay soprano fuera de tesitura, separación excesiva y sensible duplicada en V y VII. El conteo y el grado ausente describen una misma omisión. |
| 6 · `Leccion_6_Re_bemol_mayor_errores_neon` | 6 | Sensible duplicada, tercera ausente, bajo grave, separación, VII incompleto y cruce. El Re♭ del tenor está bien escrito. No corresponde añadir la falta de grafía del otro ejemplo. |
| 6 · `Leccion_6_Si_bemol_mayor_errores` | 7 | **Siete de siete.** Acordes 2 a 6, sensible duplicada, tercera ausente, soprano aguda, separación y quinta ausente del VII. En el 7 coinciden Mi♯ por Fa y cruce del tenor con la contralto. |
| 6 · `leccion-6-sequencer-v4-errores` | 1 | Mi♭2 en bajo, inferior a Fa2. Correcto. |
| 7 · `Leccion_7_Soprano_Do_mayor_errores` | 5 | Fa–Si aumentado, Si repetido, La3 grave, dos cuartas descendentes y final en Mi. Correctos. |
| 7 · `Leccion_7_Tenor_Re_mayor_errores` | 3 | Octava de la sensible, Re♭ por Do♯ y quinta disminuida sin compensar. La explicación usa Do♯ después de corregir mentalmente Re♭. Conviene decirlo. |
| 8 · `Leccion_8_Re_mayor_errores` | 8 | Coinciden las ocho reglas y posiciones de `__fixtures__/lesson8-expected-errors.ts`. Hay 14 acordes. Falta IV6/3–V y II6/3–V no cubre II–V. Además hay quintas paralelas, séptima de tenor, octava a unísono por movimiento contrario, sensible sin resolver y saltos simultáneos. |
| 9 · `Leccion_9_cadencias_errores` | 8 | Coincide con `resultado-gemini-midis.md`, apartado 3. V6/3–I genera dos mensajes, falta la plagal, baja Fa♯ en soprano, hay quintas paralelas y el I6/4 cae en pulso débil por dos cuartos en vez de mitades. |

**Balance.** En estos 15 originales no encontré una acusación musical sin fundamento bajo los criterios actuales. No interpretaría los 61 señalamientos como 61 faltas independientes. Los problemas reproducidos con las variaciones anteriores demuestran que sí puede haber omisiones y acusaciones en cadena fuera de esos ejemplos.

### Catálogo frente a Medrano

De las **111 entradas**, 33 citan el PDF y 78 proceden de las tareas, decisiones de Luis o necesidades de lectura del archivo. Cinco están fuera de uso, las tres del antiguo selector de L4 y las dos de progresiones. La tabla cubre las 33 referencias de `motor/catalogo.ts`. Distingo una cita imprecisa de un error que afecta la calificación.

| Página y reglas | Veredicto |
|---|---|
| 12 · `SATB_MISSING_VOICE`, `SATB_VOICE_CROSSING` | La página define el cuarteto. No ordena literalmente cuatro ataques simultáneos ni formula ahí la prohibición de cruces. Citar también la tarea SATB y el texto de L6. Mantener ambas comprobaciones. |
| 12 · `SATB_UNRECOGNIZED`, `SATB_FOREIGN_NOTE` | La cita es insuficiente. Para los grados corresponden pp. 9–11 y 15. Para las notas del acorde cifrado, p. 17, resumen c. La p. 12 trata de completar cuatro voces. |
| 12 · `SATB_MISSING_ROOT`, `SATB_MISSING_THIRD`, `SATB_INCOMPLETE_DIMINISHED`, `SATB_LEADING_TONE_DOUBLED` | Coinciden. Solo se puede omitir la quinta en mayores y menores. La p. 17 d–f lo precisa. La regla menciona aumentados, pero `satb-chords-validator.ts` solo comprueba aquí el disminuido. Suficiente en el cuarteto mayor actual. Pendiente para el III aumentado del menor. |
| 12–13 · `SATB_RANGE`, `MELODY_RANGE`, `SATB_SPACING`, `SATB_CHORD_INFO` | Conformes con D1 y D2 ya verificadas. Estado por el bajo, posición melódica por soprano, disposición por la posibilidad de intercalar notas entre las tres voces superiores. Las duplicaciones proceden de p. 12. |
| 13–14 · `MELODY_SUMMARY`, `MELODIC_FORBIDDEN_INTERVAL`, `MELODIC_LEADING_TONE_OCTAVE`, `MELODIC_DIMINISHED_UNRESOLVED`, `MELODIC_SUCCESSIVE_LEAPS` | La aplicación coincide con la tabla y las figuras. Precisar en el catálogo las segundas, terceras y sextas mayores o menores, las disminuidas de cuarta, quinta y séptima con cambio de dirección, y **ambos órdenes** de la excepción, cuarta–quinta y quinta–cuarta. El catálogo solo escribe el primero. |
| 14 · `HARMONIC_PARALLEL_OCTAVES`, `HARMONIC_CONTRARY_OCTAVES`, `HARMONIC_PARALLEL_FIFTHS`, `HARMONIC_CONTRARY_FIFTHS` | Se comprueban los seis pares de voces, como pide p. 17 l. Correctas las paralelas justas y la excepción para quintas contrarias fuera de las voces extremas. Se incluyen unísonos y octavas compuestas. Hay una duda sobre quintas desiguales, explicada en la parte 2. |
| 15 · `HARMONIC_SIMULTANEOUS_LEAPS` | Coincide. Los dos saltos en la misma dirección se admiten si ambos son de cuarta justa. |
| 16 · `LINK_UNRECOGNIZED`, `LINK_INFO` | La tabla orienta el cifrado. Reconocer una pareja, decidir entre tonalidades y describirla son funciones de la tarea, no mandatos de esa página. Añadir la referencia al enunciado L8 y a pp. 12–13 para las descripciones. |
| 17 §7 · `LINK_LEADING_TONE_SOPRANO`, `CADENCE_LEADING_TONE_SOPRANO` | Ambas aplicaciones respetan la condición que falta en las dos frases del catálogo. La sensible de soprano sube **si el acorde siguiente contiene la tónica**, salvo III–IV. |
| 20 · `CADENCE_UNRECOGNIZED`, `CADENCE_FINAL_INVERSION`, `CADENCE_SIX_FOUR_WEAK_BEAT`, `CADENCE_SIX_FOUR_POSITION`, `CADENCE_INFO` | Coinciden los cuatro esquemas y los dos últimos acordes en fundamental. La completa admite IV, IV6/3, II, II6/3 o VI antes de V–I. La ampliada admite los cuatro primeros antes de I6/4–V–I. «1 o 3» es la adaptación de pulso fuerte a 4/4. La figura incluye una excepción en 3/4. El lugar exclusivo del I6/4 se refiere a esta tarea. La descripción también usa pp. 12–13. |
| 16 · `PROGRESSION_FORBIDDEN_LINK`, `PROGRESSION_REQUIRED_CONTINUATION` | **Pendiente antes de los corales.** En `harmonic-material.ts`, I–I aparece prohibido aunque el §3 exime la repetición de técnica de enlace. I6/3–III, II6/3–IV y V6/3–VII6/3 quedan sin continuación y pasan. La tabla y el volumen I incluyen las primeras inversiones de partida. Además se acepta VI–I–II6/3 donde la flecha señala II. Verificar los estados exactos de llegada con Luis antes de activar estas dos reglas. Ninguna está activa hoy. |

## 2. Dudas pedagógicas para Luis

### ¿Qué parte de la tarea debe condicionar la aprobación?

Las ocho fichas de `motor/fichas.ts` eligen la lectura apropiada. En L1–L4 las cantidades y el orden están en los archivos que hacen la revisión. En L6–L9 parte de los valores ya está en la ficha. Comparé ambos niveles con `data/course/lessons/NN-leccion-N.ts` y con la tarea que se muestra en español e inglés.

| Lección | Qué coincide y qué queda por decidir |
|---|---|
| L1 · `02-leccion-1.ts` | 15 mayores de ocho notas, en cualquier orden. La armadura delimita cada escala. Recomiendo pedir expresamente en el ejercicio que se cambie al iniciar cada escala. |
| L2 · `03-leccion-2.ts` | Siete modos paralelos, de jónico a locrio, 56 notas sobre una tónica elegida. Corregir la lectura de grupos descrita en H8. |
| L3 · `04-leccion-3.ts` | 15 menores en el orden publicado. Natural, armónica, melódica ascendente y bajada de siete notas, 31 por tonalidad. Explicitar que se usa la armadura de la relativa mayor. La etiqueta interna de mayores no cambia el resultado, la ficha sí llama al corrector de menores. |
| L4 · `05-leccion-4.ts` | Las 12 tónicas y seis series coinciden. Son 564–576 acordes, con tónica inicial opcional en cada bajada. D4 se respeta. El Maestro junta las notas de varios canales. Repartí las terceras de una tarea correcta en otro canal y aprobó. Recomiendo tratar el pentagrama único como instrucción de escritura si la tríada está bien. |
| L5 · `06-leccion-5.ts` | Solo teoría. Es correcto que no haya ficha MIDI. |
| L6 · `07-leccion-6.ts` | Siete grados mayores en orden libre, con estado, posición y disposición libres. No impondría todavía las restricciones de empleo de p. 15 a acordes aislados. Pide enteras en siete compases de 4/4. La duración y el compás no se califican. |
| L7 · `08-leccion-7.ts` | Una voz por entrega, ocho notas, inicio y final en I, tesitura y movimiento. No comprueba que las cuatro entregas cubran voces distintas. Pide cuartos en dos compases de 4/4 sin calificarlos. Para expresar D5 diría «No repitas la misma nota inmediatamente». Volver a la tónica es obligatorio. |
| L8 · `09-leccion-8.ts` | Se comprueban los ocho pares, sus estados y el orden libre. I–IV, IV–V, V–I, II–V, V–VI, VI–II, I–VII6/3 e IV6/3–V. Se respeta la independencia entre pares. Dos mitades por compás, cambio de armadura y variedad de tonalidad se piden con más rigor del que se califica. |
| L9 · `10-leccion-9.ts` | **En construcción.** Coinciden los 11 acordes y las cuatro voces. Comparé el resto con `H:\Website Clases\09 Lección 9\contrato-validador.md`, pues no hay una tarea publicada equivalente a L1–L8. Los cuatro tipos pueden cambiar de orden. Repetir tonalidad solo genera un aviso, como pide el contrato. |

**Mi propuesta para L6–L8.** Mantener la evaluación musical y añadir por separado un aviso de presentación. Cambié las duraciones a octavos en tres tareas correctas y las tres aprobaron. También aprobaron con indicación de 3/4. Las lecturas están en `satb-chords-validator.ts`, `melodic-lines-validator.ts` y `satb-links-validator.ts`. En L8 el encargo original excluye expresamente el ritmo. Dejaría claro al alumno qué se ha comprobado, por ejemplo «Los enlaces son correctos. Revisa también el ritmo y las armaduras antes de dar por terminada la tarea».

**Tonalidades de L8.** El encargo v2 indica que repetir tonalidad solo merece un aviso. Por eso `Leccion_8_Do_mayor_correcta.mid` aprueba. Además, `Leccion_8_sin_armaduras_ambiguo.mid` conserva solo Sol mayor al inicio y recibe aprobación con ocho tonalidades deducidas. El reconocimiento es defendible. El alumno merece saber cuáles dedujo el Maestro. Mi recomendación es conservar el aviso por repetición y pedir que complete las armaduras donde realmente cambie la tonalidad. No exigir que el secuenciador repita una armadura que sigue vigente.

**Quintas contrarias entre soprano y bajo.** La p. 14 §2 permite quintas *paralelas* cuando alguna no es justa. El §3 permite las *contrarias* en voces no extremas. En `voice-leading.ts` se exigen dos quintas justas para denunciar también las contrarias. Mi lectura es que conviene prohibir las contrarias extremas aunque una sea disminuida. Confirmaría contigo ese caso antes de cambiar la evaluación. Tampoco presentaría como falta adicional del alumno una grafía que ya se corrigió al analizar un intervalo, como en el tenor de L7.

**Alcance de las reglas pendientes.** No encontré una regla general adicional que deba imponerse ya a todas las tareas publicadas. Las claves y las plicas de p. 12 son de escritura y no se pueden certificar solo con estas notas MIDI. En L8 los estados asignados ya acotan el material de p. 15. La tabla completa no debe conectar ejercicios independientes.

## 3. Mejoras opcionales y orden recomendado

| Pendiente | Recomendación |
|---|---|
| H8 · primero | Evitar los errores en cadena. Probar una nota omitida y una añadida en cada uno de los siete modos. Comprobar que los modos intactos no reciban reproches. |
| H6 · junto con los cierres de octava | Aplicar D3 en las tres primeras lecciones y separar los nombres de nota por idioma. Tratar una grafía ausente como algo que falta verificar. |
| H9 · después | Pasar las menores al cálculo común solo después de comprobar las 15 tonalidades, las cuatro formas y los dobles sostenidos. Conservar el descenso natural de p. 7. Corregir ahora la unión entre subida y bajada y los mensajes numéricos sin esperar esa reorganización. |
| H4 · antes de publicar L9 | Usar una sola comprobación para la sensible. Probar tónica presente y ausente, III–IV, soprano que baja y soprano que sube a otra octava. Las dos versiones actuales coinciden en los casos revisados. |
| H7 · sin prisa | Compartir los criterios de desempate, conservando la diferencia entre la tonalidad escrita y la deducida. En L2 la primera nota define la tónica. En L8 cada pareja tiene contexto propio. En L9 cada cadencia se interpreta completa. No forzaría una sola manera de reconocerlas. |
| H10 · documental | En `docs/maestro-virtual/leccion-8-verificacion.md` sustituir la puntuación histórica por aprobado, errores y avisos. Conservar el ejemplo con una sola armadura y el control sin ninguna. Aclarar también en `REGLAS.md` §3.5 que L8 y L9 integran la descripción del acorde en la de cada enlace o cadencia. |
| H11 · al preparar corales y modo menor | Primero resolver las repeticiones y continuaciones de p. 16. Después, los estados de III, VI y disminuidos de p. 15, los usos concretos del 6/4 y el comienzo y final en I fundamental, incluida la anacrusa de V que permite I o I6/3 (p. 17 §4). En menor, II y III completos, VII completo en ambos modos y sensible a tónica en cualquier voz en III–VI (p. 17). El §4 del inicio del coral está en la **p. 17** del PDF, aunque H11 lo remite a la 16. |

**Edición bilingüe.** Los mensajes de L6 son los más útiles cuando nombran voz, nota, límite y acorde. Seguiría ese modelo. En `SATB_SPACING` cambiaría «There is a 11th» por «The alto and tenor are an 11th apart». En `TRIAD_MISSING_SCALE` evitaría repetir el título como explicación. En `CADENCE_INFO` usaría «compás 1» y «measure 1» en vez de «compases 1–1» y «measures 1–1». En L8 elegiría «connection» para coincidir con la lección inglesa. En la revisión de L7 aclararía «Con la grafía corregida, Sol–Do♯ es una quinta disminuida» antes de pedir la compensación.

**Criterio de cierre.** Guardaría junto a cada MIDI una lista breve de las faltas que el autor quiso sembrar, su ubicación y qué debe quedar libre de observaciones. Es la manera de distinguir una respuesta que nunca cambió de una respuesta musicalmente correcta. Para el alumno agruparía las consecuencias de un mismo error, como el V invertido que también impide reconocer la cadencia. Así sabrá qué corregir primero.
