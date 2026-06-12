# Game Modes Specification

## Purpose

Time, words, and quote game modes with identical behavior to the terminal app, adapted for browser timer accuracy and new Svelte UI.

## Requirements

### Requirement: Time Mode

The system MUST support time-based games where the user types as many words as possible within a fixed duration (15, 30, 60, or 120 seconds). The game ends when the timer reaches zero.

#### Scenario: 30-second time game

- GIVEN the user selects time mode with 30 seconds
- WHEN the user starts the game and begins typing
- THEN the timer counts down from 30
- AND the game ends when the timer reaches zero
- AND all typed words are scored

#### Scenario: Time game with word completion at timer end

- GIVEN the timer has 1 second remaining
- WHEN the user is mid-word as the timer expires
- THEN the game ends immediately
- AND the incomplete word is not counted as completed

### Requirement: Words Mode

The system MUST support word-count-based games where the user types a fixed number of words (10, 25, 50, or 100). The game ends when all words are typed.

#### Scenario: 25-word game

- GIVEN the user selects words mode with 25 words
- WHEN the user starts the game
- THEN 25 random words are loaded from the wordlist
- AND the game ends when all 25 words are completed
- AND the timer shows elapsed time (not countdown)

### Requirement: Quote Mode

The system MUST support quote-based games where the user types a predefined quote. The game ends when the entire quote is typed correctly.

#### Scenario: Short quote game

- GIVEN the user selects quote mode
- WHEN the user starts the game
- THEN a random short quote is loaded and split into words
- AND the game ends when the entire quote is typed
- AND the quote text and source are saved with the session

### Requirement: Mode Configuration

The system SHALL allow configuring mode options (time duration, word count, quote length, language) before starting a game, via the menu screen or settings.

#### Scenario: Configure time mode options

- GIVEN the user is on the menu screen with time mode selected
- WHEN the user changes the time option from 30 to 60 seconds
- THEN the next game starts with a 60-second timer

#### Scenario: Language affects wordlist

- GIVEN the user selects Spanish language
- WHEN a words or time mode game starts
- THEN words are drawn from the Spanish wordlist
- AND quote mode loads Spanish quotes

## Acceptance Criteria

- All three modes (time, words, quote) playable end-to-end
- Timer accuracy maintained under browser conditions
- Mode options configurable before game start
- Session results saved with correct mode metadata
- WPM and accuracy calculations match terminal app
