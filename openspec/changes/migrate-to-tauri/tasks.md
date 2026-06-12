# Tasks: Migrate type-key to Tauri Desktop

## Review Workload Forecast

Decision needed before apply: Yes
Chained PRs recommended: Yes
Chain strategy: feature-branch-chain
400-line budget risk: High

~2200–2500 changed lines — exceeds 400-line budget. Recommend 4 chained PRs.

### Suggested Work Units

| Unit | Goal | PR | Base |
|------|------|-----|------|
| 1 | Foundation + Engine Port | PR 1 | tracker/migrate-to-tauri |
| 2 | Data Layer + Settings | PR 2 | PR #1 |
| 3 | Screens + Keyboard | PR 3 | PR #2 |
| 4 | Charts + Polish + Build | PR 4 | PR #3 |

## Phase 1: Foundation

- [x] 1.1 Scaffold Tauri v2 + Svelte 5 + Vite project
- [x] 1.2 Configure tsconfig.json (strict, path aliases)
- [x] 1.3 Configure vite.config.ts + Svelte 5 plugin
- [x] 1.4 Configure tauri.conf.json (1200×800, min 800×600)
- [x] 1.5 Create `themes.css` with CSS custom properties (dark/light)
- [x] 1.6 Create `game.svelte.ts` — engine, timer, live stats
- [x] 1.7 Create `ui.svelte.ts` — screen navigation
- [x] 1.8 Create `settings.svelte.ts` — preferences
- [x] 1.9 Create `history.svelte.ts` — sessions, pagination
- [x] 1.10 Write store integration tests

## Phase 2: Engine Port

- [x] 2.1 Copy `typing.ts` — TypingEngine (zero UI deps)
- [x] 2.2 Adapt `timer.ts` — rAF + visibility pause/resume
- [x] 2.3 Copy `wpm.ts` — WPMCalculator
- [x] 2.4 Copy `types.ts` — domain types
- [x] 2.5 Write engine unit tests (all game-engine spec scenarios)

## Phase 3: Data Layer

- [x] 3.1 Rewrite `db.ts` for plugin-sql positional params
- [x] 3.2 Copy `wordlists.ts` + `quotes.ts` + data JSON files
- [x] 3.3 Create `settings.ts` — JSON file persistence
- [x] 3.4 Write DB integration tests (CRUD, aggregates, pagination)

## Phase 4: Screens

- [ ] 4.1 Create `App.svelte` + `Router.svelte` (reactive switch)
- [ ] 4.2 Create `MenuScreen.svelte` — mode + options + start
- [ ] 4.3 Create `GameScreen.svelte` + `WordDisplay.svelte`
- [ ] 4.4 Implement keyboard handler (keydown, modifiers, IME)
- [ ] 4.5 Create `ResultsScreen.svelte` — stats
- [ ] 4.6 Create `HistoryScreen.svelte` — paginated list
- [ ] 4.7 Create `HistoryDetailScreen.svelte`
- [ ] 4.8 Create `SettingsScreen.svelte` — all controls
- [ ] 4.9 Create `components.css`
- [ ] 4.10 Write component tests (vitest + testing-library)

## Phase 5: Charts & Polish

- [ ] 5.1 Create `WpmChart.svelte` — Layercake line chart
- [ ] 5.2 Add hover tooltips
- [ ] 5.3 Implement `data-theme` switching
- [ ] 5.4 Integrate auto-updater (plugin-updater + latest.json)
- [ ] 5.5 Add keystroke sound effects (optional)
- [ ] 5.6 Add ARIA labels + focus management

## Phase 6: Build & Release

- [ ] 6.1 Configure Cargo.toml (plugin-sql, plugin-updater)
- [ ] 6.2 Create GitHub Actions CI (tauri-action + tests)
- [ ] 6.3 Configure auto-updater signing keypair
- [ ] 6.4 Write `generate-latest-json.ts` for releases
- [ ] 6.5 Platform packaging (AppImage, DMG, NSIS)
