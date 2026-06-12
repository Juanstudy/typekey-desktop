import { UIStore } from "./ui";
import { GameStore } from "./game";
import { SettingsStore } from "./settings";
import { HistoryStore } from "./history";

export const uiStore = new UIStore();
export const gameStore = new GameStore();
export const settingsStore = new SettingsStore();
export const historyStore = new HistoryStore();
