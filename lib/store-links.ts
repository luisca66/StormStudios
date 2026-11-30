// One place for every store link. Web access stays free.
// Google Play: AP Super and Desglose are still in closed testing (AP Super production
// access requested 2026-11-29). When an app is public on Google Play, set its playUrl, e.g.
// "https://play.google.com/store/apps/details?id=mx.com.stormstudios.apsuper".
// The playUrl alone turns on the Google Play button, badge and store invitation.

type StoreEntry = {
  enabled: boolean;
  playUrl: string | null;
  appStoreUrl: string | null;
  appStoreUrls: { es: string; en: string };
};

export type StoreKey = "apSuper" | "desglose";

export const storeLinks: Record<StoreKey, StoreEntry> = {
  apSuper: {
    enabled: true,
    playUrl: null,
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
};

// Analytics names for each store link, e.g. "appstore:apsuper", "play:desglose".
export const STORE_ANALYTICS_KEYS: Record<StoreKey, string> = { apSuper: "apsuper", desglose: "desglose" };
export const STORE_DESTINATIONS: string[] = Object.values(STORE_ANALYTICS_KEYS).flatMap((key) => [`play:${key}`, `appstore:${key}`]);
