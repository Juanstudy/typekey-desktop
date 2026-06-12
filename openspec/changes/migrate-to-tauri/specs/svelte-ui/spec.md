# Svelte UI Specification

## Purpose

Svelte 5 component hierarchy, screen routing, and reactivity model for typekey-desktop.

## Requirements

### Requirement: Screen Routing

The system MUST manage screen transitions between menu, game, results, history, history-detail, and settings using Svelte 5 runes-based state.

#### Scenario: Initial screen loads on app start

- GIVEN the app launches for the first time
- WHEN the Svelte app mounts
- THEN the MenuScreen component renders as the initial view

#### Scenario: Navigation from menu to game

- GIVEN the user is on the menu screen
- WHEN the user selects a game mode and confirms start
- THEN the GameScreen component renders with the selected configuration

#### Scenario: Navigation from game to results

- GIVEN a game session completes
- WHEN the timer reaches zero or all words/quotes are typed
- THEN the ResultsScreen component renders with the session stats

### Requirement: Component Hierarchy

The system SHALL organize components into four screens (Menu, Game, Results, History) plus Settings, each owning its rendering and input handling. Business logic MUST delegate to the engine layer.

#### Scenario: GameScreen delegates to engine

- GIVEN the GameScreen is active
- WHEN the user types a character
- THEN the component calls TypingEngine.type() and re-renders from engine state
- AND no game logic is implemented inside the component

### Requirement: Reactivity Model

The system MUST use Svelte 5 runes (`$state`, `$derived`, `$effect`) for reactive state management. The state machine from the terminal app (641-line `state.ts`) SHALL be decomposed into focused stores: `gameStore`, `settingsStore`, `historyStore`.

#### Scenario: Game state updates reactively

- GIVEN the gameStore holds current game state
- WHEN the TypingEngine processes a keystroke
- THEN derived values (live WPM, progress) update automatically
- AND the UI re-renders only affected portions

#### Scenario: Settings changes persist

- GIVEN the settingsStore holds user preferences
- WHEN the user changes a setting (e.g., theme, language)
- THEN the change persists to the settings database
- AND affected components update reactively

### Requirement: Accessibility

The system SHOULD ensure all interactive elements are keyboard-navigable and screen-reader compatible. Game input MUST NOT conflict with OS accessibility shortcuts.

#### Scenario: Tab navigation on menu screen

- GIVEN the user is on the menu screen
- WHEN the user presses Tab
- THEN focus moves between interactive elements (mode buttons, options, start button)
- AND the focused element is visually indicated

#### Scenario: Game input does not capture OS shortcuts

- GIVEN the game is active
- WHEN the user presses Ctrl+W or Alt+F4
- THEN the OS-level shortcut executes (close window)
- AND the game does not prevent default for non-game keys

## Acceptance Criteria

- Four screen components render correctly with Svelte 5 runes
- State is split into gameStore, settingsStore, historyStore
- All interactive elements are keyboard-navigable
- No game logic inside Svelte components (engine layer only)
- `vitest` passes for all component tests
