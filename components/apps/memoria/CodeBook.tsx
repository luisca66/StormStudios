"use client";

import { useEffect, useRef, useState } from "react";
import type { MnemonicSet } from "@/data/apps/memoria-data";
import { DecodedWord, NumberBlocks } from "./CodeMarks";
import { isCodeRange } from "./colors";
import { useTimeouts } from "./hooks";
import { MAX_MNEMONIC_WORD_LENGTH } from "./mnemonic-schema";
import styles from "./memoria.module.css";

type Props = {
  locale: string;
  range: string;
  words: MnemonicSet;
  onSave: (range: string, words: MnemonicSet) => Promise<void>;
  onSaved?: () => void;
  onClose: () => void;
};

/** Consulta y edición de las palabras de un rango. */
export default function CodeBook({ locale, range, words, onSave, onSaved, onClose }: Props) {
  const isEN = locale === "en";
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [edited, setEdited] = useState<MnemonicSet>(words);
  const [status, setStatus] = useState<"idle" | "saving" | "error" | "saved">("idle");
  const { later } = useTimeouts();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const save = async () => {
    setStatus("saving");
    try {
      await onSave(range, edited);
      setIsEditing(false);
      setStatus("saved");
      onSaved?.();
      later(onClose, 800);
    } catch {
      setStatus("error");
    }
  };

  const keys = Object.keys(edited).sort((a, b) => parseInt(a) - parseInt(b) || a.localeCompare(b));

  return (
    <dialog ref={dialogRef} className={styles.book} aria-labelledby="codebook-title" onClose={onClose}>
      <header>
        <h2 id="codebook-title">
          {isEN ? "Mnemonic Code" : "Código Nemotécnico"} <span>{range}</span>
        </h2>
        <button type="button" className={styles.close} onClick={onClose} aria-label={isEN ? "Close" : "Cerrar"}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
        </button>
      </header>

      {isEditing && <p>{isEN ? "Up to 100 characters per word." : "Hasta 100 caracteres por palabra."}</p>}
      {status === "error" && (
        <p role="alert" className={styles.bookError}>
          {isEN ? "Your words could not be saved. Try again." : "No se pudieron guardar tus palabras. Intenta de nuevo."}
        </p>
      )}
      {status === "saved" && <p role="status">{isEN ? "Words updated!" : "¡Palabras actualizadas!"}</p>}

      <ul>
        {keys.map((key) => (
          <li key={key}>
            <NumberBlocks number={key} />
            {isEditing ? (
              <input
                type="text"
                maxLength={MAX_MNEMONIC_WORD_LENGTH}
                aria-label={`${isEN ? "Word for" : "Palabra para"} ${key}`}
                value={edited[key]}
                onChange={(event) => setEdited({ ...edited, [key]: event.target.value })}
              />
            ) : isCodeRange(range) ? (
              <span className={styles.word}>{edited[key]}</span>
            ) : (
              <DecodedWord word={edited[key]} number={key} locale={locale} />
            )}
          </li>
        ))}
      </ul>

      <footer>
        {isEditing ? (
          <>
            <button type="button" className={styles.primary} onClick={save} disabled={status === "saving"}>
              {isEN ? "Save" : "Guardar"}
            </button>
            <button
              type="button"
              className={styles.quiet}
              onClick={() => {
                setIsEditing(false);
                setEdited(words);
                setStatus("idle");
              }}
            >
              {isEN ? "Cancel" : "Cancelar"}
            </button>
          </>
        ) : (
          <button type="button" className={styles.primary} onClick={() => setIsEditing(true)}>
            {isEN ? "Edit" : "Editar"}
          </button>
        )}
      </footer>
    </dialog>
  );
}
