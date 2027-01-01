# El Telar — videojuego de lectura rítmica (demo)

**Solo local: sin publicar, sin catálogo y sin commit** hasta que Luis lo pida.

- `npm run dev` → http://127.0.0.1:5199 (`?lang=en` para inglés). En la app: servidor `telar` de `.claude/launch.json`.
- `_v1/` es el primer demo; no se compila.

## Reglas de Luis
Telar Jacquard real. Se empieza en el asiento de quien teje y el alumno mueve la vista a su gusto, también al tocar. Solo el toque a tiempo avanza y la tela nunca se pierde.
Partitura arriba, delante de las tarjetas. El patrón cambia cada **16 compases correctos**
(8 en el primero, `meta`). **Cada nivel lleva 24 ejercicios y dura igual** (Luis, tras
completar el primero con 12): quien empieza debe pasar un buen rato ahí; los niveles que vengan, lo mismo. Es para el alumno que sí se interesa: no se simplifica para retener a quien se distrae. Una sola figura por nivel,
que se revela hilo por hilo y se cierra solo al terminar todos los ejercicios. Nivel 1: todos los ejercicios de cuartos,
mitades y enteras (etapas 1 a 4 de Lectura Rítmica). Nivel 2: octavos (etapas 5 y 6).

## Cómo funciona
- **El hilo es una sola pieza** (Luis: «no se ve que sea la misma que se desplazó»). Sale de la lanzadera con los colores de su
  línea, descansa suelto, el peine lo alcanza y lo empuja, y ya pegado avanza con la tela. Nada se dibuja en la orilla antes del golpe.
- **Antes de un silencio se sostiene** (Luis: «es una de las cosas con las que más batalla uno al principio»). En todos los
  niveles, cualquier nota seguida de un silencio, aunque sea un octavo o el silencio esté en el compás siguiente, lleva
  «sostén» y un tope, también sin ayuda. Hay que soltar a tiempo: hasta 0.3 s de margen, menos en notas cortas. El sonido
  dura lo que dura la mano y el silencio se pinta de verde.
- **Una sola regla para sostener**: notas de dos tiempos o más y las que van antes de un silencio, en todos los niveles.
- **Cada nivel tiene su pulso** (Luis: «no pueden ser las mismas»): `bpm` y `vels` en `ritmos.ts`. Dieciseisavos: 40, 50 y 62.
- **El acompañamiento solo marca el pulso, nunca las subdivisiones**, ni siquiera como ayuda (Luis: «si no, el alumno se agarra de
  eso para subdividir»).
- **Nivel 3, dieciseisavos**: 24 ejercicios, 1176 tiempos que suenan. Partitura en dos renglones (cuatro en vertical). Su seda es la
  puerta de Samarcanda. Las tres telas seguidas suman 1764 filas y `MEMORIA` es 2048: un nivel 4 pide ampliarla.
- **Cada figura teje lo que dice su nombre.** El cuarto, un cuarto de tela; la mitad, media; la entera la cruza entera. Las notas
  de dos tiempos o más se sostienen (al menos 40 %, es decir, casi hasta el tiempo siguiente en una mitad). Al llegar a la orilla: batán, tarjeta nueva, calada y regreso.
- **Compás correcto:** todas sus notas a ±150 ms, sin toques de más ni en silencios. Un compás fallado conserva lo
  tejido, pero no cuenta; lo que falta de la franja se reparte entre las notas que quedan (`faltan`), así la figura y los
  ejercicios terminan juntos. Un compás callado solo cuenta si el anterior salió bien.
- **Ayudas:** números y duración se ven hasta juntar 4 compases correctos y vuelven tras dos fallos seguidos.
- **Por qué no contó:** cada compás fallado dice su razón en la partitura (`fallar`). Luis se atoró en «La mitad» por no
  saber que había que sostener: nunca dejar un fallo sin explicar.
- **Portada:** `portada.ts`; solo el ruido de la máquina, sin música (Luis); suena desde el primer toque (regla del navegador), el telar sigue su pulso y hay botón para callarla.
- **Vista libre:** `camara.ts`. Mover la vista nunca cuenta como nota: perilla, flechas, +/−, rueda, botón derecho, y el
  izquierdo si se toca con la barra (un clic quieto sí toca). V cambia de vista, 0 vuelve al asiento. La de tejer se guarda.
- **Guardado:** una tela por nivel en `localStorage` (`telar.tela.N`).
- El orden toma del Dandelot solo el método (pocos puntos firmes, una novedad a la vez, quitar la ayuda, mezclar). Los
  patrones son propios; el libro tiene derechos y es de claves, no de ritmo.

## Código
`ritmos.ts` ejercicios · `partitura.ts` partitura · `main.ts` reglas e interfaz · `seda.ts` figuras y tarjetas ·
`telar.ts` mecanismo · `camara.ts` vistas · `taller.ts` cuarto y armazón · `audio.ts` sonido sintetizado.
La suma de tiempos que suenan en un nivel (1176 en todos) es el doble de las filas de su figura (588): si cambias ejercicios, el paso
se ajusta solo, pero conviene conservar la proporción para que un tiempo siga siendo un cuarto de tela.
Licencia: los colores de una línea entran en una sola pasada; en un telar real cada color lleva la suya.

En desarrollo: `telar.ir(nivel, ejercicio, correctos)` salta a un punto y `telar.tocar(errorMs, omite, sostiene)` toca solo.

## En el sitio

Es el modo juego 3D de Lectura Rítmica: `/es/apps/lectura-ritmica/juego` y `/en/apps/lectura-ritmica/game` (`?lang=en`).
Solo para computadora; Android y iPhone irán en su propia app. El build vive en `public/apps/telar-juego/`: para
actualizarlo, `npx vite build`, reemplazar esa carpeta con `dist/` y correr `npm run analytics:prepare` en la raíz.
Cada tapete terminado queda en `telar.tapete.N` del navegador y se vuelve a ver con «Ver mi tapete».
«← Volver» de la barra usa el protocolo `storm:back` de `GameShell`: a media tela guarda y regresa al inicio del juego.
