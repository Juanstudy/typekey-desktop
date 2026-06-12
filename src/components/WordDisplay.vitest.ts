import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/svelte";
import WordDisplay from "./WordDisplay.svelte";
import type { Word } from "$lib/types";

function makeWord(
  text: string,
  letterStates: Array<"untyped" | "correct" | "incorrect" | "extra">,
  isCompleted: boolean = false,
): Word {
  return {
    letters: text.split("").map((char, i) => ({
      char,
      state: letterStates[i] ?? "untyped",
    })),
    hasError: letterStates.includes("incorrect"),
    isCompleted,
  };
}

describe("WordDisplay", () => {
  it("should render words with correct letter coloring", () => {
    const words: Word[] = [
      makeWord("hello", ["correct", "correct", "correct", "correct", "correct"], true),
      makeWord("world", ["untyped", "untyped", "untyped", "untyped", "untyped"]),
    ];

    render(WordDisplay, { props: { words, currentWordIndex: 1 } });

    const display = screen.getByRole("textbox");
    expect(display).toBeInTheDocument();

    const correctLetters = display.querySelectorAll(".letter-correct");
    expect(correctLetters.length).toBe(5);

    const untypedLetters = display.querySelectorAll(".letter-untyped");
    expect(untypedLetters.length).toBe(5);
  });

  it("should highlight the current word", () => {
    const words: Word[] = [
      makeWord("abc", ["correct", "correct", "correct"], true),
      makeWord("def", ["untyped", "untyped", "untyped"]),
      makeWord("ghi", ["untyped", "untyped", "untyped"]),
    ];

    render(WordDisplay, { props: { words, currentWordIndex: 1 } });

    const currentWords = document.querySelectorAll(".word-current");
    expect(currentWords.length).toBe(1);
  });

  it("should show incorrect letters with error styling", () => {
    const words: Word[] = [
      makeWord("test", ["correct", "incorrect", "correct", "untyped"]),
    ];

    render(WordDisplay, { props: { words, currentWordIndex: 0 } });

    const incorrectLetters = document.querySelectorAll(".letter-incorrect");
    expect(incorrectLetters.length).toBe(1);
    expect(incorrectLetters[0]?.textContent).toBe("e");
  });

  it("should show extra characters beyond word length", () => {
    const word: Word = {
      letters: [
        { char: "a", state: "correct" },
        { char: "b", state: "correct" },
        { char: "x", state: "extra" },
      ],
      hasError: false,
      isCompleted: false,
    };

    render(WordDisplay, { props: { words: [word], currentWordIndex: 0 } });

    const extraLetters = document.querySelectorAll(".letter-extra");
    expect(extraLetters.length).toBe(1);
    expect(extraLetters[0]?.textContent).toBe("x");
  });

  it("should only show visible window of words around current position", () => {
    const words: Word[] = Array.from({ length: 20 }, (_, i) =>
      makeWord(`w${i}`, ["untyped", "untyped"]),
    );

    render(WordDisplay, { props: { words, currentWordIndex: 10, visibleLines: 3 } });

    const wordElements = document.querySelectorAll(".word");
    expect(wordElements.length).toBe(3);
  });
});
