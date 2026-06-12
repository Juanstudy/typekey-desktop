import type { ScreenName } from "$lib/types";

export type KeyAction =
  | { type: "character"; char: string }
  | { type: "space" }
  | { type: "backspace" }
  | { type: "escape" }
  | { type: "tab" }
  | { type: "enter" }
  | { type: "arrow-up" }
  | { type: "arrow-down" }
  | { type: "arrow-left" }
  | { type: "arrow-right" };

/** Minimal interface matching the KeyboardEvent properties we use */
export interface KeyEventData {
  readonly key: string;
  readonly ctrlKey: boolean;
  readonly altKey: boolean;
  readonly metaKey: boolean;
}

const MODIFIER_KEYS = new Set([
  "Shift",
  "Control",
  "Alt",
  "Meta",
  "CapsLock",
  "NumLock",
  "ScrollLock",
]);

const FUNCTION_KEY_PATTERN = /^F\d+$/;

/**
 * Classify a keyboard event into a game action.
 * Returns null for ignored events (modifiers, function keys, IME composition).
 */
export function classifyKey(event: KeyEventData): KeyAction | null {
  if (event.ctrlKey || event.altKey || event.metaKey) {
    return null;
  }

  const key = event.key;
  if (key === "" || key.length === 0) {
    return null;
  }

  if (MODIFIER_KEYS.has(key)) {
    return null;
  }

  if (FUNCTION_KEY_PATTERN.test(key)) {
    return null;
  }

  switch (key) {
    case " ":
      return { type: "space" };
    case "Backspace":
      return { type: "backspace" };
    case "Escape":
      return { type: "escape" };
    case "Tab":
      return { type: "tab" };
    case "Enter":
      return { type: "enter" };
    case "ArrowUp":
      return { type: "arrow-up" };
    case "ArrowDown":
      return { type: "arrow-down" };
    case "ArrowLeft":
      return { type: "arrow-left" };
    case "ArrowRight":
      return { type: "arrow-right" };
    default:
      if (key.length === 1) {
        return { type: "character", char: key };
      }
      return null;
  }
}

export type ScreenKeyHandler = (action: KeyAction) => void;

export interface KeyboardHandlerDeps {
  getScreen: () => ScreenName;
  onMenu: ScreenKeyHandler;
  onGame: ScreenKeyHandler;
  onResults: ScreenKeyHandler;
  onHistory: ScreenKeyHandler;
  onHistoryDetail: ScreenKeyHandler;
  onSettings: ScreenKeyHandler;
}

/**
 * Create a keyboard event handler that dispatches to screen-specific handlers.
 * Handles IME composition filtering and screen-aware routing.
 */
export function createKeyboardHandler(deps: KeyboardHandlerDeps) {
  let composing = false;

  function onCompositionStart(): void {
    composing = true;
  }

  function onCompositionEnd(): void {
    composing = false;
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (composing) return;

    const action = classifyKey(event);
    if (action === null) return;

    const screen = deps.getScreen();
    switch (screen) {
      case "menu":
        deps.onMenu(action);
        break;
      case "game":
        deps.onGame(action);
        break;
      case "results":
        deps.onResults(action);
        break;
      case "history":
        deps.onHistory(action);
        break;
      case "history-detail":
        deps.onHistoryDetail(action);
        break;
      case "settings":
        deps.onSettings(action);
        break;
    }

    if (
      action.type === "space" ||
      action.type === "backspace" ||
      action.type === "escape" ||
      action.type === "tab"
    ) {
      event.preventDefault();
    }
  }

  function attach(): () => void {
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("compositionstart", onCompositionStart);
    window.addEventListener("compositionend", onCompositionEnd);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("compositionstart", onCompositionStart);
      window.removeEventListener("compositionend", onCompositionEnd);
    };
  }

  return { onKeyDown, onCompositionStart, onCompositionEnd, attach };
}
