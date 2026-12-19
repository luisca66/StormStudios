# Segunda revisión del Maestro Virtual

18 de diciembre de 2026 · Astra · [Versión revisada b749638](https://github.com/luisca66/StormStudios/commit/b7496383f9ff960ad6badb601b162d043eb715b4)

**Corregiría primero la bajada de L3 y la agrupación de L2.** En ambos casos el Maestro puede pedir al alumno que cambie notas que están bien. En L8 conviene distinguir una armadura ausente de una tonalidad deducida a partir de una nota equivocada.

Revisé únicamente los cambios entre `2436f4c` y `b749638` de los PR #128, #132, #133, #134 y #135. Git no permitió escribir en `.git/FETCH_HEAD`. Comprobé directamente en GitHub que su rama principal, la referencia local `origin/main` y la carpeta de trabajo coincidían en el mismo punto. No hizo falta cambiar de versión.

Pasaron las **698 pruebas en 40 archivos** con `npx vitest run lib/maestro-virtual app/api/maestro-virtual data/course lib/sequencer`. De los 40 MIDI de referencia, 21 aprueban y 19 reciben en conjunto 69 señalamientos de error. Comparé las respuestas modificadas en español e inglés. Para las pruebas adicionales alteré en memoria las notas, voces, tiempos o armaduras después de leer los MIDI. No modifiqué los originales ni el código. Estas variaciones comprueban la revisión musical, no la exportación ni la pantalla del sitio.

Las rutas cortas de los archivos de revisión parten de `lib/maestro-virtual/`. Tomé D1–D10 como decisiones firmes. Quedan fuera los corales, H11 y la Tabla general de enlaces.

## 1. Errores comprobados

### 1. L3 puede dar dos correcciones incompatibles para la misma nota correcta

**Prioridad alta.** `minor-scale-validator.ts`, alrededor de la línea 337 · `MINOR_DIRECTION`.

En `leccion3-correcta.mid` dejé intactos el La4 de llegada y el Sol4 que comienza la bajada de La menor melódica. Subí una octava solo las seis notas siguientes, de Fa a La. El Maestro contestó lo siguiente.

> Después de La4, el final de la melódica ascendente, la bajada debe empezar un grado abajo, en Sol4. Escribiste Sol4, una octava más arriba.

> Escribiste Sol4, una octava más abajo de lo que corresponde: el grado VII es Sol5.

El alumno escribió bien Sol4. El Maestro deduce la octava por mayoría y confunde una bajada parcialmente desplazada con una bajada entera desplazada. **El primer error está en Fa5**, que debería ser Fa4. La referencia para toda la bajada debe seguir siendo la tónica de llegada. Si seis notas consecutivas están una octava arriba, basta señalar el tramo de Fa a La. Conservar el aviso único en la unión cuando las siete estén desplazadas por igual.

### 2. L2 todavía puede convertir una nota de más o de menos en varios modos equivocados

**Prioridad alta.** `modes-validator.ts`, líneas 128–244 · H8, `MODE_COUNT`, `MODE_NOTE_COUNT`, `MODE_WRONG_TONIC` y `MODE_ORDER`.

Partí de `referencia/leccion-2/correcta-2611.mid`, con los siete modos de Do. Probé quitar, una por una, las 56 notas. También probé duplicar cada nota con ataques separados.

| Cambio único | Respuesta actual | Respuesta que corresponde |
|---|---|---|
| Quitar el primer Do del jónico | Siete señalamientos. Toma Re como tónica y reprocha a los otros seis modos comenzar en Do. | Los seis modos completos respaldan Do. Indicar que parece faltar el Do inicial del jónico. |
| Duplicar el primer Do y mantener pulsos sucesivos | Ocho señalamientos. Cuenta ocho modos, crea un jónico de una nota y desplaza los demás. | Señalar el Do sobrante y conservar los siete modos. |
| Duplicar el Do agudo que cierra el jónico | Siete señalamientos. El Do adicional se convierte en un supuesto dórico de una nota. | Localizar la repetición en la unión y evitar reproches a los modos posteriores. |

Las otras 55 omisiones produjeron un solo señalamiento cada una. En las duplicaciones, **13 de 56** produjeron más de uno. Todas esas posiciones eran tónicas de comienzo o cierre. La mejora para notas interiores es real. Falta comprobar los límites entre modos antes de decidir que hay un modo nuevo.

Hay además una afirmación que conviene retirar. Si falta el Mi del jónico y el Re está escrito Do doble sostenido, el Maestro dice «Los demás grados del Jónico están bien». Para localizar el hueco solo comparó cómo suenan. Debe revisar también la grafía y la octava de los grados identificados o limitarse a decir «Falta el grado III (Mi)». Esto vale también para «Sin ella el modo está bien» y sus equivalentes en inglés.

### 3. L8 acepta una armadura que cambia a mitad del enlace

**Prioridad alta.** `satb-links-validator.ts`, líneas 36–46 y 122–127 · `LINK_KEY_SIGNATURE`, D8. El enunciado pide la armadura al inicio del compás.

En `Leccion_8_tonalidades_variadas_correcta.mid` adelanté la armadura de Re mayor del comienzo del compás 2 al tiempo 3 del compás 1. Dejé todas las notas intactas. **Aprobó sin aviso.** El primer acorde del enlace 1 sigue en Sol, pero su segundo acorde ya lleva la armadura de Re. Al consultar solo el primer ataque de cada pareja, ambos comienzos parecen correctos.

Conviene comprobar que la armadura cubra ambos acordes y que el cambio se haga al comenzar el compás correspondiente. No pedir una nueva marca cuando la armadura vigente ya es correcta. Como control, retiré por separado cada una de las ocho armaduras del archivo original. En los ocho casos apareció únicamente el error correspondiente al enlace afectado.

### 4. L8 puede recomendar una armadura equivocada cuando lo que cambió fue una nota

**Prioridad alta para la explicación.** `satb-links-validator.ts`, funciones `readPair` y `resolvePairs`, y líneas 119–141 · `LINK_KEY_SIGNATURE`, `LINK_REPEATED_KEY`, `LINK_DUPLICATE` y `LINK_MISSING`.

En el mismo archivo cambié solamente el Si de soprano del primer acorde por Si♭, con su grafía. Conservé las ocho armaduras. El primer enlace, Sol–Do, se convirtió en Sol menor–Do. El Maestro lo leyó como II–V de Fa y pidió cambiar la armadura a Fa. También señaló Fa repetido, II–V repetido y la ausencia de I–IV.

La lectura en Fa es musicalmente posible. El problema es presentarla como certeza y pedir un cambio que dejaría la tarea con una tonalidad y un enlace repetidos. Devolver el Si natural resuelve las cuatro observaciones de una vez. Recomiendo decir «Con Si♭, este enlace se oye como II–V de Fa. Si querías I–IV en Sol, revisa el Si de la soprano del primer acorde». Mantener D8 y D9, pero distinguir lo que escribió el alumno de lo que dedujo el Maestro.

### 5. El aviso de ritmo no detecta huecos de una figura completa

**Prioridad media.** `ritmo.ts`, líneas 17–25 · `SATB_RHYTHM`, `MELODY_RHYTHM`, `LINK_RHYTHM`. En L8 también afecta a `LINK_INFO` en `satb-links-validator.ts`, línea 147.

| Tarea correcta de partida | Cambio | Resultado |
|---|---|---|
| L6 en Do mayor | Dejar un compás vacío entre los acordes 1 y 2. | Sin aviso. |
| L7, soprano en Do mayor | Insertar un silencio de cuarto después de la primera nota. La octava nota queda en el tercer compás. | Sin aviso. |
| L8 con tonalidades variadas | Dejar una mitad de silencio después del primer acorde. Desplazar lo siguiente con sus armaduras. | Sin aviso de ritmo. El enlace 1 abarca dos compases, pero se describe como «compás 1». |

Cada nota tiene la duración esperada y cae sobre un pulso permitido. Falta revisar que los ataques sean consecutivos y las parejas ocupen el compás indicado. Mantener el resultado como información sin penalización, de acuerdo con D7. En L8 conviene mostrar los compases reales en lugar de dar por hecho que el número de enlace y el de compás coinciden.

### 6. L9 acepta que una voz del I final invada la cadencia siguiente

**Prioridad media, antes de publicar L9.** `cadences-validator.ts`, líneas 139–149 · `CADENCE_DURATION`. Es un caso que sigue abierto en la comprobación de duraciones revisada en #132.

En `Leccion_9_cadencias_correcta.mid` prolongué solo la soprano del segundo acorde de mitad a entera. Las otras tres voces conservan la mitad. El acorde empieza en el tiempo 3 y la siguiente cadencia empieza en el compás siguiente. El Maestro aprueba aunque la soprano anterior todavía esté sonando cuando entra la nueva. La excepción de entera se aplica por nota. Comprobar que la duración del acorde sea coherente en las cuatro voces y que termine antes o al comenzar la siguiente cadencia.

### 7. Los documentos se contradicen sobre qué está vigente

| Archivo | Afirmación que conviene corregir |
|---|---|
| `docs/maestro-virtual/CONTINUIDAD-POST-ASTRA.md`, encabezado y §§2, 4, 6 y 7 | La introducción sigue diciendo que falta autorización para integrar. El historial muestra #128, #132, #133, #134 y #135 ya integrados. H7, H9 y la aclaración de grafía de L7 aparecen pendientes y luego terminados. Las cifras actuales son 126 entradas en el catálogo y 698 pruebas en 40 archivos. Conservar 121 y 623 solo como cifras de etapas anteriores. |
| `docs/maestro-virtual/REGLAS.md`, §§3.2, 3.8 y 6 | Aún dice que L1–L3 no comprueban grafías y que repetir tonalidad en L8 solo produce aviso. H6–H10 mezclan el diagnóstico anterior con el estado actual. La falta de grafías impide aprobar, a diferencia del aviso de ritmo. |
| `docs/maestro-virtual/leccion-8-verificacion.md` · H10 | Ya se eliminó la puntuación, pero la nota afirma que los conteos son actuales. En Do mayor hay **1 error**, en Re con errores **9**, en el archivo sin armaduras intermedias **7** y en tonalidades variadas **0**. El documento todavía presenta los tres primeros como 0, 8 y 0. |

## 2. Dudas pedagógicas para Luis

**¿Qué debe decir el Maestro cuando una nota y la armadura se contradicen?** Mi recomendación para el caso de Sol menor–Do es explicar primero las dos lecturas. Si cambiar una sola nota recupera la armadura escrita y los ocho enlaces distintos, mostrar esa posibilidad antes de pedir otra armadura. La decisión sobre qué quiso escribir le corresponde al alumno.

**¿Qué hacer cuando no se puede medir una duración en L6–L8?** Hoy `ritmo.ts` da por buena una duración desconocida si el ataque coincide. Yo conservaría la aprobación musical y añadiría «No pude comprobar la duración de todas las notas». Es distinto de asegurar que el ritmo está mal. En L9 la duración sí forma parte de la evaluación.

**¿Cómo explicar el pentagrama único de L4?** D10 está aplicada. Al repartir las terceras en contralto recibí únicamente `TRIAD_SEVERAL_VOICES`, y el Maestro siguió revisando los acordes. Al pasar todo a tenor también recibí ese error. En este caso hay un solo pentagrama ocupado, pero no es el de soprano. El archivo `data/course/lessons/05-leccion-4.ts` especifica soprano y el texto público solo dice «un solo pentagrama». Mantendría la decisión y escribiría «Usa únicamente el pentagrama de soprano» y «Use only the soprano staff». En L1 la nueva frase de armaduras es correcta en ambos idiomas, pero su ejercicio escrito tampoco nombra el pentagrama de soprano.

**Mi respuesta a las discrepancias de Claude, §2.**

- **L7.** Me convence mantener las dos faltas. Re♭ por Do♯ es un error de escritura. Una vez corregido, Sol–Do♯ sigue siendo una quinta disminuida sin compensar. Mi frase anterior podía interpretarse como una invitación a borrar el primer error. La nueva aclaración en ambos idiomas resuelve la confusión.
- **L1–L3.** Coincido en exigir una sola voz. La discrepancia era sobre cómo explicar el requisito. En L2 y L3 se pide expresamente soprano. En L1 conviene hacerlo igual de visible.
- **H7 y H9.** Me convence la solución. Se comparten los criterios para interpretar la tonalidad, conservando las diferencias entre ejercicios. La prueba de menores compara las 15 tonalidades y sus cuatro formas. El fallo de L3 descrito arriba ocurre al decidir la octava, no al construir la escala.
- **L8.** Verifiqué el texto español e inglés en `content/course/{es,en}/09-leccion-8.mdx`. El punto 1 sí exige tonalidades mayores distintas y el 3 exige la armadura al inicio de cada compás. En mi primer informe cité la exigencia y también el encargo anterior que permitía repetir sin penalización. Ahora manda D9. No queda duda sobre lo que debe calificarse.

## 3. Mejoras opcionales

### Balance de los hallazgos anteriores

| Tema | Resultado |
|---|---|
| L1–L3, cierre de octava, H6 y una voz | Resueltos los ejemplos anteriores. Subir una octava solo la octava nota produjo un error localizado en cada lección. Quitar la grafía de una sola nota produjo un error de archivo en cada una. Los ataques simultáneos detienen la lectura. |
| L2, H8 y L3, unión melódica | Mejoraron los ejemplos originales. Faltan los casos de comienzo, frontera entre modos y bajada parcialmente desplazada de la parte 1. |
| L4 y L6 | Se conserva el registro libre. D10 funciona en los ejemplos probados. L6 dejó de contar dos veces el grado ausente y mejoró la descripción inglesa de la separación. |
| L7–L9, H4 y D6 | La sensible comparte una comprobación con su condición y excepción. Las quintas contrarias extremas se distinguen de las paralelas y de las contrarias no extremas. Los nuevos mensajes identifican mejor notas y voces. |
| L8 y L9, D8 y D9 | Las repeticiones se califican en ambas lecciones. Las ocho omisiones individuales de armadura se detectan en L8. Revisar los casos de cambio adelantado y lectura alternativa. |
| L9, compás, duración y avisos repetidos | El 3/4 detiene la revisión y la duración desconocida ya impide aprobar. El V6/3–I recibe una explicación específica. Los dos errores de duración del mismo ejemplo se agrupan. Falta comprobar el final de cada voz. |
| Catálogo y H10 | Mejoraron las citas de la construcción a cuatro voces, ambas direcciones de cuarta y quinta y la condición de la sensible. Queda actualizar los documentos de seguimiento. |

### Redacción para el alumno

Las nuevas respuestas de L1–L3 ya distinguen los idiomas y reemplazan los números internos por notas. «Connection» en L8, las notas con octava y la explicación de los saltos simultáneos son mejoras claras. Haría estos ajustes breves.

| Archivo y situación | Español | Inglés |
|---|---|---|
| `mensajes-movimiento.ts` · quintas paralelas, L8 y L9 | Solo se prohíben las quintas paralelas cuando ambas son justas. | Parallel fifths are forbidden only when both fifths are perfect. |
| `mensajes-movimiento.ts` · L8, enlace 2 en Re | La contralto y el tenor pasan de una octava a un unísono por movimiento contrario. Cambia una de las dos notas de llegada. | The alto and tenor move from an octave to a unison in contrary motion. Change one of the two arrival notes. |
| `cadences-validator.ts` · «Chords 8, 9 are not a half note» | Los acordes 8 y 9 deben durar una mitad cada uno. | Chords 8 and 9 should each last a half note. |
| `minor-scale-validator.ts` · «A flat minor harmonic» y «melodic↑» | En La♭ menor armónica, el VII grado es Sol natural. | In A♭ harmonic minor, the seventh degree is G natural. |
| `modes-validator.ts` · «1 notas» | Una nota. | One note. |

**Orden recomendado para el siguiente pase.** Primero proteger las notas correctas en L3 y L2. Después revisar el lugar de las armaduras y la explicación de lecturas alternativas en L8. Finalmente comprobar los silencios y los finales de las voces. Guardaría las variaciones de esta revisión como pruebas junto a las de Claude, indicando también qué mensajes nunca deben aparecer.
