// One place for every store link. Web access stays free.
// Google Play: AP Super is public since 2026-12-01; the remaining apps/games are in closed testing.
// When an app is public on Google Play, set its playUrl: that alone turns on the
// Google Play button, badge and store invitation.

type StoreEntry = {
  enabled: boolean;
  playUrl: string | null;
  appStoreUrl: string | null;
  appStoreUrls: { es: string; en: string };
};

export type StoreKey =
  | "apSuper"
  | "desglose"
  | "gradosMayores"
  | "gradosMenores"
  | "acordes"
  | "intervalos"
  | "intervalosCantados"
  | "cantarAcordes"
  | "synthRilla"
  | "intervalosCantados3d"
  | "walkingAp"
  | "expresoTonal"
  | "batisfera"
  | "aerostato"
  | "resonancia"
  | "cimatica"
  | "cosmicEar";

export const storeLinks: Record<StoreKey, StoreEntry> = {
  apSuper: {
    enabled: true,
    playUrl: "https://play.google.com/store/apps/details?id=mx.com.stormstudios.apsuper",
    appStoreUrl: "https://apps.apple.com/app/id6833285825",
    appStoreUrls: {
      es: "https://apps.apple.com/mx/app/ap-super-o%C3%ADdo-absoluto/id6833285825",
      en: "https://apps.apple.com/us/app/ap-super-perfect-pitch/id6833285825",
    },
  },
  desglose: {
    enabled: true,
    playUrl: null,
    appStoreUrl: "https://apps.apple.com/app/id6835644742",
    appStoreUrls: {
      es: "https://apps.apple.com/mx/app/desglose-o%C3%ADdo-arm%C3%B3nico/id6835644742",
      en: "https://apps.apple.com/us/app/unlocking-chord-ear-training/id6835644742",
    },
  },
  gradosMayores: {
    enabled: true,
    playUrl: null,
    appStoreUrl: "https://apps.apple.com/app/id6842634509",
    appStoreUrls: {
      es: "https://apps.apple.com/mx/app/grados-mayores-o%C3%ADdo-musical/id6842634509",
      en: "https://apps.apple.com/us/app/major-scale-degrees/id6842634509",
    },
  },
  gradosMenores: {
    enabled: true,
    playUrl: null,
    appStoreUrl: "https://apps.apple.com/app/id6848407095",
    appStoreUrls: {
      es: "https://apps.apple.com/mx/app/grados-menores-o%C3%ADdo-musical/id6848407095",
      en: "https://apps.apple.com/us/app/minor-scale-degrees/id6848407095",
    },
  },
  acordes: {
    enabled: true,
    playUrl: null,
    appStoreUrl: "https://apps.apple.com/app/id6852941958",
    appStoreUrls: {
      es: "https://apps.apple.com/mx/app/acordes-o%C3%ADdo-musical/id6852941958",
      en: "https://apps.apple.com/us/app/chords-ear-training/id6852941958",
    },
  },
  intervalos: {
    enabled: true,
    playUrl: null,
    appStoreUrl: "https://apps.apple.com/app/id6853380747",
    appStoreUrls: {
      es: "https://apps.apple.com/mx/app/intervalos-o%C3%ADdo-musical/id6853380747",
      en: "https://apps.apple.com/us/app/intervals-ear-trainer/id6853380747",
    },
  },
  intervalosCantados: {
    enabled: true,
    playUrl: null,
    appStoreUrl: "https://apps.apple.com/app/id6853358836",
    appStoreUrls: {
      es: "https://apps.apple.com/mx/app/intervalos-cantados-o%C3%ADdo/id6853358836",
      en: "https://apps.apple.com/us/app/singing-intervals-ear-trainer/id6853358836",
    },
  },
  cantarAcordes: {
    enabled: true,
    playUrl: null,
    appStoreUrl: "https://apps.apple.com/app/id6853764655",
    appStoreUrls: {
      es: "https://apps.apple.com/mx/app/cantar-acordes-o%C3%ADdo-musical/id6853764655",
      en: "https://apps.apple.com/us/app/sing-chords-ear-training/id6853764655",
    },
  },
  synthRilla: {
    enabled: true,
    playUrl: null,
    appStoreUrl: "https://apps.apple.com/app/id6852491252",
    appStoreUrls: {
      es: "https://apps.apple.com/mx/app/synth-rilla-o%C3%ADdo-e-intervalos/id6852491252",
      en: "https://apps.apple.com/us/app/synth-rilla-interval-trainer/id6852491252",
    },
  },
  intervalosCantados3d: {
    enabled: true,
    playUrl: null,
    appStoreUrl: "https://apps.apple.com/app/id6852511202",
    appStoreUrls: {
      es: "https://apps.apple.com/mx/app/intervalos-cantados-3d/id6852511202",
      en: "https://apps.apple.com/us/app/singing-intervals-3d/id6852511202",
    },
  },
  walkingAp: {
    enabled: true,
    playUrl: null,
    appStoreUrl: "https://apps.apple.com/app/id6852529536",
    appStoreUrls: {
      es: "https://apps.apple.com/mx/app/walking-ap-o%C3%ADdo-absoluto/id6852529536",
      en: "https://apps.apple.com/us/app/walking-ap-perfect-pitch/id6852529536",
    },
  },
  expresoTonal: {
    enabled: true,
    playUrl: null,
    appStoreUrl: "https://apps.apple.com/app/id6852581105",
    appStoreUrls: {
      es: "https://apps.apple.com/mx/app/expreso-tonal/id6852581105",
      en: "https://apps.apple.com/us/app/tonal-express/id6852581105",
    },
  },
  batisfera: {
    enabled: true,
    playUrl: null,
    appStoreUrl: "https://apps.apple.com/app/id6852593858",
    appStoreUrls: {
      es: "https://apps.apple.com/mx/app/batisfera/id6852593858",
      en: "https://apps.apple.com/us/app/bathysphere-chord-ear-trainer/id6852593858",
    },
  },
  aerostato: {
    enabled: true,
    playUrl: null,
    appStoreUrl: "https://apps.apple.com/app/id6852618721",
    appStoreUrls: {
      es: "https://apps.apple.com/mx/app/aerostato/id6852618721",
      en: "https://apps.apple.com/us/app/aerostat-sing-the-chords/id6852618721",
    },
  },
  resonancia: {
    enabled: true,
    playUrl: null,
    appStoreUrl: "https://apps.apple.com/app/id6852812820",
    appStoreUrls: {
      es: "https://apps.apple.com/mx/app/resonancia-o%C3%ADdo-absoluto/id6852812820",
      en: "https://apps.apple.com/us/app/resonance-perfect-pitch/id6852812820",
    },
  },
  cimatica: {
    enabled: true,
    playUrl: null,
    appStoreUrl: "https://apps.apple.com/app/id6852813208",
    appStoreUrls: {
      es: "https://apps.apple.com/mx/app/cim%C3%A1tica-grados-menores/id6852813208",
      en: "https://apps.apple.com/us/app/cymatics-minor-ear-trainer/id6852813208",
    },
  },
  cosmicEar: {
    enabled: true,
    playUrl: null,
    appStoreUrl: "https://apps.apple.com/app/id6852872044",
    appStoreUrls: {
      es: "https://apps.apple.com/mx/app/cosmic-ear-desglose-3d/id6852872044",
      en: "https://apps.apple.com/us/app/cosmic-ear-sing-the-chords/id6852872044",
    },
  },
};

// Analytics names for each store link, e.g. "appstore:apsuper", "play:desglose".
export const STORE_ANALYTICS_KEYS: Record<StoreKey, string> = {
  apSuper: "apsuper",
  desglose: "desglose",
  gradosMayores: "grados-mayores",
  gradosMenores: "grados-menores",
  acordes: "acordes",
  intervalos: "intervalos",
  intervalosCantados: "intervalos-cantados",
  cantarAcordes: "cantar-acordes",
  synthRilla: "synth-rilla",
  intervalosCantados3d: "intervalos-cantados-3d",
  walkingAp: "walking-ap",
  expresoTonal: "expreso-tonal",
  batisfera: "batisfera",
  aerostato: "aerostato",
  resonancia: "resonancia",
  cimatica: "cimatica",
  cosmicEar: "cosmic-ear",
};
export const STORE_DESTINATIONS: string[] = Object.values(STORE_ANALYTICS_KEYS).flatMap((key) => [`play:${key}`, `appstore:${key}`]);
