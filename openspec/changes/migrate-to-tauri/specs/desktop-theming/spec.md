# Desktop Theming Specification

## Purpose

CSS-based theme system supporting dark, light, and custom themes using CSS custom properties, with font selection and consistent visual design across all screens.

## Requirements

### Requirement: Theme System

The system MUST support three theme modes: dark (default), light, and custom. Themes SHALL be implemented via CSS custom properties on the `:root` element, allowing runtime switching without page reload.

#### Scenario: Dark theme is default

- GIVEN the app launches for the first time
- WHEN the UI renders
- THEN the dark theme is active with appropriate colors (dark background, light text)

#### Scenario: Switch to light theme

- GIVEN the user changes theme to "light" in Settings
- WHEN the theme is applied
- THEN CSS custom properties update to light mode values
- AND all components re-render with light colors without page reload

### Requirement: CSS Custom Properties

The system SHALL define the following CSS custom properties for theming:

| Property | Purpose |
|----------|---------|
| `--bg-primary` | Main background color |
| `--bg-secondary` | Card/panel background |
| `--text-primary` | Primary text color |
| `--text-secondary` | Secondary/muted text |
| `--text-correct` | Correctly typed character color |
| `--text-incorrect` | Incorrectly typed character color |
| `--text-extra` | Extra character color |
| `--text-cursor` | Current cursor position color |
| `--accent` | Accent/highlight color |
| `--font-family` | Monospace font family |
| `--font-size` | Base font size |

#### Scenario: Theme colors apply to word display

- GIVEN the game screen is active
- WHEN the user types correctly
- THEN correct characters render with `--text-correct` color
- AND incorrect characters render with `--text-incorrect`

### Requirement: Font Configuration

The system MUST support configuring the monospace font family and size. The selected font SHALL apply via CSS custom properties and MUST have ligatures disabled.

#### Scenario: Font size change applies to game text

- GIVEN the user changes font size in Settings
- WHEN the game screen renders
- THEN all typed text uses the new font size
- AND character alignment remains consistent (monospace)

### Requirement: Theme Persistence

The system MUST persist the selected theme and restore it on app launch.

#### Scenario: Theme persists across restarts

- GIVEN the user selected the light theme
- WHEN the app is closed and reopened
- THEN the light theme is active on launch

## Acceptance Criteria

- Three theme modes supported (dark, light, custom)
- CSS custom properties defined for all color tokens
- Theme switching works without page reload
- Font ligatures disabled on all monospace fonts
- Theme persists across app restarts
