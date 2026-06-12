import { describe, it, expect } from "bun:test";
import { UIStore } from "./ui";

describe("UIStore", () => {
  describe("initial state", () => {
    it("should start on menu screen", () => {
      const store = new UIStore();
      expect(store.currentScreen).toBe("menu");
    });

    it("should have null previousScreen", () => {
      const store = new UIStore();
      expect(store.previousScreen).toBeNull();
    });

    it("should have modalOpen as false", () => {
      const store = new UIStore();
      expect(store.modalOpen).toBe(false);
    });
  });

  describe("navigation", () => {
    it("should navigate to game screen", () => {
      const store = new UIStore();
      store.goGame();
      expect(store.currentScreen).toBe("game");
    });

    it("should navigate to results screen", () => {
      const store = new UIStore();
      store.goResults();
      expect(store.currentScreen).toBe("results");
    });

    it("should navigate to history screen", () => {
      const store = new UIStore();
      store.goHistory();
      expect(store.currentScreen).toBe("history");
    });

    it("should navigate to history-detail screen", () => {
      const store = new UIStore();
      store.goHistoryDetail();
      expect(store.currentScreen).toBe("history-detail");
    });

    it("should navigate to settings screen", () => {
      const store = new UIStore();
      store.goSettings();
      expect(store.currentScreen).toBe("settings");
    });

    it("should navigate back to menu", () => {
      const store = new UIStore();
      store.goGame();
      store.goMenu();
      expect(store.currentScreen).toBe("menu");
    });
  });

  describe("previousScreen tracking", () => {
    it("should track previous screen on navigation", () => {
      const store = new UIStore();
      store.goGame();
      expect(store.previousScreen).toBe("menu");
    });

    it("should update previousScreen on each navigation", () => {
      const store = new UIStore();
      store.goGame();
      store.goResults();
      expect(store.previousScreen).toBe("game");
    });
  });

  describe("modal", () => {
    it("should open and close modal", () => {
      const store = new UIStore();
      store.openModal();
      expect(store.modalOpen).toBe(true);
      store.closeModal();
      expect(store.modalOpen).toBe(false);
    });
  });
});
