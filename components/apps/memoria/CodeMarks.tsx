import type { CSSProperties } from "react";
import { DIGIT_COLORS } from "./colors";
import { decodeWord } from "./decode";
import styles from "./memoria.module.css";

const digitStyle = (digit: string) => {
  const color = DIGIT_COLORS[digit];
  return color ? ({ "--wall": color.wall, "--on": color.on } as CSSProperties) : undefined;
};

/** El número como bloques: cada dígito en el color de su muro. */
export function NumberBlocks({ number }: { number: string }) {
  return (
    <span className={styles.blocks} role="img" aria-label={number}>
      {Array.from(number).map((digit, index) => (
        <span key={index} aria-hidden="true" style={digitStyle(digit)}>{digit}</span>
      ))}
    </span>
  );
}

/** La palabra con sus consonantes marcadas y el dígito que vale cada una. */
export function DecodedWord({ word, number, locale }: { word: string; number: string; locale: string }) {
  const segments = decodeWord(word, number, locale);
  if (!segments) return <span className={styles.word}>{word}</span>;
  return (
    <span className={styles.word} role="img" aria-label={`${word}, ${number}`}>
      {segments.map((segment, index) =>
        segment.digit ? (
          <span key={index} aria-hidden="true" className={styles.coded} style={digitStyle(segment.digit)}>
            <b>{segment.text}</b>
            <i>{segment.digit}</i>
          </span>
        ) : (
          <span key={index} aria-hidden="true" className={styles.plain}>{segment.text}</span>
        ),
      )}
    </span>
  );
}
