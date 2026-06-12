import { describe, it, expect, beforeEach, mock } from "bun:test";
import { checkForUpdates, type UpdateResult, isUpdaterAvailable } from "./updater";

// Mock the Tauri updater module
const mockCheck = mock(async () => null);
mock.module("@tauri-apps/plugin-updater", () => ({
  check: mockCheck,
}));

describe("isUpdaterAvailable", () => {
  it("returns true when Tauri updater API is available", async () => {
    const result = await isUpdaterAvailable();
    expect(result).toBe(true);
  });
});

describe("checkForUpdates", () => {
  beforeEach(() => {
    mockCheck.mockReset();
  });

  it("returns available=false when no update is found", async () => {
    mockCheck.mockResolvedValue(null);
    const result: UpdateResult = await checkForUpdates();
    expect(result.available).toBe(false);
    expect(result.error).toBeNull();
  });

  it("returns available=true when update is found", async () => {
    mockCheck.mockResolvedValue({
      version: "2.0.0",
      date: "2026-06-12",
      body: "New release",
      download: mock(async () => {}),
      install: mock(async () => {}),
    });
    const result: UpdateResult = await checkForUpdates();
    expect(result.available).toBe(true);
    expect(result.version).toBe("2.0.0");
    expect(result.error).toBeNull();
  });

  it("returns error when check fails", async () => {
    mockCheck.mockRejectedValue(new Error("Network error"));
    const result: UpdateResult = await checkForUpdates();
    expect(result.available).toBe(false);
    expect(result.error).toBe("Network error");
  });

  it("returns error when API is unavailable", async () => {
    // Test graceful error handling when check() throws
    mockCheck.mockRejectedValue(new Error("Tauri API unavailable"));
    const result: UpdateResult = await checkForUpdates();
    expect(result.available).toBe(false);
    expect(result.error).toBe("Tauri API unavailable");
  });
});
