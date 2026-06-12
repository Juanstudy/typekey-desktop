import type { ScreenName } from "$lib/types";

type Subscriber = () => void;

export class UIStore {
  currentScreen: ScreenName = "menu";
  previousScreen: ScreenName | null = null;
  modalOpen: boolean = false;

  private subscribers: Set<Subscriber> = new Set();

  subscribe(fn: Subscriber): () => void {
    this.subscribers.add(fn);
    fn();
    return () => { this.subscribers.delete(fn); };
  }

  goMenu(): void {
    this.navigate("menu");
  }

  goGame(): void {
    this.navigate("game");
  }

  goResults(): void {
    this.navigate("results");
  }

  goHistory(): void {
    this.navigate("history");
  }

  goHistoryDetail(): void {
    this.navigate("history-detail");
  }

  goSettings(): void {
    this.navigate("settings");
  }

  openModal(): void {
    this.modalOpen = true;
    this.notify();
  }

  closeModal(): void {
    this.modalOpen = false;
    this.notify();
  }

  private navigate(screen: ScreenName): void {
    this.previousScreen = this.currentScreen;
    this.currentScreen = screen;
    this.notify();
  }

  private notify(): void {
    for (const fn of this.subscribers) {
      fn();
    }
  }
}
