# Session Storage Specification

## Purpose

History storage and retrieval with the same schema as type-key, using `@tauri-apps/plugin-sql` instead of `bun:sqlite` with positional parameter rewriting.

## Requirements

### Requirement: Schema Compatibility

The system MUST use the identical `sessions` table schema from type-key, ensuring data portability between the terminal and desktop apps.

#### Scenario: Schema matches terminal app

- GIVEN the desktop app initializes its database
- WHEN the schema is inspected
- THEN it contains all columns: id, timestamp, mode, time_option, word_count, wpm, raw_wpm, accuracy, correct_chars, total_chars, errors, duration_seconds, wpm_history, quote_text, quote_source, quote_length
- AND the CHECK constraint on mode allows only 'time', 'words', 'quote'

### Requirement: Parameter Rewriting

The system MUST rewrite all queries from `bun:sqlite` named parameters (`$name`) to `plugin-sql` positional parameters (`?` or `$1`, `$2`). The query logic and result mapping SHALL remain unchanged.

#### Scenario: Insert with positional parameters

- GIVEN a session record to save
- WHEN the INSERT query executes
- THEN parameters are passed positionally: `?` for each value in order
- AND the query succeeds with the same result as the named-parameter version

#### Scenario: Select with positional parameters

- GIVEN a query to fetch sessions by ID
- WHEN `SELECT * FROM sessions WHERE id = ?` executes
- THEN the single positional parameter is bound correctly
- AND the result maps to a `StoredSession` object

### Requirement: Pagination

The system MUST support paginated session retrieval with configurable limit and offset, defaulting to 10 sessions per page.

#### Scenario: First page of history

- GIVEN 25 sessions exist in the database
- WHEN `getSessions(10, 0)` is called
- THEN the 10 most recent sessions are returned
- AND they are ordered by timestamp DESC

#### Scenario: Second page of history

- GIVEN 25 sessions exist in the database
- WHEN `getSessions(10, 10)` is called
- THEN sessions 11-20 (by recency) are returned

### Requirement: Data Migration from Terminal App

The system MUST detect and migrate an existing `type-key.db` from the terminal app's data directory on first launch.

#### Scenario: Detect and copy old database

- GIVEN `~/.local/share/type-key/type-key.db` exists
- WHEN the desktop app launches for the first time
- THEN the file is copied to the Tauri app data directory
- AND the schema is verified compatible before use

## Acceptance Criteria

- Schema identical to type-key sessions table
- All queries rewritten with positional parameters
- Pagination works correctly with limit/offset
- Terminal app DB detected and migrated on first launch
- `bun test` passes for all DB layer tests
