import App from "./components/App.svelte";
import { mount } from "svelte";
import { settingsStore } from "./stores/index";
import { resolveTheme, applyThemeToDocument, getSystemThemePreference } from "./lib/theme";
import "./styles/themes.css";
import "./styles/components.css";

// Apply theme on app start
const prefersDark = getSystemThemePreference();
const resolvedTheme = resolveTheme(settingsStore.theme, prefersDark);
applyThemeToDocument(resolvedTheme);

// Listen for system theme changes
if (typeof window !== "undefined" && window.matchMedia) {
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    if (settingsStore.theme === "system") {
      applyThemeToDocument(e.matches ? "dark" : "light");
    }
  });
}

const app = mount(App, {
  target: document.getElementById("app")!,
});

export default app;
