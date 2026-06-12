import { TypingEngine } from "$engine/typing";
import type { SessionResult } from "$lib/types";

export interface StartGameOptions {
  words: string[];
  durationSeconds?: number;
}

export class GameStore {
  engine: TypingEngine | null = null;
  timer: unknown = null;
  elapsed: number = 0;
  liveWpm: number = 0;
  wpmHistory: number[] = [];
  result: SessionResult | null = null;
  errors: number = 0;

  startGame(options: StartGameOptions): void {
    this.engine = new TypingEngine(options.words);
    this.timer = null;
    this.elapsed = 0;
    this.liveWpm = 0;
    this.wpmHistory = [];
    this.result = null;
    this.errors = 0;
  }

  typeCharacter(char: string): void {
    if (!this.engine) return;
    this.engine.type(char);
    this.syncFromEngine();
  }

  handleBackspace(): void {
    if (!this.engine) return;
    this.engine.backspace();
    this.syncFromEngine();
  }

  reset(): void {
    this.engine = null;
    this.timer = null;
    this.elapsed = 0;
    this.liveWpm = 0;
    this.wpmHistory = [];
    this.result = null;
    this.errors = 0;
  }

  private syncFromEngine(): void {
    if (!this.engine) return;
    const state = this.engine.getGameState();
    this.errors = state.errors;
  }
}
