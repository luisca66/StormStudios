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
- **Una sola regla para sostener**: notas de dos tiempos o más, las que van antes de un silencio y **todas las ligadas, duren lo que
  duren** (Luis), en todos los niveles. Una ligada se sostiene al menos hasta donde está escrita su última nota (`Suceso.ata`), con
  80 ms de holgura; no basta el 40 % de las demás.
- **Tonalidad al azar** (Luis): la original (raíz en re), medio tono arriba o medio tono abajo. Cambia **en cada ejercicio** y al entrar
  (`elegirTono`), sin repetir la última; nunca a la mitad de un ejercicio, ni con pausa. `Sound.mudar` apaga antes lo que vibraba.
  El pandero y la máquina no se mueven.
- **La seda canta** (`melodia.ts`): del nivel 2 al 8, la melodía de cada ejercicio sale del dibujo que se teje, como en una caja de
  música: cada nota lee el pedazo de tela por donde pasa su hilo; lo claro sube y lo oscuro baja. Siempre da lo mismo. Cuatro vueltas:
  pregunta (acaba en la quinta), respuesta (en la raíz), viaje y regreso. Cada nivel tiene su escala (`ESCALAS`); todas llevan quinta
  para que sirva el bajo. El nivel 1 conserva `MELODIA`, que a Luis le gustó. Las cuerdas se fabrican durante la entrada
  (`Sound.fabricar`, una por cuadro), para no retrasar ningún toque.
- **Las síncopas también se sostienen** (Luis). Síncopa es la nota que empieza en parte débil y sigue sonando en una más fuerte:
  `sincopaDe` la detecta sola por su lugar en el compás, no por el nombre del ejercicio (`16 8 16`, `8 q 8`, `16 8d`, `8 qd`). Hay que
  llegar sosteniendo hasta la parte fuerte (`Suceso.sincopa`). Los tresillos y dosillos no cuentan, salvo que vayan ligados.
- **Cada nivel tiene su pulso** (Luis: «no pueden ser las mismas»): `bpm` y `vels` en `ritmos.ts`. Dieciseisavos: 40, 50 y 62.
- **El acompañamiento solo marca el pulso, nunca las subdivisiones**, ni siquiera como ayuda (Luis: «si no, el alumno se agarra de
  eso para subdividir»).
- **Nivel 3, dieciseisavos**: 24 ejercicios, 1176 tiempos que suenan. Partitura en dos renglones (cuatro en vertical). Su seda es la
  puerta de Samarcanda.
- **Nivel 4, puntillo, ligadura y síncopa** (Luis lo quiso al final, después de los dieciseisavos): 24 ejercicios, 1176 tiempos;
  56, 68 y 84.
- **Escritura real** (Luis: «quiero que sean reales», «nunca ligamos cuartos»): una ligadura solo va donde una figura sola no
  alcanza: sobre la barra, sobre el tres de 4/4 si se entra fuera de tiempo o en duraciones como dos tiempos y medio. Dos
  cuartos ligados dentro del compás son una mitad; un cuarto ligado a octavo en el uno es un puntillo. En 4/4, una nota que entra
  en el «y» no tapa el tres. El ejercicio 3 es el ritmo de Mozart que cita el Dandelot (p. 37); el resto son patrones propios.
  Orden cotejado con Dandelot, *Étude du rythme* 1: ligadura de mitades y cuartos (17), ligadura de octavos (39), puntillo (41),
  síncopa (75). Él pone los tresillos (68) entre los dieciseisavos (59) y la síncopa. También liga dentro del compás y luego lo
  escribe normal (20, 39, 75); aquí no, por decisión de Luis.
  `~` liga con la nota que sigue,
  también sobre la barra: `son` es lo que suena, `viene` marca la ligada (no se toca) y la regla de sostener usa `son`. Una falla se
  anota en el compás donde ocurre. Su seda: dos dragones enlazados sobre el mar.
- **Nivel 5, tresillos**: 24 ejercicios, 1176 tiempos; 48, 60 y 71. Orden: tresillo de octavos, contra octavos («Dos o tres»), con
  silencios, largo y corto, ligados, contra dieciseisavos, tresillo de cuartos y, al final, líneas de 8 compases sin repetir y con
  cambios de compás (idea tomada de Dandelot, libro I; los patrones son propios). `ritmos.ts` lee los patrones en doceavos de tiempo:
  `8t`, `qt`, `8tr`, `qtr`; un compás que empieza con `3/4` cambia de medida. Por eso cada compás tiene la suya: usa `tiemposEn`,
  `inicioDe` y `compasDe`, no un número fijo por ejercicio. El pandero sigue marcando solo el pulso. Su seda: las tres liebres de
  Dunhuang, que comparten tres orejas.
- **Nivel 6, compases de 6/8, 9/8 y 12/8**: 24 ejercicios, 1176 tiempos; 52, 64 y 76 (el número es el cuarto con punto). Orden de
  Dandelot II, 1 a 48, con patrones propios: cuarto, mitad y entera con punto, octavos, cuarto y octavo, silencios, ligaduras, líneas
  de 8 compases y cambios de compás. Un ejercicio es `compuesto` si su compás termina en `/8`: el tiempo es el cuarto con punto y las
  figuras se miden con `DOCE_COMPUESTO`. El silencio de un tiempo se escribe `qr 8r`, como en el libro, no con cuarto con punto.
  El pandero marca solo el tiempo. Su seda: el giro sogdiano, con músicos, vid y una rueda de doce (cuatro grupos de tres).
- **Nivel 7, 6/8 con dieciseisavos y dosillos**: 24 ejercicios, 1176 tiempos; 34, 40 y 48 (cuarto con punto). Orden de Dandelot II,
  49 a 60 y 79 a 81, con patrones propios: seis por tiempo, grupos, la siciliana, silencios y el dosillo. El dosillo se escribe `8u`,
  `8ur` y lleva un 2. Su seda: el elefante con palanquín, tres arcos sobre dos y los gansos.
- **El retraso del equipo se mide solo con las notas del pulso**: si no, tocar parejo lo que va mecido acababa contando como bueno.
- **Menú de niveles desplegable** (Luis: las tarjetas tapaban el telar): `menuNiveles` en `main.ts`. Los dibujos de la lista se hacen
  al abrirla. Con el menú enfocado, las flechas son del menú y no de la cámara.
- **Dos manos** (opcional, en todos los niveles): **una sola línea que se toca alternando**, como un rudimento de golpes sencillos. La
  única regla es no repetir tecla de una nota a la siguiente (Luis). Teclas **D y L**, para los dedos medios. La letra va bajo cada
  nota y no desaparece; empieza la derecha, y si el alumno abre con la izquierda o se salta una nota, las letras se acomodan (`fase`).
  La alternancia sigue corrida entre silencios, barras y vueltas (`numeroDeNota`). Las telas se guardan aparte (`telar.dos.*`).
- **Nivel 8, dos ritmos, uno por mano**: 24 ejercicios; 45, 56 y 67. Orden de Dandelot III con patrones propios: manos que se
  alternan, cuartos contra mitades, octavos, puntillo, contratiempo, síncopa, ligadura, dieciseisavos, tresillos, 3 contra 2 (grande,
  en un tiempo, al revés, en 6/8 y en el compás completo) y la mezcla. Se escriben con `ej2(compás, derecha, izquierda, …)`; la
  izquierda queda en `otra`. Aquí la tela mide el tiempo que pasa (1088 tiempos), no lo que suena.
  - Siempre va con D y L, sin importar si el menú dice una o dos manos (`doble(nivel)`), y su tela se guarda una sola vez.
  - Cada ejercicio va por **partes** (`PARTES`): 4 compases la izquierda sola, 4 la derecha sola y 8 juntas. `sola(q)` dice qué voz
    toca; la tecla de la otra mano solo avisa, no cuenta como error.
  - Dos renglones del mismo tamaño, dos lanzaderas (`Telar.dos`) y cada mano calificada aparte. La tela avanza con la más atrasada.
  - Su seda: quien teje, con una trama en cada mano, tres ondas contra dos y el desfile de los niveles anteriores.
- **Memoria de la tela:** `CAPAS` (2) por cuatro telas de 588 filas: caben justo ocho niveles. Un noveno pide `CAPAS = 3`.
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
Cada tapete terminado queda en `telar.tapete.N` del navegador y se vuelve a ver en la sala del sultán.

## La sala del sultán («Ver mis sedas»)

Solo aparece con una seda terminada, a una o a dos manos; también hay un botón al terminar un nivel. El sultán da dos palmadas, la
seda baja de su rollo, la cámara visita tres detalles y al final quedan todas abiertas con pétalos. Arrastrar recorre, la rueda acerca
hasta la puntada, clic derecho gira, flechas cambian de seda, Esc sale.

- `sala.ts`: escena, coreografía (`cuadro`), tomas de cámara (`toma`), desenfoque, brillo y alisado. `DETALLES` dice qué se visita.
- Mangas del sultán (`Manga.cae`): la tela se apoya en el antebrazo y cuelga, así la mano nunca la atraviesa (lo pidió Luis). Si
  agregas un gesto, cuida que una mano no quede dentro de la manga del otro brazo.
- `palacio.ts`, `sultan.ts`, `tejido.ts` (la seda que sale del rollo y su ligamento) y `galeria.ts` (textos y controles).
- `hd.ts`: obrero que teje a 1536 × 2352 (`pinturaHD`) y guarda el resultado comprimido en el navegador. En desarrollo, sube el
  número de `DESPENSA` si cambias un dibujo; en el sitio cambia solo.
- En gráficas modestas baja muestras, reflejo y resolución (`calentar`); de cerca esconde lo que no se ve y recupera nitidez.
- Si la sala no carga (red, gráfica), `abrirGaleria` regresa al inicio y lo dice en la carta: nunca se queda en la espera.
- Música: `public/musica/salon-1.mp3` y `salon-2.mp3`, hechas en Suno y elegidas por Luis. Se turnan una por visita; en una visita
  larga, al acabar una sigue la otra.
«← Volver» de la barra usa el protocolo `storm:back` de `GameShell`: a media tela guarda y regresa al inicio del juego.

- Mangas, antebrazos y manos tampoco se meten al traje: `Molde` guarda el contorno del caftán y `aparte` calcula cuánto
  separar la muñeca desde la postura pedida, en el mismo cuadro. No corregir sobre lo ya corregido: así temblaba en la reverencia (1-ene-2027).

## El mecanismo del telar (batán)

Luis lo pidió «como si fueran planos»: ninguna pieza sale de la nada ni atraviesa la madera.

- El batán cuelga de un eje de hierro (`EJE`) en chumaceras de latón, y se mece; ya no se desliza.
- Abajo, dos bielas lo unen a un cigüeñal (`CIGUENAL`) con un volante dentado a cada lado: una vuelta por línea tejida. `BIELA` se calcula
  con los dos extremos del recorrido, así que al cambiar `ATRAS`, `TOPE` o `EJE` se reajusta sola.
- `mecer(z)` recibe dónde debe quedar el peine y de ahí saca todos los ángulos. El momento del golpe no cambió.
- La lanzadera se guarda entera en su caja. `MARCO` es el medio ancho del bastidor, con holgura para las piernas del batán.
- Al mover una pieza, medir choques en una vuelta completa: solo deben tocarse eje con chumacera, biela con codo y biela con pasador.

## Retraso del sonido

Luis lo notó con sus Buds3: por Bluetooth el sonido sale unos 0.28 s después del toque (`Sound.latencia`); el juego responde en menos de
5 ms. No se puede quitar por programa. `cuidarSalida` descuenta el retraso al calificar, se reajusta si cambia la salida y avisa arriba
de 0.11 s. El ajuste personal se guarda junto con la salida con la que se midió (`telar.ajuste.3`).
