# Desktop Settings Specification

## Purpose

Settings store with UI panel replacing CLI flags, persisting user preferences for game mode defaults, language, theme, font, and sound.

## Requirements

### Requirement: Settings Store

The system MUST maintain a settings store with typed preferences that persist across app restarts. Settings SHALL be stored in a separate SQLite table or JSON file in the Tauri app data directory.

#### Scenario: Default settings on first launch

- GIVEN the app launches for the first time
- WHEN settings are loaded
- THEN defaults are applied: mode=time, timeOption=30, wordCount=25, language=english, theme=dark, font="JetBrains Mono", fontSize=16, sound=enabled

#### Scenario: Settings persist across restarts

- GIVEN the user changed settings in a previous session
- WHEN the app relaunches
- THEN the last saved settings are restored

### Requirement: Settings UI Panel

The system SHALL provide a SettingsScreen component accessible from the menu screen, with form controls for all configurable options.

#### Scenario: User changes default game mode

- GIVEN the user opens the Settings screen
- WHEN the user switches mode from "Time" to "Words"
- THEN the setting is saved immediately
- AND the menu screen reflects the new default on return

#### Scenario: User changes language

- GIVEN the user is on the Settings screen
- WHEN the user switches language from "english" to "spanish"
- THEN the setting is saved
- AND subsequent games use the Spanish wordlist

### Requirement: CLI Flag Replacement

The system MUST replace all CLI flag functionality from the terminal app with UI-based settings. The following mappings SHALL apply:

| CLI Flag | Settings UI Control |
|----------|-------------------|
| `--mode` | Mode selector (time/words/quote) |
| `--time` | Time dropdown (15/30/60/120) |
| `--words` | Word count dropdown (10/25/50/100) |
| `--lang` | Language toggle (english/spanish) |
| `--theme` | Theme selector (dark/light/custom) |
| `--font` | Font selector (JetBrains Mono/Fira Code/etc.) |

#### Scenario: Settings reflect previous CLI defaults

- GIVEN a user previously used `--time 60 --lang spanish`
- WHEN the user opens Settings in the desktop app
- THEN the time dropdown shows 60 and language shows spanish

### Requirement: Font Selection

The system SHALL allow selecting from bundled monospace fonts with live preview. The selected font MUST apply to all game and results screens.

#### Scenario: Font change applies immediately

- GIVEN the user selects a new font in Settings
- WHEN the font is saved
- THEN all text on game-related screens uses the new font
- AND ligatures are disabled (`font-variant-ligatures: none`)

## Acceptance Criteria

- Settings screen accessible from menu
- All CLI flags replaced by UI controls
- Settings persist across app restarts
- Font selection applies globally with ligatures disabled
- TypeScript strict mode: zero errors
