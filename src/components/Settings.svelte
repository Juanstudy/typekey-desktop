<script lang="ts">
  import { uiStore, settingsStore } from "$stores/index";
  import type { GameMode, Language } from "$lib/types";
  import { resolveTheme, applyThemeToDocument, getSystemThemePreference } from "$lib/theme";
  import { checkForUpdates } from "$lib/updater";

  const MODES: GameMode[] = ["time", "words", "quote"];
  const LANGUAGES: Language[] = ["english", "spanish"];
  const THEMES = ["dark", "light", "system"];
  const FONTS = ["JetBrains Mono", "Fira Code", "Cascadia Code", "System Mono"];

  let updateStatus = $state("");
  let checkingUpdate = $state(false);

  function goBack(): void {
    uiStore.goMenu();
  }

  function applyTheme(theme: string): void {
    settingsStore.setTheme(theme);
    const prefersDark = getSystemThemePreference();
    const resolved = resolveTheme(theme, prefersDark);
    applyThemeToDocument(resolved);
  }

  function applyFont(font: string): void {
    settingsStore.setFont(font);
    if (font === "System Mono") {
      document.documentElement.style.setProperty(
        "--font-family",
        "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
      );
    } else {
      document.documentElement.style.setProperty("--font-family", `"${font}", monospace`);
    }
  }

  async function checkUpdate(): Promise<void> {
    checkingUpdate = true;
    updateStatus = "Checking...";
    const result = await checkForUpdates();
    checkingUpdate = false;
    if (result.error) {
      updateStatus = `Error: ${result.error}`;
    } else if (result.available) {
      updateStatus = `Update available: v${result.version}`;
    } else {
      updateStatus = "You're up to date!";
    }
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.key === "Escape") {
      goBack();
      event.preventDefault();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="screen settings-screen" role="main" aria-label="Settings">
  <div class="settings-container">
    <h2 class="settings-title">Settings</h2>

    <div class="settings-group">
      <label class="settings-label" for="default-mode">Default Mode</label>
      <select
        id="default-mode"
        class="settings-select"
        value={$settingsStore.mode}
        onchange={(e) => settingsStore.setMode(e.currentTarget.value as GameMode)}
      >
        {#each MODES as mode}
          <option value={mode}>{mode}</option>
        {/each}
      </select>
    </div>

    <div class="settings-group">
      <label class="settings-label" for="theme">Theme</label>
      <select
        id="theme"
        class="settings-select"
        value={$settingsStore.theme}
        onchange={(e) => applyTheme(e.currentTarget.value)}
      >
        {#each THEMES as theme}
          <option value={theme}>{theme}</option>
        {/each}
      </select>
    </div>

    <div class="settings-group">
      <label class="settings-label" for="language">Language</label>
      <select
        id="language"
        class="settings-select"
        value={$settingsStore.language}
        onchange={(e) => settingsStore.setLanguage(e.currentTarget.value as Language)}
      >
        {#each LANGUAGES as lang}
          <option value={lang}>{lang}</option>
        {/each}
      </select>
    </div>

    <div class="settings-group">
      <label class="settings-label" for="font">Font</label>
      <select
        id="font"
        class="settings-select"
        value={$settingsStore.font}
        onchange={(e) => applyFont(e.currentTarget.value)}
      >
        {#each FONTS as font}
          <option value={font}>{font}</option>
        {/each}
      </select>
    </div>

    <div class="settings-group">
      <label class="settings-label" for="font-size">Font Size: {$settingsStore.fontSize}px</label>
      <input
        id="font-size"
        type="range"
        min="12"
        max="24"
        step="1"
        value={$settingsStore.fontSize}
        oninput={(e) => {
          const size = Number(e.currentTarget.value);
          settingsStore.setFontSize(size);
          document.documentElement.style.setProperty("--font-size-base", `${size}px`);
        }}
      />
    </div>

    <div class="settings-group">
      <div class="settings-toggle">
        <input
          id="sound"
          type="checkbox"
          checked={$settingsStore.soundEnabled}
          onchange={(e) => settingsStore.setSoundEnabled(e.currentTarget.checked)}
        />
        <label for="sound">Sound Effects</label>
      </div>
    </div>

    <div class="settings-group">
      <label class="settings-label">Updates</label>
      <button
        class="btn"
        onclick={checkUpdate}
        disabled={checkingUpdate}
        aria-label="Check for updates"
      >
        {checkingUpdate ? "Checking..." : "Check for Updates"}
      </button>
      {#if updateStatus}
        <p class="settings-update-status">{updateStatus}</p>
      {/if}
    </div>

    <p class="settings-footer">Esc: Back to Menu</p>
  </div>
</div>
