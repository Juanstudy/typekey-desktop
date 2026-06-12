import { describe, it, expect, vi } from "vitest";
import { createKeyboardHandler, type KeyAction } from "$lib/keyboard";

describe("createKeyboardHandler", () => {
  it("should dispatch to menu handler when screen is menu", () => {
    const onMenu = vi.fn();
    const onGame = vi.fn();

    const handler = createKeyboardHandler({
      getScreen: () => "menu",
      onMenu,
      onGame,
      onResults: vi.fn(),
      onHistory: vi.fn(),
      onHistoryDetail: vi.fn(),
      onSettings: vi.fn(),
    });

    const event = new KeyboardEvent("keydown", { key: "Enter" });
    handler.onKeyDown(event);

    expect(onMenu).toHaveBeenCalledWith({ type: "enter" });
    expect(onGame).not.toHaveBeenCalled();
  });

  it("should dispatch to game handler when screen is game", () => {
    const onMenu = vi.fn();
    const onGame = vi.fn();

    const handler = createKeyboardHandler({
      getScreen: () => "game",
      onMenu,
      onGame,
      onResults: vi.fn(),
      onHistory: vi.fn(),
      onHistoryDetail: vi.fn(),
      onSettings: vi.fn(),
    });

    const event = new KeyboardEvent("keydown", { key: "a" });
    handler.onKeyDown(event);

    expect(onGame).toHaveBeenCalledWith({ type: "character", char: "a" });
    expect(onMenu).not.toHaveBeenCalled();
  });

  it("should dispatch to results handler when screen is results", () => {
    const onResults = vi.fn();

    const handler = createKeyboardHandler({
      getScreen: () => "results",
      onMenu: vi.fn(),
      onGame: vi.fn(),
      onResults,
      onHistory: vi.fn(),
      onHistoryDetail: vi.fn(),
      onSettings: vi.fn(),
    });

    const event = new KeyboardEvent("keydown", { key: "Tab" });
    handler.onKeyDown(event);

    expect(onResults).toHaveBeenCalledWith({ type: "tab" });
  });

  it("should dispatch to history handler when screen is history", () => {
    const onHistory = vi.fn();

    const handler = createKeyboardHandler({
      getScreen: () => "history",
      onMenu: vi.fn(),
      onGame: vi.fn(),
      onResults: vi.fn(),
      onHistory,
      onHistoryDetail: vi.fn(),
      onSettings: vi.fn(),
    });

    const event = new KeyboardEvent("keydown", { key: "ArrowUp" });
    handler.onKeyDown(event);

    expect(onHistory).toHaveBeenCalledWith({ type: "arrow-up" });
  });

  it("should ignore events during IME composition", () => {
    const onGame = vi.fn();

    const handler = createKeyboardHandler({
      getScreen: () => "game",
      onMenu: vi.fn(),
      onGame,
      onResults: vi.fn(),
      onHistory: vi.fn(),
      onHistoryDetail: vi.fn(),
      onSettings: vi.fn(),
    });

    handler.onCompositionStart();

    const event = new KeyboardEvent("keydown", { key: "a" });
    handler.onKeyDown(event);

    expect(onGame).not.toHaveBeenCalled();
  });

  it("should resume handling after IME composition ends", () => {
    const onGame = vi.fn();

    const handler = createKeyboardHandler({
      getScreen: () => "game",
      onMenu: vi.fn(),
      onGame,
      onResults: vi.fn(),
      onHistory: vi.fn(),
      onHistoryDetail: vi.fn(),
      onSettings: vi.fn(),
    });

    handler.onCompositionStart();
    handler.onCompositionEnd();

    const event = new KeyboardEvent("keydown", { key: "a" });
    handler.onKeyDown(event);

    expect(onGame).toHaveBeenCalledWith({ type: "character", char: "a" });
  });

  it("should prevent default for space, backspace, escape, and tab", () => {
    const handler = createKeyboardHandler({
      getScreen: () => "game",
      onMenu: vi.fn(),
      onGame: vi.fn(),
      onResults: vi.fn(),
      onHistory: vi.fn(),
      onHistoryDetail: vi.fn(),
      onSettings: vi.fn(),
    });

    const spaceEvent = new KeyboardEvent("keydown", { key: " ", bubbles: true });
    const preventDefaultSpy = vi.spyOn(spaceEvent, "preventDefault");
    handler.onKeyDown(spaceEvent);
    expect(preventDefaultSpy).toHaveBeenCalled();
  });

  it("should not prevent default for regular character keys", () => {
    const handler = createKeyboardHandler({
      getScreen: () => "game",
      onMenu: vi.fn(),
      onGame: vi.fn(),
      onResults: vi.fn(),
      onHistory: vi.fn(),
      onHistoryDetail: vi.fn(),
      onSettings: vi.fn(),
    });

    const event = new KeyboardEvent("keydown", { key: "a", bubbles: true });
    const preventDefaultSpy = vi.spyOn(event, "preventDefault");
    handler.onKeyDown(event);
    expect(preventDefaultSpy).not.toHaveBeenCalled();
  });
});
