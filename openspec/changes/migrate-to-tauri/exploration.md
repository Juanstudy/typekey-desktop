# Exploration: Migrate type-key from Terminal TUI to Tauri Desktop GUI

## Current State

type-key is a terminal typing test app ("Monkeyterm") built with Bun + OpenTUI. It has:

- **Engine layer** (`src/engine/`): Pure TypeScript classes — `TypingEngine`, `Timer`, `WPMCalculator` — with zero UI dependencies. These are fully portable.
- **Domain types** (`src/lib/types.ts`): 93 lines of interfaces and type aliases — `LetterState`, `Word`, `GameMode`, `SessionResult`, etc. Fully portable.
- **State machine** (`src/lib/state.ts`): 641-line mutable global object tightly coupled to OpenTUI (`CliRenderer`, `TextRenderable`, `ASCIIFont`). Manages screen routing, game lifecycle, keyboard handling, and live WPM calculation. Must be completely rewritten.
- **DB layer** (`src/lib/db.ts`): 343 lines using `bun:sqlite` for SQLite. Schema is standard SQLite with one table (`sessions`) plus indexes and migrations. Logic is portable, driver is not.
- **Screen builders** (`src/screens/`): 4 files (~570 lines total) that return `StyledText` / `TextChunk[]` for OpenTUI rendering. Must become Svelte components.
- **UI helpers** (`src/ui/`): `word-display.ts` (color mapping), `chart.ts` (ASCII charts via `@crafter/charts`), `theme.ts` (color constants). Word-display logic is portable; chart library must be replaced.
- **Data layer** (`src/lib/wordlists.ts`, `src/lib/quotes.ts`): Static JSON imports with shuffle/random logic. Fully portable.
- **CLI parser** (`src/lib/cli.ts`): 194 lines parsing `Bun.argv`. Must be replaced with URL-based routing or settings UI in Tauri.
- **Entry point** (`src/index.ts`): 104 lines — creates `CliRenderer`, sets up keypress event listener, initializes DB, navigates to initial screen. Must become Tauri app bootstrap.

Total: ~27 source files, ~2,200 lines of TypeScript.

## Affected Areas (Migration Surface Classification)

### COPY (no changes needed) — ~200 lines

| File | Lines | Why |
|------|-------|-----|
| `src/engine/typing.ts` | 133 | Pure class, zero UI deps, only depends on `types.ts` |
| `src/engine/wpm.ts` | 34 | Pure class, no dependencies at all |
| `src/lib/types.ts` | 93 | Pure type definitions |
| `src/lib/wordlists.ts` | 14 | Pure function, JSON import (needs path adjustment) |
| `src/lib/quotes.ts` | 29 | Pure function, JSON imports (needs path adjustment) |
| `src/ui/theme.ts` | 10 | Color constants, directly reusable |

### ADAPT (minor changes) — ~550 lines

| File | Lines | Changes Needed |
|------|-------|----------------|
| `src/engine/timer.ts` | 144 | `setInterval`/`clearInterval` work in browser too, but browser tabs throttle background intervals. May need `requestAnimationFrame`-based fallback or Web Worker for accuracy. |
| `src/lib/db.ts` | 343 | Replace `bun:sqlite` with `@tauri-apps/plugin-sql`. Same SQL, different API (plugin-sql uses `loadDatabase()` + `select()`/`execute()`). Schema and migration logic identical. |
| `src/lib/cli.ts` | 194 | CLI parsing becomes irrelevant. Replace with Svelte settings page or URL params. The validation logic (valid times, word counts, languages) is reusable as constants. |

### REWRITE (same logic, different framework) — ~1,400 lines

| File | Lines | Rewrite Target |
|------|-------|----------------|
| `src/lib/state.ts` | 641 | Svelte 5 stores (`$state`, `$derived`) + Svelte component lifecycle. Screen routing becomes Svelte `{#if}/{#switch}` or `$page` routing. Keyboard handling becomes `window.addEventListener('keydown')`. |
| `src/screens/menu.ts` | 66 | Svelte component: `MenuScreen.svelte` |
| `src/screens/game.ts` | 52 | Svelte component: `GameScreen.svelte` |
| `src/screens/results.ts` | 122 | Svelte component: `ResultsScreen.svelte` |
| `src/screens/history.ts` | 333 | Svelte components: `HistoryScreen.svelte`, `SessionDetail.svelte` |
| `src/ui/word-display.ts` | 37 | Inline into Svelte components as CSS classes or keep as utility. Color logic maps to CSS custom properties. |
| `src/ui/chart.ts` | 89 | Replace `@crafter/charts` with D3 or Layercake. `downsample()` and `padCenter()` utilities are reusable. |
| `src/index.ts` | 104 | Becomes Tauri `main.rs` (Rust bootstrap) + `src/app.ts` or `src/main.ts` (Svelte mount). |

### NEW (doesn't exist yet) — estimated ~800 lines

| Component | Estimated Lines | Description |
|-----------|-----------------|-------------|
| Tauri `src-tauri/` | ~300 | Rust project: `main.rs`, `lib.rs`, `tauri.conf.json`, `Cargo.toml`. Window config, menu setup, plugin registration. |
| Tauri commands | ~150 | Rust commands for DB operations (if using Rust-side SQLite) or plugin-sql setup in frontend. |
| Svelte routing/state | ~150 | App-level state management with Svelte stores, screen transitions. |
| Settings/Config UI | ~100 | Replacement for CLI flags: mode selection, language, time/word options. |
| Vite config + tsconfig | ~50 | Build configuration for Svelte + TypeScript. |
| CSS/styling | ~50 | CSS Modules or Tailwind setup, monospace font config. |

## Rust ↔ Svelte Boundary

### Recommended Split

**Rust (`src-tauri/`)**:
- Tauri app bootstrap (`main.rs`)
- Window configuration (size, min size, title, icon)
- System tray (optional, future)
- Auto-updater (Tauri built-in)
- File system access for wordlists/quotes (via `tauri::api::path` or `include_str!` at compile time)
- **SQLite via `@tauri-apps/plugin-sql` in the frontend** (NOT Rust commands) — simpler, less IPC overhead, same API pattern

**TypeScript/Svelte (`src/`)**:
- All UI components (Svelte)
- Engine logic (TypingEngine, Timer, WPMCalculator)
- State management (Svelte stores)
- Database queries (via plugin-sql from frontend)
- Wordlist/quote loading (via `fetch()` from bundled assets or Tauri `convertFileSrc`)

### Why plugin-sql in frontend, not Rust commands?

`@tauri-apps/plugin-sql` provides a direct SQLite interface from the WebView. Using it avoids:
- Writing Rust command wrappers for every query
- Serialization overhead of IPC for each DB call
- Maintaining two codebases for the same SQL

The tradeoff: plugin-sql uses a slightly different API than `bun:sqlite` (named params use `$1, $2` or `?` instead of `$name`). Migration is straightforward but requires parameter reordering.

## Risks

### HIGH Severity

1. **Timer accuracy in browser** — `setInterval` in browsers gets throttled when tab is inactive. The current `Timer` class uses `Date.now()` delta calculation which partially mitigates drift, but background throttling could cause inaccurate WPM if user switches tabs mid-game. Mitigation: detect visibility change, pause game on blur, or use Web Worker.

2. **Keyboard event differences** — OpenTUI uses raw mode stdin with `keypress` events that give clean `key.name` values. Browser `keydown` events have different behavior: `event.key` vs `event.code`, auto-repeat handling, IME composition events for non-English input, and browser shortcut interception (Ctrl+W, Ctrl+T, etc.). Mitigation: use `event.key` with `preventDefault()` for game keys, handle IME composition state explicitly.

3. **Font rendering consistency** — Terminal uses monospace font with fixed character width. Web fonts may have different metrics, affecting word display alignment and the visual "feel" of the typing test. Mitigation: use a known monospace web font (JetBrains Mono, Fira Code) with `font-variant-ligatures: none`.

### MEDIUM Severity

4. **plugin-sql API differences** — `bun:sqlite` uses named parameters (`$name`) and returns objects directly. `@tauri-apps/plugin-sql` uses positional parameters (`$1, $2`) and returns rows as arrays or objects depending on method. The 343-line `db.ts` will need parameter rewriting and result mapping.

5. **Chart library replacement** — `@crafter/charts` produces ASCII art. D3/Layercake produces SVG/Canvas. The visual result is fundamentally different — not a drop-in replacement. The `downsample()` utility and chart data pipeline are reusable, but the rendering is completely new.

6. **State management complexity** — Current `state.ts` is a single mutable object. Svelte stores are reactive but require careful design to avoid unnecessary re-renders. The 641-line state machine needs to be split into: game state store, UI state store, settings store, history store.

### LOW Severity

7. **Build complexity** — Tauri requires Rust toolchain, which adds CI/CD complexity compared to Bun-only builds. Mitigation: use Tauri's official GitHub Actions.

8. **Data migration for existing users** — Users with existing `type-key.db` files need a migration path. The SQLite file format is compatible, but the path changes from `~/.local/share/type-key/type-key.db` to Tauri's app data directory. Mitigation: detect old DB path on first launch and copy/migrate.

## Effort Estimate

| Unit | Classification | Effort | Notes |
|------|---------------|--------|-------|
| Engine (typing, wpm) | COPY | 0.5 days | Copy + adapt imports + tests |
| Timer | ADAPT | 0.5 days | Add visibility API handling |
| Types | COPY | 0.25 days | Direct copy |
| Wordlists/Quotes | COPY | 0.25 days | Adjust import paths |
| DB layer | ADAPT | 1.5 days | Rewrite for plugin-sql API + migration |
| State machine | REWRITE | 3 days | Svelte stores, screen routing, keyboard handling |
| Menu screen | REWRITE | 0.5 days | Svelte component |
| Game screen | REWRITE | 1 day | Svelte component + keydown handling |
| Results screen | REWRITE | 1 day | Svelte component + chart integration |
| History screen | REWRITE | 1.5 days | Svelte component + pagination + detail |
| Chart replacement | REWRITE | 1.5 days | D3/Layercake integration |
| Tauri setup | NEW | 1 day | Rust project, config, plugins |
| CLI → Settings | NEW | 0.5 days | Settings UI replacing CLI flags |
| Styling/theme | NEW | 1 day | CSS/Tailwind, font setup |
| Testing infrastructure | NEW | 1 day | Vitest + bun:test setup |
| **Total** | | **~14 days** | Full-time, includes testing |

## Recommendation

Proceed with migration. The engine layer is clean and portable (~200 lines of zero-effort copy). The main work is the state machine rewrite (641 lines → Svelte stores) and screen rewrites (570 lines → Svelte components). These are mechanical translations: same domain logic, different rendering target.

Start with: (1) Tauri project scaffolding, (2) engine copy + tests, (3) DB layer adaptation, (4) state machine rewrite, (5) screens one at a time.

## Ready for Proposal

Yes. The exploration is complete enough to proceed to `sdd-propose`. The scope is well-understood, risks are identified with mitigations, and effort is estimated. The proposal should define the change intent, scope boundaries, and success criteria.
