# BITÁCORA DE DESARROLLO — Batisfera

Registro de avance por fases. **Léela junto con `PLAN-CONSTRUCCION-BATISFERA.md`**
(el plan maestro manda; aquí solo se anota qué está hecho y qué sigue).
Regla: al terminar (o interrumpir) trabajo, anota fecha, fase, qué quedó y pendientes.

---

## Sesión 1 — 2026-07-11 (Claude Fable 5)

- Plan maestro escrito y aprobado por Luis.

### ✅ F0 — Scaffold (COMPLETADA Y VERIFICADA)
- `package.json` (three 0.160, vite 8, TS 5.3), `tsconfig.json` (strict, alias `@/`),
  `vite.config.ts` (`base: "./"`), `index.html` (secciones de pantalla), `src/style.css`
  (tema abisal glass+neón), `.claude/launch.json` (dev server para preview).
- Verificado en navegador: menú completo en `?lang=es` y `?lang=en` (BATISFERA /
  BATHYSPHERE), selectores de modo/timbre/zona funcionando, zonas 2–5 bloqueadas,
  settings persisten en localStorage. `npm run build` limpio.

### ✅ F1 — Música y audio (COMPLETADA Y VERIFICADA)
- `src/music/chords.ts` (33 acordes, 6 familias, nombres es/en),
  `src/music/theory.ts` (noteToMidi/midiToNote/chordNotes/hasSamplesFor, rango C2–C7),
  `src/audio/samples.ts` (SamplePlayer: cache+clonado, playChord armónico, SFX R2),
  `src/config.ts` (zonas §5, keyframes de luz §5.1, modos §6.4, scoring, física,
  claves localStorage — TODO el dato del plan ya está tipado aquí).
- Verificado en navegador (`?debug=1` muestra panel de pruebas):
  `chordNotes("C4",MAJOR)=[C4,E4,G4]` · `hasSamplesFor("A6",MAJOR)=false` ·
  `hasSamplesFor("B5",DOM13)=false` (la trampa §15) · `depthMeters(-225)=600` ·
  Cmaj7 suena con 4 audios simultáneos desde R2 (readyState 4) ·
  F#3 mayor en Fagot carga `Fagot/F%233.mp3` (el %23 funciona).
- `window.__batisfera` expone teoría+player para verificación por consola.

### ✅ F2 — Mundo 3D y navegación (COMPLETADA Y VERIFICADA)
- `src/3d/environment.ts`: keyframes §5.1 interpolados (fog+background mismo color),
  god rays (9 planos aditivos, solo superficie), nieve marina (1 THREE.Points ×1500,
  reciclada en cubo de 120 alrededor del jugador), superficie vista desde abajo,
  fondo de fosa con relieve + 6 chimeneas hidrotermales emisivas con PointLights.
- `src/3d/player.ts`: rig yaw→pitch→cámara; WASD/flechas (avance sigue la mirada
  completa), Q/E–Space/Shift vertical, drag-para-mirar con cursor visible (SIN pointer
  lock), detección de tap corto (<5px, <250ms) → `onTap` (para raycast F4), clamps
  vertical y cilindro radial suave, balanceo de cámara, inercia exponencial.
- `src/3d/renderer.ts`: Game3D con iluminación moderna de Three, foco SpotLight hijo
  de cámara con rampa −120→−300, loop
  setAnimationLoop, `onDepth` callback. `startDive(zona)` / `stopDive()`.
- `main.ts`: INICIAR INMERSIÓN → `startDive(zonaSeleccionada)`; Esc → menú (pausa real
  en F5); mundo visible de fondo del menú; `__batisfera.game` expuesto para pruebas.
- **Verificado en navegador:** 5 m con god rays y superficie · 413 m penumbra (mapeo
  por zona exacto: −190 → 413 m) · 2000 m oscuridad · 9833 m fondo con brasas naranjas ·
  tecla W mueve 4.2 u en 0.8 s con inercia · **61 FPS**. Build limpio (496 KB js).
- Nota de pulido (F8): el foco no se "ve" en agua vacía porque PointsMaterial no
  reacciona a luces — opción: cono translúcido sutil o nieve con material lit.

### ✅ F3 — Cabina y HUD (COMPLETADA Y VERIFICADA)
- `src/3d/cockpit.ts`: esfera de cristal con shader fresnel (BackSide, brillo de borde).
  **Decisión de diseño:** el marco de la burbuja NO es 3D — los toros cruzaban el centro
  de la vista o no se adaptaban al aspect ratio. El marco vive en CSS
  (`.bubble-vignette`): elipse oscura que entra por las esquinas + halo cian interior +
  reflejo especular. Se adapta a cualquier viewport.
- `src/ui/hud.ts`: consola inferior (profundímetro con metros narrativos + nombre de
  zona, área central para botones de respuesta [F5], sonar a la derecha, medidores
  O₂/casco ocultos [F6], banner de feedback [F5]); stats PUNTOS/RACHA arriba a la
  derecha (racha ≥3 se pinta ámbar `.hot`).
- `src/ui/sonar.ts`: canvas 2D circular con anillos, barrido cónico animado y blips
  rotados al rumbo de la cámara (`player.yaw`); blip `active` en ámbar (F5).
- `renderer.ts`: `onFrame(dt, elapsed)` para animar el HUD; `player.yaw` getter.
- `main.ts`: HUD conectado a `onDepth`/`onFrame` con blips FALSOS (F4 los reemplaza);
  INICIAR → `showScreen("hud")`. El debug encadena `onDepth` sin robar el del HUD.
- **Verificado:** consola con 8 m/Zona Soleada · sonar girando con 3 blips · viñeta
  burbuja visible · Esc → menú (HUD oculto, controles off). Build limpio.

### ✅ F4 — Criaturas (COMPLETADA Y VERIFICADA)
- `src/3d/creatures/base.ts`: clase Creature — estados IDLE/LISTENING/FLEEING/
  CAPTURED/GONE, envolvente de brillo (pulse() al sonar el acorde, caída 1.6 s),
  huida acelerando a la oscuridad (1.6 s), captura nadando a cámara + blanco (1.25 s),
  esfera de click invisible ×1.5 del radio, deriva idle, dispose() de geometrías.
- `src/3d/creatures/species.ts`: las 7 especies procedurales §7 (medusa, cardumen
  InstancedMesh×46, calamar, rape con señuelo emisivo, sifonóforo 16 faroles, pulpo
  dumbo, leviatán 9 segmentos con placas) + halo sprite compartido (CanvasTexture).
  Color de emisión = FAMILY_GLOW[familia].
- `src/3d/creatures/manager.ts`: población 4–6 en banda Y de la zona, separación ≥15,
  reciclaje a >90 u, leviatán 12% una vez por visita a zona 5, blips con rumbo
  relativo (0=frente, +=derecha), `setAssigner()` para el generador de preguntas.
- `renderer.ts`: raycast tap→`onCreatureTapped` + hover con cursor pointer (throttle
  8/s). `main.ts`: asignador TEMPORAL (pool completo de zona, raíz C3–C5 validada) —
  **F5 debe sustituirlo por questions.ts (§6.3 grupos + pesos + anti-repetición)**;
  timbre Aleatorio se resuelve UNA vez por criatura (WeakMap); exclusividad de
  LISTENING; re-click = re-escuchar.
- **Verificado en navegador:** 6 criaturas spawn en zona 1 (especies correctas),
  acordes del pool con raíces válidas, tap → LISTENING + 3 audios simultáneos
  (tríada) + pulso visual, 6 blips en sonar, hover cambia el cursor.

### ✅ F4.5 — Cabina rediseñada según foto de Luis (COMPLETADA)
- Luis subió `art/cabina-submarino.png` (sumergible real: ventana circular, paneles
  laterales, consola central con joysticks). El HUD se rediseñó para replicarla:
  ventana CIRCULAR (radial-gradient `--win-r: 47vmin`), marco metálico con filo
  iluminado, 2 focos superiores, luces de estado en el marco, panel izq (sonar CRT +
  brújula animada + tira de luces), panel der (pantallas PROFUNDIDAD y PUNTOS/RACHA +
  medidores O₂/casco ocultos), consola inferior (prompt + botones de respuesta +
  perillas decorativas) flanqueada por joysticks CSS con botón rojo.
- ⚠️ LECCIÓN: la clase `.screen` ya la usan las SECCIONES de pantalla (menú, hud…);
  las pantallitas de instrumentos se llaman `.crt`. No reutilizar `.screen`.
- Responsive: <640px oculta panel derecho y joysticks, encoge sonar arriba-izquierda.
- Verificado con screenshot: composición fiel a la foto (ventana + paneles + consola).

### ✅ F5 — Loop de Expedición (COMPLETADA Y VERIFICADA)
- `game/questions.ts`: QuestionMachine — grupos §6.3 (g2 a ½ cuota, g3 a ¾), peso ×2
  al grupo recién introducido, anti-repetición, ecos hadal (zona 5, tras ½ cuota,
  1 de cada 3 con acorde de zonas 1–4; `optionsFor` devuelve su familia completa).
- `game/state.ts`: DiveState — capturas POR ZONA (revisitar no resetea), cuota por
  modo, score 10+racha×2 (+50 al abrir zona, ×2 leviatán), `allowedBottomY()`
  (barrera física), `reachedBottom`, accuracy. Lógica pura sin DOM/escena.
- `player.ts`: `depthLimit` — clamp de Y + amortiguación al tocar la termoclina.
- `environment.ts`: 4 discos termoclina shimmer (aditivos) que se disuelven al abrir
  (`setThermoclineOpen`). La barrera FÍSICA es depthLimit; el disco es visual.
- `hud.ts`: `showQuestion` (🔊 re-escuchar + botones del pool o de la familia del eco
  con `hud.family`), `clearQuestion`, `showFeedback` (banner 1.7 s), `setQuota`,
  `pickByIndex` (teclas 1–9). `main.ts`: teclas 1–9 responden, R re-escucha.
- `index.html`: secciones estáticas de transición de zona, resumen y pausa (data-i18n).
- `main.ts`: sesión completa — startDive (reset+termoclinas según isZoneOpen),
  answerCurrent (captura/huida+SFX+feedback "Era: X"), cruce de zona por onDepth
  (transición 2.6 s + recálculo de límite), fondo→endDive(COMPLETE)→resumen con 5
  stats, pausa Esc (congela controles; F6 debe congelar O₂ aquí), Reintentar/Menú.
- **Verificado por consola:** tap→3 botones+LISTENING · correcta: score 12, CAPTURED ·
  incorrecta: racha 0, FLEEING, "Huyó… Era: Mayor" · 8/8 capturas → termoclina abierta,
  depthLimit −298, score 202 EXACTO (12+14+16+18+20+22+24+26+50) · cruce a zona 2: transición "Zona
  Crepuscular" + cuota 0/8 · **la barrera física bloqueó un teleport ilegal** (el test
  tuvo que abrirla a mano) · pausa Esc/reanudar OK · fondo → "¡Fondo de la fosa
  alcanzado!", 5 filas, precisión 89% (8/9). Screenshot final: consola preguntando
  "¿Qué acorde canta?" con cardumen brillando en la ventana.

### ✅ F6 — Contrarreloj y Supervivencia (COMPLETADA Y VERIFICADA)
- `state.ts`: `o2` (90 s, +8 por captura en TIME_ATTACK), `hull` (3, −1 por error en
  SURVIVAL), `tickO2(dt)`, `hullRemaining` en AnswerResult.
- `hud.ts`: `setModeMeters(modo)` (muestra barra O₂ o pips de casco), `setO2(frac)`,
  `setHull(n,total)` (rombos clip-path), `addCrack()` — grietas "✱" semitransparentes
  sobre el cristal con animación de impacto (pulir a SVG en F8+ si se quiere).
- `main.ts`: drenaje de O₂ en onFrame (respeta pausa), 0→O2_OUT; error en
  supervivencia → grieta+pip, 0→HULL_OUT.
- **Verificado:** O₂ drena y +8.0 exactos por captura, barra 97%, agotado → "Oxígeno
  agotado — ascenso"; 3 fallos → 3 grietas + 3 pips rotos → "Casco comprometido".
  Cuotas por modo correctas (4 contrarreloj, 6 supervivencia).

### ✅ F7 — Bitácora y persistencia (COMPLETADA Y VERIFICADA)
- `game/persistence.ts`: `recordAttempt` (guarda tras CADA respuesta: intentos,
  aciertos, primera captura ISO, especie), `saveUnlockedZone` (solo sube, máx 5),
  `loadBitacora`.
- `main.ts`: hook en answerCurrent; termoclina abierta en EXPEDICIÓN → desbloqueo
  persistente; pantalla Bitácora (grid 33 cards: ??? no visto / avistado con intentos /
  capturado con especie y % — borde izq del color de la familia), contador X/33.
- **Verificado:** localStorage con entrada MAJOR {5 int, 4 ok, especie jellyfish,
  timestamp}; unlockedZone=2 persistido; chip "Zona Crepuscular" habilitado en menú;
  pantalla 2/33 con 33 cards (2 capturadas, 31 ???).

### ✅ F8 — Controles táctiles (COMPLETADA — falta prueba en dispositivo real)
- `player.ts`: `externalMove` sumado a teclado + `attachTouchControls` (joystick
  propio ~60 líneas: touch por identifier, knob visual, normalizado; ▲▼ por
  pointerdown/up). Se conecta solo si el dispositivo es touch (`body.touch`).
- CSS: `.joy-zone`/`.joy-knob` abajo-izq, `.vert-btns` abajo-der (touch-action none).
- **Verificado en viewport 375×812** (touch forzado): layout completo — sonar mini
  arriba-izq, ventana circular, joystick, ▲▼, consola con pregunta y botones.
  ⚠️ Pendiente: probar drag-look + joystick simultáneos en un teléfono REAL.

### ✅ Extra (pedido directo de Luis, 2026-07-12): sonido ambiental + abortar misión
- `config.ts`: `AMBIENT_BUBBLES_URL` = `${AUDIO_BASE}/batisfera/water-bubbles.mp3`
  (bucket R2 compartido, carpeta `batisfera/` propia del juego — mismo patrón que
  Walking AP Multi documenta en su config.ts: la ruta interna de R2 es
  `storm-samples/batisfera/...` pero la URL pública NO lleva el prefijo del bucket).
- `audio/samples.ts`: `SamplePlayer.startLoop(name, url, volumeScale)` /
  `stopLoop(name)` — loop genérico con HTMLAudioElement (`loop=true`), volumen
  reactivo al slider global (`setVolume` ahora también reescala loops activos).
- `main.ts`: `startDive()` arranca `"bubbles"` al 35% del volumen tras el primer
  gesto; `returnToMenu()` y `endDive()` lo detienen.
- `ui/hud.ts`: botón **"✕ Abortar misión"** SIEMPRE visible (esquina sup. izquierda
  del HUD, no escondido tras Esc/pausa) → mismo camino que "Abandonar inmersión":
  `returnToMenu()` (para loop, limpia criaturas, dive=null, refresca menú).
- **Verificado:** loop reproduciendo con volumen exacto 0.28 (0.8 global × 0.35),
  `readyState=4` sin error (audio real, no 404), `currentTime` avanzando; clic en
  Abortar → menú visible, HUD oculto, loop pausado, `dive === null`.

### ✅ F9 — QA final de escritorio (COMPLETADA)
- `npm run qa`: verifica 33 acordes, cobertura de 5 zonas, 150 preguntas válidas,
  pools, puntuación (primera captura 12; ocho + bono = 202), termoclina, O₂ +8,
  tres fallos de casco, repaso hadal, multiplicador del Leviatán y cancelación de
  escucha a 30 s o más de 45 u.
- `npm run build`: TypeScript y build de producción limpios. El bundle de Three.js
  queda dentro del presupuesto desktop explícito de 600 kB.
- Audio: desbloqueo silencioso ejecutado dentro del primer gesto y reintento del loop
  en el siguiente pointerdown/keydown si el navegador aplica `NotAllowedError`.
- Three.js: retirada la iluminación legacy obsoleta; apariencia de superficie revisada
  en preview sin advertencias del renderer.
- Navegador desktop: menú, HUD, ES/EN, pausa con O₂ congelado, acierto/fallo,
  re-escucha sin puntuar y persistencia inmediata en bitácora verificados.
- Alcance confirmado por Luis: esta versión es solo laptop/desktop. Android y iPhone
  se desarrollarán después como versiones propias.

### ✅ F10 — Migración al website (COMPLETADA, sin publicar)
- Proyecto copiado a `apps-src/acordes-juego` sin `node_modules` ni `dist`.
- `scripts/copy-dist.mjs` construye y copia a `public/apps/acordes-juego`, respetando
  `STORM_WEBSITE_ROOT`; `npm run deploy` completado localmente.
- Ruta bilingüe creada con `GameShell`: `/es/apps/acordes/juego` y ruta localizada
  `/en/apps/acordes/game`; iframe con `allow="autoplay"` y assets relativos verificados.
- Catálogo de Reconocimiento de Acordes actualizado con botón "Modo juego 3D" y la
  característica de Batisfera al inicio.
- Website verificado: 166 tests pasan, ESLint limpio, `next build` limpio (129 páginas),
  rutas ES/EN e iframe revisados en navegador sin errores de consola.
- No se hizo commit, push ni despliegue a producción.

---

## Sesión 2026-07-12 (Claude Fable 5) — Plan de hitos v2

- Juego YA EN PRODUCCIÓN (migración y ajustes finales por Sol/GPT: cuota 20,
  interactMaxDistance 80, thrusters, fullscreen). Esta carpeta es la fuente de
  verdad; el standalone de D:\ quedó desactualizado.
- Nuevo plan por hitos con decisiones nuevas de Luis:
  **`PLAN-HITOS-BATISFERA-2.md`** — H1 desbloqueo por racha de 20, H2 movimiento
  tipo nave (siempre horizontal, peek limitado), H3 referencias/adornos en la
  oscuridad, H4 criaturas a calidad final (destello por-nota), H5 QA+deploy.
- Regla operativa: un hito por sesión, economía de tokens estricta (sección 0 del
  plan). Próximo agente: empezar por H1.

### ✅ H1 — Desbloqueo por racha de 20 (2026-07-12, Claude Fable 5)
- `state.ts`: `openedZones` (Set, abrir es irreversible) + `introHighWater` por zona
  + getter `zoneIntroProgress`; error → `zoneCaptures[zona] = 0` solo si la zona no
  está abierta; `isZoneOpen` usa el Set; `thermoclineOpened` con `>=` y guard.
- `main.ts`: assigner y `optionsFor` usan `zoneIntroProgress` (el pool no regresa);
  aviso `feedback.quotaReset` (i18n es/en nuevo) 1.9 s tras el error si había racha.
- Verificado en consola: 3 ok→racha 3/intro 3 · error→racha 0/intro 3 · 20 seguidas→
  abierta+límite −298 · error post-apertura NO cierra. Build limpio.
- Tooling dev: junction `C:\Users\Luis\dev-acordes-juego` → esta carpeta (el runner
  de preview no tolera espacios en la ruta; Vite rechaza rutas 8.3). Launch config
  "batisfera-repo" en el proyecto D:\ la usa.
- Siguiente: **H2** (movimiento tipo nave, PLAN-HITOS-BATISFERA-2.md).

### ✅ H2 — Movimiento tipo nave (2026-07-12, Claude Fable 5)
- `config.ts` PHYSICS: accelLerp 1.8, turnSpeed 1.6, peekPitchMax 20°, peekSensitivity,
  peekRecenterLerp 4, bankMaxRoll 5°, bankFactor, accelDipMax 2°. `pitchClamp` eliminado.
- `player.ts` reescrito: la nave tiene RUMBO y queda SIEMPRE horizontal. W/S = thrust
  horizontal por el rumbo (ya no sigue la mirada); A/D y ←/→ = timón (adiós strafe);
  drag horizontal = timón; drag vertical = peek ±20° auto-recentrado (~0.25 s a mitad);
  Q/E-Space/Shift vertical puro; banqueo cosmético al girar + cabeceo al acelerar
  (solo cámara, decaen a 0); `externalMove.strafe` → `.turn` (joystick X = timón);
  `isMoving` incluye giro (para el loop de thrusters de Sol); freno instantáneo de Sol
  conservado. Click/tap/hover SIN cambios.
- Verificado: W 1 s → dy 0.000/dxz 4.48 · Q solo Y (drift=inercia previa, esperado) ·
  A → 1.6 rad/s exacto con roll −5° · peek clamp −0.349 rad exacto y recentrado a ~0.
- ⚠️ Tooling: `npm run build` debe correrse desde la RUTA REAL (con espacios), no desde
  el junction `C:\Users\Luis\dev-acordes-juego` (rolldown se confunde con rutas
  emitidas). El junction es SOLO para el dev server del preview.
- Siguiente: **H3** (referencias/adornos en la oscuridad).

### ✅ Ajuste puntual (2026-07-12, Claude Sonnet 5): velocidad de giro a la mitad
- Pedido directo de Luis tras probar H2: el timón se sentía muy rápido.
- `config.ts` PHYSICS.turnSpeed: **1.6 → 0.8 rad/s** (nota: el resumen de H2 arriba
  todavía dice 1.6 — ese valor quedó OBSOLETO, el vigente es 0.8).
  Afecta solo A/D y ←/→ con teclado/joystick; el drag del mouse (timón por arrastre)
  usa `lookSensitivity` y no cambió.
- Verificado en consola: A sostenida 0.5 s → 0.40 rad de giro (exactamente la mitad
  del 0.80 rad que daba antes). Sin build de producción (cambio de constante, HMR).
- Siguiente: **H3** (referencias/adornos en la oscuridad, PLAN-HITOS-BATISFERA-2.md).

### ✅ H3 — Referencias en la oscuridad (2026-07-12, Claude Fable 5)
- `environment.ts` (único archivo tocado): pared de la fosa (cilindro rocoso BackSide
  con ruido; nunca invade el clamp de radio 90) + vetas emisivas (CanvasTexture
  procedural, color FAMILY_GLOW por zona, alpha 0 → plena bajo −300, aditiva 0.25) +
  12 pináculos instanciados (z5). Decorado por zona con RNG sembrado (20260712, mundo
  idéntico entre sesiones): z1 burbujas×3 + barco hundido; z2 arcos×4 + 5 medusas
  decorativas (`SPECIES[0].build` sin Creature → sin click/sonar, tinte pálido);
  z3 45 corales instanciados en 6 parches de pared, puntas ámbar; z4 osamenta de
  ballena (costillas instanciadas, hueso emisivo tenue) + 15 anémonas-farol
  (parpadeo compartido de UNA malla); z5 2 columnas de venteo sobre chimeneas.
  14 balizas (poste+lámpara+halo sin(t·3+fase)+letrero de profundidad CanvasTexture).
- Verificado: teleport −380/−520/−700 → 11/18/12 objetos autoluminosos H3 a <80 u SIN
  foco · 0.31 ms/frame a −520 (22 draw calls, 5 254 tris) → ≥50 fps sobrado · build
  limpio 550 KB (<600) · screenshot z4 con anémona y vetas.
- Tooling: config "batisfera" añadida al `.claude/launch.json` del REPO
  (`npm run dev --prefix C:/Users/Luis/dev-acordes-juego`, puerto 5173).
  ⚠️ El rAF del preview pane se throttlea en segundo plano: medir FPS con render
  síncrono por consola, no con contadores de rAF.
- Sin commit/push/deploy (pendiente de OK de Luis). Siguiente: **H4** (criaturas).

### ✅ Deploy H2+H3 a producción (2026-07-12, Claude Sonnet 5)
- Descubierto: el commit de H1+H2 (c333cfb) fue solo de FUENTE — el bundle de
  `public/apps/acordes-juego` nunca se reconstruyó, así que producción seguía
  sirviendo los controles pre-H2. `npm run deploy` + commit 5b38de7 + push lo
  publicó todo (H1+H2+H3) vía Vercel.
- `scripts/qa.mjs` estaba desactualizado (cuota 8 pre-H1, distancia 45 pre-Sol):
  ahora lee MODES/INTERACTION de config.ts — no volverá a desfasarse solo.

### ✅ H4 — Criaturas a calidad final (2026-07-12, Claude Fable 5)
- **4a destello por-nota**: `Creature.pulse(noteCount)` — nota i arranca en
  i×0.09 s, mini-envolvente ataque 0.02/caída 0.35, SUMADA a la envolvente global.
  Hook opcional `CreatureVisual.flashSegment(i, intensidad, nNotas)` llamado tras
  el barrido global (sumar con +=, no asignar; se llama con 0 para apagar).
  Implementado en las 7: medusa→tentáculo i, cardumen→sub-racimo (escala de
  instancia, array `flashes`), calamar→par de tentáculos, rape→señuelo parpadea
  n veces, sifonóforo→grupo de faroles (16/n), dumbo→par de brazos, leviatán→placa
  i. Materiales clonados por segmento donde hizo falta (dispose() ya los cubre).
- **4b tamaño por registro**: `baseScale = clamp(1.35−(midi−48)×0.0125, 0.85,
  1.35)` en el constructor; capture() multiplica por baseScale al encoger.
- **4c**: cooldown de spawn a la mitad en z4 · leviatán al aparecer hace
  `pulse(9)` (ola de destellos por las placas) + blip grande ámbar 3 s en el
  sonar (`SonarBlip.strong`, anillo de eco) · cardumen en huida se COMPACTA
  (hook `fleeAnimate`, órbitas ×0.25) en vez del aleteo ×2.5.
- `main.ts`: `creature.pulse(notes.length)` con las notas ya calculadas.
- **Verificado por consola**: pulse(4) en medusa → exactamente 4 picos en la suma
  de emisivos (update manual ×70 pasos) · escalas de 5 criaturas vivas == fórmula
  (G3:1.263, A4:1.088…), C3=1.35 > C5=1.05 · z4 con 30 s simulados → 6 activas
  (mínimo 4) · build limpio 552 KB · QA OK · screenshot rape en escucha.
- Sin commit/push/deploy (pendiente de OK de Luis). Siguiente: **H5** (QA+deploy).

### ⏸ Sesión cortada por presupuesto de tokens (2026-07-12, Claude Sonnet 5)
- Luis pidió parar aquí. Se hace commit+push de SOLO el código fuente de H4
  (arriba); NO se corrió `npm run deploy`, así que producción todavía sirve el
  bundle de H2+H3 (commit 5b38de7) — el destello por-nota y tamaño por registro
  de H4 están en el repo pero no en vivo.
- Siguiente agente: si Luis pide "seguir" o "publicar H4", correr
  `npm run deploy` en `apps-src/acordes-juego`, verificar en navegador y
  commitear `public/apps/acordes-juego` (mismo patrón que el deploy de H2+H3).
  Si pide seguir con el plan, el siguiente hito sigue siendo **H5**.

### ✅ H5 — QA final + bundle de producción (2026-07-12, Codex GPT-5)
- Corregida una regresión de exploración detectada por Luis: el spawner usaba
  `player.y ±20`, por lo que las 20 preguntas podían resolverse girando a una sola
  profundidad. Ahora las 20 apariciones recorren >80% de la altura de cada zona,
  con un máximo de 28 u verticales por delante de la nave. Al iniciar hay 5 objetivos;
  los siguientes no se generan hasta descender. Tras 20 intentos la ruta rebota hacia
  arriba para que una racha reiniciada tampoco se resuelva quieto. `clear()` reinicia.
- Prueba integrada en navegador: inicio en y≈−6 → 5 criaturas en y≈−10…−33;
  retirarlas sin mover → 0 reemplazos; descender a y=−28 → 3 nuevas en y≈−38…−54.
- `scripts/qa.mjs` incluye una regresión para las cinco zonas: 20 profundidades
  estrictamente descendentes, cobertura >80%, bloqueo estático y retorno ascendente.

Checklist §13 (resultado final):
- ✅ 33 acordes y cobertura de samples: `npm run qa` (33 IDs únicos, 150 preguntas).
- ✅ Fundamental sostenida/F# y escape `%23`: verificación de audio conservada de F1/F9.
- ✅ Timbre Aleatorio se resuelve una vez por criatura y varía entre preguntas.
- ✅ Re-escuchar no llama `answer()`; no puntúa ni penaliza.
- ✅ Acierto/fallo persiste inmediatamente mediante `recordAttempt()`.
- ✅ Termoclina bloquea antes de 20 y abre con racha completa; regresión automática.
- ✅ Repaso hadal: tercera pregunta tras media cuota y opciones de una familia; QA OK.
- ✅ O₂: agotamiento y bonificación exacta de +8 s; QA OK.
- ✅ Supervivencia: tres fallos agotan casco y las grietas se acumulan; QA OK.
- ✅ Leviatán: aparición hadal, puntuación doble, bitácora y pulso de placas conservados.
- ✅ ES/EN: rutas integradas verificadas; `/en/apps/acordes/game` carga `?lang=en` completo.
- ✅ Audio permanece bloqueado hasta gesto y se desbloquea al iniciar.
- ✅ Móvil fuera del alcance actual por decisión de producto.
- ✅ Navegador: rutas ES/EN, menú y HUD cargan sin overlay ni errores observados.
- ✅ `Esc` pausa; el drenaje de O₂ está condicionado a `!paused`.
- ✅ Extras H5: racha-reset, nave horizontal, referencias H3 y destello H4 presentes;
  progresión vertical nueva comprobada desde el bundle público.

- `npm run qa` y `npm run build` limpios; bundle JS 552.43 kB (<600 kB desktop).
- `npm run deploy` ejecutado: H4 + progresión vertical copiados a
  `public/apps/acordes-juego`. Rutas integradas ES/EN verificadas en el dev server.

### ✅ Ajuste UX zona 2 — retirar falsas criaturas (2026-07-12, Codex GPT-5)
- Luis detectó medusas visibles que no respondían al clic. Eran las 5 medusas
  decorativas de H3, construidas con la misma fábrica visual que la especie activa
  pero deliberadamente sin `Creature`, esfera de clic ni blip.
- Se retiraron del entorno para que toda silueta de criatura visible represente un
  objetivo interactivo. La zona 2 conserva sus arcos rocosos, balizas y pared/vetas
  como referencias ambientales, sin señuelos que parezcan preguntas rotas.

### ✅ Navegación obligatoria + telémetro (2026-07-12, Codex GPT-5)
- Alcance de activación reducido de 80 a 30 m; tolerancia de escucha de 40 m para
  que la deriva natural no cierre una pregunta ya iniciada.
- Sonar con anillo verde de alcance, blips verdes cuando son interactuables y
  telémetro 3D del objetivo más cercano (`OBJETIVO X m`).
- Tocar una criatura fuera de rango ya no reproduce el acorde ni abre respuestas:
  muestra `Acércate X m para escuchar` (y equivalente completo en inglés).
- Raycast ampliado al radio máximo de spawn para que el aviso funcione incluso con
  objetivos lejanos. QA cubre umbral, redondeo y tolerancia de escucha.

### ✅ Mouse silencioso, solo vista (2026-07-12, Codex GPT-5)
- El drag horizontal se estaba midiendo como velocidad de giro de la nave; por eso
  activaba el loop de thrusters y el banqueo aunque la posición no cambiara.
- `turnVelSmoothed` ahora sigue únicamente el timón propulsado de A/D o joystick.
  El mouse conserva la orientación de vista/rumbo para el siguiente avance, pero no
  activa motores, no inclina la cabina y no marca `isMoving` por sí solo.

### ✅ Cabina panorámica definitiva (2026-07-12, Codex GPT-5)
- Rediseño aprobado por Luis tras probarlo localmente, inspirado en una cúpula de
  observación multipanel pero construido enteramente con HTML/CSS original.
- Ojo circular central reducido a 31vmin + seis paños panorámicos alrededor,
  separados por costillas diagonales/verticales finas; el mundo queda visible casi
  a pantalla completa y el horizonte ya no lo corta una costilla horizontal.
- Nuevo módulo cenital BTH-05 con lámparas y palancas; aro central metálico iluminado,
  luces de estado y reflejos de cristal conservados.
- Sonar/telemetría y estadísticas replegados al perímetro; consola de respuestas más
  baja y estrecha. Verificado con HUD vacío y pregunta activa (3 botones) sin recortes.

### ✅ Vista lateral autocentrada + avisos grandes (2026-07-12, Codex GPT-5)
- El mouse ya no modifica el `yawObject` persistente de la nave: nuevo nodo
  `lookYawObject` entre rumbo y pitch, limitado a ±40°, vuelve al frente con lerp 4
  al soltar. A/D/joystick conservan el giro real de la nave; avanzar sigue el rumbo,
  no la mirada temporal.
- Avisos centrales escalables para pantallas grandes: 1.45–2.75rem (2.2vw), peso 700,
  fondo oscuro translúcido, borde por estado y sombra; duración 1.7→2.3 s.
- Metros y familia de las transiciones de zona también usan tamaño responsivo mayor.

### ✅ Música dinámica sin mezcla con acordes (2026-07-12, Codex GPT-5)
- Lista aleatoria de 15 pistas R2: `batisfera/batisfera-01.mp3` a `-15.mp3`;
  las 15 URLs verificadas con HTTP 200. Música al 35% relativo (0.28 efectivo con
  volumen global 0.8), equilibrada con burbujas a 0.35; thrusters sin cambios.
- Al activar criatura: fade-out suave de 320 ms hasta volumen 0, pausa conservando
  `currentTime` y solo entonces reproduce el acorde. Reescuchar mantiene la música
  pausada; no puede mezclarse con ninguna repetición.
- Al responder: detiene la cola del acorde, reanuda la misma pista desde el mismo
  punto y hace fade-in de 900 ms. Cancelar pregunta también recupera la música;
  cambiar directamente de criatura la mantiene en silencio entre ambos acordes.
- `SamplePlayer`: pista inicial y cada sucesora elegidas al azar (sin repetición
  inmediata), fades cancelables,
  retry de autoplay, respeto al volumen global y `playlistState()` para diagnóstico.
- Verificado con audio real: rampa progresiva→0/paused a 320 ms; reescucha quedó
  en el mismo segundo; respuesta reanudó la pista. QA valida los 15 nombres.
- Ajuste posterior pedido por Luis: selección totalmente aleatoria tanto al iniciar
  inmersión como al terminar cada pista; QA cubre extremos y anti-repetición inmediata.
- Balance final pedido por Luis: música 0.14→0.35 relativo; fades y silencio del
  acorde sin cambios.

### ✅ Cabina sci-fi modelada en Blender (2026-09-13, Claude Opus 5)
- Concepto v1 aprobado por Luis. `art/blender/modelar-cabina.py` → `src/3d/assets/cabina-scifi.json`:
  ventanal octagonal, pilares con rendija lateral, consolas inclinadas y consola central.
- `3d/cockpit.ts` reescrito: 10 módulos anclados a la pantalla, fusionados por material
  (8 draw calls, 17.7k tri), segunda pasada con `clearDepth` y luces propias.
- HUD: se retiraron aro, costillas, consola cenital, dial, luces y joysticks CSS.
  `HUD.setLayout()` alinea sonar, datos y respuestas con las pantallas del modelo;
  aspecto < 1.1 usa la disposición compacta (sin consolas laterales).
- La cabina también se ve detrás del menú, la pausa y el resumen.
- Verificado: build + QA, pregunta/respuesta, pausa, abortar, 4 aspectos (2 táctiles), ~60 FPS.
  Pendiente: prueba en teléfono real. Sin deploy.

### ✅ Calamar Vela de Blender integrado (2026-09-13, Astra modela · Claude integra)
- Primer modelo con el flujo Astra → integrador (`art/blender/calamar-vela/`).
- `blender-squid.ts` + precarga en `bootstrap.ts`; `species.ts` ya no tiene el calamar de primitivas.
- Debug: botón **Acercar Calamar Vela**; inspector `dev/calamar.html`.
- Verificado: build, QA, destello por nota y huida en zona 2. Pendiente: zona 3 y teléfono. Sin deploy.

### ✅ Rape Abisal de Blender integrado (2026-09-13, Astra modela · Claude integra)
- `blender-angler.ts` + precarga; `species.ts` ya no tiene el rape de primitivas; el halo pasó a `creatures/halo.ts`.
- Debug: botón **Acercar Rape Abisal**; inspector `dev/rape.html`.
- Verificado: build, QA, parpadeo del señuelo, pregunta y huida en zona 3 (el calamar también se lee en zona 3). Pendiente: zona 4 y teléfono. Sin deploy.

### ✅ Rape Abisal v3 — ronda de corrección de Astra (2026-09-13)
- Cabeza ancha y aplanada, labios de grosor variable, aletas con radios y borde ondulado, pigmento con manchas.
- JSON nuevo copiado; animación ajustada a los valores de `ENTREGA.md` (primer uso de la tabla eje/amplitud/velocidad).
- Verificado: build, QA, zona 4 (pregunta de novenas, huida), ~52 FPS; el script regenera el mismo JSON.

### ✅ Pulpo Dumbo de Blender integrado (2026-09-13, Astra modela · Claude integra)
- `blender-dumbo.ts` + precarga; `species.ts` ya no tiene el dumbo de primitivas. Un brazo por nota.
- Debug: botón **Acercar Pulpo Dumbo**; inspector `dev/dumbo.html`.
- Se corrigió la codificación (acentos) de `modelar-dumbo.py` y `ENTREGA.md`; el JSON no cambió.
- Verificado: build, QA, zona 4, ~60 FPS. Pendiente: zona 5 y teléfono. Sin deploy.

### ✅ Sifonóforo de Blender integrado (2026-09-13, Astra modela · Claude integra)
- Primer modelo por piezas encadenadas: `blender-siphonophore.ts` arma head + 14 nodos instanciados + tail sobre una curva que ondula.
- Faroles por tramo con color de instancia multiplicando la emisión. `species.ts` ya no tiene el sifonóforo de primitivas.
- Debug: botón **Acercar Sifonóforo**; inspector `dev/sifonoforo.html`.
- Verificado: build, QA, zona 3, ~60 FPS. Pendiente: zonas 4–5 y teléfono. Sin deploy.

### ✅ Destello de captura (2026-09-13, Claude)
- Pedido de Luis: la captura se veía seca. `creatures/capture-burst.ts`: halo del color de la familia que se abre, núcleo blanco con dos destellos y 56 chispas que se dispersan titilando (de blanco al color de la familia).
- `base.ts`: la criatura se acerca hasta 7 u de la cámara (antes llegaba encima), se hincha un instante, sube su brillo y se encoge con curva suave en 1.2 s; el destello dura 1.7 s y se libera con la criatura. Vale para todas las especies.
- Verificado: build, QA, inspector y captura real en zona 1 sin errores.

### ✅ Leviatán de Blender integrado (2026-09-14, Astra modela · Claude integra)
- Tres entregas de Astra (v1 + 2 rondas: cabeza majestuosa, crestas con nervaduras, cola en cinta, sin anillos en las uniones). 29 774 tri, 19 mallas.
- `blender-leviathan.ts` encadena head, body 1–8 y tail en P0…P8 (4.6 u) con onda lateral de 36.8 u y 10 s que crece hacia la cola; limita el giro entre vecinas a ±0.19 rad y el cabeceo a ±0.07. Cada placa es hija de su pieza y su emisión se modula con el pigmento.
- El bramido y las placas por nota reutilizan `pulse()`/`flashSegment`. `species.ts` ya no tiene primitivas: las 7 especies son de Blender.
- Debug: botón **Acercar Leviatán** (si no hay uno, fuerza que el siguiente spawn de zona 5 lo sea y luego lo trae a 26 u); inspector `dev/leviatan.html`.
- Verificado: build, QA, inspector (bramido, captura, huida) y zona 5 real (aparición, activación a 25 m, pregunta de oncenas, huida). Pendiente: FPS y teléfono real. Publicado el 2026-09-14 (`92ee9a4`).

### ✅ Cúpula de cristal sobre la cabina de Blender (2026-09-16, Claude)
- Pedido de Luis: la cabina le gusta, pero se perdió la sensación de estar dentro de una esfera de cristal.
- `3d/dome-glass.ts`: el mundo se dibuja en un render target y se mira por un cristal curvo: deformación de barril (`DOME_CURVATURE = 0.24`), aberración cromática leve en la orilla, halo frío de borde y tres reflejos en arco. El FOV del mundo se abre para que el centro conserve su escala; la cabina se dibuja encima sin deformar.
- `renderer.ts`: el raycast de criaturas pasa por `DomeGlass.worldNdc`, así el clic cae donde se ve la criatura a través del cristal.
- `cockpit.ts`: `WINDOW_OPEN` sube el marco superior (10 %) y abre las esquinas (4.5 %); las consolas no se mueven porque llevan el HUD.
- Verificado: build, QA, inmersión en zona 1 a 800×450 y en aspecto casi cuadrado, sin errores de consola. Publicado.
- Siguiente: marco envolvente con ventanales laterales grandes (encargo a Astra, `art/blender/marco-envolvente/BRIEF.md`).

### ✅ Marco envolvente de Blender integrado (2026-09-16, Astra modela · Claude integra)
- Tres ventanales con pilares delgados, techo segmentado con focos, pilares con cables y faldón oscuro bajo los alféizares (v4). Consolas idénticas a la cabina anterior.
- `cockpit.ts` carga `cabina-envolvente.json` y soporta `screenSpace` y `wide`. Se retiró `WINDOW_OPEN`: el marco nuevo ya abre el ventanal.
- Verificado: build, QA, inmersión a 800×450, 1050×450 y 450×600 sin errores. En < 640 px la tarjeta de profundidad se oculta a propósito (CSS previo). Publicado.

### ✅ Barco hundido de Blender integrado (2026-09-16, Astra v1–v3 · Claude v4 e integración)
- Pieza 1 del entorno (`PLAN-ENTORNO-BLENDER.md`). Sustituye la silueta de cajas y conos de H3.
- v4 de Claude a pedido de Luis: casco con forma de vapor, asentado en sedimento, crecimiento marino creíble y óxido en chorreones.
- `blender-shipwreck.ts` + precarga en `bootstrap.ts`; burbujas desde `bubbleVents`; farol que late. Botón dev **Ver barco hundido**.
- Verificado: build, QA y vista en juego desde el centro del pozo con el cristal curvo. Publicado.

### ✅ Arcos de roca de Blender integrados (2026-09-17, Astra modela · Claude integra)
- Pieza 2 del entorno (`PLAN-ENTORNO-BLENDER.md`). Sustituye los 4 toros deformados que flotaban a media agua en la zona 2.
- Dos variantes (A «Puente», B «Ojo») que nacen de la pared; el juego coloca 4 arcos (dos espejados en X) a radio 96, entre y = −188 y −262. Colonias bioluminiscentes violeta que respiran (1.3 ± 0.25).
- `blender-arches.ts` + precarga en `bootstrap.ts`; las copias comparten geometría y material. `buildArches()` consume las mismas 1 852 llamadas al RNG del prototipo para no mover el resto del decorado.
- Botón dev **Ver arcos de roca** (recorre los 4; libera el límite de profundidad solo en inspección).
- Verificado: build, QA y vista en juego de los 4 arcos, sin errores de consola. Publicado.
- v4 de Claude el mismo día, a pedido de Luis tras verlos: la roca era una mancha negra y los organismos quedaban donde no se ven. Estratos al doble de relieve y pigmento más ancho, esponjas y látigos en el intradós y la cara frontal, espolón de B como colmillo oscuro, derrumbe mayor y pies 6.5 u dentro de la pared. 15 k triángulos por variante (presupuesto de escritorio, como el barco).
- Siguiente: jardín de corales de la zona 3 (encargo a Astra, `art/blender/jardin-corales/BRIEF.md`).

### ✅ Jardín de corales de Blender integrado (2026-09-17, Astra modela · Claude integra)
- Pieza 3 del entorno, la primera que es **kit instanciado**: 4 piezas (abanico, tubos, látigo y costra) repetidas 135 veces en 6 manchones de la zona 3, con 4 llamadas de dibujo.
- La emisión va por vértice: `blender-corals.ts` parcha el shader del material estándar (`aEmission`) y late con fase por instancia (`aPhase`), así el manchón no respira a la vez.
- Los corales se apoyan en el relieve real de la pared (`wallFaceRadius()` repite la fórmula de `buildTrenchWall`); antes flotaban hasta 7 u por delante de la roca.
- Corregido en el script de Astra: Blender invalida la referencia al atributo de color al añadir otros, y el JSON salía sin pigmento — los cuerpos habrían llegado blancos al juego.
- Verificado: build, QA y vista en juego de los manchones, sin errores de consola. Publicado.

### ✅ Salientes de roca y baliza de Blender (2026-09-17, Claude con bpy)
- Piezas 6 y 7 del entorno, las que el plan dejaba para Claude sin brief.
- Salientes: repisa, espolón y bloque repetidos 110 veces por la pared del pozo, apoyados en su relieve real; la pared ya no se lee como un cilindro liso. 678 triángulos, 3 llamadas de dibujo.
- Baliza: farol fondeado (lastre, aletas, mástil, jaula, antena) en lugar del cilindro con esfera. Geometría y cuerpo compartidos entre las 14; la lámpara toma el color de su zona y el parpadeo pasó de opacidad a emisión. Se conservan el halo y el letrero de profundidad.
- Botón dev **Ver baliza**. Verificado: build, QA y vista en juego, sin errores de consola. Publicado.
- Pendiente de Astra: piezas 4 (osamenta de ballena) y 5 (chimeneas hidrotermales), briefs entregados.

### ✅ Osamenta de ballena de Blender integrada (2026-09-17, Astra modela · Claude integra)
- Pieza 4 del entorno. Sustituye la caja, el cilindro, los 9 toros y el cono que flotaban a media agua, y también las 15 esferas naranjas que hacían de anémonas.
- Esqueleto de 30 u sobre una repisa encajada en la pared (y = −540), con cráneo, mandíbula caída, vértebras sueltas y costillas partidas. 10 anémonas-farol ancladas al hueso y 15 sueltas por la zona.
- El hueso no emite: brillan la colonia (bacterias, almejas, gusanos) y las anémonas, en rosa, con emisión por vértice. El parche del shader que se escribió para los corales se extrajo a `vertex-emission.ts` y ahora lo comparten.
- Tres luces rosas débiles dentro del modelo: en la zona 4 no hay luz de escena y el hueso no se veía. Astra lo renderizó con el faro de la Batisfera, que el juego no tiene.
- Verificado: build, QA y vista en juego, sin errores de consola en pestaña limpia. Publicado.
- Falta la pieza 5 (chimeneas hidrotermales), encargada a Astra.

### ✅ Renovación AAA: cabina de cristal y latón, océano vivo (2026-12-22, Claude)
- A pedido de Luis, la cabina es la protagonista: esfera de cristal con aro fino de latón, sonar, profundímetro, brújula flotante, diapasón que vibra con el acorde y una vitrina de frascos. Cada captura manda la luz de la criatura a su frasco. En Supervivencia, cada error agrieta el cristal.
- Agua por absorción según la profundidad, superficie vista desde abajo, cortinas de luz, roca con relieve y vetas vivas, ballena, tortugas y cardúmenes de ambiente. Imagen HDR con ajuste automático de nitidez.
- Portada con sonda: elegir zona baja la cámara hasta ahí. Botones de menú y pantalla completa siempre visibles. Bitácora con retratos 3D.
- Sin cambios en preguntas, puntuación, desbloqueo ni samples.
- Leviatán con hileras de fotóforos. La aureola del canto ya no usa prueba de profundidad: su plano «rebanaba» a los animales grandes. Las ondas miden su grosor en píxeles para verse finas de cerca.
- `quality.ts`: si bajar la resolución no mejora los cuadros, el límite es la pantalla y no la gráfica; se devuelve la nitidez.
- Medido en Intel UHD 770 a 1430×804: 13–17 ms por cuadro en las cinco zonas.
- Verificado: partida de 20 capturas en la zona 1, capturas en las zonas 2 a 4, Leviatán, tres modos, pausa, teclado, clic, inglés y ventanas estrecha y baja. Falta oírlo con altavoces reales: volumen de los efectos nuevos.

### ✅ La cabina pasa a ser una nave sci-fi (2026-12-22, Claude)
- Luis aclaró el rumbo: «sci fi, casi como nave espacial pero de las profundidades». Fuera latón, cuero y filamentos.
- Ventanal angular de cerámica y grafito con una línea de luz del color de la zona, que se aviva con el canto y se pone roja al fallar. Profundímetro digital con arco de luz, cinta de rumbo proyectada en lugar de la brújula, barras de estado por segmentos y celdas hexagonales en lugar de frascos.
- El diapasón colgante se queda como estaba: a Luis le encanta. No quitarlo.
- Interfaz en blanco hielo con letra Jura; teclas de respuesta de cerámica.
- Verificado: zonas 1, 3, 4 y 5, los tres modos, errores, Leviatán, ventana estrecha y ancha, sin errores de consola. Costo por cuadro similar al de la versión anterior, medidas alternadas en la misma PC.

### ✅ La cabina se vuelve una sala (2026-12-22, Claude)
- Luis: «todavía la siento muy plana, hace falta sentirse adentro» (con fotos de submarinos reales) y luego «oscurécela más».
- `src/3d/cabin-room.ts`: sala de 1.5 m de fondo con mamparo, ventanal de pared gruesa, muros con ventanas laterales, costillas, techo y tableros de interruptores, perillas, teclas y pantallitas en relieve.
- La nave queda fija y el piloto voltea dentro de ella; además asoma la cabeza hacia el puntero. El tablero de respuestas va con el piloto.
- Penumbra: luz del mar por la proa, rincones oscuros y derrame de la línea de luz, todo en el sombreador de `cabin-kit.ts`. El acero del diapasón queda fuera de la penumbra.
- `seesOut()` evita tocar criaturas a través de los muros; `seaBand()` deja de dibujar el mar que tapan techo y consola.
- Costo por cuadro igual o menor que el de la versión en vivo, medidas una tras otra (15.2–15.6 contra 15.7–16.1 ms).
