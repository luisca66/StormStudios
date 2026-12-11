"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import type { MaestroFeedback } from "@/types/course";

type Props = {
  lessonId: string;
  locale: string;
};

type UploadState =
  | { status: "idle" }
  | { status: "uploading" }
  | { status: "success"; feedback: MaestroFeedback }
  | { status: "error"; message: string };

const MAX_MIDI_FILE_BYTES = 2 * 1024 * 1024;

const ERROR_TEXT: Record<string, { es: string; en: string }> = {
  invalid_request: { es: "La solicitud no es válida. Intenta de nuevo.", en: "The request is not valid. Please try again." },
  too_large: { es: "El archivo supera el límite de 2 MB", en: "The file exceeds the 2 MB limit" },
  unreadable_file: { es: "No se pudo leer el archivo MIDI", en: "The MIDI file could not be read" },
  missing_params: { es: "Falta el archivo MIDI o la lección", en: "The MIDI file or lesson is missing" },
  wrong_extension: { es: "Solo se aceptan archivos MIDI (.mid o .midi)", en: "Only MIDI files are accepted (.mid or .midi)" },
  unknown_lesson: { es: "Esta lección no tiene revisión automática", en: "This lesson has no automatic review" },
  satb_unavailable: { es: "La retroalimentación SATB todavía no está disponible.", en: "SATB feedback is not available yet." },
  invalid_midi: { es: "Archivo MIDI inválido o corrupto", en: "Invalid or corrupted MIDI file" },
  validator_unavailable: { es: "El validador de esta lección no está disponible", en: "The validator for this lesson is not available" },
  rate_limited: { es: "Demasiadas revisiones. Intenta de nuevo más tarde.", en: "Too many reviews. Please try again later." },
  internal: { es: "Error interno del servidor. Intenta de nuevo.", en: "Internal server error. Please try again." },
};
const UPLOAD_TIMEOUT_MS = 20_000;

// Versión del secuenciador que aparece en el video de cada lección. El botón
// principal abre siempre la versión actual (v5); si el video muestra otra, se
// ofrece también esa. Lección 9 aún no tiene video.
const SEQUENCER_ROUTES = { v3: "/sequencer", v4: "/sequencer/v4", v5: "/sequencer/v5" } as const;
const VIDEO_SEQUENCER: Record<string, "v3" | "v4"> = {
  "02-leccion-1": "v3",
  "03-leccion-2": "v3",
  "04-leccion-3": "v3",
  "05-leccion-4": "v4",
  "07-leccion-6": "v4",
  "08-leccion-7": "v4",
  "09-leccion-8": "v4",
};

export default function ExerciseUpload({ lessonId, locale }: Props) {
  const [state, setState] = useState<UploadState>({ status: "idle" });
  const [isDragging, setIsDragging] = useState(false);
  const isTriads = lessonId === "05-leccion-4";
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadControllerRef = useRef<AbortController | null>(null);
  const uploadTimeoutRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);
  const es = locale === "es";

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      uploadControllerRef.current?.abort();
      if (uploadTimeoutRef.current !== null) {
        window.clearTimeout(uploadTimeoutRef.current);
      }
    };
  }, []);

  async function handleFile(file: File) {
    if (!/\.(mid|midi)$/i.test(file.name)) {
      setState({
        status: "error",
        message: es
          ? "Solo se aceptan archivos MIDI (.mid o .midi)"
          : "Only MIDI files are accepted (.mid or .midi)",
      });
      return;
    }
    if (file.size > MAX_MIDI_FILE_BYTES) {
      setState({
        status: "error",
        message: es
          ? "El archivo supera el límite de 2 MB"
          : "The file exceeds the 2 MB limit",
      });
      return;
    }

    setState({ status: "uploading" });
    uploadControllerRef.current?.abort();
    const controller = new AbortController();
    uploadControllerRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), UPLOAD_TIMEOUT_MS);
    uploadTimeoutRef.current = timeoutId;

    try {
      const formData = new FormData();
      formData.append("midi", file);
      formData.append("lessonId", lessonId);
      formData.append("locale", locale);

      const response = await fetch("/api/maestro-virtual/check", {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        const known = typeof payload?.code === "string" ? ERROR_TEXT[payload.code] : undefined;
        throw new Error(
          (known && (es ? known.es : known.en))
          || (es ? "No se pudo analizar el archivo" : "The file could not be analyzed")
        );
      }
      const feedback: MaestroFeedback = payload;
      if (!isMountedRef.current || uploadControllerRef.current !== controller) return;
      setState({ status: "success", feedback });
    } catch (err) {
      if (!isMountedRef.current || uploadControllerRef.current !== controller) return;
      if (!controller.signal.aborted) {
        console.error(err);
      }
      setState({
        status: "error",
        message:
          err instanceof DOMException && err.name === "AbortError"
            ? (es ? "La revisión tardó demasiado. Intenta de nuevo." : "The review took too long. Please try again.")
            : err instanceof Error
              ? err.message
              : (es ? "Error al analizar el archivo. Intenta de nuevo." : "Error analyzing the file. Please try again."),
      });
    } finally {
      window.clearTimeout(timeoutId);
      if (uploadControllerRef.current === controller) {
        uploadControllerRef.current = null;
      }
      if (uploadTimeoutRef.current === timeoutId) {
        uploadTimeoutRef.current = null;
      }
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function reset() {
    setState({ status: "idle" });
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="my-8 rounded-2xl border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gray-50 px-5 py-3 border-b border-gray-200 flex items-center gap-2">
        <span className="text-lg">🎓</span>
        <h3 className="font-bold text-gray-800 text-sm uppercase tracking-wide">
          {es ? "Maestro Virtual — Subir ejercicio" : "Virtual Teacher — Upload exercise"}
        </h3>
      </div>

      <div className="p-5">
        <div className="mb-4 p-3 rounded-xl border border-emerald-200 bg-emerald-50 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1 text-sm text-gray-700">
            <p>
              {es
                ? "Escribe tu tarea en el secuenciador, exporta el MIDI y súbelo aquí."
                : "Write your assignment in the sequencer, export the MIDI and upload it here."}
            </p>
            {VIDEO_SEQUENCER[lessonId] && (
              <p className="mt-1 text-xs text-gray-500">
                {es ? "¿Prefieres la versión que aparece en el video? " : "Prefer the version shown in the video? "}
                <Link
                  href={SEQUENCER_ROUTES[VIDEO_SEQUENCER[lessonId]]}
                  target="_blank"
                  rel="noopener"
                  className="underline text-emerald-800 hover:text-emerald-900"
                >
                  {es ? `Abrir ${VIDEO_SEQUENCER[lessonId]}` : `Open ${VIDEO_SEQUENCER[lessonId]}`}
                </Link>
              </p>
            )}
          </div>
          <Link
            href={SEQUENCER_ROUTES.v5}
            target="_blank"
            rel="noopener"
            className="text-sm font-semibold px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 text-center flex-shrink-0"
          >
            {es ? "Abrir secuenciador ↗" : "Open sequencer ↗"}
          </Link>
        </div>
        {isTriads && (
          <div className="mb-4 p-3 bg-gray-50 rounded-xl border border-gray-200 text-sm space-y-2">
            <p className="text-gray-700 font-semibold">{es ? "La tarea completa en un solo MIDI" : "The complete assignment in one MIDI"}</p>
            <p className="text-gray-600">C · C♯ · D · E♭ · E · F · F♯ · G · A♭ · A · B♭ · B</p>
            <p className="text-gray-600">{es
              ? "Incluye en cada tónica: mayor natural, mayor armónica, menor natural, menor armónica y menor melódica ascendente y descendente. El Maestro reconoce las series aunque las presentes en otro orden, señala cuáles faltan y explica los errores."
              : "For each tonic include: natural major, harmonic major, natural minor, harmonic minor, and ascending and descending melodic minor. The Teacher recognizes the series in any order, names missing ones and explains errors."}</p>
            <p className="text-gray-600">{es
              ? "Cada serie mantiene su recorrido por grados: I–VII–I′; en la bajada melódica, I′–VII–I (puedes omitir la tónica inicial de la bajada). Tres notas simultáneas por acorde, en estado fundamental y posición cerrada, sin duplicaciones ni inversiones."
              : "Keep the degree sequence within each series: I–VII–I′; descending melodic minor: I′–VII–I (the initial descending tonic may be omitted). Three simultaneous notes per chord in close root position, without doubling or inversions."}</p>
            <p className="text-gray-600">{es
              ? "Storm Sequencer: usa un solo pentagrama. Escribe la primera nota del acorde y mantén Ctrl presionado mientras haces clic para añadir la tercera y la quinta en la misma posición. Exporta toda la tarea en un solo MIDI."
              : "Storm Sequencer: use a single staff. Write the first chord note, then hold Ctrl while clicking to add the third and fifth at the same position. Export the entire assignment in one MIDI."}</p>
          </div>
        )}
        {lessonId === "08-leccion-7" && (
          <p className="mb-4 text-sm text-gray-600">
            {es
              ? "Sube cada voz en un archivo MIDI separado. En Storm Sequencer, usa el modo SATB y escribe solo en el pentagrama de esa voz: ocho cuartos, en cualquier tonalidad mayor, empezando y terminando en el I grado."
              : "Upload each voice as a separate MIDI file. In Storm Sequencer, use SATB mode and write only on that voice's staff: eight quarter notes in any major key, starting and ending on degree I."}
          </p>
        )}
        {/* Referencia visual para lección 1 */}
        {lessonId === "02-leccion-1" && (
          <div className="mb-4 p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-mono space-y-1">
            <p className="text-gray-600 font-semibold mb-1">
              {es ? "Orden del ejercicio:" : "Exercise order:"}
            </p>
            <p className="text-gray-500">
              ↑{" "}
              <span className="text-purple-700">
                {es ? "Do · Sol · Re · La · Mi · Si · Fa# · Do#" : "C · G · D · A · E · B · F# · C#"}
              </span>
              <span className="text-gray-600 ml-2">
                {es ? "(quintas ascendentes)" : "(ascending fifths)"}
              </span>
            </p>
            <p className="text-gray-500">
              ↓{" "}
              <span className="text-blue-700">
                {es ? "Fa · Sib · Mib · Lab · Reb · Solb · Dob" : "F · B♭ · E♭ · A♭ · D♭ · G♭ · C♭"}
              </span>
              <span className="text-gray-600 ml-2">
                {es ? "(quintas descendentes)" : "(descending fifths)"}
              </span>
            </p>
            <p className="text-gray-600 mt-1">
              {es
                ? "8 notas por escala (I→I′) · 120 notas total · 1 canal (Soprano)"
                : "8 notes per scale (I→I′) · 120 notes total · 1 channel (Soprano)"}
            </p>
          </div>
        )}

        {/* Referencia visual para lección 2 — Modos */}
        {lessonId === "03-leccion-2" && (
          <div className="mb-4 p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-mono space-y-1">
            <p className="text-gray-600 font-semibold mb-1">
              {es ? "Orden del ejercicio:" : "Exercise order:"}
            </p>
            <p className="text-gray-500">
              ↑{" "}
              <span className="text-purple-700">
                {es
                  ? "jónico · dórico · frigio · lidio · mixolidio · eólico · locrio"
                  : "Ionian · Dorian · Phrygian · Lydian · Mixolydian · Aeolian · Locrian"}
              </span>
            </p>
            <p className="text-gray-600 mt-1">
              {es
                ? "Modos paralelos desde una tónica libre (cualquier nota) · 8 notas ascendentes por modo · 7 modos · 56 notas total · 1 canal (Soprano)"
                : "Parallel modes from a free tonic (any note) · 8 ascending notes per mode · 7 modes · 56 notes total · 1 channel (Soprano)"}
            </p>
          </div>
        )}

        {/* Estado: idle / uploading */}
        {(state.status === "idle" || state.status === "uploading") && (
          <>
            <button
              type="button"
              onClick={() => state.status === "idle" && fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              disabled={state.status === "uploading"}
              className={`
                w-full border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer bg-white
                ${state.status === "uploading" ? "opacity-50 cursor-not-allowed" : ""}
                ${
                  isDragging
                    ? "border-blue-400 bg-blue-50"
                    : "border-gray-300 hover:border-blue-400 hover:bg-gray-50"
                }
              `}
            >
              {state.status === "uploading" ? (
                <>
                  <span aria-hidden="true" className="block animate-spin text-4xl mb-3">⚙️</span>
                  <span className="block text-gray-600 font-medium">
                    {es ? "Analizando tu ejercicio..." : "Analyzing your exercise..."}
                  </span>
                </>
              ) : (
                <>
                  <span aria-hidden="true" className="block text-4xl mb-3">🎵</span>
                  <span className="block text-gray-700 font-medium mb-1">
                    {es
                      ? "Arrastra tu archivo MIDI aquí"
                      : "Drag your MIDI file here"}
                  </span>
                  <span className="block text-sm text-gray-600">
                    {es ? "o haz clic para seleccionar" : "or click to select"}
                  </span>
                  <span className="block text-xs text-gray-600 mt-2">.mid / .midi</span>
                </>
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".mid,.midi"
              onChange={handleChange}
              className="hidden"
              disabled={state.status === "uploading"}
            />
          </>
        )}

        {/* Estado: error */}
        {state.status === "error" && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-5">
            <p className="text-red-700 font-medium mb-3">⚠️ {state.message}</p>
            <button
              onClick={reset}
              className="text-sm text-red-600 underline hover:no-underline"
            >
              {es ? "Intentar de nuevo" : "Try again"}
            </button>
          </div>
        )}

        {/* Estado: success */}
        {state.status === "success" && (
          <FeedbackDisplay
            feedback={state.feedback}
            locale={locale}
            onReset={reset}
          />
        )}
      </div>
    </div>
  );
}

// ─── Feedback Display ─────────────────────────────────────────────────────────

function FeedbackDisplay({
  feedback,
  locale,
  onReset,
}: {
  feedback: MaestroFeedback;
  locale: string;
  onReset: () => void;
}) {
  const es = locale === "es";
  const passed = feedback.passed;

  // Término de la posición según el tipo de ejercicio de la lección.
  const unitWord =
    feedback.lessonId === "03-leccion-2" ? (es ? "modo" : "mode")
    : feedback.lessonId === "02-leccion-1" ? (es ? "escala" : "scale")
    : feedback.lessonId === "08-leccion-7" ? (es ? "nota" : "note")
    : (feedback.lessonId === "05-leccion-4" || feedback.lessonId === "07-leccion-6" || feedback.lessonId === "09-leccion-8") ? (es ? "acorde" : "chord")
    : (es ? "compás" : "measure");

  return (
    <div className="space-y-4">
      {/* Resultado general */}
      <div
        className={`rounded-xl p-4 border ${
          passed
            ? "bg-green-50 border-green-200"
            : "bg-amber-50 border-amber-200"
        }`}
      >
        <div className="flex items-center gap-3 mb-2">
          <span className="text-2xl">{passed ? "✅" : "🔧"}</span>
          <div>
            <p className="font-bold text-gray-900">
              {feedback.summary[locale as "es" | "en"]}
            </p>
            {!passed && (
              <p className="text-sm text-gray-600">
                {es
                  ? "Corrige tu archivo y vuelve a subirlo para comprobarlo."
                  : "Fix your file and upload it again to check it."}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Errores */}
      {feedback.violations.length > 0 && (
        <div>
          <h4 className="font-semibold text-red-700 text-sm mb-2">
            🚫 {es ? "Errores a corregir" : "Errors to correct"}
          </h4>
          {feedback.violations.map((v, i) => (
            <div
              key={i}
              className="text-sm bg-red-50 border border-red-200 rounded-lg p-3 mb-2"
            >
              <span className="font-semibold text-red-700">
                {v.ruleName[locale as "es" | "en"]}
              </span>
              {/* En la Lección 4 el título ya dice compás y tiempo; el número de acorde sobra. */}
              {v.measure > 0 && feedback.lessonId !== "05-leccion-4" && (
                <span className="text-red-500 ml-2 text-xs">
                  ({unitWord} {v.measure})
                </span>
              )}
              {/* No repetir el detalle cuando dice lo mismo que el título. */}
              {v.message[locale as "es" | "en"] !== v.ruleName[locale as "es" | "en"] && (
                <p className="text-red-600 mt-1">
                  {v.message[locale as "es" | "en"]}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Análisis informativo de la tonalidad y del ejercicio */}
      {!!feedback.descriptions?.length && (
        <div>
          <h4 className="font-semibold text-gray-700 text-sm mb-2">
            {feedback.lessonId === "08-leccion-7"
              ? (es ? "Análisis de la melodía" : "Melody analysis")
              : (es ? "Análisis de los acordes" : "Chord analysis")}
          </h4>
          <ul className="space-y-2 list-none">
            {feedback.descriptions.map((item, i) => (
              <li key={i} className="text-sm bg-gray-50 border border-gray-200 rounded-lg p-3">
                <p className="font-semibold text-gray-700">{item.ruleName[es ? "es" : "en"]}</p>
                {item.message[es ? "es" : "en"] && (
                  <p className="text-gray-600 mt-1">{item.message[es ? "es" : "en"]}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Sugerencias */}
      {feedback.suggestions.length > 0 && (
        <div>
          <h4 className="font-semibold text-blue-700 text-sm mb-2">
            💡 {es ? "Sugerencias" : "Suggestions"}
          </h4>
          {feedback.suggestions.map((s, i) => (
            <div
              key={i}
              className="text-sm bg-blue-50 border border-blue-200 rounded-lg p-3 mb-2"
            >
              <p className="text-blue-700">
                {s.message[locale as "es" | "en"]}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Botón reintentar */}
      <button
        onClick={onReset}
        className="w-full py-2 border border-gray-300 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition"
      >
        {es ? "Subir otro archivo" : "Upload another file"}
      </button>
    </div>
  );
}
