# Menu Navigation Specification

## Purpose

Menu screen as a Svelte component with mouse and keyboard navigation, supporting time/words/quote mode selection, option configuration, and game start.

## Requirements

### Requirement: Mode Selection

The system MUST display three game modes (Time, Words, Quote) on the menu screen. The user SHALL select a mode via mouse click or keyboard navigation (Tab/Arrow keys).

#### Scenario: Default mode is Time

- GIVEN the menu screen loads
- WHEN no user interaction has occurred
- THEN the Time mode is selected/highlighted
- AND time options (15/30/60/120 seconds) are visible

#### Scenario: Select Words mode via mouse

- GIVEN the user is on the menu screen
- WHEN the user clicks the "Words" mode button
- THEN Words mode becomes selected
- AND word count options (10/25/50/100) are visible
- AND time options are hidden

#### Scenario: Select Quote mode via keyboard

- GIVEN the user is on the menu screen with Time mode selected
- WHEN the user navigates to Quote mode via Tab/Arrow keys and presses Enter
- THEN Quote mode becomes selected
- AND quote length options (short/medium/long) are visible

### Requirement: Option Configuration

The system SHALL display mode-specific options (time duration, word count, quote length, language) that the user can configure before starting a game.

#### Scenario: Change time duration

- GIVEN Time mode is selected with 30 seconds default
- WHEN the user clicks the "60" time option
- THEN 60 seconds becomes the selected duration
- AND the visual indicator highlights 60

#### Scenario: Change language

- GIVEN the menu screen is visible
- WHEN the user toggles language from English to Spanish
- THEN the language indicator updates
- AND subsequent games use the Spanish wordlist

### Requirement: Game Start

The system MUST provide a "Start" action (button or Enter key) that launches the game with the current configuration.

#### Scenario: Start game via mouse

- GIVEN the user has configured mode and options
- WHEN the user clicks the "Start" button
- THEN the game screen renders with the selected configuration
- AND the game is ready for input

#### Scenario: Start game via keyboard

- GIVEN the user has configured mode and options
- WHEN the user focuses the Start button and presses Enter
- THEN the game screen renders with the selected configuration

### Requirement: Navigation to Other Screens

The system SHALL provide navigation links from the menu to the History and Settings screens.

#### Scenario: Navigate to History

- GIVEN the user is on the menu screen
- WHEN the user clicks or navigates to "History"
- THEN the History screen renders
- AND session list is displayed

#### Scenario: Navigate to Settings

- GIVEN the user is on the menu screen
- WHEN the user clicks or navigates to "Settings"
- THEN the Settings screen renders
- AND current settings are displayed

## Acceptance Criteria

- Three game modes selectable via mouse and keyboard
- Mode-specific options visible and configurable
- Start action launches game with current configuration
- Navigation to History and Settings screens works
- Tab order is logical and all elements focusable
