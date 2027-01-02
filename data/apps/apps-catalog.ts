import type { BilingualText } from "@/types/course";
import { storeLinks, type StoreKey } from "@/lib/store-links";

export type AppEntry = {
  slug: string;
  name: BilingualText;
  category: "ear-training" | "cognitive" | "theory" | "sequencer" | "utility" | "other";
  description: BilingualText;
  longDescription?: BilingualText;
  appStoreUrl?: string;
  appStoreUrls?: BilingualText;
  playStoreUrl?: string;
  // Key in lib/store-links.ts, used for store-click analytics.
  storeKey?: StoreKey;
  // Tiendas de la app móvil del modo juego (cuando existe como app independiente).
  gameStoreKey?: StoreKey;
  gameStoreName?: BilingualText;
  gameAppStoreUrls?: BilingualText;
  gamePlayStoreUrl?: string;
  apkUrl?: string;
  apkUrls?: BilingualText;
  kindleManualUrl?: string;
  webUrl?: string;
  // Modo juego (variante gamificada de la misma app); abre una segunda experiencia.
  gameUrl?: string;
  gameLabel?: BilingualText;
  icon?: string;
  screenshots?: string[];
  features?: BilingualText[];
  // Herramienta de apoyo (sección "Herramientas Web"); las demás van en "Web Apps".
  isTool?: boolean;
  // Utility App (sección propia): útil para el músico pero fuera de la metodología.
  isUtility?: boolean;
};

// Utility Apps: sección propia en /apps (útiles para el músico, fuera de la metodología).
export const UTILITY_APPS: AppEntry[] = [
  {
    slug: "metronomo",
    name: { es: "Metrónomo Pro", en: "Metronome Pro" },
    category: "utility",
    description: {
      es: "Metrónomo preciso con acentos por pulso, subdivisiones, polirritmos y tres temas visuales.",
      en: "Precise metronome with per-beat accents, subdivisions, polyrhythms and three visual themes.",
    },
    longDescription: {
      es: "Un metrónomo de estudio que no se desfasa: programa cada golpe con el reloj de audio del navegador. Cambia el compás, marca el acento de cada pulso con un toque, divide el pulso hasta en cuatro y suma una segunda voz para practicar polirritmos de 2 a 7. Ajusta el tempo deslizando, con los botones o con TAP. Elige entre tres temas: Vórtice, Péndulo y Señal.",
      en: "A practice metronome that never drifts: every click is scheduled on the browser's audio clock. Change the meter, set each beat's accent with a tap, subdivide the beat up to four, and add a second voice to practice polyrhythms from 2 to 7. Set the tempo by swiping, with the buttons or with TAP. Choose between three themes: Vortex, Pendulum and Signal.",
    },
    webUrl: "/apps/metronomo/jugar",
    isUtility: true,
    features: [
      { es: "Tempo de 20 a 240 BPM con marca de tempo (Largo a Prestissimo)", en: "Tempo from 20 to 240 BPM with tempo marking (Largo to Prestissimo)" },
      { es: "Acento por pulso y compás ajustable", en: "Per-beat accent and adjustable meter" },
      { es: "Subdivisiones y polirritmos con una segunda voz", en: "Subdivisions and polyrhythms with a second voice" },
      { es: "TAP para marcar el tempo con toques", en: "TAP to set the tempo by tapping" },
      { es: "Tres temas visuales y se recuerda tu configuración", en: "Three visual themes; your settings are remembered" },
    ],
    icon: "/images/app-metronomo.webp",
  },
  {
    slug: "afinador",
    name: { es: "Afinador Cromático", en: "Chromatic Tuner" },
    category: "utility",
    description: {
      es: "Afinador cromático con modos para guitarra, bajo, ukulele, violín, viola y cello, lectura en cents y calibración de La4.",
      en: "Chromatic tuner with guitar, bass, ukulele, violin, viola and cello modes, cents readout and A4 calibration.",
    },
    longDescription: {
      es: "Afina cualquier instrumento con el micrófono de tu computadora o teléfono. El afinador reconoce las doce notas cromáticas de C2 a C7, muestra la frecuencia, la desviación en cents y un medidor que se pone verde cuando estás afinado. Prefiere no mostrar nada antes que inventar una lectura dudosa, y mantiene la lectura mientras la nota sigue sonando.\n\nTodo el audio se procesa en tu dispositivo: no se graba, no se guarda y no se envía a ningún lado. Elige el modo cromático o tu instrumento —guitarra, bajo, ukulele, violín, viola o cello— y el afinador te dice qué cuerda estás afinando. Calibra La4 entre 430 y 450 Hz y elige sostenidos o bemoles.",
      en: "Tune any instrument with your computer's or phone's microphone. The tuner recognizes all twelve chromatic notes from C2 to C7, shows the frequency, the deviation in cents and a meter that turns green when you are in tune. It would rather show nothing than invent a doubtful reading, and it keeps the reading while the note keeps ringing.\n\nAll audio is processed on your device: it is never recorded, stored or sent anywhere. Choose chromatic mode or your instrument —guitar, bass, ukulele, violin, viola or cello— and the tuner tells you which string you are tuning. Calibrate A4 between 430 and 450 Hz and choose sharps or flats.",
    },
    webUrl: "/apps/afinador/jugar",
    isUtility: true,
    features: [
      { es: "Notas cromáticas de C2 a C7 (desde E1 en modo bajo)", en: "Chromatic notes from C2 to C7 (from E1 in bass mode)" },
      { es: "Lectura en Hz y en cents, con medidor bajo / afinado / alto", en: "Hz and cents readout with a flat / in tune / sharp meter" },
      { es: "Rechaza lecturas dudosas en vez de inventarlas", en: "Rejects doubtful readings instead of inventing them" },
      { es: "Modos de guitarra, bajo, ukulele, violín, viola y cello, con la cuerda que estás afinando", en: "Guitar, bass, ukulele, violin, viola and cello modes, showing the string you are tuning" },
      { es: "Calibración de La4 de 430 a 450 Hz", en: "A4 calibration from 430 to 450 Hz" },
      { es: "Sostenidos o bemoles, a tu elección", en: "Sharps or flats, your choice" },
      { es: "El audio nunca sale de tu dispositivo", en: "Audio never leaves your device" },
    ],
    icon: "/images/app-afinador.webp",
  },
  {
    slug: "diapason",
    name: { es: "Diapasón", en: "Fretboard" },
    category: "utility",
    description: {
      es: "Aprende las notas del mástil de la guitarra con muestras reales, en vista plana o vista desde el guitarrista.",
      en: "Learn the notes on the guitar fretboard with real samples, in a flat view or from the guitarist's point of view.",
    },
    longDescription: {
      es: "Un entrenador para memorizar las notas del diapasón de la guitarra, de la cuerda al aire al traste 12 en las seis cuerdas. La app te pregunta una cuerda y un traste, tú respondes la nota y escuchas la muestra real de esa posición.\n\nPuedes estudiar en vista plana, como un diagrama, o en la vista desde el guitarrista: el mástil en perspectiva, tal como lo ves sentado al estudiar. Juega en modo Clásico, a tu ritmo, o en Time Attack, con reloj por pregunta y tres errores permitidos. Elige sostenidos o bemoles.",
      en: "A trainer to memorize the notes on the guitar fretboard, from the open string to the 12th fret on all six strings. The app asks you for a string and a fret, you answer the note and hear the real sample of that position.\n\nYou can study in a flat view, like a diagram, or in the guitarist's view: the neck in perspective, just as you see it sitting down to practice. Play in Classic mode, at your own pace, or in Time Attack, with a clock per question and three strikes. Choose sharps or flats.",
    },
    webUrl: "/apps/diapason/jugar",
    isUtility: true,
    features: [
      { es: "Las 78 posiciones de las seis cuerdas, del aire al traste 12", en: "All 78 positions on the six strings, open to 12th fret" },
      { es: "Vista plana o vista desde el guitarrista, en perspectiva", en: "Flat view or the guitarist's view, in perspective" },
      { es: "Muestras reales de guitarra para cada posición", en: "Real guitar samples for every position" },
      { es: "Modos Clásico y Time Attack", en: "Classic and Time Attack modes" },
      { es: "Sostenidos o bemoles, y se recuerda tu vista", en: "Sharps or flats, and your view is remembered" },
    ],
    icon: "/images/app-diapason.webp",
  },
  {
    slug: "etimologica",
    name: { es: "Etimológica", en: "Etimológica" },
    category: "utility",
    description: {
      es: "Gimnasia cerebral para amantes de las palabras: descubre el significado y el origen de 200 palabras del español.",
      en: "Brain training for word lovers: discover the meaning and origin of 200 Spanish words.",
    },
    longDescription: {
      es: "Un juego para quienes disfrutan del idioma. Cada palabra llega con sus pistas etimológicas y cuatro definiciones posibles: elige la correcta y descubre su ficha completa, con su raíz, su historia y un dato curioso.\n\nSon 200 palabras en cinco categorías que se desbloquean conforme aciertas: latín vulgar, arabismos, nahuatlismos, helenismos y neologismos. Gana puntos, mantén la racha y completa tu colección.",
      en: "A game for people who enjoy language. Each word comes with its etymological clues and four possible definitions: pick the right one and unlock its full card, with its root, its history and a fun fact.\n\nThere are 200 words in five categories that unlock as you answer correctly: Vulgar Latin, Arabisms, Nahuatl words, Hellenisms and neologisms. Earn points, keep your streak and complete your collection. The words are in Spanish.",
    },
    webUrl: "/apps/etimologica/jugar",
    isUtility: true,
    features: [
      { es: "200 palabras del español con su etimología completa", en: "200 Spanish words with their full etymology" },
      { es: "Cinco categorías que se desbloquean al acertar", en: "Five categories that unlock as you answer correctly" },
      { es: "Rachas, puntos y colección de fichas", en: "Streaks, points and a card collection" },
      { es: "Estadísticas de tu progreso", en: "Statistics of your progress" },
      { es: "Se juega con el ratón, el dedo o el teclado (1 a 4)", en: "Play with the mouse, your finger or the keyboard (1 to 4)" },
    ],
    icon: "/images/app-etimologica.webp",
  },
  {
    slug: "mutacion",
    name: { es: "Mutación", en: "Mutation" },
    category: "utility",
    description: {
      es: "Entrena tu memoria visual: memoriza la cuadrícula y encuentra las figuras que cambiaron. 48 niveles.",
      en: "Train your visual memory: memorize the grid and find the shapes that changed. 48 levels.",
    },
    longDescription: {
      es: "Memoriza una cuadrícula de figuras de colores. Cuando se oculta, algunas celdas mutan: cambian de color, de forma, de lugar o de giro, o apenas de tono. Encuentra cuáles cambiaron con los toques que tienes.\n\nSon 48 niveles en ocho mundos, de una cuadrícula de 2×2 hasta el Modo maestro en 6×6. Tienes tres vidas, sumas puntos por cada acierto y un bono por las rondas perfectas, y cada nivel que superas abre el siguiente.",
      en: "Memorize a grid of colored shapes. When it hides, some cells mutate: they change color, shape, place or rotation, or just their shade. Find which ones changed with the taps you have.\n\nThere are 48 levels in eight worlds, from a 2×2 grid up to Master mode in 6×6. You have three lives, earn points for every hit and a bonus for perfect rounds, and every level you clear opens the next one.",
    },
    webUrl: "/apps/mutacion/jugar",
    isUtility: true,
    features: [
      { es: "48 niveles en 8 mundos, de 2×2 a 6×6", en: "48 levels in 8 worlds, from 2×2 to 6×6" },
      { es: "Cinco tipos de mutación: color, forma, intercambio, giro y tono sutil", en: "Five mutation types: color, shape, swap, rotation and subtle shade" },
      { es: "Vidas, puntos, bono por ronda perfecta y récord", en: "Lives, points, perfect-round bonus and high score" },
      { es: "Se juega con el ratón, el dedo o el teclado", en: "Play with the mouse, your finger or the keyboard" },
      { es: "Tu progreso se guarda en este dispositivo", en: "Your progress is saved on this device" },
      { es: "Música original de Luis Cárdenas mientras juegas, en orden aleatorio, con volumen y silencio", en: "Original music by Luis Cárdenas while you play, in random order, with volume and mute" },
    ],
    icon: "/images/app-mutacion.webp",
  },
];

export const APPS: AppEntry[] = [
  {
    slug: "lectura-ritmica",
    name: { es: "Lectura Rítmica", en: "Rhythm Reading" },
    category: "theory",
    description: {
      es: "Aprende a leer ritmo en 12 etapas: escucha, eco, lectura a primera vista, aritmética del compás y dictado.",
      en: "Learn to read rhythm in 12 stages: listening, echo, sight reading, measure arithmetic, and dictation.",
    },
    longDescription: {
      es: "Este juego acompaña la lección P02 del propedéutico. Cada etapa trae una sola novedad y repasa lo anterior. Escuchas, repites de oído, lees a primera vista, completas compases y escribes dictados. Al terminar ves qué notas salieron a tiempo, adelantadas, atrasadas u omitidas.",
      en: "This game supports lesson P02 of the preparatory module. Each stage brings one new idea and reviews what came before. You listen, echo by ear, read at first sight, complete measures, and write dictations. Afterwards you see which notes were on time, early, late, or missed.",
    },
    webUrl: "/herramientas/lectura-ritmica",
    gameUrl: "/apps/lectura-ritmica/juego",
    gameLabel: { es: "Modo juego 3D", en: "3D game mode" },
    isTool: true,
    features: [
      {
        es: "Modo juego 3D: El Telar, teje sedas de la Ruta de la Seda tocando a tiempo lo que lees (para computadora)",
        en: "3D game mode: The Loom, weave Silk Road silks by playing what you read in time (for computers)",
      },
      { es: "12 etapas, del pulso a los dieciseisavos", en: "12 stages, from the beat to sixteenth notes" },
      { es: "Lectura a primera vista y dictado rítmico", en: "Rhythmic sight reading and dictation" },
      { es: "Cada nota marcada: a tiempo, adelantada, atrasada u omitida", en: "Every note marked: on time, early, late, or missed" },
      { es: "Tempo ajustable, retos opcionales y progreso guardado en este navegador", en: "Adjustable tempo, optional challenges, and progress saved in this browser" },
    ],
    icon: "/images/app-lectura-ritmica.webp",
  },
  {
    slug: "lectura-musical",
    name: { es: "Lectura Musical", en: "Music Reading" },
    category: "theory",
    description: {
      es: "Practica la lectura de notas naturales en clave de sol y clave de fa con niveles progresivos.",
      en: "Practice reading natural notes in treble clef and bass clef with progressive levels.",
    },
    longDescription: {
      es: "Este juego acompaña el módulo propedéutico del curso de armonía. Presenta notas en el pentagrama, reproduce el sonido y guarda tu progreso local para avanzar por niveles.",
      en: "This game supports the preparatory harmony-course module. It shows notes on the staff, plays their sound, and saves local progress as you move through levels.",
    },
    webUrl: "/herramientas/lectura-musical",
    isTool: true,
    features: [
      { es: "12 niveles progresivos", en: "12 progressive levels" },
      { es: "Clave de sol y clave de fa", en: "Treble clef and bass clef" },
      { es: "Nombres Do-Re-Mi o C-D-E", en: "Do-Re-Mi or C-D-E note names" },
      { es: "Progreso guardado en el navegador", en: "Progress saved in the browser" },
    ],
    icon: "/images/app-lectura-musical.webp",
  },
  {
    slug: "matematicas-mentales",
    name: { es: "Elefantito Matemático", en: "Little Elephant Math" },
    category: "cognitive",
    description: {
      es: "Entrenamiento de cálculo mental para músicos: 20 niveles progresivos con tutor, juego cronometrado y técnicas reales de aritmética mental.",
      en: "Mental math training for musicians: 20 progressive levels with tutoring, timed play, and real mental arithmetic techniques.",
    },
    longDescription: {
      es: "Elefantito Matemático es una app de entrenamiento cognitivo diseñada para acompañar el estudio musical. Combina la idea de activación mental rápida del Dr. Kawashima con técnicas de cálculo mental de Arthur Benjamin: resolver de izquierda a derecha, descomponer números, usar complementos, factorizar y reconocer patrones. Cada nivel tiene un tutor breve que explica la técnica y un juego cronometrado donde el elefantito llena la repisa lanzando barriles por cada respuesta correcta. La meta no es convertirte en matemático, sino fortalecer memoria de trabajo, atención, velocidad de procesamiento y flexibilidad mental: habilidades que también usas al leer, tocar, improvisar y pensar música.",
      en: "Little Elephant Math is a cognitive training app designed to support musical study. It combines Dr. Kawashima's idea of quick mental activation with Arthur Benjamin's mental math techniques: solving left to right, decomposing numbers, using complements, factoring, and recognizing patterns. Each level includes a short tutor that explains the technique and a timed game where the elephant fills the shelf by launching barrels for each correct answer. The goal is not to turn you into a mathematician, but to strengthen working memory, attention, processing speed, and mental flexibility: the same abilities you use when reading, playing, improvising, and thinking in music.",
    },
    apkUrls: {
      es: "https://pub-2de970e8bf224791a9ab6d06fa62ce19.r2.dev/APKs/elefantito-matematico.apk",
      en: "https://pub-2de970e8bf224791a9ab6d06fa62ce19.r2.dev/APKs/little-elephant-math.apk",
    },
    webUrl: "/apps/matematicas-mentales/jugar",
    features: [
      { es: "20 niveles progresivos, desde operaciones básicas hasta fracciones decimales cíclicas", en: "20 progressive levels, from basic operations to repeating decimal fractions" },
      { es: "Tutor bilingüe por nivel con explicación, ejemplos y práctica guiada", en: "Bilingual tutor for each level with explanation, examples, and guided practice" },
      { es: "Técnicas basadas en cálculo mental real: complementos, distributiva, factorización y división izquierda a derecha", en: "Techniques based on real mental math: complements, distributive thinking, factoring, and left-to-right division" },
      { es: "Juego cronometrado con progreso bloqueado: supera un nivel para abrir el siguiente", en: "Timed game with locked progression: clear a level to unlock the next one" },
      { es: "Disponible en navegador y como APK para Android", en: "Available in the browser and as an Android APK" },
    ],
    icon: "/images/app-matematicas-mentales.webp",
  },
  {
    slug: "memoria",
    name: { es: "App Memoria – Nemotecnia", en: "Memory App – Mnemonics" },
    category: "cognitive",
    description: {
      es: "Aprende y usa el código nemotécnico para convertir números en palabras memorables, con juego de parejas, práctica cronometrada y retos de recuperación.",
      en: "Learn and use the mnemonic code to turn numbers into memorable words, with matching games, timed practice, and recall challenges.",
    },
    longDescription: {
      es: "La memoria sostiene casi todo lo que hacemos como músicos: recordar motivos, progresiones, digitaciones, estructuras, letras, sonidos internos y decisiones expresivas mientras tocamos en tiempo real. También es una capacidad central para la vida diaria: organiza nuestra identidad, nuestra atención y nuestra autonomía. Entrenarla con constancia mantiene la mente activa, favorece la concentración y puede formar parte de una rutina saludable de cuidado cognitivo a lo largo de los años.\n\nApp Memoria - Nemotecnia entrena el código que convierte dígitos en consonantes y números en palabras fáciles de imaginar. Primero aprendes las asociaciones en un juego de parejas por rangos; después practicas en ambas direcciones, de número a palabra y de palabra a número, con tiempo opcional, aciertos y racha; finalmente usas el código en un reto donde memorizas una secuencia, pasas por un juego distractor y recuperas los números. Puedes editar tus propias palabras por rango y guardarlas en la nube. La misma experiencia está disponible en navegador y como APK para Android.",
      en: "Memory supports almost everything we do as musicians: remembering motives, progressions, fingerings, structures, lyrics, inner sounds, and expressive decisions while performing in real time. It is also central to everyday life: it helps organize identity, attention, and autonomy. Training it consistently keeps the mind active, supports concentration, and can be part of a healthy cognitive-care routine across the later years of life.\n\nMemory App - Mnemonics trains the code that turns digits into consonants and numbers into easy-to-picture words. First you learn the associations in a range-based matching game; then you practice both directions, number to word and word to number, with optional timing, correct-answer counts, and streaks; finally you use the code in a challenge where you memorize a sequence, go through a distractor game, and recall the numbers. You can edit your own words by range and save them to the cloud. The same experience is available in the browser and as an Android APK.",
    },
    apkUrls: {
      es: "https://pub-2de970e8bf224791a9ab6d06fa62ce19.r2.dev/APKs/memoria-codigo.apk",
      en: "https://pub-2de970e8bf224791a9ab6d06fa62ce19.r2.dev/APKs/memory-code.apk",
    },
    webUrl: "/memoria",
    features: [
      { es: "Aprende el código de dígitos y consonantes antes de pasar a las palabras", en: "Learn the digit-and-consonant code before moving into words" },
      { es: "Juego de parejas por rangos: encuentra cada número con su palabra clave", en: "Range-based matching game: pair each number with its keyword" },
      { es: "Modo práctica en ambas direcciones: número→palabra y palabra→número", en: "Practice mode in both directions: number→word and word→number" },
      { es: "Tiempo de respuesta ajustable de 5 a 15 segundos, o práctica libre", en: "Adjustable response time from 5 to 15 seconds, or untimed practice" },
      { es: "Reto de memoria con secuencias numéricas, juego distractor y recuperación", en: "Memory challenge with number sequences, a distractor game, and recall" },
      { es: "Contador de aciertos, racha y retroalimentación inmediata", en: "Correct-answer count, streak tracking, and immediate feedback" },
      { es: "Edita tus propias palabras por rango y guárdalas en la nube", en: "Edit your own words by range and save them to the cloud" },
      { es: "Disponible en navegador y como APK para Android", en: "Available in the browser and as an Android APK" },
    ],
    icon: "/images/app-memoria.webp",
  },
  {
    slug: "desglose-auditivo",
    name: { es: "Desglose", en: "Unlocking" },
    category: "ear-training",
    description: {
      es: "Entrena tu oído para aislar e identificar notas individuales dentro de acordes o texturas densas. La app reproduce de 2 a 6 notas simultáneas — tu objetivo es cantar cada una.",
      en: "Train your ear to isolate and identify individual notes within chords or dense textures. The app plays 2 to 6 simultaneous notes — your goal is to sing each one.",
    },
    webUrl: "/apps/desglose/jugar",
    gameUrl: "/apps/cosmic-ear/jugar",
    storeKey: "desglose",
    appStoreUrls: storeLinks.desglose.enabled ? storeLinks.desglose.appStoreUrls : undefined,
    playStoreUrl: storeLinks.desglose.enabled ? storeLinks.desglose.playUrl ?? undefined : undefined,
    gameStoreKey: "cosmicEar",
    gameStoreName: { es: "Cosmic Ear", en: "Cosmic Ear" },
    gameAppStoreUrls: storeLinks.cosmicEar.enabled ? storeLinks.cosmicEar.appStoreUrls : undefined,
    gamePlayStoreUrl: storeLinks.cosmicEar.enabled ? storeLinks.cosmicEar.playUrl ?? undefined : undefined,
    features: [
      { es: "Modo juego: Cosmic Ear, pilotea una nave 3D y resuelve planetas cantando", en: "Game mode: Cosmic Ear, pilot a 3D ship and clear planets by singing" },
      { es: "Dificultad ajustable (2 a 6 notas)", en: "Adjustable difficulty (2 to 6 notes)" },
      { es: "Rango seleccionable C2–C7", en: "Selectable range C2–C7" },
      { es: "Detección de afinación por micrófono (algoritmo YIN)", en: "Microphone pitch detection (YIN algorithm)" },
      { es: "5 timbres: piano, cello, corno, fagot y coro, más modo mixto", en: "5 timbres: piano, cello, horn, bassoon, and choir, plus a mixed mode" },
    ],
    icon: "/images/app-unlocking.webp",
  },
  {
    slug: "intervalos-reconocimiento",
    name: { es: "Intervalos – Reconocimiento", en: "Intervals – Recognition" },
    category: "ear-training",
    description: {
      es: "Entrena el reconocimiento de distancias relativas entre notas. Identifica los intervalos que reproduce la app.",
      en: "Train the recognition of relative distances between notes. Identify the intervals the app plays.",
    },
    webUrl: "/apps/intervalos-reconocimiento/jugar",
    gameUrl: "/apps/intervalos-reconocimiento/juego",
    gameLabel: { es: "Videojuego", en: "Video game" },
    storeKey: "intervalos",
    appStoreUrls: storeLinks.intervalos.enabled ? storeLinks.intervalos.appStoreUrls : undefined,
    playStoreUrl: storeLinks.intervalos.enabled ? storeLinks.intervalos.playUrl ?? undefined : undefined,
    gameStoreKey: "synthRilla",
    gameStoreName: { es: "Synth-Rilla", en: "Synth-Rilla" },
    gameAppStoreUrls: storeLinks.synthRilla.enabled ? storeLinks.synthRilla.appStoreUrls : undefined,
    gamePlayStoreUrl: storeLinks.synthRilla.enabled ? storeLinks.synthRilla.playUrl ?? undefined : undefined,
    features: [
      { es: "Videojuego retro: Synth-Kong, cruza sectores rumbo al planeta respondiendo intervalos", en: "Retro video game: Synth-Kong, cross sectors toward the planet by answering intervals" },
      { es: "Multi-tímbrica (5 timbres)", en: "Multi-timbral (5 timbres)" },
      { es: "Modos clásico, contrarreloj y supervivencia", en: "Classic, time attack, and survival modes" },
      { es: "Intervalos armónicos, melódicos y mixtos", en: "Harmonic, melodic, and mixed intervals" },
      { es: "Estadísticas locales por intervalo", en: "Local statistics by interval" },
    ],
    icon: "/images/app-intervals-listening.webp",
  },
  {
    slug: "intervalos-cantados",
    name: { es: "Intervalos – Cantados", en: "Intervals – Sung" },
    category: "ear-training",
    description: {
      es: "Refuerza la comprensión y producción vocal precisa de intervalos. Canta el intervalo que te solicita la app.",
      en: "Reinforce the understanding and precise vocal production of intervals. Sing the interval the app requests.",
    },
    longDescription: {
      es: "Intervalos Cantados entrena la relación entre teoría, oído interno y voz. La app reproduce una nota inicial con diferentes timbres, te pide completar un intervalo ascendente o descendente, y evalúa tanto el nombre de la nota como la afinación cuando usas el modo híbrido. Incluye práctica libre, contrarreloj, supervivencia y estadísticas locales por intervalo.",
      en: "Sung Intervals trains the connection between theory, inner hearing, and voice. The app plays a starting note with different timbres, asks you to complete an ascending or descending interval, and evaluates both the note name and the sung pitch in hybrid mode. It includes free practice, time attack, survival, and local statistics by interval.",
    },
    webUrl: "/apps/intervalos-cantados/jugar",
    gameUrl: "/apps/intervalos-cantados/juego",
    storeKey: "intervalosCantados",
    appStoreUrls: storeLinks.intervalosCantados.enabled ? storeLinks.intervalosCantados.appStoreUrls : undefined,
    playStoreUrl: storeLinks.intervalosCantados.enabled ? storeLinks.intervalosCantados.playUrl ?? undefined : undefined,
    gameStoreKey: "intervalosCantados3d",
    gameStoreName: { es: "Intervalos Cantados 3D", en: "Singing Intervals 3D" },
    gameAppStoreUrls: storeLinks.intervalosCantados3d.enabled ? storeLinks.intervalosCantados3d.appStoreUrls : undefined,
    gamePlayStoreUrl: storeLinks.intervalosCantados3d.enabled ? storeLinks.intervalosCantados3d.playUrl ?? undefined : undefined,
    features: [
      { es: "Modo híbrido: nomenclatura y afinación con micrófono", en: "Hybrid mode: note naming and microphone pitch checking" },
      { es: "Modo solo nomenclatura para practicar sin micrófono", en: "Nomenclature-only mode for practice without the microphone" },
      { es: "Intervalos ascendentes y descendentes: segundas, terceras, cuartas, quintas, sextas, séptimas y tritono", en: "Ascending and descending intervals: seconds, thirds, fourths, fifths, sixths, sevenths, and tritone" },
      { es: "Modos clásico, contrarreloj y supervivencia", en: "Classic, time attack, and survival modes" },
      { es: "5 timbres: piano, cello, corno, fagot y coro", en: "5 timbres: piano, cello, horn, bassoon, and choir" },
      { es: "Estadísticas locales por intervalo y dirección", en: "Local statistics by interval and direction" },
    ],
    icon: "/images/app-intervalos-cantados.webp",
  },
  {
    slug: "acordes",
    name: { es: "Reconocimiento de Acordes", en: "Chord Recognition" },
    category: "ear-training",
    description: {
      es: "Entrena la habilidad de identificar acordes y sus cualidades armónicas, desde tríadas hasta acordes complejos con 13ª.",
      en: "Train your ability to identify chords and their harmonic qualities, from triads to complex 13th chords.",
    },
    longDescription: {
      es: "Reconocimiento de Acordes reproduce acordes con distintos timbres para entrenar la identificación auditiva de sus cualidades. Puedes elegir el rango, seleccionar familias de acordes, practicar en modo clásico, contrarreloj o supervivencia, y revisar estadísticas locales por tipo de acorde.",
      en: "Chord Recognition plays chords with different timbres so you can train the ear to identify harmonic qualities. You can choose the range, select chord families, practice in classic, time attack, or survival mode, and review local statistics by chord type.",
    },
    webUrl: "/apps/acordes/jugar",
    gameUrl: "/apps/acordes/juego",
    gameLabel: { es: "Modo juego 3D", en: "3D game mode" },
    storeKey: "acordes",
    appStoreUrls: storeLinks.acordes.enabled ? storeLinks.acordes.appStoreUrls : undefined,
    playStoreUrl: storeLinks.acordes.enabled ? storeLinks.acordes.playUrl ?? undefined : undefined,
    gameStoreKey: "batisfera",
    gameStoreName: { es: "Batisfera", en: "Bathysphere" },
    gameAppStoreUrls: storeLinks.batisfera.enabled ? storeLinks.batisfera.appStoreUrls : undefined,
    gamePlayStoreUrl: storeLinks.batisfera.enabled ? storeLinks.batisfera.playUrl ?? undefined : undefined,
    features: [
      { es: "Modo juego 3D: Batisfera, desciende a la fosa y captura criaturas reconociendo acordes", en: "3D game mode: Bathysphere, descend into the trench and capture creatures by recognizing chords" },
      { es: "Multi-tímbrica (5 timbres)", en: "Multi-timbral (5 timbres)" },
      { es: "Rango seleccionable", en: "Selectable range" },
      { es: "Modos clásico, contrarreloj y supervivencia", en: "Classic, time attack, and survival modes" },
      { es: "Estadísticas locales por tipo de acorde", en: "Local statistics by chord type" },
      { es: "Dificultad progresiva hasta acordes con 13ª", en: "Progressive difficulty up to 13th chords" },
    ],
    icon: "/images/app-acordes.webp",
  },
  {
    slug: "acordes-cantar",
    name: { es: "Cantar Acordes", en: "Sing Chords" },
    category: "ear-training",
    description: {
      es: "Entrena la afinación cantando las notas de acordes de dificultad progresiva. La app escucha tu voz con el micrófono y evalúa tu precisión en tiempo real.",
      en: "Train your pitch by singing the notes of progressively challenging chords. The app listens to your voice through the microphone and evaluates your accuracy in real time.",
    },
    webUrl: "/apps/acordes-cantar/jugar",
    gameUrl: "/apps/acordes-cantar/juego",
    gameLabel: { es: "Modo juego 3D", en: "3D game mode" },
    storeKey: "cantarAcordes",
    appStoreUrls: storeLinks.cantarAcordes.enabled ? storeLinks.cantarAcordes.appStoreUrls : undefined,
    playStoreUrl: storeLinks.cantarAcordes.enabled ? storeLinks.cantarAcordes.playUrl ?? undefined : undefined,
    gameStoreKey: "aerostato",
    gameStoreName: { es: "Aerostato", en: "Aerostat" },
    gameAppStoreUrls: storeLinks.aerostato.enabled ? storeLinks.aerostato.appStoreUrls : undefined,
    gamePlayStoreUrl: storeLinks.aerostato.enabled ? storeLinks.aerostato.playUrl ?? undefined : undefined,
    features: [
      {
        es: "Modo juego 3D: Aerostato, asciende al borde del espacio encendiendo linternas con tu voz",
        en: "3D game mode: Aerostat, ascend to the edge of space lighting lanterns with your voice",
      },
      { es: "Detección de afinación por micrófono", en: "Microphone pitch detection" },
      { es: "Rangos vocales: varón F2–G4, dama G3–A5", en: "Vocal ranges: male F2–G4, female G3–A5" },
      { es: "Multi-tímbrica (5 timbres)", en: "Multi-timbral (5 timbres)" },
      { es: "Dificultad progresiva hasta acordes con 13ª", en: "Progressive difficulty up to 13th chords" },
    ],
    icon: "/images/app-acordes-cantar.webp",
  },
  {
    slug: "grados-mayores",
    name: { es: "Grados Escala Mayor", en: "Major Scale Degrees" },
    category: "ear-training",
    description: {
      es: "Desarrolla la percepción de la función tonal de cada nota en tonalidades mayores. Reconoce grados diatónicos y cromáticos en contexto.",
      en: "Develop perception of the tonal function of each note in major keys. Recognize diatonic and chromatic degrees in context.",
    },
    webUrl: "/apps/grados-mayores/jugar",
    gameUrl: "/apps/grados-mayores/juego",
    storeKey: "gradosMayores",
    appStoreUrls: storeLinks.gradosMayores.enabled ? storeLinks.gradosMayores.appStoreUrls : undefined,
    playStoreUrl: storeLinks.gradosMayores.enabled ? storeLinks.gradosMayores.playUrl ?? undefined : undefined,
    gameLabel: { es: "Modo juego 3D", en: "3D game mode" },
    gameStoreKey: "expresoTonal",
    gameStoreName: { es: "Expreso Tonal", en: "Tonal Express" },
    gameAppStoreUrls: storeLinks.expresoTonal.enabled ? storeLinks.expresoTonal.appStoreUrls : undefined,
    gamePlayStoreUrl: storeLinks.expresoTonal.enabled ? storeLinks.expresoTonal.playUrl ?? undefined : undefined,
    features: [
      { es: "Modo juego 3D: Expreso Tonal, conduce el tren a la Terminal decidiendo cada grado de oído", en: "3D game mode: Tonal Express, drive the train to the Terminal by recognizing each degree by ear" },
      { es: "15 tonalidades mayores y 5 timbres", en: "15 major keys and 5 timbres" },
      { es: "Modos clásico, contrarreloj y supervivencia", en: "Classic, time attack, and survival modes" },
      { es: "Grados diatónicos y cromáticos", en: "Diatonic and chromatic degrees" },
      { es: "Centro tonal y estadísticas por grado", en: "Tonal center and per-degree statistics" },
    ],
    icon: "/images/app-grados-mayores.webp",
  },
  {
    slug: "grados-menores",
    name: { es: "Grados Escala Menor", en: "Minor Scale Degrees" },
    category: "ear-training",
    description: {
      es: "Desarrolla la percepción de la función tonal de cada nota en tonalidades menores. Reconoce grados diatónicos y cromáticos en contexto.",
      en: "Develop perception of the tonal function of each note in minor keys. Recognize diatonic and chromatic degrees in context.",
    },
    longDescription: {
      es: "Practica el reconocimiento de grados en escalas menores con centro tonal, timbres múltiples, modos clásico, contrarreloj y supervivencia, además de estadísticas locales por grado.",
      en: "Practice recognizing minor-scale degrees with a tonal center, multiple timbres, classic, time attack, and survival modes, plus local per-degree statistics.",
    },
    webUrl: "/apps/grados-menores/jugar",
    gameUrl: "/apps/grados-menores/juego",
    storeKey: "gradosMenores",
    appStoreUrls: storeLinks.gradosMenores.enabled ? storeLinks.gradosMenores.appStoreUrls : undefined,
    playStoreUrl: storeLinks.gradosMenores.enabled ? storeLinks.gradosMenores.playUrl ?? undefined : undefined,
    gameLabel: { es: "Modo juego 3D", en: "3D game mode" },
    gameStoreKey: "cimatica",
    gameStoreName: { es: "Cimática", en: "Cymatics" },
    gameAppStoreUrls: storeLinks.cimatica.enabled ? storeLinks.cimatica.appStoreUrls : undefined,
    gamePlayStoreUrl: storeLinks.cimatica.enabled ? storeLinks.cimatica.playUrl ?? undefined : undefined,
    features: [
      { es: "Modo juego 3D: Cimática, reconoce cada grado de oído y la arena dibuja su figura", en: "3D game mode: Cymatics, recognize each degree by ear and the sand draws its figure" },
      { es: "15 tonalidades menores y 5 timbres", en: "15 minor keys and 5 timbres" },
      { es: "Modos clásico, contrarreloj y supervivencia", en: "Classic, time attack, and survival modes" },
      { es: "Grados diatónicos y cromáticos del modo menor", en: "Minor-mode diatonic and chromatic degrees" },
      { es: "Centro tonal menor y estadísticas por grado", en: "Minor tonal center and per-degree statistics" },
    ],
    icon: "/images/app-grados-menores.webp",
  },
  {
    slug: "oido-absoluto-multi",
    name: { es: "Oído Absoluto Multi-tímbrico", en: "Perfect Pitch Multi-timbral" },
    category: "ear-training",
    description: {
      es: "Practica el reconocimiento de notas con el método AP Super: 147 niveles por secuencia y seis timbres.",
      en: "Practice note recognition with the AP Super method: 147 levels per sequence and six instrument timbres.",
    },
    longDescription: {
      es: "Oído Absoluto Multi-tímbrico es la versión web gratuita del método AP Super: 147 niveles por secuencia, desde ejercicios preparatorios hasta las 37 notas cromáticas de Mi2 a Mi5. Practica con piano, cello, corno, coro, fagot y guitarra, escucha las notas en el calentamiento y revisa tus estadísticas. El progreso se guarda localmente en este navegador. También encontrarás aquí los enlaces a AP Super para iPhone (App Store) y Android (Google Play).",
      en: "Perfect Pitch Multi-timbral is the free web version of the AP Super method: 147 levels per sequence, from preparatory exercises to all 37 chromatic notes from E2 to E5. Practice with piano, cello, horn, choir, bassoon and guitar, explore the notes during warm-up and review your statistics. Progress is saved locally in this browser. You can also find the links to AP Super for iPhone (App Store) and Android (Google Play) here.",
    },
    webUrl: "/apps/oido-absoluto-multi/jugar",
    gameUrl: "/apps/oido-absoluto-multi/juego",
    gameLabel: { es: "Modo juego 3D", en: "3D game mode" },
    storeKey: "apSuper",
    appStoreUrls: storeLinks.apSuper.enabled ? storeLinks.apSuper.appStoreUrls : undefined,
    playStoreUrl: storeLinks.apSuper.enabled ? storeLinks.apSuper.playUrl ?? undefined : undefined,
    gameStoreKey: "walkingAp",
    gameStoreName: { es: "Walking AP", en: "Walking AP" },
    gameAppStoreUrls: storeLinks.walkingAp.enabled ? storeLinks.walkingAp.appStoreUrls : undefined,
    gamePlayStoreUrl: storeLinks.walkingAp.enabled ? storeLinks.walkingAp.playUrl ?? undefined : undefined,
    features: [
      { es: "Modo juego 3D: Walking AP Multi, explora cinco mundos y abre compuertas reconociendo notas", en: "3D game mode: Walking AP Multi, explore five worlds and unlock gates by recognizing notes" },
      { es: "6 timbres: piano, cello, corno, coro, fagot y guitarra", en: "6 timbres: piano, cello, horn, choir, bassoon and guitar" },
      { es: "147 niveles por secuencia, de Mi2 a Mi5", en: "147 levels per sequence, from E2 to E5" },
      { es: "Calentamiento y entrenamiento por niveles", en: "Warm-up and level-based training" },
      { es: "Audio en loop, control de volumen y retroalimentación inmediata", en: "Looping audio, volume control, and immediate feedback" },
      { es: "Estadísticas locales por nota", en: "Local statistics by note" },
    ],
    icon: "/images/app-ap-multi.webp",
  },
  {
    slug: "oido-absoluto-guitarra",
    name: { es: "Oído Absoluto Guitarra Clásica", en: "Perfect Pitch Classical Guitar" },
    category: "ear-training",
    description: {
      es: "Versión especializada del entrenamiento de oído absoluto con timbre de Guitarra Clásica, ideal para guitarristas.",
      en: "Specialized version of absolute pitch training using Classical Guitar timbre, ideal for guitarists.",
    },
    longDescription: {
      es: "Entrena el reconocimiento de notas absolutas con samples reales de guitarra clásica por cuerda. Puedes seleccionar exactamente qué notas estudiar, activar loop para escuchar con calma y practicar en modo clásico, contrarreloj o supervivencia. La app guarda estadísticas locales para ayudarte a detectar qué notas conviene reforzar.",
      en: "Train absolute-note recognition with real classical-guitar samples by string. You can choose exactly which notes to study, enable looping for focused listening, and practice in classic, time attack, or survival mode. The app saves local statistics so you can see which notes need more work.",
    },
    webUrl: "/apps/oido-absoluto-guitarra/jugar",
    gameUrl: "/apps/oido-absoluto-guitarra/juego",
    gameLabel: { es: "Modo juego 3D", en: "3D game mode" },
    gameStoreKey: "resonancia",
    gameStoreName: { es: "Resonancia", en: "Resonance" },
    gameAppStoreUrls: storeLinks.resonancia.enabled ? storeLinks.resonancia.appStoreUrls : undefined,
    gamePlayStoreUrl: storeLinks.resonancia.enabled ? storeLinks.resonancia.playUrl ?? undefined : undefined,
    features: [
      { es: "Modo juego 3D: Resonancia, seis paisajes con instrumentos gigantes que se encienden al reconocer notas", en: "3D game mode: Resonance, six landscapes with giant instruments that light up as you recognize notes" },
      { es: "Samples reales de guitarra clásica organizados por cuerda", en: "Real classical-guitar samples organized by string" },
      { es: "Selección precisa de notas para sesiones enfocadas", en: "Precise note selection for focused sessions" },
      { es: "Modos clásico, contrarreloj y supervivencia", en: "Classic, time attack, and survival modes" },
      { es: "Audio en loop, control de volumen y retroalimentación inmediata", en: "Looping audio, volume control, and immediate feedback" },
      { es: "Estadísticas locales por nota", en: "Local statistics by note" },
    ],
    icon: "/images/app-ap-guitar.webp",
  },
  {
    slug: "storm-sequencer",
    name: { es: "Storm Sequencer v3.0", en: "Storm Sequencer v3.0" },
    category: "sequencer",
    description: {
      es: "Secuenciador musical online para componer tus ejercicios y exportarlos como MIDI para el Maestro Virtual.",
      en: "Online music sequencer to compose your exercises and export them as MIDI for the Virtual Teacher.",
    },
    webUrl: "/sequencer",
    isTool: true,
    features: [
      { es: "Disponible en el navegador, sin descarga", en: "Available in browser, no download needed" },
      { es: "Exporta a MIDI para el Maestro Virtual", en: "Export to MIDI for the Virtual Teacher" },
    ],
    icon: "/images/secuenciador.webp",
  },
  {
    slug: "storm-sequencer-v4",
    name: { es: "Storm Sequencer v4.0", en: "Storm Sequencer v4.0" },
    category: "sequencer",
    description: {
      es: "Escribe música con mouse, teclado o texto: partitura continua, páginas y cuarteto SATB.",
      en: "Write music with mouse, keyboard or text: continuous score, pages and SATB quartet.",
    },
    webUrl: "/sequencer/v4",
    isTool: true,
    features: [
      { es: "Escritura con mouse, teclado o texto", en: "Write with mouse, keyboard or text" },
      { es: "Partitura continua o por páginas, con cuarteto SATB", en: "Continuous or paged score, with SATB quartet" },
      { es: "Exporta MIDI, MusicXML, WAV e imagen (PNG/SVG)", en: "Export MIDI, MusicXML, WAV and image (PNG/SVG)" },
    ],
    icon: "/images/secuenciador.webp",
  },
  {
    slug: "storm-sequencer-v5",
    name: { es: "Storm Sequencer v5.0", en: "Storm Sequencer v5.0" },
    category: "sequencer",
    description: {
      es: "Estudio de armonía en una pantalla: partitura, editor de teclas, cuatro voces SATB y escritura cantando al micrófono.",
      en: "Single-screen harmony studio: score, piano roll, four SATB voices and microphone pitch entry.",
    },
    longDescription: {
      es: "Storm Sequencer v5 reúne la partitura, el editor de teclas y las cuatro voces del cuarteto SATB en una sola pantalla. Puedes escribir con mouse, teclado de computadora, texto musical, teclado MIDI o cantando al micrófono con selector de octava para cantar en tu registro cómodo. Incluye pista de acordes, selección múltiple, copiar y pegar, instrumentos y volumen por voz, y exportación a MIDI (para el Maestro Virtual), MusicXML, WAV e imagen.",
      en: "Storm Sequencer v5 brings the score, piano roll and all four SATB voices together on a single screen. Write with the mouse, computer keyboard, musical text, a MIDI keyboard or by singing into the microphone with an octave selector to sing in your comfortable range. It includes a chord track, multi-note selection, copy and paste, per-voice instruments and volume, and export to MIDI (for the Virtual Teacher), MusicXML, WAV and image.",
    },
    webUrl: "/sequencer/v5",
    isTool: true,
    features: [
      { es: "Partitura, editor de teclas y cuarteto SATB en una sola pantalla", en: "Score, piano roll and SATB quartet on a single screen" },
      { es: "Entrada por micrófono con transposición de octava para cantar en tu registro", en: "Microphone entry with octave shift to sing in your comfortable range" },
      { es: "Escritura con mouse, teclado, texto musical o teclado MIDI", en: "Write with mouse, keyboard, musical text or MIDI keyboard" },
      { es: "Pista de cifrados de acordes y marcadores de escena", en: "Chord symbol track and scene markers" },
      { es: "Exporta MIDI, MusicXML, WAV e imagen (PNG/SVG)", en: "Export MIDI, MusicXML, WAV and image (PNG/SVG)" },
    ],
    icon: "/images/secuenciador.webp",
  },
  ...UTILITY_APPS,
];

export function getAppBySlug(slug: string): AppEntry | undefined {
  return APPS.find((app) => app.slug === slug);
}

export function getAppsByCategory(category: AppEntry["category"]): AppEntry[] {
  return APPS.filter((app) => app.category === category);
}
