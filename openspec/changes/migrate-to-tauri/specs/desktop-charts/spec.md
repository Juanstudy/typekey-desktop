# Desktop Charts Specification

## Purpose

Interactive WPM history charts replacing ASCII charts from the terminal app, using Layercake for SVG/Canvas-based visualization.

## Requirements

### Requirement: WPM Chart on Results Screen

The system MUST display a WPM-over-time chart on the Results screen showing per-second WPM values from the completed session. The chart SHALL use Layercake for rendering.

#### Scenario: Chart renders with session data

- GIVEN a game session has completed with WPM history data
- WHEN the Results screen renders
- THEN a line chart displays WPM values over time (x-axis: seconds, y-axis: WPM)
- AND the chart includes axis labels and a title

#### Scenario: Chart handles short sessions

- GIVEN a session lasted less than 5 seconds
- WHEN the Results screen renders
- THEN the chart displays with appropriate scaling (minimum 2 data points visible)

### Requirement: Recent WPM Trend Chart

The system SHALL display a trend chart on the History screen showing WPM from the last 15 sessions, matching the existing `recentWpms` data (oldest to newest, left to right).

#### Scenario: Trend chart shows last 15 sessions

- GIVEN the user has completed 15+ sessions
- WHEN the History screen renders
- THEN a chart displays WPM values from the last 15 sessions
- AND the x-axis shows session order (oldest left, newest right)

#### Scenario: Trend chart with fewer than 15 sessions

- GIVEN the user has completed only 3 sessions
- WHEN the History screen renders
- THEN the chart displays all 3 data points
- AND no placeholder or error is shown for missing data points

### Requirement: Chart Utilities

The system MUST reuse the existing `downsample()` and `padCenter()` utilities from the terminal app's `chart.ts` for data preprocessing before rendering.

#### Scenario: Downsample reduces data points

- GIVEN a WPM history array with 120 data points
- WHEN `downsample()` is called with a target of 60 points
- THEN the returned array has approximately 60 points
- AND the overall shape of the data is preserved

### Requirement: Interactive Tooltips

The system SHOULD display tooltips on hover showing the exact WPM value and timestamp for each data point.

#### Scenario: Hover shows data point details

- GIVEN a chart is rendered on the Results screen
- WHEN the user hovers over a data point
- THEN a tooltip displays the WPM value and elapsed time
- AND the tooltip follows the cursor position

## Acceptance Criteria

- Layercake integrated and rendering charts
- WPM chart on Results screen with axis labels
- Trend chart on History screen with last 15 sessions
- `downsample()` and `padCenter()` utilities reused from terminal app
- Tooltips on hover for data points
