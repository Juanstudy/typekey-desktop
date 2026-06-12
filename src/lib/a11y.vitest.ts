import { describe, it, expect } from "vitest";
import { createAnnouncer, announce } from "./a11y";

describe("createAnnouncer", () => {
  it("creates an element with aria-live='polite'", () => {
    const announcer = createAnnouncer();
    expect(announcer.getAttribute("aria-live")).toBe("polite");
  });

  it("creates an element with role='status'", () => {
    const announcer = createAnnouncer();
    expect(announcer.getAttribute("role")).toBe("status");
  });

  it("creates a visually hidden element", () => {
    const announcer = createAnnouncer();
    const style = announcer.getAttribute("style") ?? "";
    expect(style).toContain("position");
  });
});

describe("announce", () => {
  it("sets text content on the announcer element", async () => {
    const announcer = createAnnouncer();
    announce(announcer, "Game started");
    // Wait for setTimeout
    await new Promise((r) => setTimeout(r, 100));
    expect(announcer.textContent).toBe("Game started");
  });

  it("clears previous message before setting new one", async () => {
    const announcer = createAnnouncer();
    announce(announcer, "Old message");
    await new Promise((r) => setTimeout(r, 100));
    announce(announcer, "New message");
    await new Promise((r) => setTimeout(r, 100));
    expect(announcer.textContent).toBe("New message");
  });
});
