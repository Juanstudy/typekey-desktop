import { describe, it, expect } from "bun:test";
import { TypingEngine } from "./typing";

describe("TypingEngine", () => {
  describe("initial state", () => {
    it("should mark first character as untyped", () => {
      const engine = new TypingEngine(["hello"]);
      const state = engine.getGameState();
      expect(state.words[0]!.letters[0]!.state).toBe("untyped");
    });

    it("should initialize all letters as untyped", () => {
      const engine = new TypingEngine(["hello", "world"]);
      const state = engine.getGameState();
      for (const word of state.words) {
        for (const letter of word.letters) {
          expect(letter.state).toBe("untyped");
        }
      }
    });
  });

  describe("typing logic", () => {
    it("should mark correctly typed characters as correct", () => {
      const engine = new TypingEngine(["hello"]);
      engine.type("h");
      engine.type("e");
      const state = engine.getGameState();
      expect(state.words[0]!.letters[0]!.state).toBe("correct");
      expect(state.words[0]!.letters[1]!.state).toBe("correct");
    });

    it("should mark incorrectly typed characters as incorrect", () => {
      const engine = new TypingEngine(["hello"]);
      engine.type("h");
      engine.type("x");
      const state = engine.getGameState();
      expect(state.words[0]!.letters[0]!.state).toBe("correct");
      expect(state.words[0]!.letters[1]!.state).toBe("incorrect");
    });

    it("should mark extra characters beyond word length as extra", () => {
      const engine = new TypingEngine(["hi"]);
      engine.type("h");
      engine.type("i");
      engine.type("x");
      const state = engine.getGameState();
      expect(state.words[0]!.letters[2]!.state).toBe("extra");
    });

    it("should advance to next word on space when word is completed", () => {
      const engine = new TypingEngine(["hello", "world"]);
      engine.type("h");
      engine.type("e");
      engine.type("l");
      engine.type("l");
      engine.type("o");
      engine.type(" ");
      const state = engine.getGameState();
      expect(state.currentWordIndex).toBe(1);
    });

    it("should not advance on space before word is fully typed", () => {
      const engine = new TypingEngine(["hello", "world"]);
      engine.type("h");
      engine.type("e");
      engine.type(" ");
      const state = engine.getGameState();
      expect(state.currentWordIndex).toBe(0);
    });
  });

  describe("error tracking", () => {
    it("should track total characters typed", () => {
      const engine = new TypingEngine(["hello"]);
      engine.type("h");
      engine.type("e");
      engine.type("l");
      engine.type("l");
      engine.type("o");
      const state = engine.getGameState();
      expect(state.totalChars).toBe(5);
    });

    it("should count errors for incorrect characters", () => {
      const engine = new TypingEngine(["hello"]);
      engine.type("x");
      engine.type("y");
      engine.type("z");
      engine.type("l");
      engine.type("o");
      const state = engine.getGameState();
      expect(state.errors).toBe(3);
    });

    it("should mark word with error flag", () => {
      const engine = new TypingEngine(["hello"]);
      engine.type("x");
      engine.type("e");
      engine.type("l");
      engine.type("l");
      engine.type("o");
      const state = engine.getGameState();
      expect(state.words[0]!.hasError).toBe(true);
    });

    it("should not mark word with error when all correct", () => {
      const engine = new TypingEngine(["hello"]);
      engine.type("h");
      engine.type("e");
      engine.type("l");
      engine.type("l");
      engine.type("o");
      const state = engine.getGameState();
      expect(state.words[0]!.hasError).toBe(false);
    });
  });

  describe("backspace logic", () => {
    it("should reset last typed character to untyped", () => {
      const engine = new TypingEngine(["hello"]);
      engine.type("h");
      engine.type("e");
      engine.backspace();
      const state = engine.getGameState();
      expect(state.words[0]!.letters[0]!.state).toBe("correct");
      expect(state.words[0]!.letters[1]!.state).toBe("untyped");
    });

    it("should decrement error count when backspacing incorrect char", () => {
      const engine = new TypingEngine(["hello"]);
      engine.type("x");
      expect(engine.getGameState().errors).toBe(1);
      engine.backspace();
      expect(engine.getGameState().errors).toBe(0);
    });

    it("should remove extra character when backspaced", () => {
      const engine = new TypingEngine(["a"]);
      engine.type("a");
      engine.type("b");
      engine.backspace();
      const state = engine.getGameState();
      expect(state.words[0]!.letters.length).toBe(1);
      expect(state.words[0]!.letters[0]!.state).toBe("correct");
    });

    it("should do nothing when no characters have been typed", () => {
      const engine = new TypingEngine(["hello"]);
      engine.backspace();
      const state = engine.getGameState();
      expect(state.totalChars).toBe(0);
      expect(state.words[0]!.letters[0]!.state).toBe("untyped");
    });

    it("should decrement correctChars when backspacing correct char", () => {
      const engine = new TypingEngine(["hello"]);
      engine.type("h");
      engine.type("e");
      expect(engine.getGameState().correctChars).toBe(2);
      engine.backspace();
      expect(engine.getGameState().correctChars).toBe(1);
    });
  });

  describe("word completion", () => {
    it("should mark word as completed when all characters typed", () => {
      const engine = new TypingEngine(["hello"]);
      engine.type("h");
      engine.type("e");
      engine.type("l");
      engine.type("l");
      engine.type("o");
      const state = engine.getGameState();
      expect(state.words[0]!.isCompleted).toBe(true);
    });

    it("should mark word as completed even with errors", () => {
      const engine = new TypingEngine(["hello"]);
      engine.type("x");
      engine.type("e");
      engine.type("l");
      engine.type("l");
      engine.type("o");
      const state = engine.getGameState();
      expect(state.words[0]!.isCompleted).toBe(true);
    });
  });

  describe("isComplete", () => {
    it("should return false when words remain", () => {
      const engine = new TypingEngine(["hello", "world"]);
      engine.type("h");
      expect(engine.isComplete()).toBe(false);
    });

    it("should return true when all words completed and spaced past last", () => {
      const engine = new TypingEngine(["a", "b"]);
      engine.type("a");
      engine.type(" ");
      engine.type("b");
      engine.type(" ");
      expect(engine.isComplete()).toBe(true);
    });
  });

  describe("edge cases", () => {
    it("should handle empty word list without throwing", () => {
      const engine = new TypingEngine([]);
      expect(() => engine.getGameState()).not.toThrow();
      expect(engine.getGameState().currentWordIndex).toBe(0);
    });

    it("should not type after game is complete", () => {
      const engine = new TypingEngine(["a"]);
      engine.type("a");
      engine.type(" ");
      expect(engine.isComplete()).toBe(true);
      engine.type("x");
      expect(engine.getGameState().totalChars).toBe(1);
    });

    it("should handle single character words", () => {
      const engine = new TypingEngine(["a"]);
      engine.type("a");
      const state = engine.getGameState();
      expect(state.words[0]!.isCompleted).toBe(true);
      expect(state.correctChars).toBe(1);
    });
  });
});
