import { TypingEngine } from "$engine/typing";
import { Timer } from "$engine/timer";
import type { Scheduler } from "$engine/timer";
import { WPMCalculator } from "$engine/wpm";
import type { SessionResult } from "$lib/types";

export interface StartGameOptions {
  words: string[];
  durationSeconds?: number;
  scheduler?: Scheduler;
}

type Subscriber = () => void;

const wpmCalc = new WPMCalculator();

export class GameStore {
  engine: TypingEngine | null = null;
  timer: Timer | null = null;
  elapsed: number = 0;
  remainingSeconds: number = 0;
  liveWpm: number = 0;
  liveRawWpm: number = 0;
  wpmHistory: number[] = [];
  result: SessionResult | null = null;
  errors: number = 0;
  gameStarted: boolean = false;
  isComplete: boolean = false;
  durationSeconds: number = 0;

  private subscribers: Set<Subscriber> = new Set();
  private onComplete: (() => void) | null = null;

  subscribe(fn: Subscriber): () => void {
    this.subscribers.add(fn);
    fn();
    return () => { this.subscribers.delete(fn); };
  }

  startGame(options: StartGameOptions): void {
    const duration = options.durationSeconds ?? 0;
    this.engine = new TypingEngine(options.words);
    this.elapsed = 0;
    this.remainingSeconds = duration;
    this.liveWpm = 0;
    this.liveRawWpm = 0;
    this.wpmHistory = [];
    this.result = null;
    this.errors = 0;
    this.gameStarted = false;
    this.isComplete = false;
    this.durationSeconds = duration;

    this.timer = new Timer(
      duration,
      {
        onStart: () => {},
        onTick: (remainingSec: number) => {
          if (duration > 0) {
            this.elapsed = duration - remainingSec;
            this.remainingSeconds = Math.ceil(remainingSec);
          } else {
            this.elapsed = remainingSec;
            this.remainingSeconds = remainingSec;
          }
          this.updateLiveWpm();
          this.notify();
        },
        onComplete: () => {
          this.isComplete = true;
          this.computeResult();
          this.notify();
          this.onComplete?.();
        },
      },
      options.scheduler ? { scheduler: options.scheduler } : undefined,
    );

    this.notify();
  }

  setOnComplete(fn: () => void): void {
    this.onComplete = fn;
  }

  beginTyping(): void {
    if (this.gameStarted || !this.timer) return;
    this.gameStarted = true;
    this.timer.start();
    this.notify();
  }

  typeCharacter(char: string): void {
    if (!this.engine) return;
    if (!this.gameStarted) {
      this.beginTyping();
    }
    this.engine.type(char);
    this.syncFromEngine();
    this.checkCompletion();
    this.notify();
  }

  handleBackspace(): void {
    if (!this.engine) return;
    this.engine.backspace();
    this.syncFromEngine();
    this.notify();
  }

  computeResult(): void {
    if (!this.engine) return;
    const gs = this.engine.getGameState();
    const elapsedMin = this.elapsed / 60 || 0.01;
    const stats = wpmCalc.calculate({
      correctChars: gs.correctChars,
      totalChars: gs.totalChars,
      errors: gs.errors,
      durationMinutes: elapsedMin,
    });
    this.result = {
      wpm: stats.grossWPM,
      rawWpm: stats.rawWPM,
      accuracy: stats.accuracy,
      correctChars: gs.correctChars,
      totalChars: gs.totalChars,
      errors: gs.errors,
    };
    this.notify();
  }

  reset(): void {
    this.timer?.stop();
    this.engine = null;
    this.timer = null;
    this.elapsed = 0;
    this.remainingSeconds = 0;
    this.liveWpm = 0;
    this.liveRawWpm = 0;
    this.wpmHistory = [];
    this.result = null;
    this.errors = 0;
    this.gameStarted = false;
    this.isComplete = false;
    this.durationSeconds = 0;
    this.onComplete = null;
    this.notify();
  }

  private checkCompletion(): void {
    if (this.engine?.isComplete()) {
      this.timer?.stop();
      this.isComplete = true;
      this.computeResult();
      this.onComplete?.();
    }
  }

  private updateLiveWpm(): void {
    if (!this.engine) return;
    const gs = this.engine.getGameState();
    const elapsedMin = this.elapsed / 60;
    if (elapsedMin <= 0) return;
    const stats = wpmCalc.calculate({
      correctChars: gs.correctChars,
      totalChars: gs.totalChars,
      errors: gs.errors,
      durationMinutes: elapsedMin,
    });
    this.liveWpm = stats.grossWPM;
    this.liveRawWpm = stats.rawWPM;
    this.wpmHistory.push(stats.grossWPM);
  }

  private syncFromEngine(): void {
    if (!this.engine) return;
    const state = this.engine.getGameState();
    this.errors = state.errors;
  }

  private notify(): void {
    for (const fn of this.subscribers) {
      fn();
    }
  }
}
