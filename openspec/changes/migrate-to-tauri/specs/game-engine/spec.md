# Game Engine Specification

## Purpose

Ported engine classes (TypingEngine, Timer, WPMCalculator) from type-key terminal app, with zero UI dependencies and correct browser compatibility.

## Requirements

### Requirement: TypingEngine Port

The system MUST port the `TypingEngine` class from `src/engine/typing.ts` with identical behavior. The engine SHALL manage word state, character typing, backspace, and completion detection without any UI dependencies.

#### Scenario: Type correct characters

- GIVEN a TypingEngine initialized with words `["hello", "world"]`
- WHEN the user types `h`, `e`, `l`, `l`, `o`
- THEN each letter's state is marked as "correct"
- AND the word is marked as completed after the 5th character

#### Scenario: Type incorrect characters

- GIVEN a TypingEngine initialized with words `["hello"]`
- WHEN the user types `x` as the first character
- THEN the first letter's state is marked as "incorrect"
- AND the word's `hasError` flag is set to true

#### Scenario: Type extra characters beyond word length

- GIVEN a TypingEngine initialized with words `["hi"]`
- WHEN the user types `h`, `i`, `x`, `y`
- THEN letters `x` and `y` are added as "extra" state letters
- AND the word is marked as completed after `i`

#### Scenario: Backspace resets letter state

- GIVEN a TypingEngine where the user typed `h`, `e` correctly on "hello"
- WHEN the user presses backspace
- THEN the `e` letter state resets to "untyped"
- AND `correctChars` decrements by 1

#### Scenario: Backspace removes extra characters

- GIVEN a TypingEngine where the user typed beyond word length (extra chars)
- WHEN the user presses backspace
- THEN the last extra character is removed from the word's letters array
- AND `totalChars` decrements by 1

#### Scenario: Space advances to next word

- GIVEN the current word is fully typed and completed
- WHEN the user presses space
- THEN the current word index advances to the next word
- AND `charsTypedInCurrentWord` resets to 0

### Requirement: Timer Browser Adaptation

The system MUST adapt the `Timer` class from `src/engine/timer.ts` to handle browser tab throttling. The timer SHALL use `Date.now()` delta calculation (already implemented) and MUST handle visibility changes.

#### Scenario: Timer runs accurately in foreground

- GIVEN a Timer with 30-second duration
- WHEN the timer starts and runs in the active tab
- THEN `onTick` fires approximately every second with correct remaining time
- AND `onComplete` fires when remaining time reaches zero

#### Scenario: Timer handles tab visibility change

- GIVEN a game is in progress with an active timer
- WHEN the user switches to another tab (document becomes hidden)
- THEN the timer pauses automatically
- AND when the user returns to the tab, the timer resumes from the paused elapsed time

#### Scenario: Zero-duration timer completes immediately

- GIVEN a Timer with 0-second duration
- WHEN the timer starts
- THEN `onTick(0)` and `onComplete` fire immediately
- AND the timer is not running

### Requirement: WPMCalculator Port

The system MUST port the `WPMCalculator` class from `src/engine/wpm.ts` with identical calculation logic. The formula SHALL remain: gross WPM = (correctChars / 5) / minutes, raw WPM = (totalChars / 5) / minutes, accuracy = (correctChars / totalChars) * 100.

#### Scenario: Calculate WPM for a valid session

- GIVEN correctChars=150, totalChars=180, durationMinutes=1
- WHEN `calculate()` is called
- THEN grossWPM=30, rawWPM=36, accuracy=83.3

#### Scenario: Zero duration returns zero WPM

- GIVEN durationMinutes=0
- WHEN `calculate()` is called
- THEN grossWPM=0, rawWPM=0, accuracy=100

## Acceptance Criteria

- TypingEngine behavior identical to terminal app (all scenarios pass)
- Timer pauses on tab blur, resumes on focus
- WPMCalculator formulas match terminal app exactly
- `bun test` passes for all engine tests
- Zero UI dependencies in engine classes
