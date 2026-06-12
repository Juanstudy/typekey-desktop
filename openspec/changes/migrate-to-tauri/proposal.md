# Proposal: Migrate type-key to Tauri Desktop App

## Intent

Port the core typing engine and game logic from the terminal TUI app (type-key) to a native desktop GUI using Tauri v2 + Svelte 5. This unlocks richer UX (real fonts, smooth animations, native menus, persistent window state) while reusing the proven engine layer.

## Scope

### In Scope
- Core game modes: time, words, quote
- Session history with aggregates and detail view
- Settings UI (replacing CLI flags)
- Theming and font selection
- WPM charts with live history
- Keyboard input handling (browser keydown events)
- SQLite persistence via `@tauri-apps/plugin-sql`
- Tauri v2 Rust configuration + Svelte 5 frontend

### Out of Scope
- Multiplayer / competitive features
- Cloud sync or account system
- Internationalization beyond English/Spanish
- Mobile or web deployment (desktop only)
- Plugin system for custom themes

## Capabilities

### New Capabilities
- `desktop-app`: Tauri window, menu, and lifecycle management
- `svelte-ui`: Svelte 5 component layer (routing, screens, settings)
- `tauri-sql`: SQLite persistence via `@tauri-apps/plugin-sql`
- `desktop-settings`: Settings store with UI panel (replacing CLI flags)
- `desktop-theming`: CSS-based theme system with font selection

### Modified Capabilities
- `mode-time`: Timer accuracy must work under browser tab throttling
- `mode-words`: Same timer concern
- `mode-quote`: Same timer concern
- `menu-navigation`: Menu becomes a Svelte component with mouse + keyboard
- `session-storage`: SQL layer changes from `bun:sqlite` to `plugin-sql` (positional params)
- `cli-flags`: Replaced by settings UI; flags are not applicable in desktop context

## Approach

1. **Bootstrap**: Create Tauri v2 + Svelte 5 + Vite project scaffold
2. **Port Engine**: Copy `TypingEngine`, `Timer`, `WPMCalculator`, and domain types as-is (zero UI deps)
3. **Adapt Timer**: Replace `setInterval` with `requestAnimationFrame` or Tauri background thread to avoid browser throttling
4. **Adapt DB**: Rewrite `db.ts` queries to use `plugin-sql` with positional params (`?` instead of named params)
5. **Split State**: Decompose the 641-line state machine into focused Svelte stores: `gameStore`, `settingsStore`, `historyStore`
6. **Rewrite Screens**: Build 4 Svelte components (`Menu`, `Game`, `Results`, `History`) using runes
7. **Charts**: Integrate Layercake for WPM history visualization
8. **Testing**: `bun test` for engine/logic, `vitest` for Svelte components

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `src/engine/*` | Copy | TypingEngine, WPMCalculator — unchanged, zero UI deps |
| `src/engine/timer.ts` | Adapt | Handle browser throttling; extract timekeeping from UI |
| `src/lib/db.ts` | Rewrite | `bun:sqlite` → `@tauri-apps/plugin-sql` |
| `src/lib/state.ts` | Remove | Replaced by Svelte stores |
| `src/screens/*` | Rewrite | OpenTUI builders → Svelte components |
| `src/lib/cli.ts` | Remove | Replaced by settings UI |
| `src-tauri/` | New | Rust config, permissions, window management |
| `src/routes/` | New | Svelte routing: menu, game, results, history, settings |
| `src/stores/` | New | Svelte 5 runes-based stores |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Browser `setInterval` throttling in background tabs | High | Use `requestAnimationFrame` or Tauri Rust timer for precision |
| Keyboard events differ (raw stdin vs browser keydown) | High | Map `keydown`/`keypress` carefully; handle modifiers, dead keys, IME |
| Font rendering differs from terminal | High | Test JetBrains Mono / Fira Code; disable ligatures; compare pixel metrics |
| `plugin-sql` positional params vs `bun:sqlite` named | Med | Rewrite all queries with `?` placeholders; add integration tests |
| 641-line state machine split complexity | Med | Split into 3 stores with explicit interfaces; test each store independently |
| Tauri + Svelte 5 build complexity | Med | Pin versions; use official Tauri v2 templates; validate in CI |

## Rollback Plan

1. Revert to last `git tag` of terminal version
2. Archive `src-tauri/` and `src/` Svelte code
3. Restore `bun:sqlite` and OpenTUI renderer
4. Re-enable CLI entry point

## Dependencies

- Tauri v2 CLI installed (`cargo install tauri-cli`)
- Rust toolchain (stable)
- Bun v1.3+ for frontend build + test
- `@tauri-apps/plugin-sql` pre-built or compiled

## Success Criteria

- [ ] `bun test` passes (engine logic) and `vitest` passes (Svelte components)
- [ ] `tauri dev` launches desktop window with menu screen
- [ ] All 3 game modes playable with accurate WPM and timer
- [ ] History persists across app restarts (SQLite verified)
- [ ] Settings UI can change language, mode defaults, and theme
- [ ] WPM chart renders on results screen with 5+ data points
- [ ] No console errors or Tauri permission warnings
- [ ] TypeScript strict mode: zero errors (`tsc --noEmit`)

## Non-Goals

- Feature parity with terminal app’s ASCII art / figlet title
- Packaging and auto-updater (out of scope for this change)
- Accessibility audit (deferred)
- Performance profiling beyond 60fps target

---

*Change ID*: `migrate-to-tauri`
*Created*: 2026-06-12
*Target*: `typekey-desktop` (Tauri v2 + Svelte 5)
