import { describe, it, expect } from "bun:test";
import { GameStore } from "./game";

describe("GameStore", () => {
  describe("initial state", () => {
    it("should have null engine, timer, and result", () => {
      const store = new GameStore();
      expect(store.engine).toBeNull();
      expect(store.timer).toBeNull();
      expect(store.result).toBeNull();
    });

    it("should start with zero elapsed, wpm, and errors", () => {
      const store = new GameStore();
      expect(store.elapsed).toBe(0);
      expect(store.liveWpm).toBe(0);
      expect(store.errors).toBe(0);
    });

    it("should have empty wpmHistory", () => {
      const store = new GameStore();
      expect(store.wpmHistory).toEqual([]);
    });
  });

  describe("startGame", () => {
    it("should create engine with the given words", () => {
      const store = new GameStore();
      store.startGame({ words: ["hello", "world"] });
      expect(store.engine).not.toBeNull();
      const state = store.engine!.getGameState();
      expect(state.words.length).toBe(2);
      expect(state.words[0]!.letters[0]!.char).toBe("h");
    });

    it("should reset previous state when starting a new game", () => {
      const store = new GameStore();
      store.startGame({ words: ["hello"] });
      store.typeCharacter("h");
      store.startGame({ words: ["world"] });
      expect(store.elapsed).toBe(0);
      expect(store.liveWpm).toBe(0);
      expect(store.wpmHistory).toEqual([]);
      expect(store.result).toBeNull();
      const state = store.engine!.getGameState();
      expect(state.totalChars).toBe(0);
    });
  });

  describe("typeCharacter", () => {
    it("should pass character to engine", () => {
      const store = new GameStore();
      store.startGame({ words: ["hello"] });
      store.typeCharacter("h");
      const state = store.engine!.getGameState();
      expect(state.words[0]!.letters[0]!.state).toBe("correct");
      expect(state.totalChars).toBe(1);
    });

    it("should do nothing if game not started", () => {
      const store = new GameStore();
      store.typeCharacter("h");
      expect(store.engine).toBeNull();
    });
  });

  describe("handleBackspace", () => {
    it("should delegate to engine backspace", () => {
      const store = new GameStore();
      store.startGame({ words: ["hello"] });
      store.typeCharacter("h");
      store.typeCharacter("x");
      store.handleBackspace();
      const state = store.engine!.getGameState();
      expect(state.words[0]!.letters[1]!.state).toBe("untyped");
      expect(state.errors).toBe(0);
    });

    it("should do nothing if game not started", () => {
      const store = new GameStore();
      expect(() => store.handleBackspace()).not.toThrow();
    });
  });

  describe("reset", () => {
    it("should clear all game state", () => {
      const store = new GameStore();
      store.startGame({ words: ["hello"] });
      store.typeCharacter("h");
      store.reset();
      expect(store.engine).toBeNull();
      expect(store.timer).toBeNull();
      expect(store.elapsed).toBe(0);
      expect(store.liveWpm).toBe(0);
      expect(store.errors).toBe(0);
      expect(store.wpmHistory).toEqual([]);
      expect(store.result).toBeNull();
    });
  });
});
