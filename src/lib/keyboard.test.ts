import { describe, it, expect } from "bun:test";
import { classifyKey, type KeyAction, type KeyEventData } from "./keyboard";

function makeKey(overrides: Partial<KeyEventData> = {}): KeyEventData {
  return {
    key: "",
    ctrlKey: false,
    altKey: false,
    metaKey: false,
    ...overrides,
  };
}

describe("classifyKey", () => {
  describe("modifier filtering", () => {
    it("should return null for Ctrl+C", () => {
      expect(classifyKey(makeKey({ key: "c", ctrlKey: true }))).toBeNull();
    });

    it("should return null for Alt+Tab", () => {
      expect(classifyKey(makeKey({ key: "Tab", altKey: true }))).toBeNull();
    });

    it("should return null for Meta+Key", () => {
      expect(classifyKey(makeKey({ key: "a", metaKey: true }))).toBeNull();
    });
  });

  describe("special keys", () => {
    it("should classify Space as space action", () => {
      expect(classifyKey(makeKey({ key: " " }))).toEqual({ type: "space" });
    });

    it("should classify Backspace as backspace action", () => {
      expect(classifyKey(makeKey({ key: "Backspace" }))).toEqual({
        type: "backspace",
      });
    });

    it("should classify Escape as escape action", () => {
      expect(classifyKey(makeKey({ key: "Escape" }))).toEqual({
        type: "escape",
      });
    });

    it("should classify Tab as tab action", () => {
      expect(classifyKey(makeKey({ key: "Tab" }))).toEqual({ type: "tab" });
    });

    it("should classify Enter as enter action", () => {
      expect(classifyKey(makeKey({ key: "Enter" }))).toEqual({
        type: "enter",
      });
    });
  });

  describe("arrow keys", () => {
    it("should classify ArrowUp as arrow-up", () => {
      expect(classifyKey(makeKey({ key: "ArrowUp" }))).toEqual({
        type: "arrow-up",
      });
    });

    it("should classify ArrowDown as arrow-down", () => {
      expect(classifyKey(makeKey({ key: "ArrowDown" }))).toEqual({
        type: "arrow-down",
      });
    });

    it("should classify ArrowLeft as arrow-left", () => {
      expect(classifyKey(makeKey({ key: "ArrowLeft" }))).toEqual({
        type: "arrow-left",
      });
    });

    it("should classify ArrowRight as arrow-right", () => {
      expect(classifyKey(makeKey({ key: "ArrowRight" }))).toEqual({
        type: "arrow-right",
      });
    });
  });

  describe("printable characters", () => {
    it("should classify single letter as character action", () => {
      expect(classifyKey(makeKey({ key: "a" }))).toEqual({
        type: "character",
        char: "a",
      });
    });

    it("should classify number as character action", () => {
      expect(classifyKey(makeKey({ key: "5" }))).toEqual({
        type: "character",
        char: "5",
      });
    });

    it("should classify punctuation as character action", () => {
      expect(classifyKey(makeKey({ key: "." }))).toEqual({
        type: "character",
        char: ".",
      });
    });

    it("should preserve the exact character case", () => {
      expect(classifyKey(makeKey({ key: "A" }))).toEqual({
        type: "character",
        char: "A",
      });
    });
  });

  describe("ignored keys", () => {
    it("should return null for Shift alone", () => {
      expect(classifyKey(makeKey({ key: "Shift" }))).toBeNull();
    });

    it("should return null for Control alone", () => {
      expect(classifyKey(makeKey({ key: "Control" }))).toBeNull();
    });

    it("should return null for Alt alone", () => {
      expect(classifyKey(makeKey({ key: "Alt" }))).toBeNull();
    });

    it("should return null for CapsLock", () => {
      expect(classifyKey(makeKey({ key: "CapsLock" }))).toBeNull();
    });

    it("should return null for F1", () => {
      expect(classifyKey(makeKey({ key: "F1" }))).toBeNull();
    });

    it("should return null for F12", () => {
      expect(classifyKey(makeKey({ key: "F12" }))).toBeNull();
    });

    it("should return null for empty key", () => {
      expect(classifyKey(makeKey({ key: "" }))).toBeNull();
    });
  });
});

describe("createKeyboardHandler", () => {
  it("should be importable", async () => {
    const mod = await import("./keyboard");
    expect(typeof mod.createKeyboardHandler).toBe("function");
  });
});
