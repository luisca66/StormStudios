export type SequencerExample = {
  id: string;
  titleEs: string;
  titleEn: string;
  mode: "single" | "satb";
  text: string;
};

export const SEQUENCER_EXAMPLES: SequencerExample[] = [
  {
    id: "c-major-scale-ascending",
    titleEs: "Escala de Do Mayor Ascendente (2 compases)",
    titleEn: "Ascending C Major Scale (2 measures)",
    mode: "single",
    text: `voz melody
compas 1
C4 cuarto; D4 cuarto; E4 cuarto; F4 cuarto
compas 2
G4 cuarto; A4 cuarto; B4 cuarto; C5 cuarto`,
  },
  {
    id: "harmonic-cadence-i-iv-v-i",
    titleEs: "Progresión Armónica I - IV - V - I",
    titleEn: "Harmonic Progression I - IV - V - I",
    mode: "single",
    text: `voz melody
compas 1
[C4 E4 G4] mitad; [F4 A4 C5] mitad
compas 2
[G4 B4 D5] mitad; [C4 E4 G4] mitad`,
  },
  {
    id: "satb-cadencia-autentica",
    titleEs: "Cadencia Auténtica SATB (2 compases)",
    titleEn: "SATB Authentic Cadence (2 measures)",
    mode: "satb",
    text: `voz soprano
compas 1
G4 mitad; F4 mitad
compas 2
F4 mitad; E4 mitad

voz alto
compas 1
E4 mitad; D4 mitad
compas 2
D4 mitad; C4 mitad

voz tenor
compas 1
C4 mitad; B3 mitad
compas 2
B3 mitad; G3 mitad

voz bass
compas 1
C3 mitad; G3 mitad
compas 2
G3 mitad; C3 mitad`,
  },
  {
    id: "triplets-measure",
    titleEs: "Tresillos de Octavo y Cuartos (1 compás)",
    titleEn: "Eighth-Note Triplets and Quarter Notes (1 measure)",
    mode: "single",
    text: `voz melody
compas 1
C4 octavo tresillo; D4 octavo tresillo; E4 octavo tresillo; F4 octavo tresillo; G4 octavo tresillo; A4 octavo tresillo; B4 cuarto; C5 cuarto`,
  },
  {
    id: "dotted-rhythm-syncopation",
    titleEs: "Ritmo con Cuarto con Puntillo, Octavo y Mitad",
    titleEn: "Dotted Quarter, Eighth, and Half Note Rhythm",
    mode: "single",
    text: `voz melody
compas 1
C4 cuarto puntillo; D4 octavo; E4 mitad`,
  },
];
