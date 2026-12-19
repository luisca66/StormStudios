/**
 * Catálogo único de reglas del Maestro Virtual (paso 2 del plan del motor único,
 * docs/maestro-virtual/REGLAS.md §6).
 *
 * Cada identificador que puede llegar al alumno está aquí una sola vez, con su
 * tema, lo que revisa y su fuente. Por ahora es la versión legible por código de
 * la sección 3 de REGLAS.md: los validadores siguen emitiendo las reglas y
 * `catalogo.test.ts` comprueba que nada quede fuera. En los pasos siguientes las
 * reglas se mudarán aquí con su lógica y las fichas de cada lección las activarán.
 */

export type Tema =
  | 'archivo' | 'grafia' | 'escalas' | 'triadas' | 'construccion-satb'
  | 'melodico' | 'armonico' | 'enlaces' | 'cadencias' | 'tarea' | 'progresion';

export type Fuente =
  | 'tecnica'          // protege el servidor o exige el formato del secuenciador
  | 'enunciado'        // lo pide la tarea publicada de la lección
  | 'decision-luis'    // decisión de diseño de Luis (REGLAS.md §5)
  | `medrano-p${number}`; // página del Curso Medrano, PDF de 2024

export type EntradaCatalogo = {
  tema: Tema;
  revisa: string;
  fuente: Fuente[];
  /** 'info' = descripción para el alumno, no cuenta como error. */
  tipo: 'error' | 'info';
  /** Ya no lo emite ninguna lección del sitio (se conserva por pruebas o uso futuro). */
  sinUso?: true;
};

const e = (tema: Tema, revisa: string, fuente: Fuente[], tipo: 'error' | 'info' = 'error', sinUso?: true): EntradaCatalogo =>
  ({ tema, revisa, fuente, tipo, ...(sinUso ? { sinUso } : {}) });

export const CATALOGO = {
  // ── Lección 1 · escalas mayores ──
  SCALE_MISSING_KEYSIG: e('archivo', 'El archivo trae armaduras.', ['tecnica']),
  SCALE_COUNT: e('tarea', 'Hay 15 escalas.', ['enunciado']),
  SCALE_MISSING_KEY: e('tarea', 'Están las 15 escalas mayores.', ['enunciado']),
  SCALE_DUPLICATE_KEY: e('tarea', 'Ninguna escala se repite.', ['enunciado']),
  SCALE_UNKNOWN_KEY: e('tarea', 'La armadura es de una de las 15 escalas.', ['enunciado']),
  SCALE_NOTE_COUNT: e('escalas', '8 notas por escala.', ['enunciado']),
  SCALE_WRONG_NOTE: e('escalas', 'Altura correcta de cada grado.', ['enunciado']),
  SCALE_ENHARMONIC: e('grafia', 'Grafía correcta de cada grado.', ['decision-luis']),
  SCALE_DIRECTION: e('escalas', 'Escala ascendente por grados conjuntos: cada grado en su octava.', ['enunciado']),
  SCALE_TONIC_CLOSURE: e('escalas', 'Cierra en la tónica una octava arriba.', ['enunciado']),
  SCALE_SEVERAL_VOICES: e('archivo', 'Solo hay notas en la voz de soprano.', ['enunciado']),
  SCALE_SIMULTANEOUS_NOTES: e('archivo', 'Una nota a la vez.', ['enunciado']),
  SCALE_MISSING_SPELLING: e('grafia', 'El MIDI trae las grafías del secuenciador.', ['decision-luis']),

  // ── Lección 2 · modos ──
  MODE_COUNT: e('tarea', 'Están los 7 modos; nombra los que faltan.', ['enunciado']),
  MODE_NOTE_COUNT: e('escalas', '8 notas por modo; localiza la nota que falta o sobra.', ['enunciado']),
  MODE_ORDER: e('tarea', 'Modos en orden, de jónico a locrio.', ['enunciado']),
  MODE_WRONG_TONIC: e('tarea', 'Todos los modos desde la misma tónica.', ['enunciado']),
  MODE_BUILD_ERROR: e('tarea', 'La tónica permite construir el modo.', ['tecnica']),
  MODE_WRONG_NOTE: e('escalas', 'Altura correcta de cada grado.', ['enunciado']),
  MODE_ENHARMONIC: e('grafia', 'Grafía correcta de cada grado.', ['decision-luis']),
  MODE_DIRECTION: e('escalas', 'Modo ascendente por grados conjuntos: cada grado en su octava.', ['enunciado']),
  MODE_TONIC_CLOSURE: e('escalas', 'Cierra en la tónica una octava arriba.', ['enunciado']),
  MODE_SEVERAL_VOICES: e('archivo', 'Solo hay notas en la voz de soprano.', ['enunciado']),
  MODE_SIMULTANEOUS_NOTES: e('archivo', 'Una nota a la vez.', ['enunciado']),
  MODE_MISSING_SPELLING: e('grafia', 'El MIDI trae las grafías del secuenciador.', ['decision-luis']),

  // ── Lección 3 · escalas menores ──
  MINOR_MISSING_KEYSIG: e('archivo', 'El archivo trae armaduras.', ['tecnica']),
  MINOR_COUNT: e('tarea', 'Hay 15 tonalidades menores.', ['enunciado']),
  MINOR_ORDER: e('tarea', 'Tonalidades en el orden del enunciado.', ['enunciado']),
  MINOR_NOTE_COUNT: e('escalas', '31 notas por tonalidad (natural, armónica, melódica ↑ y ↓).', ['enunciado']),
  MINOR_WRONG_NOTE: e('escalas', 'Altura correcta de cada grado.', ['enunciado']),
  MINOR_ENHARMONIC: e('grafia', 'Grafía correcta de cada grado.', ['decision-luis']),
  MINOR_DIRECTION: e('escalas', 'Dirección y octava de cada grado; la bajada melódica parte del final de la subida.', ['enunciado', 'medrano-p7']),
  MINOR_SEVERAL_VOICES: e('archivo', 'Solo hay notas en la voz de soprano.', ['enunciado']),
  MINOR_SIMULTANEOUS_NOTES: e('archivo', 'Una nota a la vez.', ['enunciado']),
  MINOR_MISSING_SPELLING: e('grafia', 'El MIDI trae las grafías del secuenciador.', ['decision-luis']),

  // ── Lección 4 · tríadas ──
  TRIAD_FILE_LIMIT: e('archivo', 'Tamaño máximo del archivo.', ['tecnica']),
  TRIAD_MISSING_SCALE: e('tarea', 'Están las 72 series.', ['enunciado']),
  TRIAD_SEVERAL_VOICES: e('archivo', 'Todo en un solo pentagrama (el del soprano).', ['enunciado', 'decision-luis']),
  TRIAD_DUPLICATE_SCALE: e('tarea', 'Ninguna serie se repite.', ['enunciado']),
  TRIAD_UNRECOGNIZED: e('tarea', 'La serie se reconoce.', ['decision-luis']),
  TRIAD_AMBIGUOUS_SCALE: e('tarea', 'La serie no es ambigua; si lo es, se explica y no se cuenta.', ['decision-luis']),
  TRIAD_MISSING_CHORD: e('triadas', 'No falta ningún acorde de la serie.', ['enunciado']),
  TRIAD_EXTRA_CHORD: e('triadas', 'No sobra ningún acorde en la serie.', ['enunciado']),
  TRIAD_NOTE_COUNT: e('triadas', 'Tres notas simultáneas.', ['enunciado']),
  TRIAD_WRONG_NOTE: e('triadas', 'Posición fundamental y cerrada, en cualquier octava.', ['enunciado', 'decision-luis']),
  TRIAD_ENHARMONIC: e('grafia', 'Grafía correcta de cada nota.', ['decision-luis']),
  TRIAD_MISSING_SPELLING: e('grafia', 'El MIDI trae las grafías del secuenciador.', ['decision-luis']),
  TRIAD_COUNT: e('tarea', 'Versión antigua de L4 con selector de tónica.', ['enunciado'], 'error', true),
  TRIAD_TONIC: e('tarea', 'Versión antigua de L4 con selector de tónica.', ['enunciado'], 'error', true),
  TRIAD_SELECTION: e('tarea', 'Versión antigua de L4 con selector de tónica.', ['tecnica'], 'error', true),

  // ── Construcción a cuatro voces (L6, L8, L9) ──
  SATB_NO_CHORDS: e('archivo', 'El archivo trae acordes.', ['tecnica']),
  SATB_FILE_LIMIT: e('archivo', 'Tamaño máximo del archivo.', ['tecnica']),
  SATB_VOICE_NOTES: e('archivo', 'Una nota por voz en cada acorde.', ['tecnica']),
  SATB_MISSING_VOICE: e('archivo', 'Las cuatro voces atacan juntas.', ['enunciado', 'medrano-p12']),
  SATB_KEY: e('construccion-satb', 'Tonalidad reconocida.', ['tecnica'], 'info'),
  SATB_UNRECOGNIZED: e('construccion-satb', 'El acorde es un grado de la tonalidad.', ['medrano-p9', 'medrano-p10', 'medrano-p11', 'medrano-p15']),
  SATB_FOREIGN_NOTE: e('construccion-satb', 'Sin notas ajenas al acorde.', ['medrano-p17']),
  SATB_ENHARMONIC: e('grafia', 'Grafía correcta de cada nota.', ['decision-luis']),
  SATB_MISSING_SPELLING: e('grafia', 'El MIDI trae las grafías del secuenciador.', ['decision-luis']),
  SATB_MISSING_ROOT: e('construccion-satb', 'Nunca se suprime el fundamental.', ['medrano-p12']),
  SATB_MISSING_THIRD: e('construccion-satb', 'Nunca se suprime la 3a.', ['medrano-p12']),
  SATB_INCOMPLETE_DIMINISHED: e('construccion-satb', 'El disminuido va completo (el aumentado del menor, pendiente con el modo menor).', ['medrano-p12', 'medrano-p17']),
  SATB_LEADING_TONE_DOUBLED: e('construccion-satb', 'La sensible no se duplica.', ['medrano-p12']),
  SATB_RANGE: e('construccion-satb', 'Tesitura de cada voz (con extensiones).', ['medrano-p12']),
  SATB_VOICE_CROSSING: e('construccion-satb', 'Sin cruce de voces.', ['enunciado', 'medrano-p12']),
  SATB_SPACING: e('construccion-satb', 'Separación máxima entre voces vecinas.', ['medrano-p12']),
  SATB_CHORD_INFO: e('construccion-satb', 'Estado (por el bajo), posición melódica (por el soprano), disposición y duplicaciones.', ['medrano-p12', 'medrano-p13'], 'info'),
  SATB_MISSING_DEGREE: e('tarea', 'Están los 7 grados.', ['enunciado']),
  SATB_DUPLICATE_DEGREE: e('tarea', 'Ningún grado se repite.', ['enunciado']),
  SATB_CHORD_COUNT: e('tarea', 'Hay 7 acordes.', ['enunciado']),
  SATB_RHYTHM: e('tarea', 'Aviso si el ritmo no es el de la tarea (enteras en 4/4); no cuenta como error.', ['enunciado', 'decision-luis'], 'info'),

  // ── Lección 7 · melodías ──
  MELODY_NO_NOTES: e('archivo', 'El archivo trae notas.', ['tecnica']),
  MELODY_SEVERAL_VOICES: e('archivo', 'Una sola voz por archivo.', ['enunciado']),
  MELODY_FILE_LIMIT: e('archivo', 'Tamaño máximo del archivo.', ['tecnica']),
  MELODY_SIMULTANEOUS_NOTES: e('archivo', 'Una nota a la vez.', ['tecnica']),
  MELODY_KEY: e('melodico', 'Voz y tonalidad reconocidas.', ['tecnica'], 'info'),
  MELODY_NOTE_COUNT: e('tarea', '8 notas.', ['enunciado']),
  MELODY_RHYTHM: e('tarea', 'Aviso si el ritmo no es el de la tarea (cuartos en 4/4); no cuenta como error.', ['enunciado', 'decision-luis'], 'info'),
  MELODY_FOREIGN_NOTE: e('melodico', 'Solo notas de la escala mayor.', ['enunciado']),
  MELODY_ENHARMONIC: e('grafia', 'Grafía correcta de cada nota.', ['decision-luis']),
  MELODY_MISSING_SPELLING: e('grafia', 'El MIDI trae las grafías del secuenciador.', ['decision-luis']),
  MELODY_START_TONIC: e('tarea', 'Empieza en la tónica.', ['enunciado']),
  MELODY_END_TONIC: e('tarea', 'Termina en la tónica.', ['enunciado']),
  MELODY_RANGE: e('melodico', 'Tesitura de la voz.', ['medrano-p12']),
  MELODY_SUMMARY: e('melodico', 'Intervalos de la melodía.', ['medrano-p13'], 'info'),

  // ── Movimiento melódico (L7, L8, L9) ──
  MELODIC_FORBIDDEN_INTERVAL: e('melodico', 'Solo 2as y 3as mayores o menores, 4a J, 5a J, 6as mayores o menores y 8a J.', ['medrano-p13']),
  MELODIC_LEADING_TONE_OCTAVE: e('melodico', 'No se salta una 8a con la sensible.', ['medrano-p13']),
  MELODIC_DIMINISHED_UNRESOLVED: e('melodico', '4a, 5a y 7a disminuidas solo si la voz cambia luego de dirección.', ['medrano-p13', 'medrano-p14']),
  MELODIC_SUCCESSIVE_LEAPS: e('melodico', 'No dos saltos seguidos en la misma dirección, salvo 4a + 5a o 5a + 4a.', ['medrano-p14']),
  MELODIC_REPEATED_NOTE: e('melodico', 'Sin nota repetida en las melodías de L7.', ['decision-luis']),

  // ── Movimiento armónico (L8, L9) ──
  HARMONIC_PARALLEL_OCTAVES: e('armonico', 'Sin 8as paralelas.', ['medrano-p14']),
  HARMONIC_CONTRARY_OCTAVES: e('armonico', 'Sin 8as contrarias.', ['medrano-p14']),
  HARMONIC_PARALLEL_FIFTHS: e('armonico', 'Sin 5as justas paralelas.', ['medrano-p14']),
  HARMONIC_CONTRARY_FIFTHS: e('armonico', 'Sin 5as contrarias entre voces extremas, aunque alguna no sea justa.', ['medrano-p14', 'decision-luis']),
  HARMONIC_SIMULTANEOUS_LEAPS: e('armonico', 'No dos saltos simultáneos en la misma dirección, salvo dos 4as J.', ['medrano-p15']),

  // ── Lección 8 · enlaces ──
  LINK_CHORD_COUNT: e('tarea', 'Hay 16 acordes (8 enlaces).', ['enunciado']),
  LINK_KEYS: e('enlaces', 'Tonalidades usadas.', ['enunciado'], 'info'),
  LINK_AMBIGUOUS_KEY: e('enlaces', 'La tonalidad del enlace no es ambigua.', ['decision-luis']),
  LINK_REPEATED_KEY: e('enlaces', 'Cada enlace en una tonalidad mayor distinta.', ['enunciado', 'decision-luis']),
  LINK_KEY_SIGNATURE: e('enlaces', 'La armadura de la tonalidad del enlace rige en sus dos acordes, desde el inicio del compás.', ['enunciado', 'decision-luis']),
  LINK_NOTE_AGAINST_KEY: e('enlaces', 'Una sola nota ajena a la armadura no convierte el enlace en otro de otra tonalidad cuando corregirla recupera el enlace que falta.', ['enunciado', 'decision-luis']),
  LINK_RHYTHM: e('tarea', 'Aviso si el ritmo no es el de la tarea (dos mitades por compás de 4/4); no cuenta como error.', ['enunciado', 'decision-luis'], 'info'),
  LINK_UNASSIGNED: e('tarea', 'El enlace es uno de los 8 asignados, con sus estados.', ['enunciado']),
  LINK_DUPLICATE: e('tarea', 'Ningún enlace se repite.', ['enunciado']),
  LINK_MISSING: e('tarea', 'Están los 8 enlaces.', ['enunciado']),
  LINK_UNRECOGNIZED: e('enlaces', 'El enlace se reconoce.', ['enunciado', 'medrano-p16']),
  LINK_INFO: e('enlaces', 'Descripción de cada enlace.', ['enunciado', 'medrano-p12', 'medrano-p13'], 'info'),
  LINK_LEADING_TONE_SOPRANO: e('armonico', 'La sensible del soprano sube a la tónica si el acorde siguiente la contiene (salvo III–IV).', ['medrano-p17']),

  // ── Lección 9 · cadencias ──
  CADENCE_FILE_LIMIT: e('archivo', 'Tamaño máximo del archivo.', ['tecnica']),
  CADENCE_NO_CHORDS: e('archivo', 'El archivo trae acordes.', ['tecnica']),
  CADENCE_CHORD_COUNT: e('tarea', 'Hay 11 acordes.', ['enunciado']),
  CADENCE_TIME_SIGNATURE: e('archivo', 'La tarea está en 4/4.', ['enunciado']),
  CADENCE_AMBIGUOUS_KEY: e('cadencias', 'La tonalidad de la cadencia no es ambigua.', ['decision-luis']),
  CADENCE_UNRECOGNIZED: e('cadencias', 'La cadencia es de un tipo asignado.', ['medrano-p20']),
  CADENCE_DUPLICATE: e('tarea', 'Ningún tipo de cadencia se repite.', ['enunciado']),
  CADENCE_MISSING: e('tarea', 'Están las 4 cadencias.', ['enunciado']),
  CADENCE_FINAL_INVERSION: e('cadencias', 'Los dos últimos acordes en estado fundamental.', ['medrano-p20']),
  CADENCE_SIX_FOUR_WEAK_BEAT: e('cadencias', 'El I6/4 cae en tiempo 1 o 3.', ['medrano-p20']),
  CADENCE_SIX_FOUR_POSITION: e('cadencias', 'El I6/4 solo antes de V–I en la ampliada.', ['medrano-p20']),
  CADENCE_START_MEASURE: e('cadencias', 'Cada cadencia empieza en compás nuevo.', ['enunciado']),
  CADENCE_DURATION: e('cadencias', 'Mitades; el I final puede ser entera. Toda nota debe tener duración medible.', ['enunciado']),
  CADENCE_INFO: e('cadencias', 'Descripción de cada cadencia.', ['medrano-p12', 'medrano-p13', 'medrano-p20'], 'info'),
  CADENCE_KEYS: e('cadencias', 'Tonalidades usadas.', ['enunciado'], 'info'),
  CADENCE_REPEATED_KEY: e('cadencias', 'Cada cadencia en una tonalidad distinta.', ['decision-luis']),
  CADENCE_LEADING_TONE_SOPRANO: e('armonico', 'La sensible del soprano sube a la tónica si el acorde siguiente la contiene (salvo III–IV).', ['medrano-p17']),

  // ── Tabla general de enlaces (programada, aún sin lección) ──
  PROGRESSION_FORBIDDEN_LINK: e('progresion', 'El enlace está en la Tabla general de enlaces.', ['medrano-p16'], 'error', true),
  PROGRESSION_REQUIRED_CONTINUATION: e('progresion', 'Continuaciones obligatorias de la tabla.', ['medrano-p16'], 'error', true),
} as const satisfies Record<string, EntradaCatalogo>;

export type ReglaId = keyof typeof CATALOGO;

export const esRegla = (id: string): id is ReglaId => Object.prototype.hasOwnProperty.call(CATALOGO, id);
