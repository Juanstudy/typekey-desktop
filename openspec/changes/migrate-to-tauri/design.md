# Design: Migrate type-key to Tauri Desktop

## Technical Approach

Port the engine layer (`TypingEngine`, `WPMCalculator`) verbatim. Rewrite the 641-line `state.ts` into four Svelte 5 runes-based stores. Replace OpenTUI screen builders with Svelte components. Use `@tauri-apps/plugin-sql` directly from the frontend with positional parameters. Replace `setInterval` with `requestAnimationFrame` plus `document.visibilitychange` pause/resume to avoid background-tab throttling.

## Architecture Decisions

| Decision | Options | Trade-offs | Choice |
|---|---|---|---|
| Timer | Web Worker, Rust thread, rAF + visibility | Worker adds thread complexity; Rust adds IPC; rAF handles blur via visibility API | rAF + visibility API |
| State split | 1 store, 3 stores, 4 stores | Single store is too large; 3 stores merges settings into UI | 4 stores |
| DB access | Rust commands, plugin-sql | Rust commands duplicate SQL; plugin-sql avoids IPC | plugin-sql frontend |
| Charts | D3, Layercake | D3 is imperative; Layercake is Svelte-native but specs target D3 | D3 (per target stack) |
| Routing | SvelteKit, router lib, reactive switch | SvelteKit overkill; router lib adds dep; switch is zero-dep | Reactive switch |

## Data Flow

```
User Input → Keyboard Handler → Game Store → TypingEngine
                                           ↓
Timer (rAF) → onTick → Game Store → WPMCalculator → Live WPM
                                           ↓
Game Complete → Game Store → DB (plugin-sql) → History Store
                                           ↓
Settings Store → DB (plugin-sql) ← Settings UI
```

## Project Structure

```
src-tauri/           # Rust bootstrap, window config, permissions
src/
  engine/            # TypingEngine, WPMCalculator (copy)
  engine/timer.ts    # rAF-based Timer (adapt)
  lib/
    types.ts         # Copy verbatim
    db.ts            # Rewrite for plugin-sql
    quotes.ts        # Copy
    wordlists.ts     # Copy
  stores/
    game.svelte.ts   # Engine + timer + live stats + result
    ui.svelte.ts     # Current screen, navigation
    settings.svelte.ts # Theme, font, mode defaults
    history.svelte.ts  # Sessions, aggregates, pagination
  components/
    App.svelte
    Router.svelte
    MenuScreen.svelte
    GameScreen.svelte
    ResultsScreen.svelte
    HistoryScreen.svelte
    HistoryDetailScreen.svelte
    SettingsScreen.svelte
    WordDisplay.svelte
    WpmChart.svelte
    ui/ (Button, Select, Modal)
  styles/
    themes.css
    components.css
  main.ts
```

## Component Tree

```
App
└── Router (reactive switch on uiStore.screen)
    ├── MenuScreen
    ├── GameScreen → WordDisplay
    ├── ResultsScreen → WpmChart
    ├── HistoryScreen → WpmChart
    ├── HistoryDetailScreen → WpmChart
    └── SettingsScreen
```

## State Architecture

| Store | Responsibilities | Persisted |
|---|---|---|
| `gameStore` | `TypingEngine`, `Timer`, `elapsed`, `liveWpm`, `wpmHistory`, `result` | No |
| `uiStore` | `currentScreen`, `previousScreen`, `modalOpen` | No |
| `settingsStore` | `mode`, `timeOption`, `wordCount`, `language`, `theme`, `font`, `fontSize` | SQLite settings table |
| `historyStore` | `sessions`, `aggregates`, `page`, `totalPages`, `selectedId` | No (reads DB) |

## Routing Design

No router library. `Router.svelte` uses a reactive `{#if}` or `{#switch}` keyed on `uiStore.currentScreen`. Navigation is explicit store methods (`uiStore.goGame()`, `uiStore.goMenu()`) that reset relevant slices.

## Timer Architecture

`Timer` replaces `setInterval` with `requestAnimationFrame` using `performance.now()` deltas. On `document.visibilitychange` to `hidden`, `pause()` is called; on `visible`, `resume()` is called. This satisfies browser throttling concerns without introducing Web Workers or Rust IPC.

## Keyboard Handling

`window.addEventListener('keydown', ...)` attached in `GameScreen.svelte` on mount, removed on destroy. Guard logic:
- Ignore if `event.ctrlKey || event.altKey || event.metaKey`
- Ignore during `compositionstart` → `compositionend` IME sequence
- `event.preventDefault()` for `Space`, `Backspace`, and `Escape`
- `event.key.length === 1` passes to `TypingEngine.type()`

## Theming System

CSS custom properties on `:root` with `[data-theme="dark|light|custom"]` attribute. `settingsStore` writes the attribute to `document.documentElement` on change. Tokens: `--bg-primary`, `--text-primary`, `--text-correct`, `--text-incorrect`, `--text-extra`, `--accent`, `--font-family`, `--font-size`. Fonts loaded via `@font-face` in `themes.css`; `font-variant-ligatures: none` always applied.

## Charts

D3 line charts in SVG inside `WpmChart.svelte`. Reuses `downsample()` from `chart.ts`. Results screen: `wpmHistory` (seconds x, WPM y). History screen: `recentWpms` (index x, WPM y). Axes, labels, and optional hover tooltips.

## TypeScript Config

`tsconfig.json` with `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`. Path aliases: `$lib/*` → `src/lib/*`, `$engine/*` → `src/engine/*`, `$stores/*` → `src/stores/*`, `$components/*` → `src/components/*`.

## Testing Strategy

| Layer | Scope | Tool |
|---|---|---|
| Unit | `TypingEngine`, `Timer`, `WPMCalculator`, `db.ts` | `bun test` |
| Integration | Store logic, query mapping | `bun test` |
| Component | Svelte rendering + events | `vitest` + `@testing-library/svelte` |
| E2E | Full game flow | Deferred (manual QA) |

## Build & Package

`tauri.conf.json` configures a 1200×800 window with `minWidth: 800`, `minHeight: 600`, centered. `Cargo.toml` includes `tauri-plugin-sql`. Updater configured with `pubkey` and `endpoints`. CI uses `tauri-action` for cross-platform builds.

## Migration

No migration for new installs. On first launch, detect `~/.local/share/type-key/type-key.db` and copy to Tauri app data dir before `initDB()`.

## Open Questions

- [ ] D3 vs Layercake: specs mention Layercake but target stack says D3 — confirm final choice
- [ ] Settings persistence: separate SQLite table or JSON file in app data dir?
- [ ] Auto-updater endpoint: GitHub Releases or custom server?
