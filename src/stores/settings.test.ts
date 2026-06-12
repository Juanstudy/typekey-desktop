import { describe, it, expect } from "bun:test";
import { SettingsStore } from "./settings";

describe("SettingsStore", () => {
  describe("initial state", () => {
    it("should default to time mode", () => {
      const store = new SettingsStore();
      expect(store.mode).toBe("time");
    });

    it("should default to 30 second time option", () => {
      const store = new SettingsStore();
      expect(store.timeOption).toBe(30);
    });

    it("should default to 50 word count", () => {
      const store = new SettingsStore();
      expect(store.wordCount).toBe(50);
    });

    it("should default to english language", () => {
      const store = new SettingsStore();
      expect(store.language).toBe("english");
    });

    it("should default to dark theme", () => {
      const store = new SettingsStore();
      expect(store.theme).toBe("dark");
    });

    it("should default to JetBrains Mono font", () => {
      const store = new SettingsStore();
      expect(store.font).toBe("JetBrains Mono");
    });

    it("should default to 16px font size", () => {
      const store = new SettingsStore();
      expect(store.fontSize).toBe(16);
    });
  });

  describe("setTheme", () => {
    it("should change theme to light", () => {
      const store = new SettingsStore();
      store.setTheme("light");
      expect(store.theme).toBe("light");
    });

    it("should change theme to dark", () => {
      const store = new SettingsStore();
      store.setTheme("light");
      store.setTheme("dark");
      expect(store.theme).toBe("dark");
    });
  });

  describe("setFont", () => {
    it("should change font family", () => {
      const store = new SettingsStore();
      store.setFont("Fira Code");
      expect(store.font).toBe("Fira Code");
    });
  });

  describe("setFontSize", () => {
    it("should change font size", () => {
      const store = new SettingsStore();
      store.setFontSize(20);
      expect(store.fontSize).toBe(20);
    });
  });

  describe("setMode", () => {
    it("should change game mode to words", () => {
      const store = new SettingsStore();
      store.setMode("words");
      expect(store.mode).toBe("words");
    });

    it("should change game mode to quote", () => {
      const store = new SettingsStore();
      store.setMode("quote");
      expect(store.mode).toBe("quote");
    });
  });

  describe("setTimeOption", () => {
    it("should change time option to 15", () => {
      const store = new SettingsStore();
      store.setTimeOption(15);
      expect(store.timeOption).toBe(15);
    });

    it("should change time option to 120", () => {
      const store = new SettingsStore();
      store.setTimeOption(120);
      expect(store.timeOption).toBe(120);
    });
  });

  describe("setWordCount", () => {
    it("should change word count to 25", () => {
      const store = new SettingsStore();
      store.setWordCount(25);
      expect(store.wordCount).toBe(25);
    });

    it("should change word count to 100", () => {
      const store = new SettingsStore();
      store.setWordCount(100);
      expect(store.wordCount).toBe(100);
    });
  });

  describe("setLanguage", () => {
    it("should change language to spanish", () => {
      const store = new SettingsStore();
      store.setLanguage("spanish");
      expect(store.language).toBe("spanish");
    });
  });
});
