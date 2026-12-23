"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { GameData, MnemonicSet } from "@/data/apps/memoria-data";
import CodeBook from "./CodeBook";
import { DecodedWord, NumberBlocks } from "./CodeMarks";
import { DIGIT_COLORS, rangeDigit } from "./colors";
import { useCountdown, useMusic, useSfx, useTimeouts } from "./hooks";
import type { Stage } from "./stage";
import styles from "./memoria.module.css";

type Props = {
  locale: string;
  practiceWords: GameData;
  onSaveWords: (range: string, newSet: MnemonicSet) => Promise<void>;
  stage: Stage;
};

type Pair = { number: string; word: string };
type Question = Pair & { asks: "number" | "word" };
type Feedback = { text: string; type: "info" | "correct" | "incorrect" };

// Selección aleatoria a nivel de módulo: solo se llama desde event handlers y
// timeouts, así queda fuera del análisis de pureza del React Compiler.
function pickQuestion(pool: Pair[]): Question {
  const pair = pool[Math.floor(Math.random() * pool.length)];
  return { ...pair, asks: Math.random() > 0.5 ? "number" : "word" };
}

export default function MemoriaPractice({ locale, practiceWords, onSaveWords, stage }: Props) {
  const isEN = locale === "en";
  const T = {
    title: isEN ? "Practice Mode" : "Modo de Práctica",
    correct: isEN ? "Correct" : "Correctas",
    streak: isEN ? "Streak" : "Racha",
    timeLabel: isEN ? "Response time" : "Tiempo para responder",
    rangeLabel: isEN ? "Ranges to practice" : "Rangos que quieres practicar",
    btnSelectAll: isEN ? "Select All" : "Seleccionar Todo",
    btnDeselectAll: isEN ? "Deselect All" : "Deseleccionar Todo",
    btnEditWords: isEN ? "Edit Words" : "Editar Palabras",
    wordToNum: isEN ? "What number is this word?" : "¿Qué número es esta palabra?",
    numToWord: isEN ? "What word is this number?" : "¿Qué palabra es este número?",
    inputPlaceholder: isEN ? "Type your answer here" : "Escribe tu respuesta aquí",
    btnCheck: isEN ? "Check" : "Verificar",
    btnStart: isEN ? "Start" : "Comenzar",
    btnMute: isEN ? "Mute Music" : "Silenciar Música",
    btnUnmute: isEN ? "Unmute Music" : "Activar Música",
    btnReset: isEN ? "Reset" : "Reiniciar",
    errNoRange: isEN ? "Please select at least one range." : "Por favor, selecciona al menos un rango.",
    msgCorrect: isEN ? "Correct!" : "¡Correcto!",
    msgIncorrect: isEN ? "Incorrect. The answer for" : "Incorrecto. La respuesta para",
    msgIs: isEN ? "is" : "es",
    msgTimeout: isEN ? "Time's up! The answer for" : "¡Se acabó el tiempo! La respuesta para",
    msgWas: isEN ? "was" : "era",
    msgUpdated: isEN ? "Words updated!" : "¡Palabras actualizadas!",
    errSelectOne: isEN ? "Select only ONE range to edit." : "Selecciona solo UN rango a la vez para editar.",
    errSelectFirst: isEN ? "Select a range to edit it." : "Selecciona un rango para poder editarlo.",
    typeMsg: isEN ? "Type your answer and press Enter." : "Escribe tu respuesta y presiona Enter.",
    setup: isEN ? "Choose your ranges and press Start." : "Elige tus rangos y presiona Comenzar.",
    noLimit: isEN ? "No Limit" : "Sin Límite",
    seconds: isEN ? "seconds" : "segundos",
  };

  const [selected, setSelected] = useState<string[]>([]);
  const [timeLimit, setTimeLimit] = useState(0);
  const [question, setQuestion] = useState<Question | null>(null);
  // El límite con el que empezó esta pregunta, aunque se cambie a la mitad.
  const [questionLimit, setQuestionLimit] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<Feedback>({ text: T.setup, type: "info" });
  const [revealed, setRevealed] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [total, setTotal] = useState(0);
  const [streak, setStreak] = useState(0);
  const [editRange, setEditRange] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const music = useMusic();
  const playSfx = useSfx();
  const { later, clear } = useTimeouts();

  const ranges = Object.keys(practiceWords).sort((a, b) => parseInt(a) - parseInt(b) || a.localeCompare(b));
  const prompt = question ? (question.asks === "number" ? question.word : question.number) : "";
  const solution = question ? (question.asks === "number" ? question.number : question.word) : "";

  useEffect(() => {
    stage.show({ place: "patio" }, 0.25);
  }, [stage]);

  // La siguiente pregunta debe usar los rangos y el tiempo que estén elegidos
  // en ese momento, no los de cuando se respondió la anterior.
  const nextRef = useRef<() => void>(() => {});

  const countdown = useCountdown(() => {
    if (!question || revealed) return;
    setRevealed(true);
    setTotal((value) => value + 1);
    setStreak(0);
    setFeedback({ text: `${T.msgTimeout} "${prompt}" ${T.msgWas} "${solution}".`, type: "incorrect" });
    playSfx("error");
    later(() => nextRef.current(), 1500);
  });

  const reset = (message = T.setup, type: Feedback["type"] = "info") => {
    clear();
    countdown.stop();
    music.stop();
    setQuestion(null);
    setRevealed(false);
    setAnswer("");
    setCorrect(0);
    setTotal(0);
    setStreak(0);
    setFeedback({ text: message, type });
  };

  const ask = () => {
    const pool = selected.flatMap((range) =>
      Object.entries(practiceWords[range] ?? {}).map(([number, word]) => ({ number, word })),
    );
    if (pool.length === 0) {
      reset(T.errNoRange, "incorrect");
      return;
    }
    music.start();
    setQuestion(pickQuestion(pool));
    setAnswer("");
    setRevealed(false);
    setFeedback({ text: T.typeMsg, type: "info" });
    setQuestionLimit(timeLimit);
    if (timeLimit > 0) countdown.start(timeLimit);
    else countdown.stop();
    later(() => inputRef.current?.focus(), 50);
  };
  useEffect(() => {
    nextRef.current = ask;
  });

  const check = () => {
    if (!question || revealed) return;
    countdown.stop();
    setRevealed(true);
    setTotal((value) => value + 1);
    if (answer.trim().toLowerCase() === solution.toLowerCase()) {
      setCorrect((value) => value + 1);
      setStreak((value) => value + 1);
      setFeedback({ text: T.msgCorrect, type: "correct" });
      playSfx("correct");
      stage.petals();
    } else {
      setStreak(0);
      setFeedback({ text: `${T.msgIncorrect} "${prompt}" ${T.msgIs} "${solution}".`, type: "incorrect" });
      playSfx("error");
    }
    later(() => nextRef.current(), 1500);
  };

  const openEditor = () => {
    if (selected.length !== 1) {
      setFeedback({ text: selected.length ? T.errSelectOne : T.errSelectFirst, type: "incorrect" });
      return;
    }
    setEditRange(selected[0]);
  };

  return (
    <section className={styles.practice} data-running={question !== null}>
      <h2 className={styles.srOnly}>{T.title}</h2>

      <div className={styles.settings}>
        <fieldset>
          <legend>{T.rangeLabel}</legend>
          <div className={styles.rangeTiles}>
            {ranges.map((range) => {
              const color = DIGIT_COLORS[rangeDigit(range) ?? ""] ?? { wall: "#ead9cd", on: "#2a1a33" };
              return (
                <label key={range} style={{ "--wall": color.wall, "--on": color.on } as CSSProperties}>
                  <input
                    type="checkbox"
                    value={range}
                    checked={selected.includes(range)}
                    onChange={() => setSelected((previous) =>
                      previous.includes(range) ? previous.filter((item) => item !== range) : [...previous, range],
                    )}
                  />
                  <span>{range.replace("-", "–")}</span>
                </label>
              );
            })}
          </div>
          <div className={styles.links}>
            <button type="button" onClick={() => setSelected(ranges)}>{T.btnSelectAll}</button>
            <button type="button" onClick={() => setSelected([])}>{T.btnDeselectAll}</button>
            <button type="button" onClick={openEditor}>{T.btnEditWords}</button>
          </div>
        </fieldset>
        <label className={styles.field}>
          <span>{T.timeLabel}</span>
          <select value={timeLimit} onChange={(event) => setTimeLimit(Number(event.target.value))}>
            <option value="0">{T.noLimit}</option>
            {[5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((value) => (
              <option key={value} value={value}>{value} {T.seconds}</option>
            ))}
          </select>
        </label>
      </div>

      <div className={styles.quiz}>
        <dl className={styles.score}>
          <div><dt>{T.correct}</dt><dd>{correct} / {total}</dd></div>
          <div><dt>{T.streak}</dt><dd>{streak}</dd></div>
        </dl>

        <div className={styles.question}>
          {question && (
            <>
              <p>{question.asks === "number" ? T.wordToNum : T.numToWord}</p>
              <div className={styles.prompt} style={{ "--chars": Math.max(4, question.word.length) } as CSSProperties}>
                {revealed ? (
                  <>
                    <NumberBlocks number={question.number} />
                    <DecodedWord word={question.word} number={question.number} locale={locale} />
                  </>
                ) : (
                  <strong>{prompt}</strong>
                )}
              </div>
            </>
          )}
          {question && questionLimit > 0 && (
            <div className={styles.timer} aria-hidden="true">
              <span style={{ transform: `scaleX(${countdown.left / questionLimit})` }} />
            </div>
          )}
        </div>

        <p className={styles.message} data-type={feedback.type === "correct" ? "success" : feedback.type === "incorrect" ? "error" : "info"} role="status">
          {feedback.text}
        </p>

        {question ? (
          <form
            className={styles.answer}
            onSubmit={(event) => {
              event.preventDefault();
              check();
            }}
          >
            <input
              ref={inputRef}
              type="text"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-label={T.inputPlaceholder}
              placeholder={T.inputPlaceholder}
              value={answer}
              readOnly={revealed}
              onChange={(event) => setAnswer(event.target.value)}
            />
            {/* aria-disabled: Enter con la casilla vacía cuenta como «no me la sé». */}
            <button type="submit" className={styles.primary} aria-disabled={revealed || !answer.trim()}>{T.btnCheck}</button>
          </form>
        ) : (
          <button
            type="button"
            className={`${styles.primary} ${styles.big}`}
            onClick={() => {
              playSfx("next");
              ask();
            }}
          >
            {T.btnStart}
          </button>
        )}

        <div className={styles.actions}>
          <button type="button" onClick={music.toggle}>{music.muted ? T.btnUnmute : T.btnMute}</button>
          <button type="button" onClick={() => reset()}>{T.btnReset}</button>
        </div>
      </div>

      {editRange && (
        <CodeBook
          locale={locale}
          range={editRange}
          words={practiceWords[editRange] ?? {}}
          onSave={onSaveWords}
          onSaved={() => setFeedback({ text: T.msgUpdated, type: "correct" })}
          onClose={() => setEditRange("")}
        />
      )}
    </section>
  );
}
