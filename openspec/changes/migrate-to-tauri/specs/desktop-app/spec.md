# Desktop App Specification

## Purpose

Tauri v2 application shell, window lifecycle management, and native integration layer for typekey-desktop.

## Requirements

### Requirement: Application Bootstrap

The system MUST initialize a Tauri v2 app with a single main window configured for typing test usage. The window SHALL load the Svelte 5 frontend bundle and maintain a persistent state across restarts.

#### Scenario: App launches with configured window size

- GIVEN Tauri v2 is installed and configured
- WHEN the user launches the application
- THEN a window opens at 1200x800px minimum, centered on screen
- AND the Svelte 5 app mounts and renders the menu screen

#### Scenario: Window state persists across restarts

- GIVEN the user resized the window in a previous session
- WHEN the user relaunches the application
- THEN the window restores to the last saved size and position

### Requirement: Quit Behavior

The system MUST handle application quit gracefully, ensuring all pending data is flushed and resources are released.

#### Scenario: User closes window via OS close button

- GIVEN a game session is NOT in progress
- WHEN the user clicks the window close button
- THEN the application saves any pending state and exits cleanly

#### Scenario: User attempts to quit during active game

- GIVEN a game session IS in progress
- WHEN the user clicks the window close button
- THEN the application prompts to confirm quit or cancel
- AND if confirmed, the current session is saved before exit

### Requirement: Native Menu Bar

The system SHALL provide a minimal native menu bar with standard items (File, Edit, Help) consistent with the host OS conventions.

#### Scenario: Menu bar displays on supported platforms

- GIVEN the app runs on macOS, Windows, or Linux with desktop environment
- WHEN the app is focused
- THEN a native menu bar is visible with File (Quit), Edit (Undo, Redo, Copy, Paste), Help (About)

#### Scenario: About dialog shows app info

- GIVEN the app is running
- WHEN the user selects Help → About
- THEN a dialog displays app name, version, and license info

### Requirement: Auto-Updater

The system SHOULD integrate Tauri's built-in auto-updater for distributing new versions, with manual check and silent background update detection.

#### Scenario: Update check on app start

- GIVEN auto-updater is configured with a release endpoint
- WHEN the app starts
- THEN it checks for updates in the background without blocking the UI
- AND if an update is available, a notification offers to download

## Acceptance Criteria

- `tauri dev` launches a window displaying the menu screen
- Window state (size, position) persists in Tauri app data directory
- Quit during active game prompts for confirmation
- Native menu bar present on all desktop platforms
- TypeScript strict mode: zero errors in frontend code
