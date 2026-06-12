# TypeKey Desktop

A desktop typing test application built with [Tauri](https://tauri.app/) v2, [Svelte](https://svelte.dev/) 5, and [Vite](https://vitejs.dev/).

Port of the [type-key](https://github.com/juan-arch/type-key) terminal app to a native desktop experience with charts, themes, and auto-updates.

## Features

- **Three game modes**: Time (15/30/60/120s), Words (10/25/50/100), Quote
- **Live stats**: WPM, raw WPM, accuracy, timer
- **WPM charts**: Interactive line charts with tooltips (Results & History screens)
- **Themes**: Dark, light, and system-following themes with smooth transitions
- **Session history**: Paginated list with aggregate stats, session detail view
- **Keyboard-first**: Full keyboard navigation, IME support
- **Sound effects**: Optional keystroke and completion sounds (toggleable)
- **Accessibility**: ARIA labels, screen reader announcements, reduced motion support
- **Auto-updater**: Built-in update checking via Tauri's updater plugin
- **Cross-platform**: Linux (deb, AppImage), macOS (dmg), Windows (msi)

## Installation

### Pre-built binaries

Download the latest release from [GitHub Releases](https://github.com/juan-arch/typekey-desktop/releases):

| Platform | Format |
|----------|--------|
| Linux (x86_64) | `.deb`, `.AppImage` |
| macOS (Intel) | `.dmg` (x86_64) |
| macOS (Apple Silicon) | `.dmg` (aarch64) |
| Windows (x86_64) | `.msi` |

### From source

See [Development Setup](#development-setup) below.

## Development Setup

### Prerequisites

- [Bun](https://bun.sh/) >= 1.2
- [Rust](https://www.rust-lang.org/tools/install) (stable)
- [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) (platform-specific system dependencies)

### Install dependencies

```bash
bun install
```

### Run in development mode

```bash
bun run tauri dev
```

This starts the Vite dev server and launches the Tauri window with hot reload.

### Run tests

```bash
# Bun tests (unit + integration)
bun run test

# Vitest component tests
bun run test:component

# All tests
bun run test:all
```

### Type check

```bash
bun run typecheck
```

## Build from Source

### Production build

```bash
bun run tauri build
```

This produces platform-specific installers in `src-tauri/target/release/bundle/`.

### Build targets by platform

| Platform | Output |
|----------|--------|
| Linux | `.deb`, `.AppImage` |
| macOS | `.app`, `.dmg` |
| Windows | `.msi`, `.exe` (NSIS) |

## Project Structure

```
src/
  engine/          # TypingEngine, Timer, WPMCalculator (pure logic)
  lib/             # DB adapter, wordlists, quotes, chart utils, theme, sounds, updater
  stores/          # Svelte stores: game, ui, settings, history
  components/      # Svelte 5 components: screens, chart, word display
  styles/          # CSS: themes (custom properties), components
  data/            # Wordlists and quotes JSON
src-tauri/         # Rust backend: Tauri config, plugins (sql, updater)
scripts/           # Build scripts (latest.json generation)
```

## Architecture

### State Management

Four Svelte stores with subscribe pattern:

| Store | Responsibilities |
|-------|-----------------|
| `gameStore` | TypingEngine, Timer, live WPM, wpmHistory, result |
| `uiStore` | Screen navigation, modal state |
| `settingsStore` | Mode, theme, font, language, sound preferences |
| `historyStore` | Sessions, pagination, aggregates |

### Timer

Uses `requestAnimationFrame` with `performance.now()` deltas instead of `setInterval`. Pauses on `document.visibilitychange` to `hidden` to avoid background-tab throttling.

### Database

SQLite via `@tauri-apps/plugin-sql` with positional parameters. Schema compatible with the terminal app's database.

### Theming

CSS custom properties on `:root` with `[data-theme="dark|light"]` attribute. Smooth transitions on color properties. System theme detection via `prefers-color-scheme`.

## Auto-Updater

The app checks for updates on startup (configurable). Updates are distributed via GitHub Releases with a `latest.json` manifest.

### Setting up updater signing

1. Generate a keypair:
   ```bash
   bunx tauri signer key generate -w ~/.tauri/typekey.key
   ```
2. Set the public key in `src-tauri/tauri.conf.json` under `plugins.updater.pubkey`
3. Set `TAURI_SIGNING_PRIVATE_KEY` and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` as GitHub Secrets

## Contributing

1. Fork the repo
2. Create a feature branch from `dev`
3. Write tests first (strict TDD)
4. Keep PRs under 400 lines — split into chained PRs if needed
5. Run `bun run test:all` before pushing
6. Open a PR targeting `dev`

### Code conventions

- TypeScript strict mode, no `any`
- ESM only (no `require`)
- Path aliases: `$lib/`, `$engine/`, `$stores/`, `$components/`
- Test files: `.test.ts` (bun), `.vitest.ts` (vitest component tests)
- Co-located tests: `src/engine/foo.ts` → `src/engine/foo.test.ts`

## License

MIT
