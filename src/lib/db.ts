import type {
  NewSession,
  QuoteLength,
  SessionAggregates,
  StoredSession,
} from "$lib/types";

/**
 * Database interface abstracting @tauri-apps/plugin-sql.
 * Enables unit testing with mock implementations.
 */
export interface SqlDatabase {
  execute(sql: string, params?: unknown[]): Promise<void>;
  select<T>(sql: string, params?: unknown[]): Promise<T[]>;
}

export function serializeHistory(arr: number[]): string {
  return JSON.stringify(arr);
}

export function parseHistory(str: string): number[] {
  try {
    const parsed: unknown = JSON.parse(str);
    if (Array.isArray(parsed) && parsed.every((n) => typeof n === "number")) {
      return parsed;
    }
    return [];
  } catch {
    return [];
  }
}

function rowToSession(row: Record<string, unknown>): StoredSession {
  return {
    id: row.id as number,
    timestamp: row.timestamp as string,
    mode: row.mode as StoredSession["mode"],
    timeOption: (row.time_option as number | null) ?? null,
    wordCount: (row.word_count as number | null) ?? null,
    wpm: row.wpm as number,
    rawWpm: row.raw_wpm as number,
    accuracy: row.accuracy as number,
    correctChars: row.correct_chars as number,
    totalChars: row.total_chars as number,
    errors: row.errors as number,
    durationSeconds: row.duration_seconds as number,
    wpmHistory: parseHistory(row.wpm_history as string),
    quoteText: (row.quote_text as string | null) ?? null,
    quoteSource: (row.quote_source as string | null) ?? null,
    quoteLength: (row.quote_length as QuoteLength | null) ?? null,
  };
}

interface ModeAggResult {
  bestWpm: number;
  avgWpm: number;
  avgAccuracy: number;
  count: number;
}

export interface DbAdapter {
  initDB(): Promise<void>;
  saveSession(data: NewSession): Promise<number>;
  getSessions(limit?: number, offset?: number): Promise<StoredSession[]>;
  getSession(id: number): Promise<StoredSession | null>;
  getAggregates(): Promise<SessionAggregates>;
}

export function createDbAdapter(db: SqlDatabase): DbAdapter {
  async function initDB(): Promise<void> {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        mode TEXT NOT NULL CHECK(mode IN ('time', 'words', 'quote')),
        time_option INTEGER,
        word_count INTEGER,
        wpm REAL NOT NULL,
        raw_wpm REAL NOT NULL,
        accuracy REAL NOT NULL,
        correct_chars INTEGER NOT NULL,
        total_chars INTEGER NOT NULL,
        errors INTEGER NOT NULL,
        duration_seconds INTEGER NOT NULL,
        wpm_history TEXT DEFAULT '[]',
        quote_text TEXT,
        quote_source TEXT,
        quote_length TEXT
      )
    `);
    await db.execute(`
      CREATE INDEX IF NOT EXISTS idx_sessions_ts ON sessions(timestamp DESC)
    `);
  }

  async function saveSession(data: NewSession): Promise<number> {
    await db.execute(
      `INSERT INTO sessions (timestamp, mode, time_option, word_count, wpm, raw_wpm, accuracy, correct_chars, total_chars, errors, duration_seconds, wpm_history, quote_text, quote_source, quote_length)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.timestamp,
        data.mode,
        data.timeOption ?? null,
        data.wordCount ?? null,
        data.wpm,
        data.rawWpm,
        data.accuracy,
        data.correctChars,
        data.totalChars,
        data.errors,
        data.durationSeconds,
        serializeHistory(data.wpmHistory),
        data.quoteText ?? null,
        data.quoteSource ?? null,
        data.quoteLength ?? null,
      ]
    );
    const rows = await db.select<{ last_insert_rowid: number }>(
      "SELECT last_insert_rowid()"
    );
    const first = rows[0];
    return first ? first.last_insert_rowid : 0;
  }

  async function getSessions(
    limit: number = 10,
    offset: number = 0
  ): Promise<StoredSession[]> {
    const rows = await db.select<Record<string, unknown>>(
      `SELECT * FROM sessions ORDER BY timestamp DESC LIMIT ? OFFSET ?`,
      [limit, offset]
    );
    return rows.map(rowToSession);
  }

  async function getSession(id: number): Promise<StoredSession | null> {
    const rows = await db.select<Record<string, unknown>>(
      `SELECT * FROM sessions WHERE id = ?`,
      [id]
    );
    const first = rows[0];
    if (!first) return null;
    return rowToSession(first);
  }

  async function modeAggQuery(mode: string): Promise<ModeAggResult> {
    const rows = await db.select<ModeAggResult>(
      `SELECT
        COALESCE(MAX(wpm), 0) as bestWpm,
        COALESCE(AVG(wpm), 0) as avgWpm,
        COALESCE(AVG(accuracy), 0) as avgAccuracy,
        COUNT(*) as count
      FROM sessions WHERE mode = ?`,
      [mode]
    );
    const row = rows[0];
    if (!row) {
      return { bestWpm: 0, avgWpm: 0, avgAccuracy: 0, count: 0 };
    }
    return {
      bestWpm: Math.round(row.bestWpm),
      avgWpm: Math.round(row.avgWpm * 10) / 10,
      avgAccuracy: Math.round(row.avgAccuracy * 10) / 10,
      count: row.count,
    };
  }

  async function getAggregates(): Promise<SessionAggregates> {
    interface GlobalAggRow {
      bestWpm: number;
      bestAccuracy: number;
      avgWpm: number;
      avgRawWpm: number;
      avgAccuracy: number;
      avgDuration: number;
      avgErrors: number;
      totalSessions: number;
      totalTimeSeconds: number;
    }

    const globalRows = await db.select<GlobalAggRow>(`
      SELECT
        COALESCE(MAX(wpm), 0) as bestWpm,
        COALESCE(MAX(accuracy), 0) as bestAccuracy,
        COALESCE(AVG(wpm), 0) as avgWpm,
        COALESCE(AVG(raw_wpm), 0) as avgRawWpm,
        COALESCE(AVG(accuracy), 0) as avgAccuracy,
        COALESCE(AVG(duration_seconds), 0) as avgDuration,
        COALESCE(AVG(errors), 0) as avgErrors,
        COUNT(*) as totalSessions,
        COALESCE(SUM(duration_seconds), 0) as totalTimeSeconds
      FROM sessions
    `);

    const row = globalRows[0] ?? {
      bestWpm: 0,
      bestAccuracy: 0,
      avgWpm: 0,
      avgRawWpm: 0,
      avgAccuracy: 0,
      avgDuration: 0,
      avgErrors: 0,
      totalSessions: 0,
      totalTimeSeconds: 0,
    };

    const timeStats = await modeAggQuery("time");
    const wordsStats = await modeAggQuery("words");
    const quoteStats = await modeAggQuery("quote");

    const recentRows = await db.select<{ wpm: number }>(
      `SELECT wpm FROM sessions ORDER BY timestamp DESC LIMIT 15`
    );
    const recentWpms = recentRows.map((r) => r.wpm).reverse();

    return {
      bestWpm: Math.round(row.bestWpm),
      bestAccuracy: Math.round(row.bestAccuracy * 10) / 10,
      avgWpm: Math.round(row.avgWpm * 10) / 10,
      avgRawWpm: Math.round(row.avgRawWpm * 10) / 10,
      avgAccuracy: Math.round(row.avgAccuracy * 10) / 10,
      avgDuration: Math.round(row.avgDuration * 10) / 10,
      avgErrors: Math.round(row.avgErrors * 10) / 10,
      totalSessions: row.totalSessions,
      totalTimeSeconds: row.totalTimeSeconds,
      time: {
        bestWpm: timeStats.bestWpm,
        avgWpm: timeStats.avgWpm,
        avgAccuracy: timeStats.avgAccuracy,
        sessions: timeStats.count,
      },
      words: {
        bestWpm: wordsStats.bestWpm,
        avgWpm: wordsStats.avgWpm,
        avgAccuracy: wordsStats.avgAccuracy,
        sessions: wordsStats.count,
      },
      quote: {
        bestWpm: quoteStats.bestWpm,
        avgWpm: quoteStats.avgWpm,
        avgAccuracy: quoteStats.avgAccuracy,
        sessions: quoteStats.count,
      },
      recentWpms,
    };
  }

  return { initDB, saveSession, getSessions, getSession, getAggregates };
}
