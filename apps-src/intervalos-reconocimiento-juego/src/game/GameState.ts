export const GOAL = 20;

/** Reglas de la partida: acierto sube un sector, error baja uno, se gana en el 20. */
export class GameState {
  private sector = 0;
  private errors = 0;
  private streak = 0;
  private bestStreak = 0;
  private readonly misses = new Map<string, number>();

  submitAnswer(isCorrect: boolean, intervalId: string): void {
    if (isCorrect) {
      this.sector = Math.min(this.sector + 1, GOAL);
      this.streak++;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
    } else {
      this.sector = Math.max(this.sector - 1, 0);
      this.streak = 0;
      this.errors++;
      this.misses.set(intervalId, (this.misses.get(intervalId) ?? 0) + 1);
    }
  }

  hasWon(): boolean { return this.sector >= GOAL; }
  getSector(): number { return this.sector; }
  getErrors(): number { return this.errors; }
  getStreak(): number { return this.streak; }
  getBestStreak(): number { return this.bestStreak; }
  /** Intervalos que más costaron, de mayor a menor. */
  getTrouble(): [string, number][] {
    return [...this.misses].sort((a, b) => b[1] - a[1]).slice(0, 4);
  }
}
