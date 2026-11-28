import { describe, expect, it } from "vitest";
import { getStudyPathById } from "./rutas";
import {
  createEmptyStartHereProgress,
  getPathProgressSummary,
  parseStartHereProgress,
  resetPathProgress,
  toggleStepCompletion,
} from "./progreso";

describe("parseStartHereProgress", () => {
  it("keeps valid steps, selected path, and quiz answers while dropping unknown step IDs", () => {
    const raw = JSON.stringify({
      completedSteps: {
        "dc-notas": true,
        "dc-ritmo": false,
        "step-desconocido": true,
      },
      selectedPathId: "desde-cero",
      answers: {
        readsSheet: "no",
        playsOrSings: "yes",
        goal: "scratch",
      },
    });

    expect(parseStartHereProgress(raw)).toEqual({
      completedSteps: { "dc-notas": true },
      selectedPathId: "desde-cero",
      answers: {
        readsSheet: "no",
        playsOrSings: "yes",
        goal: "scratch",
      },
    });
  });

  it.each([
    "null",
    "[]",
    "{}",
    '{"completedSteps":null}',
    '{"completedSteps":[]}',
    '{"completedSteps":{"dc-notas":"yes"}}',
    "not-json",
  ])("rejects invalid storage payload: %s", (raw) => {
    expect(() => parseStartHereProgress(raw)).toThrow();
  });
});

describe("progress helpers", () => {
  it("toggles step completion and computes current step number and next step", () => {
    const path = getStudyPathById("desde-cero");
    let progress = createEmptyStartHereProgress();

    expect(getPathProgressSummary(path, progress.completedSteps)).toMatchObject({
      completedCount: 0,
      hasProgress: false,
      isComplete: false,
      currentStepNumber: 1,
      nextStep: path.steps[0],
    });

    progress = toggleStepCompletion(progress, path.steps[0].id);
    progress = toggleStepCompletion(progress, path.steps[1].id);

    expect(getPathProgressSummary(path, progress.completedSteps)).toMatchObject({
      completedCount: 2,
      hasProgress: true,
      isComplete: false,
      currentStepNumber: 3,
      nextStep: path.steps[2],
    });

    // Unchecking step 1 brings currentStepNumber back to 1
    progress = toggleStepCompletion(progress, path.steps[0].id);
    expect(getPathProgressSummary(path, progress.completedSteps)).toMatchObject({
      completedCount: 1,
      hasProgress: true,
      isComplete: false,
      currentStepNumber: 1,
      nextStep: path.steps[0],
    });
  });

  it("marks path as complete when all steps are checked and resets only that path", () => {
    const desdeCero = getStudyPathById("desde-cero");
    const entrenarOido = getStudyPathById("entrenar-oido");
    let progress = createEmptyStartHereProgress();

    for (const step of desdeCero.steps) {
      progress = toggleStepCompletion(progress, step.id);
    }
    progress = toggleStepCompletion(progress, entrenarOido.steps[0].id);

    expect(getPathProgressSummary(desdeCero, progress.completedSteps)).toMatchObject({
      completedCount: desdeCero.steps.length,
      hasProgress: true,
      isComplete: true,
      currentStepNumber: desdeCero.steps.length,
      nextStep: null,
    });

    progress = resetPathProgress(progress, "desde-cero");
    expect(getPathProgressSummary(desdeCero, progress.completedSteps).completedCount).toBe(0);
    expect(getPathProgressSummary(entrenarOido, progress.completedSteps).completedCount).toBe(1);
  });
});
