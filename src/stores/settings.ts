import type {
  GameMode,
  TimeOption,
  WordCountOption,
  Language,
} from "$lib/types";

type Subscriber = () => void;

export class SettingsStore {
  mode: GameMode = "time";
  timeOption: TimeOption = 30;
  wordCount: WordCountOption = 50;
  language: Language = "english";
  theme: string = "dark";
  font: string = "JetBrains Mono";
  fontSize: number = 16;
  soundEnabled: boolean = true;

  private subscribers: Set<Subscriber> = new Set();

  subscribe(fn: Subscriber): () => void {
    this.subscribers.add(fn);
    fn();
    return () => { this.subscribers.delete(fn); };
  }

  setMode(mode: GameMode): void {
    this.mode = mode;
    this.notify();
  }

  setTimeOption(time: TimeOption): void {
    this.timeOption = time;
    this.notify();
  }

  setWordCount(count: WordCountOption): void {
    this.wordCount = count;
    this.notify();
  }

  setLanguage(lang: Language): void {
    this.language = lang;
    this.notify();
  }

  setTheme(theme: string): void {
    this.theme = theme;
    this.notify();
  }

  setFont(font: string): void {
    this.font = font;
    this.notify();
  }

  setFontSize(size: number): void {
    this.fontSize = size;
    this.notify();
  }

  setSoundEnabled(enabled: boolean): void {
    this.soundEnabled = enabled;
    this.notify();
  }

  private notify(): void {
    for (const fn of this.subscribers) {
      fn();
    }
  }
}
