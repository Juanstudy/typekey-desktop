import type {
  GameMode,
  TimeOption,
  WordCountOption,
  Language,
} from "$lib/types";

/**
 * Filesystem interface abstracting @tauri-apps/plugin-fs.
 * Enables unit testing with mock implementations.
 */
export interface FilesystemAdapter {
  readTextFile(path: string): Promise<string>;
  writeTextFile(path: string, content: string): Promise<void>;
}

export interface SettingsData {
  mode: GameMode;
  timeOption: TimeOption;
  wordCount: WordCountOption;
  language: Language;
  theme: string;
  font: string;
  fontSize: number;
  soundEnabled: boolean;
}

export function defaultSettingsData(): SettingsData {
  return {
    mode: "time",
    timeOption: 30,
    wordCount: 25,
    language: "english",
    theme: "dark",
    font: "JetBrains Mono",
    fontSize: 16,
    soundEnabled: true,
  };
}

export interface SettingsPersistence {
  loadSettings(): Promise<SettingsData>;
  saveSettings(data: SettingsData): Promise<void>;
}

export function createSettingsPersistence(
  fs: FilesystemAdapter,
  filePath: string
): SettingsPersistence {
  async function loadSettings(): Promise<SettingsData> {
    try {
      const content = await fs.readTextFile(filePath);
      const parsed: unknown = JSON.parse(content);
      if (typeof parsed !== "object" || parsed === null) {
        return defaultSettingsData();
      }
      // Merge with defaults to handle partial files
      return { ...defaultSettingsData(), ...(parsed as Partial<SettingsData>) };
    } catch {
      return defaultSettingsData();
    }
  }

  async function saveSettings(data: SettingsData): Promise<void> {
    await fs.writeTextFile(filePath, JSON.stringify(data));
  }

  return { loadSettings, saveSettings };
}
