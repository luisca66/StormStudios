import {
  STUDY_PATHS,
  getStudyPathById,
  isStudyPathId,
  type GoalAnswer,
  type PlaysOrSingsAnswer,
  type QuizAnswers,
  type ReadsSheetAnswer,
  type StudyPath,
  type StudyPathId,
  type StudyStep,
} from "./rutas";

export const START_HERE_PROGRESS_KEY = "stormstudios_empieza_aqui_progress";
export const START_HERE_PROGRESS_EVENT = "stormstudios-empieza-aqui-progress-change";

const SERVER_EMPTY_PROGRESS: StartHereProgress = Object.freeze({ completedSteps: {} });
let cachedRaw: string | null | undefined = undefined;
let cachedSnapshot: StartHereProgress = SERVER_EMPTY_PROGRESS;

export type StartHereProgress = {
  completedSteps: Record<string, boolean>;
  selectedPathId?: StudyPathId;
  answers?: Partial<QuizAnswers>;
};

const VALID_STEP_IDS = new Set(
  STUDY_PATHS.flatMap((path) => path.steps.map((step) => step.id))
);

const VALID_READS_SHEET: ReadonlySet<ReadsSheetAnswer> = new Set(["no", "little", "yes"]);
const VALID_PLAYS_OR_SINGS: ReadonlySet<PlaysOrSingsAnswer> = new Set(["no", "yes"]);
const VALID_GOALS: ReadonlySet<GoalAnswer> = new Set(["scratch", "ear", "exam"]);

export function createEmptyStartHereProgress(): StartHereProgress {
  return { completedSteps: {} };
}

/**
 * Parsea de forma segura el progreso guardado en localStorage.
 * Nunca confía en formas arbitrarias de JSON.
 */
export function parseStartHereProgress(raw: string): StartHereProgress {
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Invalid start-here progress");
  }

  const record = parsed as Record<string, unknown>;
  const rawCompleted = record.completedSteps;
  if (!rawCompleted || typeof rawCompleted !== "object" || Array.isArray(rawCompleted)) {
    throw new Error("Invalid completedSteps");
  }

  const completedSteps: Record<string, boolean> = {};
  for (const [stepId, done] of Object.entries(rawCompleted)) {
    if (typeof done !== "boolean") {
      throw new Error("Invalid step completion flag");
    }
    if (VALID_STEP_IDS.has(stepId) && done) {
      Object.defineProperty(completedSteps, stepId, {
        value: true,
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }
  }

  const result: StartHereProgress = { completedSteps };

  if (typeof record.selectedPathId === "string" && isStudyPathId(record.selectedPathId)) {
    result.selectedPathId = record.selectedPathId;
  }

  if (record.answers && typeof record.answers === "object" && !Array.isArray(record.answers)) {
    const rawAnswers = record.answers as Record<string, unknown>;
    const answers: Partial<QuizAnswers> = {};
    if (
      typeof rawAnswers.readsSheet === "string" &&
      VALID_READS_SHEET.has(rawAnswers.readsSheet as ReadsSheetAnswer)
    ) {
      answers.readsSheet = rawAnswers.readsSheet as ReadsSheetAnswer;
    }
    if (
      typeof rawAnswers.playsOrSings === "string" &&
      VALID_PLAYS_OR_SINGS.has(rawAnswers.playsOrSings as PlaysOrSingsAnswer)
    ) {
      answers.playsOrSings = rawAnswers.playsOrSings as PlaysOrSingsAnswer;
    }
    if (
      typeof rawAnswers.goal === "string" &&
      VALID_GOALS.has(rawAnswers.goal as GoalAnswer)
    ) {
      answers.goal = rawAnswers.goal as GoalAnswer;
    }
    if (Object.keys(answers).length > 0) {
      result.answers = answers;
    }
  }

  return result;
}

export function readStartHereProgress(): StartHereProgress {
  if (typeof window === "undefined") {
    return createEmptyStartHereProgress();
  }
  try {
    const raw = window.localStorage.getItem(START_HERE_PROGRESS_KEY);
    if (!raw) return createEmptyStartHereProgress();
    return parseStartHereProgress(raw);
  } catch {
    return createEmptyStartHereProgress();
  }
}

export function writeStartHereProgress(progress: StartHereProgress): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(progress);
    window.localStorage.setItem(START_HERE_PROGRESS_KEY, serialized);
    cachedRaw = serialized;
    cachedSnapshot = progress;
    window.dispatchEvent(new Event(START_HERE_PROGRESS_EVENT));
  } catch {
    // Modo privado o almacenamiento lleno: degradar sin romper la UI.
  }
}

export function getStartHereProgressServerSnapshot(): StartHereProgress {
  return SERVER_EMPTY_PROGRESS;
}

export function getStartHereProgressSnapshot(): StartHereProgress {
  if (typeof window === "undefined") {
    return SERVER_EMPTY_PROGRESS;
  }
  try {
    const raw = window.localStorage.getItem(START_HERE_PROGRESS_KEY);
    if (raw === cachedRaw) {
      return cachedSnapshot;
    }
    cachedRaw = raw;
    cachedSnapshot = raw ? parseStartHereProgress(raw) : SERVER_EMPTY_PROGRESS;
    return cachedSnapshot;
  } catch {
    cachedRaw = null;
    cachedSnapshot = SERVER_EMPTY_PROGRESS;
    return cachedSnapshot;
  }
}

export function subscribeStartHereProgress(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === START_HERE_PROGRESS_KEY) {
      onStoreChange();
    }
  };
  window.addEventListener(START_HERE_PROGRESS_EVENT, onStoreChange);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(START_HERE_PROGRESS_EVENT, onStoreChange);
    window.removeEventListener("storage", handleStorage);
  };
}

export function toggleStepCompletion(
  progress: StartHereProgress,
  stepId: string
): StartHereProgress {
  if (!VALID_STEP_IDS.has(stepId)) return progress;
  const nextCompleted = { ...progress.completedSteps };
  if (nextCompleted[stepId]) {
    delete nextCompleted[stepId];
  } else {
    nextCompleted[stepId] = true;
  }
  return {
    ...progress,
    completedSteps: nextCompleted,
  };
}

export function resetPathProgress(
  progress: StartHereProgress,
  pathId: StudyPathId
): StartHereProgress {
  const path = getStudyPathById(pathId);
  const nextCompleted = { ...progress.completedSteps };
  for (const step of path.steps) {
    delete nextCompleted[step.id];
  }
  return {
    ...progress,
    completedSteps: nextCompleted,
  };
}

export type PathProgressSummary = {
  totalSteps: number;
  completedCount: number;
  hasProgress: boolean;
  isComplete: boolean;
  /** Número 1-based del paso actual (primer paso sin completar, o totalSteps si terminó). */
  currentStepNumber: number;
  /** Primer paso pendiente para el botón «Continuar», o null si ya terminó la ruta. */
  nextStep: StudyStep | null;
};

export function getPathProgressSummary(
  path: StudyPath,
  completedSteps: Record<string, boolean>
): PathProgressSummary {
  const totalSteps = path.steps.length;
  const completedCount = path.steps.filter((step) => Boolean(completedSteps[step.id])).length;
  const firstPendingIndex = path.steps.findIndex((step) => !completedSteps[step.id]);
  const isComplete = totalSteps > 0 && firstPendingIndex === -1;

  return {
    totalSteps,
    completedCount,
    hasProgress: completedCount > 0,
    isComplete,
    currentStepNumber: isComplete ? totalSteps : firstPendingIndex + 1,
    nextStep: isComplete ? null : path.steps[firstPendingIndex] ?? null,
  };
}
