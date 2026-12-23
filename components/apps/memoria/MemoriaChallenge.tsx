"use client";

import { useEffect, useRef, useState } from "react";
import { NumberBlocks } from "./CodeMarks";
import { formatTime, useCountdown, useSfx } from "./hooks";
import type { Stage } from "./stage";
import styles from "./memoria.module.css";

type Phase = "config" | "exposure" | "blind" | "recall" | "results";

const GAMES = {
  tetris: { file: "tetris-gemini", es: "Bloques Neón", en: "Neon Blocks" },
  "space-invaders": { file: "space-invaders", es: "Invasión Alien", en: "Alien Invasion" },
  burbujas: { file: "burbujas-gemini", es: "Burbujas", en: "Bubbles" },
  ranita: { file: "ranita-gemini", es: "Salta Ranita", en: "Jumping Frog" },
  laberinto: { file: "laberinto-gemini", es: "Laberinto", en: "Neon Maze" },
} as const;
type Game = keyof typeof GAMES;

/** Dibujos de 7×5 para reconocer cada distractor de un vistazo. */
const ICONS: Record<Game, string[]> = {
  tetris: ["..#....", "..##...", "...#...", "#...###", "###.#.#"],
  "space-invaders": ["..#.#..", ".#####.", "##.#.##", "#######", "#.#.#.#"],
  burbujas: [".##....", "####.#.", "####...", ".##..##", "...#.##"],
  ranita: [".#...#.", "#######", "#.###.#", ".#####.", "##...##"],
  laberinto: ["#######", "#...#.#", "#.#.#.#", "#.#...#", "#######"],
};

function GameIcon({ game }: { game: Game }) {
  return (
    <svg viewBox="0 0 7 5" aria-hidden="true" shapeRendering="crispEdges">
      {ICONS[game].flatMap((row, y) => Array.from(row).map((cell, x) => cell === "#" && <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />))}
    </svg>
  );
}

// Impuro a nivel de módulo: solo se llama desde un event handler.
const randomSequence = (length: number) =>
  Array.from({ length }, () => String(Math.floor(Math.random() * 100)).padStart(2, "0"));

const LIGHT = { config: 0.7, exposure: 0.3, blind: "night", recall: "night", results: 0.9 } as const;

export default function MemoriaChallenge({ locale, stage }: { locale: string; stage: Stage }) {
  const isEN = locale === "en";
  const [phase, setPhase] = useState<Phase>("config");
  const [numPairs, setNumPairs] = useState(3);
  const [blindTime, setBlindTime] = useState(30);
  const [game, setGame] = useState<Game>("tetris");
  const [sequence, setSequence] = useState<string[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const inputsRef = useRef<HTMLDivElement>(null);
  const playSfx = useSfx();

  const T = {
    configTitle: isEN ? "Setup Challenge" : "Configuración del Reto",
    pairsLabel: isEN ? "Number of pairs" : "Cantidad de pares",
    blindLabel: isEN ? "Blind time" : "Tiempo a ciegas",
    seconds: isEN ? "seconds" : "segundos",
    distractorLabel: isEN ? "Distractor game" : "Juego distractor",
    btnStart: isEN ? "Start Challenge" : "Iniciar Reto",
    exposureTitle: isEN ? "Memorize!" : "¡Memoriza!",
    recallTitle: isEN ? "Which numbers were they?" : "¿Qué números eran?",
    btnCheck: isEN ? "Verify" : "Verificar",
    resultsTitle: isEN ? "Results" : "Resultados",
    btnRestart: isEN ? "Play Again" : "Volver a Jugar",
    correct: isEN ? "Correct" : "Correcto",
    incorrect: isEN ? "Incorrect" : "Incorrecto",
    yourAnswer: isEN ? "You wrote" : "Escribiste",
    blank: isEN ? "No answer" : "Sin respuesta",
    pair: isEN ? "Pair" : "Par",
  };

  useEffect(() => {
    stage.show({ place: "towers" }, LIGHT[phase]);
    // El distractor cubre la escena: no tiene caso dibujarla debajo.
    stage.setPaused(phase === "blind");
    return () => stage.setPaused(false);
  }, [stage, phase]);

  useEffect(() => {
    if (phase === "recall") inputsRef.current?.querySelector("input")?.focus();
  }, [phase]);

  const countdown = useCountdown(() => {
    if (phase === "exposure") {
      setPhase("blind");
      return blindTime;
    }
    if (phase === "blind") {
      setPhase("recall");
      playSfx("next");
    }
  });

  const startChallenge = () => {
    setSequence(randomSequence(numPairs));
    setAnswers(Array(numPairs).fill(""));
    setPhase("exposure");
    countdown.start(numPairs * 3); // 3 segundos por par
  };

  const score = answers.filter((answer, index) => answer === sequence[index]).length;

  const checkAnswers = () => {
    setPhase("results");
    playSfx(score === sequence.length ? "correct" : "error");
  };

  const typeAnswer = (index: number, raw: string) => {
    const value = raw.replace(/\D/g, "");
    setAnswers((previous) => previous.map((item, i) => (i === index ? value : item)));
    if (value.length === 2) inputsRef.current?.querySelectorAll("input")[index + 1]?.focus();
  };

  if (phase === "blind") {
    return (
      <section className={styles.blind}>
        <p>
          {T.blindLabel} <strong>{formatTime(countdown.left)}</strong>
        </p>
        <iframe
          src={`/apps/${GAMES[game].file}.html`}
          title={T.distractorLabel}
          onLoad={(event) => event.currentTarget.contentWindow?.focus()}
        />
      </section>
    );
  }

  return (
    <section className={styles.challenge} data-phase={phase}>
      {phase === "config" && (
        <div className={styles.setup}>
          <h2>{T.configTitle}</h2>
          <fieldset>
            <legend>{T.pairsLabel}</legend>
            <div className={styles.counts}>
              {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => (
                <label key={value}>
                  <input type="radio" name="pairs" value={value} checked={numPairs === value} onChange={() => setNumPairs(value)} />
                  <span>{value}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className={styles.slider}>
            <span>{T.blindLabel} <output>{blindTime} {T.seconds}</output></span>
            <input type="range" min={20} max={120} step={5} value={blindTime} onChange={(event) => setBlindTime(Number(event.target.value))} />
          </label>
          <fieldset>
            <legend>{T.distractorLabel}</legend>
            <div className={styles.games}>
              {(Object.keys(GAMES) as Game[]).map((id) => (
                <label key={id}>
                  <input type="radio" name="distractor" value={id} checked={game === id} onChange={() => setGame(id)} />
                  <span><GameIcon game={id} />{GAMES[id][isEN ? "en" : "es"]}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <button type="button" className={`${styles.primary} ${styles.big}`} onClick={startChallenge}>{T.btnStart}</button>
        </div>
      )}

      {phase === "exposure" && (
        <div className={styles.exposure}>
          <h2>{T.exposureTitle} <span>{formatTime(countdown.left)}</span></h2>
          <ol className={styles.sequence} data-count={sequence.length}>
            {sequence.map((number, index) => <li key={index}><NumberBlocks number={number} /></li>)}
          </ol>
        </div>
      )}

      {phase === "recall" && (
        <form
          className={styles.exposure}
          onSubmit={(event) => {
            event.preventDefault();
            checkAnswers();
          }}
        >
          <h2>{T.recallTitle}</h2>
          <div ref={inputsRef} className={styles.sequence} data-count={sequence.length}>
            {answers.map((answer, index) => (
              <input
                key={index}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={2}
                aria-label={`${T.pair} ${index + 1}`}
                placeholder={String(index + 1)}
                value={answer}
                onChange={(event) => typeAnswer(index, event.target.value)}
              />
            ))}
          </div>
          <button type="submit" className={`${styles.primary} ${styles.big}`}>{T.btnCheck}</button>
        </form>
      )}

      {phase === "results" && (
        <div className={styles.exposure}>
          <h2>{T.resultsTitle} <span>{score} / {sequence.length}</span></h2>
          <ol className={styles.sequence} data-count={sequence.length}>
            {sequence.map((number, index) => {
              const isCorrect = answers[index] === number;
              return (
                <li key={index} data-correct={isCorrect}>
                  <NumberBlocks number={number} />
                  <p>
                    {isCorrect ? T.correct : answers[index] ? <>{T.incorrect}. {T.yourAnswer} <s>{answers[index]}</s></> : T.blank}
                  </p>
                </li>
              );
            })}
          </ol>
          <button type="button" className={`${styles.primary} ${styles.big}`} onClick={() => setPhase("config")}>{T.btnRestart}</button>
        </div>
      )}
    </section>
  );
}
