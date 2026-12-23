"use client";

import { useCallback, useMemo, useState } from "react";
import { useFirebaseMnemonic } from "./useFirebaseMnemonic";
import { GAME_DATA_EN, GAME_DATA_ES } from "@/data/apps/memoria-data";
import { sortRanges } from "./colors";
import MemoriaGame from "./MemoriaGame";
import MemoriaPractice from "./MemoriaPractice";
import MemoriaChallenge from "./MemoriaChallenge";
import PalaceCanvas from "./PalaceCanvas";
import { Stage } from "./stage";
import styles from "./memoria.module.css";

type Tab = "game" | "practice" | "challenge";

export default function MemoriaApp({ locale }: { locale: string }) {
  const isEN = locale === "en";
  const [activeTab, setActiveTab] = useState<Tab>("game");
  const [stage] = useState(() => new Stage());
  const [sceneReady, setSceneReady] = useState(false);
  const { words, practiceWords, loading, saveRangeWords } = useFirebaseMnemonic(locale);

  // Los rangos son los mismos con o sin palabras propias, así que el palacio
  // se construye mientras se consultan las guardadas.
  const ranges = useMemo(() => sortRanges(Object.keys(isEN ? GAME_DATA_EN : GAME_DATA_ES)), [isEN]);
  const handleReady = useCallback(() => setSceneReady(true), []);

  const tabs: [Tab, string][] = [
    ["game", isEN ? "Learn the Code" : "Aprende el código"],
    ["practice", isEN ? "Practice the Code" : "Practica el código"],
    ["challenge", isEN ? "Use the Code" : "Usa el código"],
  ];

  return (
    <div className={styles.app} data-scene={sceneReady ? "ready" : "flat"}>
      <PalaceCanvas stage={stage} ranges={ranges} onReady={handleReady} />

      <nav className={styles.tabs} aria-label={isEN ? "Practice modes" : "Modos de práctica"}>
        {tabs.map(([tab, label]) => (
          <button
            key={tab}
            type="button"
            aria-current={activeTab === tab ? "page" : undefined}
            onClick={() => setActiveTab(tab)}
          >
            {label}
          </button>
        ))}
      </nav>

      {loading ? (
        <p className={styles.loading} role="status">{isEN ? "Loading..." : "Cargando..."}</p>
      ) : (
        <>
          {activeTab === "game" && words && (
            <MemoriaGame locale={locale} ranges={ranges} wordsData={words} onSaveWords={saveRangeWords} stage={stage} />
          )}
          {activeTab === "practice" && practiceWords && (
            <MemoriaPractice locale={locale} practiceWords={practiceWords} onSaveWords={saveRangeWords} stage={stage} />
          )}
          {activeTab === "challenge" && <MemoriaChallenge locale={locale} stage={stage} />}
        </>
      )}
    </div>
  );
}
