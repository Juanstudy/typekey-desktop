import type { ScreenName } from "$lib/types";

export class UIStore {
  currentScreen: ScreenName = "menu";
  previousScreen: ScreenName | null = null;
  modalOpen: boolean = false;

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
  }

  closeModal(): void {
    this.modalOpen = false;
  }

  private navigate(screen: ScreenName): void {
    this.previousScreen = this.currentScreen;
    this.currentScreen = screen;
  }
}
