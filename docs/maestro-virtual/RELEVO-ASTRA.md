# Relevo del Maestro Virtual para revisión (diciembre de 2026)

Guía para revisar el Maestro Virtual completo. Las reglas y sus fuentes están en
`REGLAS.md` (este mismo folder); este documento dice **qué mirar y en qué orden**.

## 1. Fuentes de verdad

| Qué | Dónde |
|---|---|
| Curso Medrano (PDF 2024 y DOCX) | `D:\claude_code\maestro-virtual\docs\curso-medrano\` · originales en `H:\Clases\Curso Medrano\00-legacy` |
| Transcripción completa del curso | `H:\Clases\Curso Medrano` |
| Reglas, decisiones de Luis (D1–D5) y hallazgos (H1–H11) | `docs/maestro-virtual/REGLAS.md` |
| Tareas y textos publicados de cada lección | `data/course/lessons/NN-leccion-N.ts` |
| Tareas de prueba de Luis, Claude y Neon | `H:\Website Clases\NN Lección N\` (copias en `lib/maestro-virtual/__fixtures__/referencia/`) |

Las decisiones D1–D5 de `REGLAS.md` §5 son de Luis: no se «corrigen» aunque difieran
del texto de Medrano. Las tesituras y separaciones de cuatro voces coinciden con la
figura de la p. 12 del PDF de 2024 (comprobado a 600 dpi).

## 2. Cómo está armado (motor único)

```
app/api/maestro-virtual/check/route.ts   recibe el MIDI → revisar(datos, ficha)
lib/maestro-virtual/motor/
  catalogo.ts    las 111 reglas, una vez cada una (tema, qué revisa, fuente, tipo)
  parametros.ts  tesituras y separaciones del cuarteto (también las usa el secuenciador)
  fichas.ts      una ficha por lección: lectura del archivo, tarea, valores y reglas activas
  motor.ts       revisar(): aplica la lectura de la ficha y deja pasar solo sus reglas activas
lib/maestro-virtual/
  satb-chords-validator.ts  construcción a cuatro voces (analyzeSatbChords), compartida por L6, L8 y L9
  voice-leading.ts          movimiento melódico y armónico, compartido por L7, L8 y L9
  spelling.ts               grafías (Fa# ≠ Solb)
  *-validator.ts            «lecturas» de cada tipo de tarea (escalas, modos, series, melodía, enlaces, cadencias)
data/course/lessons/lesson-configs.ts    refleja las reglas activas de cada ficha
```

Agregar una lección = escribir su ficha. Solo se programa algo si hace falta una lectura
o una regla nueva (por ejemplo, el coral completo con la Tabla general de enlaces, H5).

## 3. Cómo comprobar sin tocar nada

```powershell
npx vitest run lib/maestro-virtual app/api/maestro-virtual data/course lib/sequencer
```

- `referencia.test.ts`: la respuesta exacta del Maestro (ES/EN) para 40 tareas reales;
  quedan en `lib/maestro-virtual/__snapshots__/referencia/` y se pueden leer como texto.
  Cualquier cambio de mensaje hace fallar la prueba. Si el cambio es correcto y lo aprobó
  Luis, se acepta con `npx vitest run -u` y se revisa el diff.
- `motor/catalogo.test.ts`: ninguna regla fuera del catálogo ni sobrante.
- `motor/fichas.test.ts`: las fichas mandan (valores, número de acordes, reglas activas).

Prueba en vivo de una tarea:

```powershell
curl.exe -X POST https://www.stormstudios.com.mx/api/maestro-virtual/check -H "Origin: https://www.stormstudios.com.mx" -H "Sec-Fetch-Site: same-origin" -F "midi=@ARCHIVO.mid" --form-string lessonId=07-leccion-6 --form-string locale=es
```

Lecciones con Maestro: `02-leccion-1` … `05-leccion-4`, `07-leccion-6` … `10-leccion-9`
(la L5 es solo teoría).

## 4. Qué conviene revisar

1. Cada regla del catálogo contra su página de Medrano (`fuente`), y que sus mensajes
   (ver fotografías) digan lo mismo que el curso, en ES y EN.
2. Que cada ficha pida lo mismo que la tarea publicada en `data/course/lessons/`.
3. Las tareas con errores de `__fixtures__/referencia/`: ¿el Maestro encuentra todos
   los errores sembrados y ninguno inventado?
4. Pendientes conocidos (`REGLAS.md` §6): H4, H6, H7, H8, H9, H10 y H11. H6, H8 y H9
   cambian lo que ve el alumno de L1–L4 y necesitan el visto bueno de Luis.

Los hallazgos van a Luis en lenguaje sencillo; los cambios, por PR con CI en verde.
