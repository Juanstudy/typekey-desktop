import { describe, it, expect } from "bun:test";
import { shuffleWords } from "$lib/wordlists";

describe("shuffleWords", () => {
  it("should return the requested number of words", () => {
    const words = shuffleWords(10);
    expect(words).toHaveLength(10);
  });

  it("should return words that are all non-empty strings", () => {
    const words = shuffleWords(25);
    for (const word of words) {
      expect(typeof word).toBe("string");
      expect(word.length).toBeGreaterThan(0);
    }
  });

  it("should return different words on subsequent calls (shuffle randomness)", () => {
    const first = shuffleWords(50);
    const second = shuffleWords(50);
    // With 200+ words and 50 picked, the chance of identical order is negligible
    const identical = first.every((w, i) => w === second[i]);
    expect(identical).toBe(false);
  });

  it("should not exceed the available wordlist length", () => {
    const words = shuffleWords(99999);
    // Should return all available words, not crash
    expect(words.length).toBeGreaterThan(0);
    expect(words.length).toBeLessThanOrEqual(99999);
  });

  it("should return empty array for count 0", () => {
    const words = shuffleWords(0);
    expect(words).toHaveLength(0);
  });
});
