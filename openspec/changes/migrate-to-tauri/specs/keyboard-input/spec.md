# Keyboard Input Specification

## Purpose

Browser keydown event handling replacing raw stdin from the terminal app, with correct handling of modifiers, dead keys, IME composition, and browser shortcut conflicts.

## Requirements

### Requirement: Keydown Event Handling

The system MUST capture keyboard input via `window.addEventListener('keydown')` during active game sessions. Only printable characters and space/backspace SHALL be processed; all other keys are ignored.

#### Scenario: Type printable characters

- GIVEN a game session is active
- WHEN the user presses `a`
- THEN the character `a` is passed to the TypingEngine
- AND the default browser action is prevented

#### Scenario: Space advances word

- GIVEN a game session is active and the current word is completed
- WHEN the user presses Space
- THEN the engine advances to the next word
- AND the default browser scroll action is prevented

#### Scenario: Backspace erases character

- GIVEN a game session is active and characters have been typed
- WHEN the user presses Backspace
- THEN the engine removes the last typed character
- AND the default browser back navigation is prevented

### Requirement: Modifier Key Filtering

The system MUST NOT process input when modifier keys (Ctrl, Alt, Meta) are pressed, except for game-specific shortcuts. This prevents browser shortcuts from interfering with gameplay.

#### Scenario: Ctrl+C does not type a character

- GIVEN a game session is active
- WHEN the user presses Ctrl+C
- THEN no character is passed to the TypingEngine
- AND the copy action proceeds normally

#### Scenario: Alt+Tab does not type a character

- GIVEN a game session is active
- WHEN the user presses Alt+Tab
- THEN no character is passed to the TypingEngine
- AND the OS window switcher activates

### Requirement: IME Composition Handling

The system MUST handle IME (Input Method Editor) composition events for non-English input (e.g., Spanish with accents, CJK languages). During composition, keystrokes SHALL NOT be processed by the TypingEngine.

#### Scenario: IME composition in progress

- GIVEN the user has an IME active for Spanish input
- WHEN the user types a character that starts a composition
- THEN the composition event fires but the TypingEngine is NOT called
- AND when composition ends, the final composed character is passed to the engine

#### Scenario: English input bypasses IME

- GIVEN no IME is active
- WHEN the user types standard English characters
- THEN each character is passed directly to the TypingEngine

### Requirement: Auto-Repeat Handling

The system MUST handle key auto-repeat events (when a key is held down). Repeated keydown events SHALL each be processed individually by the TypingEngine.

#### Scenario: Hold down a key

- GIVEN a game session is active
- WHEN the user holds down the `a` key
- THEN each auto-repeat event passes `a` to the TypingEngine
- AND the engine processes each as a separate character

### Requirement: Game-Only Input Capture

The system MUST capture keyboard input ONLY during active game sessions. On menu, results, history, and settings screens, keyboard input follows standard browser behavior.

#### Scenario: Input ignored on menu screen

- GIVEN the user is on the menu screen
- WHEN the user types random characters
- THEN no game action is triggered
- AND standard browser behavior applies (e.g., Ctrl+F opens find)

#### Scenario: Input captured on game screen

- GIVEN the user is on the game screen with an active game
- WHEN the user types characters
- THEN all printable characters are captured and processed
- AND default browser actions are prevented for game keys

## Acceptance Criteria

- All printable characters captured during active game
- Modifier keys (Ctrl, Alt, Meta) do not trigger typing
- IME composition events handled correctly
- Key auto-repeat processed individually
- Input capture scoped to game sessions only
- Browser shortcuts (Ctrl+W, Ctrl+T) not blocked
