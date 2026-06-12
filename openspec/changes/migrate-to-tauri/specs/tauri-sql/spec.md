# Tauri SQL Specification

## Purpose

SQLite persistence via `@tauri-apps/plugin-sql`, maintaining schema compatibility with the type-key terminal app while adapting to the plugin-sql API.

## Requirements

### Requirement: Database Initialization

The system MUST initialize a SQLite database using `@tauri-apps/plugin-sql` in the Tauri app data directory. The schema SHALL match the existing `sessions` table from type-key exactly.

#### Scenario: First launch creates database and schema

- GIVEN no database file exists
- WHEN the app initializes for the first time
- THEN a SQLite database is created at the Tauri app data path
- AND the `sessions` table is created with all columns (id, timestamp, mode, time_option, word_count, wpm, raw_wpm, accuracy, correct_chars, total_chars, errors, duration_seconds, wpm_history, quote_text, quote_source, quote_length)

#### Scenario: Schema migration from terminal app DB

- GIVEN an existing `type-key.db` from the terminal app at `~/.local/share/type-key/`
- WHEN the desktop app launches for the first time
- THEN it detects the old DB path and copies the file to the Tauri app data directory
- AND the schema is verified compatible

### Requirement: Session CRUD Operations

The system MUST support creating, reading, and aggregating session records. All queries SHALL use positional parameters (`?`, `$1`, `$2`) instead of the named parameters (`$name`) used by `bun:sqlite`.

#### Scenario: Save a completed session

- GIVEN a game session has completed
- WHEN `saveSession()` is called with session data
- THEN a new row is inserted with positional parameters
- AND the inserted row ID is returned

#### Scenario: Retrieve sessions with pagination

- GIVEN multiple sessions exist in the database
- WHEN `getSessions(limit, offset)` is called
- THEN rows are returned ordered by timestamp DESC
- AND the result count matches the limit parameter

#### Scenario: Retrieve a single session by ID

- GIVEN a session exists with a known ID
- WHEN `getSession(id)` is called
- THEN the matching row is returned as a `StoredSession` object
- AND if no match exists, null is returned

### Requirement: Aggregate Queries

The system MUST compute aggregate statistics (best WPM, averages, per-mode stats, recent WPMs) using SQL aggregations, matching the existing `getAggregates()` behavior.

#### Scenario: Compute global aggregates

- GIVEN multiple sessions across all three modes exist
- WHEN `getAggregates()` is called
- THEN global stats are returned (bestWpm, bestAccuracy, avgWpm, avgRawWpm, avgAccuracy, avgDuration, avgErrors, totalSessions, totalTimeSeconds)
- AND per-mode stats are included (time, words, quote)
- AND recentWpms contains the last 15 sessions reversed (oldest to newest)

### Requirement: WPM History Serialization

The system MUST serialize `wpmHistory` arrays as JSON strings for storage and parse them back on retrieval, matching the existing `serializeHistory()` / `parseHistory()` behavior.

#### Scenario: Serialize and deserialize WPM history

- GIVEN a WPM history array `[45, 52, 48, 55]`
- WHEN the session is saved
- THEN the history is stored as the JSON string `"[45,52,48,55]"`
- AND when retrieved, it parses back to the original array

## Acceptance Criteria

- Database initializes at Tauri app data directory on first launch
- All queries use positional parameters (`?` / `$1`, `$2`)
- Schema matches type-key `sessions` table exactly
- Existing terminal app DB is detected and migrated on first launch
- `bun test` passes for all engine/logic DB tests
