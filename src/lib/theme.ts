/**
 * Resolve the effective theme based on user preference and system preference.
 * @param theme - The user's theme setting: "dark", "light", or "system"
 * @param prefersDark - Whether the system prefers dark mode
 */
export function resolveTheme(theme: string, prefersDark: boolean): string {
  if (theme === "system") {
    return prefersDark ? "dark" : "light";
  }
  return theme;
}

/**
 * Apply the resolved theme to the document element.
 * @param resolvedTheme - The resolved theme: "dark" or "light"
 * @param element - The document element (defaults to document.documentElement)
 */
export function applyThemeToDocument(
  resolvedTheme: string,
  element: HTMLElement = document.documentElement
): void {
  element.setAttribute("data-theme", resolvedTheme);
}

/**
 * Detect system color scheme preference.
 */
export function getSystemThemePreference(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) {
    return true; // default to dark
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}
