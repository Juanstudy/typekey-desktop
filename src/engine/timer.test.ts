import { describe, it, expect, mock, beforeEach } from "bun:test";
import { Timer } from "./timer";

/**
 * Test scheduler: deterministic frame-based clock.
 * Replaces requestAnimationFrame with manual time advancement.
 */
function createTestScheduler() {
  let currentTime = 0;
  let pendingCallback: ((time: number) => void) | null = null;

  return {
    scheduler: {
      requestAnimationFrame: (cb: (time: number) => void) => {
        pendingCallback = cb;
      },
      cancelAnimationFrame: () => {
        pendingCallback = null;
      },
      now: () => currentTime,
    },
    advance(ms: number) {
      currentTime += ms;
      const cb = pendingCallback;
      pendingCallback = null;
      if (cb) cb(currentTime);
    },
    hasPending() {
      return pendingCallback !== null;
    },
  };
}

describe("Timer", () => {
  describe("lifecycle", () => {
    it("should not be running before start()", () => {
      const sched = createTestScheduler();
      const timer = new Timer(60, {
        onStart: mock(() => {}),
        onTick: mock(() => {}),
        onComplete: mock(() => {}),
      }, { scheduler: sched.scheduler });
      expect(timer.isRunning()).toBe(false);
    });

    it("should be running after start()", () => {
      const sched = createTestScheduler();
      const timer = new Timer(60, {
        onStart: mock(() => {}),
        onTick: mock(() => {}),
        onComplete: mock(() => {}),
      }, { scheduler: sched.scheduler });
      timer.start();
      expect(timer.isRunning()).toBe(true);
      timer.stop();
    });

    it("should call onStart immediately on start", () => {
      const sched = createTestScheduler();
      const onStart = mock(() => {});
      const timer = new Timer(60, {
        onStart,
        onTick: mock(() => {}),
        onComplete: mock(() => {}),
      }, { scheduler: sched.scheduler });
      timer.start();
      expect(onStart).toHaveBeenCalledTimes(1);
      timer.stop();
    });

    it("should call onTick with remaining seconds on each frame", () => {
      const sched = createTestScheduler();
      const onTick = mock(() => {});
      const timer = new Timer(1, {
        onStart: mock(() => {}),
        onTick,
        onComplete: mock(() => {}),
      }, { scheduler: sched.scheduler });
      timer.start();
      sched.advance(100);
      expect(onTick).toHaveBeenCalledTimes(1);
      // 1000ms duration - 100ms elapsed = 900ms remaining = 0.9s
      expect(onTick.mock.calls[0]![0]).toBeCloseTo(0.9, 1);
      timer.stop();
    });

    it("should call onComplete when duration expires", () => {
      const sched = createTestScheduler();
      const onComplete = mock(() => {});
      const timer = new Timer(1, {
        onStart: mock(() => {}),
        onTick: mock(() => {}),
        onComplete,
      }, { scheduler: sched.scheduler });
      timer.start();
      sched.advance(1100);
      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it("should stop running after completion", () => {
      const sched = createTestScheduler();
      const timer = new Timer(1, {
        onStart: mock(() => {}),
        onTick: mock(() => {}),
        onComplete: mock(() => {}),
      }, { scheduler: sched.scheduler });
      timer.start();
      sched.advance(1100);
      expect(timer.isRunning()).toBe(false);
    });

    it("should stop timer on stop()", () => {
      const sched = createTestScheduler();
      const timer = new Timer(60, {
        onStart: mock(() => {}),
        onTick: mock(() => {}),
        onComplete: mock(() => {}),
      }, { scheduler: sched.scheduler });
      timer.start();
      expect(timer.isRunning()).toBe(true);
      timer.stop();
      expect(timer.isRunning()).toBe(false);
    });

    it("should reset remaining to full duration on stop()", () => {
      const sched = createTestScheduler();
      const timer = new Timer(60, {
        onStart: mock(() => {}),
        onTick: mock(() => {}),
        onComplete: mock(() => {}),
      }, { scheduler: sched.scheduler });
      timer.start();
      sched.advance(5000);
      timer.stop();
      expect(timer.getRemainingSeconds()).toBe(60);
    });
  });

  describe("pause and resume", () => {
    it("should pause timer on pause()", () => {
      const sched = createTestScheduler();
      const timer = new Timer(60, {
        onStart: mock(() => {}),
        onTick: mock(() => {}),
        onComplete: mock(() => {}),
      }, { scheduler: sched.scheduler });
      timer.start();
      timer.pause();
      expect(timer.isRunning()).toBe(false);
    });

    it("should resume timer on resume()", () => {
      const sched = createTestScheduler();
      const timer = new Timer(60, {
        onStart: mock(() => {}),
        onTick: mock(() => {}),
        onComplete: mock(() => {}),
      }, { scheduler: sched.scheduler });
      timer.start();
      timer.pause();
      timer.resume();
      expect(timer.isRunning()).toBe(true);
      timer.stop();
    });

    it("should not tick while paused", () => {
      const sched = createTestScheduler();
      const onTick = mock(() => {});
      const timer = new Timer(60, {
        onStart: mock(() => {}),
        onTick,
        onComplete: mock(() => {}),
      }, { scheduler: sched.scheduler });
      timer.start();
      sched.advance(100);
      const tickCount = onTick.mock.calls.length;
      timer.pause();
      sched.advance(5000);
      expect(onTick.mock.calls.length).toBe(tickCount);
    });

    it("should preserve elapsed time across pause/resume", () => {
      const sched = createTestScheduler();
      const onTick = mock(() => {});
      const timer = new Timer(10, {
        onStart: mock(() => {}),
        onTick,
        onComplete: mock(() => {}),
      }, { scheduler: sched.scheduler });
      timer.start();
      sched.advance(3000); // 3 seconds elapsed
      timer.pause();
      timer.resume();
      sched.advance(2000); // 2 more seconds
      // Total elapsed: 5s, remaining: 5s
      const lastTickRemaining = onTick.mock.calls.at(-1)![0] as number;
      expect(lastTickRemaining).toBeCloseTo(5, 0);
      timer.stop();
    });
  });

  describe("time tracking", () => {
    it("should return initial duration as remaining seconds", () => {
      const timer = new Timer(30, {
        onStart: mock(() => {}),
        onTick: mock(() => {}),
        onComplete: mock(() => {}),
      });
      expect(timer.getRemainingSeconds()).toBe(30);
    });

    it("should decrease remaining seconds over time", () => {
      const sched = createTestScheduler();
      const timer = new Timer(10, {
        onStart: mock(() => {}),
        onTick: mock(() => {}),
        onComplete: mock(() => {}),
      }, { scheduler: sched.scheduler });
      timer.start();
      sched.advance(3000);
      const remaining = timer.getRemainingSeconds();
      expect(remaining).toBeCloseTo(7, 0);
      timer.stop();
    });

    it("should return 0 remaining when timer completes", () => {
      const sched = createTestScheduler();
      const timer = new Timer(1, {
        onStart: mock(() => {}),
        onTick: mock(() => {}),
        onComplete: mock(() => {}),
      }, { scheduler: sched.scheduler });
      timer.start();
      sched.advance(1100);
      expect(timer.getRemainingSeconds()).toBe(0);
    });
  });

  describe("edge cases", () => {
    it("should handle 0 duration without crashing", () => {
      const timer = new Timer(0, {
        onStart: mock(() => {}),
        onTick: mock(() => {}),
        onComplete: mock(() => {}),
      });
      expect(() => timer.start()).not.toThrow();
    });

    it("should immediately complete with 0 duration", () => {
      const onComplete = mock(() => {});
      const onTick = mock(() => {});
      const timer = new Timer(0, {
        onStart: mock(() => {}),
        onTick,
        onComplete,
      });
      timer.start();
      expect(onComplete).toHaveBeenCalledTimes(1);
      expect(onTick).toHaveBeenCalledWith(0);
    });

    it("should not call onComplete multiple times", () => {
      const sched = createTestScheduler();
      const onComplete = mock(() => {});
      const timer = new Timer(1, {
        onStart: mock(() => {}),
        onTick: mock(() => {}),
        onComplete,
      }, { scheduler: sched.scheduler });
      timer.start();
      sched.advance(1100);
      sched.advance(1000);
      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it("should allow restart after stop", () => {
      const sched = createTestScheduler();
      const onStart = mock(() => {});
      const timer = new Timer(60, {
        onStart,
        onTick: mock(() => {}),
        onComplete: mock(() => {}),
      }, { scheduler: sched.scheduler });
      timer.start();
      timer.stop();
      timer.start();
      expect(onStart).toHaveBeenCalledTimes(2);
      timer.stop();
    });
  });
});
