"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { GameData, MnemonicSet } from "@/data/apps/memoria-data";
import CodeBook from "./CodeBook";
import { DecodedWord, NumberBlocks } from "./CodeMarks";
import { DIGIT_COLORS, isCodeRange, rangeDigit } from "./colors";
import { formatTime, useMusic, useSfx, useTimeouts } from "./hooks";
import type { Stage } from "./stage";
import styles from "./memoria.module.css";

type Props = {
  locale: string;
  ranges: string[];
  wordsData: GameData;
  onSaveWords: (range: string, newSet: MnemonicSet) => Promise<void>;
  stage: Stage;
};

type Card = { id: string; face: "number" | "word"; uniqueId: string };
type Message = { text: string; type: "info" | "success" | "error" | "final" };

// Helper impuro a nivel de módulo: solo se llama desde event handlers,
// así queda fuera del análisis de pureza del React Compiler.
function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const wallOf = (range: string) => {
  const digit = rangeDigit(range);
  return digit ? DIGIT_COLORS[digit] : { wall: "#ead9cd", on: "#2a1a33" };
};

export default function MemoriaGame({ locale, ranges, wordsData, onSaveWords, stage }: Props) {
  const isEN = locale === "en";
  const [currentRange, setCurrentRange] = useState("");
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [completed, setCompleted] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [message, setMessage] = useState<Message>({ text: "", type: "info" });
  const [showCode, setShowCode] = useState(false);
  const roomsRef = useRef<HTMLDivElement>(null);
  const music = useMusic();
  const playSfx = useSfx();
  const { later, clear } = useTimeouts();

  const T = {
    selectionTitle: isEN ? "Which numbers do you want to practice?" : "¿Qué números quieres trabajar?",
    findPairs: isEN ? "Find the pairs." : "Encuentra los pares.",
    correct: isEN ? "Correct!" : "¡Correcto!",
    congrats: isEN ? "Congratulations! Completed in" : "¡Felicidades! Completaste en",
    moves: isEN ? "moves and" : "movimientos y",
    tryAgain: isEN ? "Try again." : "Intenta de nuevo.",
    movesLabel: isEN ? "Moves" : "Movimientos",
    timeLabel: isEN ? "Time" : "Tiempo",
    btnReset: isEN ? "Reset Game" : "Reiniciar Juego",
    btnShowCode: isEN ? "View/Edit Code" : "Ver Código",
    btnBack: isEN ? "Change Range" : "Cambiar Rango",
    btnMute: isEN ? "Mute Music" : "Silenciar Música",
    btnUnmute: isEN ? "Unmute Music" : "Activar Música",
    codeLabel: isEN ? "Code (Letters)" : "Código (Letras)",
    wordsLabel: isEN ? "(Words)" : "(Palabras)",
    done: isEN ? "completed" : "completado",
    hidden: isEN ? "Card" : "Carta",
    faceDown: isEN ? "face down" : "boca abajo",
  };

  // La cámara sigue al rango elegido.
  useEffect(() => {
    if (currentRange) stage.show({ place: "room", index: ranges.indexOf(currentRange) }, 0);
    else stage.show({ place: "palace" }, 0.4);
  }, [stage, ranges, currentRange]);

  // Con cada par el sol avanza: la partida es un día completo en el cuarto.
  const pairs = cards.length / 2;
  useEffect(() => {
    if (currentRange && pairs) stage.setLight(matched.size / pairs);
  }, [stage, currentRange, matched, pairs]);

  useEffect(() => {
    stage.setDone(completed.map((range) => ranges.indexOf(range)));
  }, [stage, ranges, completed]);

  // Los botones se posan sobre los cuartos dibujados.
  useEffect(() => {
    if (currentRange) return;
    return stage.onRooms((rects) => {
      Array.from(roomsRef.current?.children ?? []).forEach((element, index) => {
        const rect = rects[index];
        if (!rect || !(element instanceof HTMLElement)) return;
        element.style.setProperty("--x", `${rect.left}%`);
        element.style.setProperty("--y", `${rect.top}%`);
        element.style.setProperty("--w", `${rect.width}%`);
        element.style.setProperty("--h", `${rect.height}%`);
      });
    });
  }, [stage, currentRange]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => setElapsed((seconds) => seconds + 1), 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  const startGame = (range: string) => {
    clear();
    music.stop();
    stage.setHover(null);
    setCurrentRange(range);
    setMatched(new Set());
    setFlippedIds([]);
    setMoves(0);
    setElapsed(0);
    setTimerRunning(false);
    setMessage({ text: T.findPairs, type: "info" });
    setCards(shuffle(Object.keys(wordsData[range] ?? {}).flatMap((id): Card[] => [
      { id, face: "number", uniqueId: `${id}-num` },
      { id, face: "word", uniqueId: `${id}-word` },
    ])));
  };

  const goBack = () => {
    clear();
    music.stop();
    setTimerRunning(false);
    setCurrentRange("");
  };

  const flip = (card: Card) => {
    if (flippedIds.length === 2 || flippedIds.includes(card.uniqueId) || matched.has(card.id)) return;
    if (!timerRunning) setTimerRunning(true);
    music.start();
    playSfx("flip");

    const flipped = [...flippedIds, card.uniqueId];
    setFlippedIds(flipped);
    if (flipped.length < 2) return;

    const totalMoves = moves + 1;
    setMoves(totalMoves);
    const first = cards.find((item) => item.uniqueId === flipped[0]);
    if (first?.id === card.id) {
      const nextMatched = new Set(matched).add(card.id);
      setMatched(nextMatched);
      setMessage({ text: `${T.correct} ${card.id} = ${wordsData[currentRange]?.[card.id] ?? ""}`, type: "success" });
      later(() => setFlippedIds([]), 800);
      if (nextMatched.size === pairs) {
        setTimerRunning(false);
        setCompleted((previous) => (previous.includes(currentRange) ? previous : [...previous, currentRange]));
        later(() => setMessage({ text: `${T.congrats} ${totalMoves} ${T.moves} ${formatTime(elapsed)}.`, type: "final" }), 500);
      }
    } else {
      setMessage({ text: T.tryAgain, type: "error" });
      later(() => {
        setFlippedIds([]);
        setMessage({ text: T.findPairs, type: "info" });
      }, 1200);
    }
  };

  if (!currentRange) {
    return (
      <section className={styles.palace}>
        <h2>{T.selectionTitle}</h2>
        <div ref={roomsRef} className={styles.rooms}>
          {ranges.map((range, index) => {
            const isDone = completed.includes(range);
            const name = isCodeRange(range) ? T.codeLabel : `${range} ${T.wordsLabel}`;
            return (
              <button
                key={range}
                type="button"
                aria-label={isDone ? `${name}, ${T.done}` : name}
                style={{ "--wall": wallOf(range).wall, "--on": wallOf(range).on } as CSSProperties}
                onClick={() => startGame(range)}
                onPointerEnter={() => stage.setHover(index)}
                onPointerLeave={() => stage.setHover(null)}
                onFocus={() => stage.setHover(index)}
                onBlur={() => stage.setHover(null)}
              >
                <span>{isCodeRange(range) ? T.codeLabel : range.replace("-", "–")}</span>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section className={styles.game} style={{ "--wall": wallOf(currentRange).wall } as CSSProperties}>
      <div className={styles.hud}>
        <h2>{isCodeRange(currentRange) ? T.codeLabel : currentRange.replace("-", "–")}</h2>
        <p className={styles.message} data-type={message.type} role="status">{message.text}</p>
        <dl>
          <div><dt>{T.movesLabel}</dt><dd>{moves}</dd></div>
          <div><dt>{T.timeLabel}</dt><dd>{formatTime(elapsed)}</dd></div>
        </dl>
      </div>

      <div className={styles.cards}>
        {cards.map((card, index) => {
          const isMatched = matched.has(card.id);
          const isUp = isMatched || flippedIds.includes(card.uniqueId);
          const word = wordsData[currentRange]?.[card.id] ?? "";
          return (
            <button
              key={card.uniqueId}
              type="button"
              className={styles.card}
              data-up={isUp}
              data-matched={isMatched}
              aria-label={isUp ? (card.face === "number" ? card.id : word) : `${T.hidden} ${index + 1}, ${T.faceDown}`}
              onClick={() => flip(card)}
            >
              <span className={styles.cardInner}>
                <span className={styles.cardBack} />
                <span className={styles.cardFront} style={{ "--chars": Math.max(4, word.length) } as CSSProperties}>
                  {/* La cara solo existe en la página cuando la carta está vista. */}
                  {isUp && (card.face === "number" ? (
                    <NumberBlocks number={card.id} />
                  ) : isMatched && !isCodeRange(currentRange) ? (
                    <DecodedWord word={word} number={card.id} locale={locale} />
                  ) : (
                    <span className={styles.word}>{word}</span>
                  ))}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className={styles.actions}>
        <button type="button" onClick={goBack}>{T.btnBack}</button>
        <button type="button" onClick={() => startGame(currentRange)}>{T.btnReset}</button>
        <button type="button" onClick={() => setShowCode(true)}>{T.btnShowCode}</button>
        <button type="button" onClick={music.toggle}>{music.muted ? T.btnUnmute : T.btnMute}</button>
      </div>

      {showCode && (
        <CodeBook
          locale={locale}
          range={currentRange}
          words={wordsData[currentRange] ?? {}}
          onSave={onSaveWords}
          onClose={() => setShowCode(false)}
        />
      )}
    </section>
  );
}
