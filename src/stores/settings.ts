import type {
  GameMode,
  TimeOption,
  WordCountOption,
  Language,
} from "$lib/types";

export class SettingsStore {
  mode: GameMode = "time";
  timeOption: TimeOption = 30;
  wordCount: WordCountOption = 50;
  language: Language = "english";
  theme: string = "dark";
  font: string = "JetBrains Mono";
  fontSize: number = 16;

  setMode(mode: GameMode): void {
    this.mode = mode;
  }

  setTimeOption(time: TimeOption): void {
    this.timeOption = time;
  }

  setWordCount(count: WordCountOption): void {
    this.wordCount = count;
  }

  setLanguage(lang: Language): void {
    this.language = lang;
  }

  setTheme(theme: string): void {
    this.theme = theme;
  }

  setFont(font: string): void {
    this.font = font;
  }

  setFontSize(size: number): void {
    this.fontSize = size;
  }
}
