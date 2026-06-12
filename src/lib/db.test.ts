import { describe, it, expect, beforeEach } from "bun:test";
import type { SqlDatabase } from "$lib/db";
import {
  createDbAdapter,
  serializeHistory,
  parseHistory,
} from "$lib/db";
import type { NewSession, StoredSession } from "$lib/types";

/**
 * Mock database that records calls and returns configured results.
 * Simulates @tauri-apps/plugin-sql behavior with positional params.
 */
class MockDatabase implements SqlDatabase {
  calls: { sql: string; params: unknown[] }[] = [];
  selectResults: Map<string, Record<string, unknown>[]> = new Map();
  executeResults: Map<string, { insertId: number }> = new Map();

  async execute(sql: string, params?: unknown[]): Promise<void> {
    this.calls.push({ sql: sql.trim(), params: params ?? [] });
  }

  async select<T>(sql: string, params?: unknown[]): Promise<T[]> {
    this.calls.push({ sql: sql.trim(), params: params ?? [] });
    const key = sql.trim();
    return (this.selectResults.get(key) ?? []) as T[];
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

describe("serializeHistory", () => {
  it("should serialize a number array to JSON string", () => {
    expect(serializeHistory([45, 52, 48, 55])).toBe("[45,52,48,55]");
  });

  it("should serialize empty array", () => {
    expect(serializeHistory([])).toBe("[]");
  });
});

describe("parseHistory", () => {
  it("should parse a valid JSON array string", () => {
    expect(parseHistory("[45,52,48,55]")).toEqual([45, 52, 48, 55]);
  });

  it("should return empty array for invalid JSON", () => {
    expect(parseHistory("not json")).toEqual([]);
  });

  it("should return empty array for non-array JSON", () => {
    expect(parseHistory('{"key": "value"}')).toEqual([]);
  });

  it("should return empty array for array with non-numbers", () => {
    expect(parseHistory('["a", "b"]')).toEqual([]);
  });
});

describe("DbAdapter", () => {
  let mockDb: MockDatabase;
  let adapter: ReturnType<typeof createDbAdapter>;

  beforeEach(() => {
    mockDb = new MockDatabase();
    adapter = createDbAdapter(mockDb);
  });

  describe("initDB", () => {
    it("should execute CREATE TABLE with correct schema", async () => {
      await adapter.initDB();

      const createCall = mockDb.calls.find((c) =>
        c.sql.includes("CREATE TABLE IF NOT EXISTS sessions")
      );
      expect(createCall).toBeDefined();
      expect(createCall!.sql).toContain("mode TEXT NOT NULL");
      expect(createCall!.sql).toContain("CHECK(mode IN ('time', 'words', 'quote'))");
      expect(createCall!.sql).toContain("wpm_history TEXT DEFAULT '[]'");
      expect(createCall!.sql).toContain("quote_text TEXT");
      expect(createCall!.sql).toContain("quote_source TEXT");
      expect(createCall!.sql).toContain("quote_length TEXT");
    });

    it("should create index on timestamp", async () => {
      await adapter.initDB();

      const indexCall = mockDb.calls.find((c) =>
        c.sql.includes("CREATE INDEX IF NOT EXISTS idx_sessions_ts")
      );
      expect(indexCall).toBeDefined();
    });
  });

  describe("saveSession", () => {
    it("should insert session with positional parameters", async () => {
      const session = makeNewSession();

      // Mock last_insert_rowid response
      mockDb.select = async <T>(sql: string, params?: unknown[]): Promise<T[]> => {
        mockDb.calls.push({ sql: sql.trim(), params: params ?? [] });
        if (sql.includes("last_insert_rowid")) {
          return [{ last_insert_rowid: 1 } as unknown as T];
        }
        return [];
      };

      const insertId = await adapter.saveSession(session);

      const insertCall = mockDb.calls.find((c) =>
        c.sql.includes("INSERT INTO sessions")
      );
      expect(insertCall).toBeDefined();
      // Verify positional params (?), not named params ($name)
      expect(insertCall!.sql).not.toContain("$");
      expect(insertCall!.sql).toContain("?");
      // Verify param order matches column order
      expect(insertCall!.params).toEqual([
        session.timestamp,
        session.mode,
        session.timeOption,
        session.wordCount,
        session.wpm,
        session.rawWpm,
        session.accuracy,
        session.correctChars,
        session.totalChars,
        session.errors,
        session.durationSeconds,
        serializeHistory(session.wpmHistory),
        session.quoteText,
        session.quoteSource,
        session.quoteLength,
      ]);
      expect(insertId).toBe(1);
    });

    it("should handle quote mode session", async () => {
      const session = makeNewSession({
        mode: "quote",
        timeOption: null,
        wordCount: null,
        quoteText: "The quick brown fox",
        quoteSource: "Aesop",
        quoteLength: "short",
      });
      await adapter.saveSession(session);

      const insertCall = mockDb.calls.find((c) =>
        c.sql.includes("INSERT INTO sessions")
      );
      expect(insertCall!.params[1]).toBe("quote");
      expect(insertCall!.params[12]).toBe("The quick brown fox");
      expect(insertCall!.params[13]).toBe("Aesop");
      expect(insertCall!.params[14]).toBe("short");
    });
  });

  describe("getSessions", () => {
    it("should select sessions ordered by timestamp DESC with limit and offset", async () => {
      const mockRow = {
        id: 1,
        timestamp: "2024-01-15T10:30:00Z",
        mode: "time",
        time_option: 30,
        word_count: null,
        wpm: 65.5,
        raw_wpm: 72.0,
        accuracy: 96.5,
        correct_chars: 280,
        total_chars: 290,
        errors: 10,
        duration_seconds: 30,
        wpm_history: "[60,63,65,68]",
        quote_text: null,
        quote_source: null,
        quote_length: null,
      };
      mockDb.selectResults.set(
        mockDb.selectResults.keys().next().value ?? "",
        []
      );

      await adapter.getSessions(10, 0);

      const selectCall = mockDb.calls.find(
        (c) => c.sql.includes("SELECT") && c.sql.includes("ORDER BY timestamp DESC")
      );
      expect(selectCall).toBeDefined();
      expect(selectCall!.sql).toContain("LIMIT");
      expect(selectCall!.sql).toContain("OFFSET");
      expect(selectCall!.params).toEqual([10, 0]);
    });

    it("should map database rows to StoredSession objects", async () => {
      const mockRow = {
        id: 1,
        timestamp: "2024-01-15T10:30:00Z",
        mode: "time",
        time_option: 30,
        word_count: null,
        wpm: 65.5,
        raw_wpm: 72.0,
        accuracy: 96.5,
        correct_chars: 280,
        total_chars: 290,
        errors: 10,
        duration_seconds: 30,
        wpm_history: "[60,63,65,68]",
        quote_text: null,
        quote_source: null,
        quote_length: null,
      };

      // Set up mock to return this row for any SELECT query
      const origSelect = mockDb.select.bind(mockDb);
      mockDb.select = async <T>(sql: string, params?: unknown[]): Promise<T[]> => {
        mockDb.calls.push({ sql: sql.trim(), params: params ?? [] });
        if (sql.includes("SELECT") && !sql.includes("COALESCE(MAX")) {
          return [mockRow as unknown as T];
        }
        return [];
      };

      const sessions = await adapter.getSessions(10, 0);
      expect(sessions).toHaveLength(1);
      const session = sessions[0]!;
      expect(session.id).toBe(1);
      expect(session.mode).toBe("time");
      expect(session.timeOption).toBe(30);
      expect(session.wpm).toBe(65.5);
      expect(session.wpmHistory).toEqual([60, 63, 65, 68]);
    });

    it("should use default limit 10 and offset 0", async () => {
      await adapter.getSessions();

      const selectCall = mockDb.calls.find(
        (c) => c.sql.includes("SELECT") && c.sql.includes("ORDER BY timestamp DESC")
      );
      expect(selectCall!.params).toEqual([10, 0]);
    });
  });

  describe("getSession", () => {
    it("should select a single session by id with positional param", async () => {
      const mockRow = {
        id: 42,
        timestamp: "2024-01-15T10:30:00Z",
        mode: "words",
        time_option: null,
        word_count: 50,
        wpm: 80.0,
        raw_wpm: 85.0,
        accuracy: 98.0,
        correct_chars: 250,
        total_chars: 255,
        errors: 5,
        duration_seconds: 45,
        wpm_history: "[]",
        quote_text: null,
        quote_source: null,
        quote_length: null,
      };

      const origSelect = mockDb.select.bind(mockDb);
      mockDb.select = async <T>(sql: string, params?: unknown[]): Promise<T[]> => {
        mockDb.calls.push({ sql: sql.trim(), params: params ?? [] });
        if (sql.includes("WHERE id")) {
          return [mockRow as unknown as T];
        }
        return [];
      };

      const session = await adapter.getSession(42);
      expect(session).not.toBeNull();
      expect(session!.id).toBe(42);
      expect(session!.mode).toBe("words");
      expect(session!.wordCount).toBe(50);

      const selectCall = mockDb.calls.find((c) => c.sql.includes("WHERE id"));
      expect(selectCall!.params).toEqual([42]);
    });

    it("should return null when session not found", async () => {
      const session = await adapter.getSession(999);
      expect(session).toBeNull();
    });
  });

  describe("getAggregates", () => {
    it("should compute global aggregates with positional params for mode queries", async () => {
      const globalRow = {
        bestWpm: 95,
        bestAccuracy: 99.5,
        avgWpm: 70.2,
        avgRawWpm: 75.8,
        avgAccuracy: 96.3,
        avgDuration: 35.0,
        avgErrors: 5.2,
        totalSessions: 50,
        totalTimeSeconds: 1750,
      };

      const modeRow = {
        bestWpm: 80,
        avgWpm: 65.0,
        avgAccuracy: 95.0,
        count: 20,
      };

      const recentRows = [{ wpm: 60 }, { wpm: 65 }, { wpm: 70 }];

      const origSelect = mockDb.select.bind(mockDb);
      mockDb.select = async <T>(sql: string, params?: unknown[]): Promise<T[]> => {
        mockDb.calls.push({ sql: sql.trim(), params: params ?? [] });
        if (sql.includes("COALESCE(MAX(wpm), 0) as bestWpm") && !sql.includes("WHERE mode")) {
          return [globalRow as unknown as T];
        }
        if (sql.includes("WHERE mode")) {
          return [modeRow as unknown as T];
        }
        if (sql.includes("SELECT wpm FROM sessions")) {
          return recentRows as unknown as T[];
        }
        return [];
      };

      const aggs = await adapter.getAggregates();
      expect(aggs.totalSessions).toBe(50);
      expect(aggs.bestWpm).toBe(95);
      expect(aggs.bestAccuracy).toBe(99.5);
      expect(aggs.avgWpm).toBe(70.2);
      expect(aggs.time.sessions).toBe(20);
      expect(aggs.words.sessions).toBe(20);
      expect(aggs.quote.sessions).toBe(20);
      // Recent WPMs should be reversed (oldest to newest)
      expect(aggs.recentWpms).toEqual([70, 65, 60]);
    });
  });
});
