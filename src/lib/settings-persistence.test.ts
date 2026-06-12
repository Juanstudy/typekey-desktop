import { describe, it, expect, beforeEach } from "bun:test";
import type { FilesystemAdapter } from "$lib/settings-persistence";
import { createSettingsPersistence, defaultSettingsData } from "$lib/settings-persistence";
import type { GameMode, TimeOption, WordCountOption, Language } from "$lib/types";

/**
 * In-memory filesystem mock for testing settings persistence.
 */
class MockFilesystem implements FilesystemAdapter {
  files: Map<string, string> = new Map();
  shouldThrowOnRead = false;

  async readTextFile(path: string): Promise<string> {
    if (this.shouldThrowOnRead) {
      throw new Error("File not found");
    }
    const content = this.files.get(path);
    if (content === undefined) {
      throw new Error(`File not found: ${path}`);
    }
    return content;
  }

  async writeTextFile(path: string, content: string): Promise<void> {
    this.files.set(path, content);
  }
}

interface SettingsData {
  mode: GameMode;
  timeOption: TimeOption;
  wordCount: WordCountOption;
  language: Language;
  theme: string;
  font: string;
  fontSize: number;
  soundEnabled: boolean;
}

describe("defaultSettingsData", () => {
  it("should have correct default values", () => {
    const defaults = defaultSettingsData();
    expect(defaults.mode).toBe("time");
    expect(defaults.timeOption).toBe(30);
    expect(defaults.wordCount).toBe(25);
    expect(defaults.language).toBe("english");
    expect(defaults.theme).toBe("dark");
    expect(defaults.font).toBe("JetBrains Mono");
    expect(defaults.fontSize).toBe(16);
    expect(defaults.soundEnabled).toBe(true);
  });
});

describe("SettingsPersistence", () => {
  let mockFs: MockFilesystem;
  let persistence: ReturnType<typeof createSettingsPersistence>;
  const settingsPath = "/app-data/settings.json";

  beforeEach(() => {
    mockFs = new MockFilesystem();
    persistence = createSettingsPersistence(mockFs, settingsPath);
  });

  describe("loadSettings", () => {
    it("should return defaults when file does not exist", async () => {
      const settings = await persistence.loadSettings();
      expect(settings).toEqual(defaultSettingsData());
    });

    it("should return defaults when file contains invalid JSON", async () => {
      mockFs.files.set(settingsPath, "not valid json");
      const settings = await persistence.loadSettings();
      expect(settings).toEqual(defaultSettingsData());
    });

    it("should load saved settings from file", async () => {
      const saved: SettingsData = {
        mode: "words",
        timeOption: 60,
        wordCount: 100,
        language: "spanish",
        theme: "light",
        font: "Fira Code",
        fontSize: 18,
        soundEnabled: false,
      };
      mockFs.files.set(settingsPath, JSON.stringify(saved));

      const settings = await persistence.loadSettings();
      expect(settings).toEqual(saved);
    });

    it("should merge partial settings with defaults", async () => {
      const partial = { theme: "light", fontSize: 20 };
      mockFs.files.set(settingsPath, JSON.stringify(partial));

      const settings = await persistence.loadSettings();
      expect(settings.theme).toBe("light");
      expect(settings.fontSize).toBe(20);
      // Other fields should be defaults
      expect(settings.mode).toBe("time");
      expect(settings.language).toBe("english");
    });
  });

  describe("saveSettings", () => {
    it("should write settings as JSON to file", async () => {
      const settings: SettingsData = {
        mode: "quote",
        timeOption: 15,
        wordCount: 50,
        language: "english",
        theme: "dark",
        font: "JetBrains Mono",
        fontSize: 16,
        soundEnabled: true,
      };

      await persistence.saveSettings(settings);

      const written = mockFs.files.get(settingsPath);
      expect(written).toBeDefined();
      const parsed = JSON.parse(written!);
      expect(parsed).toEqual(settings);
    });

    it("should overwrite existing settings file", async () => {
      const first: SettingsData = { ...defaultSettingsData(), theme: "light" };
      const second: SettingsData = { ...defaultSettingsData(), theme: "dark" };

      await persistence.saveSettings(first);
      await persistence.saveSettings(second);

      const written = mockFs.files.get(settingsPath);
      const parsed = JSON.parse(written!);
      expect(parsed.theme).toBe("dark");
    });
  });

  describe("roundtrip", () => {
    it("should save and load settings correctly", async () => {
      const original: SettingsData = {
        mode: "words",
        timeOption: 120,
        wordCount: 10,
        language: "spanish",
        theme: "light",
        font: "Fira Code",
        fontSize: 14,
        soundEnabled: false,
      };

      await persistence.saveSettings(original);
      const loaded = await persistence.loadSettings();
      expect(loaded).toEqual(original);
    });
  });
});
