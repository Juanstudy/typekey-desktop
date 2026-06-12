import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { Database } from "bun:sqlite";
import { createDbAdapter, type SqlDatabase } from "$lib/db";
import type { NewSession } from "$lib/types";

/**
 * bun:sqlite wrapper implementing SqlDatabase for integration testing.
 * Simulates @tauri-apps/plugin-sql behavior with positional params.
 */
class BunSqliteAdapter implements SqlDatabase {
  constructor(private db: Database) {}

  async execute(sql: string, params?: unknown[]): Promise<void> {
    this.db.run(sql, ...(params ?? []));
  }

  async select<T>(sql: string, params?: unknown[]): Promise<T[]> {
    // bun:sqlite uses .all() for multiple rows, .query() for parameterized
    const query = this.db.query(sql);
    return query.all(...(params ?? [])) as T[];
  }
}

function makeNewSession(overrides?: Partial<NewSession>): NewSession {
  return {
    timestamp: "2024-01-15T10:30:00Z",
    mode: "time",
    timeOption: 30,
    wordCount: null,
    wpm: 65.5,
    rawWpm: 72.0,
    accuracy: 96.5,
    correctChars: 280,
    totalChars: 290,
    errors: 10,
    durationSeconds: 30,
    wpmHistory: [60, 63, 65, 68],
    quoteText: null,
    quoteSource: null,
    quoteLength: null,
    ...overrides,
  };
}

describe("DB Integration (real SQLite)", () => {
  let sqliteDb: Database;
  let adapter: ReturnType<typeof createDbAdapter>;

  beforeEach(() => {
    sqliteDb = new Database(":memory:");
    const bunAdapter = new BunSqliteAdapter(sqliteDb);
    adapter = createDbAdapter(bunAdapter);
  });

  afterEach(() => {
    sqliteDb.close();
  });

  describe("initDB", () => {
    it("should create sessions table in real SQLite", async () => {
      await adapter.initDB();

      // Verify table exists by querying it
      const rows = sqliteDb.query("SELECT name FROM sqlite_master WHERE type='table' AND name='sessions'").all();
      expect(rows).toHaveLength(1);
    });

    it("should be idempotent (safe to call multiple times)", async () => {
      await adapter.initDB();
      await adapter.initDB(); // Should not throw

      const rows = sqliteDb.query("SELECT name FROM sqlite_master WHERE type='table' AND name='sessions'").all();
      expect(rows).toHaveLength(1);
    });
  });

  describe("saveSession and getSession", () => {
    it("should save and retrieve a time mode session", async () => {
      await adapter.initDB();
      const session = makeNewSession();

      const id = await adapter.saveSession(session);
      expect(id).toBeGreaterThan(0);

      const retrieved = await adapter.getSession(id);
      expect(retrieved).not.toBeNull();
      expect(retrieved!.id).toBe(id);
      expect(retrieved!.mode).toBe("time");
      expect(retrieved!.timeOption).toBe(30);
      expect(retrieved!.wpm).toBe(65.5);
      expect(retrieved!.rawWpm).toBe(72.0);
      expect(retrieved!.accuracy).toBe(96.5);
      expect(retrieved!.correctChars).toBe(280);
      expect(retrieved!.totalChars).toBe(290);
      expect(retrieved!.errors).toBe(10);
      expect(retrieved!.durationSeconds).toBe(30);
      expect(retrieved!.wpmHistory).toEqual([60, 63, 65, 68]);
    });

    it("should save and retrieve a quote mode session", async () => {
      await adapter.initDB();
      const session = makeNewSession({
        mode: "quote",
        timeOption: null,
        wordCount: null,
        quoteText: "The quick brown fox jumps over the lazy dog",
        quoteSource: "Traditional",
        quoteLength: "short",
      });

      const id = await adapter.saveSession(session);
      const retrieved = await adapter.getSession(id);
      expect(retrieved!.mode).toBe("quote");
      expect(retrieved!.quoteText).toBe("The quick brown fox jumps over the lazy dog");
      expect(retrieved!.quoteSource).toBe("Traditional");
      expect(retrieved!.quoteLength).toBe("short");
      expect(retrieved!.timeOption).toBeNull();
    });

    it("should save and retrieve a words mode session", async () => {
      await adapter.initDB();
      const session = makeNewSession({
        mode: "words",
        timeOption: null,
        wordCount: 50,
      });

      const id = await adapter.saveSession(session);
      const retrieved = await adapter.getSession(id);
      expect(retrieved!.mode).toBe("words");
      expect(retrieved!.wordCount).toBe(50);
      expect(retrieved!.timeOption).toBeNull();
    });

    it("should return null for non-existent session", async () => {
      await adapter.initDB();
      const result = await adapter.getSession(999);
      expect(result).toBeNull();
    });
  });

  describe("getSessions (pagination)", () => {
    it("should return sessions ordered by timestamp DESC", async () => {
      await adapter.initDB();

      // Insert 5 sessions with different timestamps
      for (let i = 0; i < 5; i++) {
        await adapter.saveSession(
          makeNewSession({
            timestamp: `2024-01-${String(10 + i).padStart(2, "0")}T10:00:00Z`,
            wpm: 50 + i * 5,
          })
        );
      }

      const sessions = await adapter.getSessions(10, 0);
      expect(sessions).toHaveLength(5);
      // Most recent first
      expect(sessions[0]!.timestamp).toBe("2024-01-14T10:00:00Z");
      expect(sessions[4]!.timestamp).toBe("2024-01-10T10:00:00Z");
    });

    it("should respect limit parameter", async () => {
      await adapter.initDB();

      for (let i = 0; i < 5; i++) {
        await adapter.saveSession(
          makeNewSession({ timestamp: `2024-01-${String(10 + i).padStart(2, "0")}T10:00:00Z` })
        );
      }

      const sessions = await adapter.getSessions(3, 0);
      expect(sessions).toHaveLength(3);
    });

    it("should respect offset parameter", async () => {
      await adapter.initDB();

      for (let i = 0; i < 5; i++) {
        await adapter.saveSession(
          makeNewSession({
            timestamp: `2024-01-${String(10 + i).padStart(2, "0")}T10:00:00Z`,
            wpm: 50 + i * 5,
          })
        );
      }

      const page2 = await adapter.getSessions(2, 2);
      expect(page2).toHaveLength(2);
      // Offset 2 means skip the 2 most recent
      expect(page2[0]!.timestamp).toBe("2024-01-12T10:00:00Z");
    });
  });

  describe("getAggregates", () => {
    it("should compute correct aggregates across multiple sessions", async () => {
      await adapter.initDB();

      // Insert sessions across modes
      await adapter.saveSession(makeNewSession({ mode: "time", wpm: 60, accuracy: 95, durationSeconds: 30 }));
      await adapter.saveSession(makeNewSession({ mode: "time", wpm: 80, accuracy: 98, durationSeconds: 30 }));
      await adapter.saveSession(makeNewSession({ mode: "words", wpm: 70, accuracy: 96, durationSeconds: 45 }));
      await adapter.saveSession(makeNewSession({ mode: "quote", wpm: 55, accuracy: 92, durationSeconds: 60 }));

      const aggs = await adapter.getAggregates();
      expect(aggs.totalSessions).toBe(4);
      expect(aggs.bestWpm).toBe(80);
      expect(aggs.bestAccuracy).toBe(98);
      expect(aggs.time.sessions).toBe(2);
      expect(aggs.words.sessions).toBe(1);
      expect(aggs.quote.sessions).toBe(1);
      expect(aggs.time.bestWpm).toBe(80);
      expect(aggs.words.bestWpm).toBe(70);
      expect(aggs.quote.bestWpm).toBe(55);
    });

    it("should return recent WPMs in chronological order (oldest to newest)", async () => {
      await adapter.initDB();

      for (let i = 0; i < 5; i++) {
        await adapter.saveSession(
          makeNewSession({
            timestamp: `2024-01-${String(10 + i).padStart(2, "0")}T10:00:00Z`,
            wpm: 50 + i * 10,
          })
        );
      }

      const aggs = await adapter.getAggregates();
      // Should be reversed: oldest to newest
      expect(aggs.recentWpms).toEqual([50, 60, 70, 80, 90]);
    });

    it("should return zero aggregates when no sessions exist", async () => {
      await adapter.initDB();

      const aggs = await adapter.getAggregates();
      expect(aggs.totalSessions).toBe(0);
      expect(aggs.bestWpm).toBe(0);
      expect(aggs.avgWpm).toBe(0);
      expect(aggs.recentWpms).toEqual([]);
    });
  });
});
