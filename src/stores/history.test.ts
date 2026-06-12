import { describe, it, expect } from "bun:test";
import { HistoryStore } from "./history";
import type { StoredSession } from "$lib/types";

function createMockSession(overrides: Partial<StoredSession> = {}): StoredSession {
  return {
    id: 1,
    timestamp: "2026-06-12T10:00:00Z",
    mode: "time",
    timeOption: 30,
    wordCount: null,
    wpm: 50,
    rawWpm: 55,
    accuracy: 95,
    correctChars: 200,
    totalChars: 210,
    errors: 10,
    durationSeconds: 30,
    wpmHistory: [45, 48, 50, 52, 50],
    quoteText: null,
    quoteSource: null,
    quoteLength: null,
    ...overrides,
  };
}

describe("HistoryStore", () => {
  describe("initial state", () => {
    it("should start with empty sessions", () => {
      const store = new HistoryStore();
      expect(store.sessions).toEqual([]);
    });

    it("should start on page 1", () => {
      const store = new HistoryStore();
      expect(store.page).toBe(1);
    });

    it("should have 0 totalPages", () => {
      const store = new HistoryStore();
      expect(store.totalPages).toBe(0);
    });

    it("should have null selectedId", () => {
      const store = new HistoryStore();
      expect(store.selectedId).toBeNull();
    });
  });

  describe("setSessions", () => {
    it("should store sessions", () => {
      const store = new HistoryStore();
      const sessions = [createMockSession({ id: 1 }), createMockSession({ id: 2 })];
      store.setSessions(sessions);
      expect(store.sessions.length).toBe(2);
      expect(store.sessions[0]!.id).toBe(1);
      expect(store.sessions[1]!.id).toBe(2);
    });

    it("should calculate totalPages based on sessions per page", () => {
      const store = new HistoryStore();
      const sessions = Array.from({ length: 25 }, (_, i) =>
        createMockSession({ id: i + 1 })
      );
      store.setSessions(sessions);
      expect(store.totalPages).toBe(3); // 25 / 10 = 3 pages
    });
  });

  describe("pagination", () => {
    it("should go to next page", () => {
      const store = new HistoryStore();
      const sessions = Array.from({ length: 25 }, (_, i) =>
        createMockSession({ id: i + 1 })
      );
      store.setSessions(sessions);
      store.nextPage();
      expect(store.page).toBe(2);
    });

    it("should go to previous page", () => {
      const store = new HistoryStore();
      const sessions = Array.from({ length: 25 }, (_, i) =>
        createMockSession({ id: i + 1 })
      );
      store.setSessions(sessions);
      store.nextPage();
      store.previousPage();
      expect(store.page).toBe(1);
    });

    it("should not go below page 1", () => {
      const store = new HistoryStore();
      store.previousPage();
      expect(store.page).toBe(1);
    });

    it("should not go above totalPages", () => {
      const store = new HistoryStore();
      const sessions = Array.from({ length: 15 }, (_, i) =>
        createMockSession({ id: i + 1 })
      );
      store.setSessions(sessions);
      store.nextPage();
      store.nextPage(); // page 3 is last
      store.nextPage(); // should stay at 3
      expect(store.page).toBe(2); // totalPages = 2 for 15 items
    });

    it("should reset to page 1 when sessions are updated", () => {
      const store = new HistoryStore();
      const sessions = Array.from({ length: 25 }, (_, i) =>
        createMockSession({ id: i + 1 })
      );
      store.setSessions(sessions);
      store.nextPage();
      expect(store.page).toBe(2);
      store.setSessions([createMockSession({ id: 100 })]);
      expect(store.page).toBe(1);
    });
  });

  describe("selectSession", () => {
    it("should set selectedId", () => {
      const store = new HistoryStore();
      store.selectSession(42);
      expect(store.selectedId).toBe(42);
    });

    it("should change selectedId", () => {
      const store = new HistoryStore();
      store.selectSession(1);
      store.selectSession(2);
      expect(store.selectedId).toBe(2);
    });
  });
});
