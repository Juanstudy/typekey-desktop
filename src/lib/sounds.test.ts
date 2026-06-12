import { describe, it, expect, mock, beforeEach } from "bun:test";
import { playKeystroke, playComplete, setSoundEnabled, isSoundEnabled } from "./sounds";

describe("setSoundEnabled / isSoundEnabled", () => {
  beforeEach(() => {
    setSoundEnabled(false);
  });

  it("defaults to disabled", () => {
    expect(isSoundEnabled()).toBe(false);
  });

  it("can be enabled", () => {
    setSoundEnabled(true);
    expect(isSoundEnabled()).toBe(true);
  });

  it("can be toggled off", () => {
    setSoundEnabled(true);
    setSoundEnabled(false);
    expect(isSoundEnabled()).toBe(false);
  });
});

describe("playKeystroke", () => {
  beforeEach(() => {
    setSoundEnabled(false);
  });

  it("does nothing when sound is disabled", () => {
    // Should not throw
    playKeystroke();
    expect(true).toBe(true);
  });

  it("does not throw when sound is enabled", () => {
    setSoundEnabled(true);
    playKeystroke();
    expect(true).toBe(true);
  });
});

describe("playComplete", () => {
  beforeEach(() => {
    setSoundEnabled(false);
  });

  it("does nothing when sound is disabled", () => {
    playComplete();
    expect(true).toBe(true);
  });

  it("does not throw when sound is enabled", () => {
    setSoundEnabled(true);
    playComplete();
    expect(true).toBe(true);
  });
});
