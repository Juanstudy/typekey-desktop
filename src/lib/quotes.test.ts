import { describe, it, expect } from "bun:test";
import { getRandomQuote, quoteToWords } from "$lib/quotes";
import type { Quote } from "$lib/types";

describe("getRandomQuote", () => {
  it("should return a quote for english", () => {
    const quote = getRandomQuote("english");
    expect(quote).not.toBeNull();
    expect(typeof quote!.text).toBe("string");
    expect(quote!.text.length).toBeGreaterThan(0);
    expect(typeof quote!.source).toBe("string");
    expect(typeof quote!.length).toBe("string");
  });

  it("should return a quote for spanish", () => {
    const quote = getRandomQuote("spanish");
    expect(quote).not.toBeNull();
    expect(typeof quote!.text).toBe("string");
    expect(quote!.text.length).toBeGreaterThan(0);
  });

  it("should return quote with valid length field", () => {
    const quote = getRandomQuote("english");
    expect(["short", "medium", "long"]).toContain(quote!.length);
  });

  it("should return different quotes on subsequent calls (randomness)", () => {
    const results = new Set<string>();
    for (let i = 0; i < 10; i++) {
      const quote = getRandomQuote("english");
      if (quote) results.add(quote.text);
    }
    // With multiple quotes, we should get at least 2 different ones in 10 tries
    expect(results.size).toBeGreaterThan(1);
  });
});

describe("quoteToWords", () => {
  it("should split quote text into individual words", () => {
    const quote: Quote = { text: "The quick brown fox", source: "Test", length: "short" };
    const words = quoteToWords(quote);
    expect(words).toEqual(["The", "quick", "brown", "fox"]);
  });

  it("should handle multiple spaces between words", () => {
    const quote: Quote = { text: "hello   world", source: "Test", length: "short" };
    const words = quoteToWords(quote);
    expect(words).toEqual(["hello", "world"]);
  });

  it("should handle leading and trailing whitespace", () => {
    const quote: Quote = { text: "  spaced out  ", source: "Test", length: "short" };
    const words = quoteToWords(quote);
    expect(words).toEqual(["spaced", "out"]);
  });

  it("should handle single word quote", () => {
    const quote: Quote = { text: "Hello", source: "Test", length: "short" };
    const words = quoteToWords(quote);
    expect(words).toEqual(["Hello"]);
  });
});
