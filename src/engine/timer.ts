export interface TimerCallbacks {
  onStart: () => void;
  onTick: (remainingSeconds: number) => void;
  onComplete: () => void;
}

export interface Scheduler {
  requestAnimationFrame: (callback: (time: number) => void) => void;
  cancelAnimationFrame: () => void;
  now: () => number;
}

export interface TimerOptions {
  scheduler?: Scheduler;
}

function createDefaultScheduler(): Scheduler {
  if (typeof requestAnimationFrame !== "undefined") {
    let rafId: number | null = null;
    return {
      requestAnimationFrame: (callback: (time: number) => void) => {
        rafId = requestAnimationFrame(callback);
      },
      cancelAnimationFrame: () => {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      now: () => performance.now(),
    };
  }
  // Fallback for non-browser environments
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  return {
    requestAnimationFrame: (callback: (time: number) => void) => {
      timeoutId = setTimeout(() => callback(performance.now()), 16);
    },
    cancelAnimationFrame: () => {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
    },
    now: () => performance.now(),
  };
}

export class Timer {
  private _durationMs: number;
  private _callbacks: TimerCallbacks;
  private _scheduler: Scheduler;
  private _running: boolean;
  private _completed: boolean;
  private _accumulatedMs: number;
  private _frameStart: number | null;

  constructor(
    durationSeconds: number,
    callbacks: TimerCallbacks,
    options?: TimerOptions,
  ) {
    this._durationMs = durationSeconds * 1000;
    this._callbacks = callbacks;
    this._scheduler = options?.scheduler ?? createDefaultScheduler();
    this._running = false;
    this._completed = false;
    this._accumulatedMs = 0;
    this._frameStart = null;
  }

  start(): void {
    this._scheduler.cancelAnimationFrame();
    this._accumulatedMs = 0;
    this._running = true;
    this._completed = false;
    this._callbacks.onStart();

    if (this._durationMs <= 0) {
      this._running = false;
      this._completed = true;
      this._callbacks.onTick(0);
      this._callbacks.onComplete();
      return;
    }

    this._frameStart = this._scheduler.now();
    this.scheduleNext();
  }

  pause(): void {
    if (!this._running) return;
    this._running = false;
    this._scheduler.cancelAnimationFrame();
    if (this._frameStart !== null) {
      this._accumulatedMs += this._scheduler.now() - this._frameStart;
      this._frameStart = null;
    }
  }

  resume(): void {
    if (this._running || this._completed) return;
    this._running = true;
    this._frameStart = this._scheduler.now();
    this.scheduleNext();
  }

  stop(): void {
    this._running = false;
    this._completed = true;
    this._scheduler.cancelAnimationFrame();
    this._accumulatedMs = 0;
    this._frameStart = null;
  }

  isRunning(): boolean {
    return this._running;
  }

  getRemainingSeconds(): number {
    const currentElapsed =
      this._frameStart !== null
        ? this._accumulatedMs + (this._scheduler.now() - this._frameStart)
        : this._accumulatedMs;
    const remaining = this._durationMs - currentElapsed;
    return Math.max(0, remaining) / 1000;
  }

  private scheduleNext(): void {
    this._scheduler.requestAnimationFrame(() => this.tick());
  }

  private tick(): void {
    if (!this._running || this._completed) return;

    const now = this._scheduler.now();
    const totalElapsed = this._accumulatedMs + (now - (this._frameStart ?? now));
    const remaining = Math.max(0, this._durationMs - totalElapsed);

    this._callbacks.onTick(remaining / 1000);

    if (remaining <= 0) {
      this._running = false;
      this._completed = true;
      this._accumulatedMs = this._durationMs;
      this._frameStart = null;
      this._callbacks.onComplete();
      return;
    }

    this.scheduleNext();
  }
}
