# Narración con ElevenLabs (para Gemini y otros agentes)

Genera la voz de Luis («Luis Cárdenas», clon de voz) por la API de ElevenLabs con
`scripts/sequencer/narracion-elevenlabs.mjs`. Un MP3 por párrafo del guion.

## Reglas

1. **La llave nunca se toca.** Vive en la variable de entorno de usuario `ELEVENLABS_API_KEY`
   (ya configurada en esta PC; tu proceso la hereda). No la imprimas, no la copies a ningún
   archivo, no la pongas en un comando ni en un mensaje, no leas `.env.local`. Si el script dice
   «Falta la variable de entorno ELEVENLABS_API_KEY», detente y avisa; no la busques.
2. **No cambies voz, modelo ni ajustes.** El script ya fija la voz (`HElWpNxM5StCm7Z1EAIk`), el
   modelo `eleven_v4` (decisión de Luis) y lee los ajustes guardados en la voz.
3. **Cuida los créditos.** Plan Creator: 300 000 caracteres al mes para todo el estudio. Prueba
   siempre un solo clip antes de generar todo, no regeneres clips que ya están bien y reporta
   cuántos caracteres generaste.
4. **Nada de audio en Git.** Las salidas van en `.local-work/` (ignorado). No hagas commits:
   el git lo hace Claude.
5. Solo se genera lo que el encargo pide. Si el texto del guion parece tener un error, no lo
   corrijas por tu cuenta: repórtalo.

## Formato del guion (`.md` o `.txt`, UTF-8)

```text
1. LECCION 4

Hola, bienvenidos de nuevo a Storm Studios Learning.

En las lecciones anteriores estudiamos las escalas y los intervalos.

[EN PANTALLA: esto no se lee]

Otro párrafo hablado.
```

- La primera línea es un título de sección: número, punto y texto **sin minúsculas**
  (`1. LECCION 4`). Todo lo que esté antes se ignora.
- Cada párrafo, separado por una línea en blanco, es un clip. Las líneas seguidas sin línea en
  blanco se unen en un solo clip.
- Se saltan las líneas completas entre corchetes (`[PAUSA]`, `[EN PANTALLA …]`) y los demás
  títulos de sección. Una línea de cinco o más guiones (`-----`) termina el guion: lo de abajo
  son notas y no se lee.

## Uso

Desde la raíz del repo del website, con `ffprobe` en el PATH:

```powershell
# 1) Prueba: un solo clip
node scripts/sequencer/narracion-elevenlabs.mjs .local-work/<tarea>-audio-es/guion.md .local-work/<tarea>-audio-es --solo 1

# 2) Todo el guion (salta los clips que ya existen)
node scripts/sequencer/narracion-elevenlabs.mjs .local-work/<tarea>-audio-es/guion.md .local-work/<tarea>-audio-es

# 3) Rehacer un clip concreto (p. ej. el 46) después de corregir su texto
node scripts/sequencer/narracion-elevenlabs.mjs .local-work/<tarea>-audio-es/guion.md .local-work/<tarea>-audio-es --solo 46 --forzar
```

Usa una carpeta por idioma (`-audio-es`, `-audio-en`). Para guiones largos, lanza el paso 2 en
segundo plano: tarda unos 2–4 s por clip y reintenta solo los errores 429/5xx.

## Qué produce

En la carpeta de salida:

- `{n}_Chapter_1.mp3`: un clip por párrafo, numerado desde 1 en el orden del guion.
- `guion-clips.txt`: el texto de cada clip, una línea por clip (sirve como `--script` de
  `npm run mapa-audio`).
- `Duraciones_Video_Secuenciador.txt`: filas `001 1_Chapter_1.mp3 3.474` de todos los MP3
  presentes en la carpeta.

**Ojo con la numeración:** el número del clip es la posición del párrafo. Si insertas o quitas
párrafos en medio del guion, todos los clips posteriores cambian de número. En ese caso
renombra los MP3 posteriores (del último hacia atrás) antes de generar solo los nuevos con
`--solo N --forzar`, o genera todo en una carpeta nueva. Después comprueba que
`guion-clips.txt`, los MP3 y `Duraciones…` tengan el mismo número de clips.

## Revisión antes de entregar

1. Mismo número de párrafos, de MP3 y de filas en `Duraciones…`.
2. Velocidad de cada clip (caracteres del texto ÷ segundos): marca los que estén muy por encima
   o por debajo de la mediana. Los párrafos muy cortos («¡Suerte!») suelen salir más lentos y
   están bien; un clip con muchos más segundos de lo normal puede traer silencios o texto
   inventado, y uno muy rápido puede venir cortado.
3. Silencio al inicio y al final (`ffmpeg -af silencedetect=n=-40dB:d=0.15`): ningún clip debe
   empezar ni terminar con cortes bruscos.
4. En el informe: carpeta, número de clips, duración total, caracteres generados y clips dudosos.

Para producir el video completo de una lección, sigue `.claude/skills/video-leccion/SKILL.md`.
