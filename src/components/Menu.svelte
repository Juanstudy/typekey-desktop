<script lang="ts">
  import type { GameMode, TimeOption, WordCountOption, Language } from "$lib/types";
  import { uiStore, settingsStore } from "$stores/index";

  const MODES: GameMode[] = ["time", "words", "quote"];
  const TIME_OPTIONS: TimeOption[] = [15, 30, 60, 120];
  const WORD_COUNT_OPTIONS: WordCountOption[] = [10, 25, 50, 100];
  const LANGUAGES: Language[] = ["english", "spanish"];

  const MODE_LABELS: Record<GameMode, string> = {
    time: "Time",
    words: "Words",
    quote: "Quotes",
  };

  function modeSuffix(mode: GameMode): string {
    if (mode === "time") return "s";
    if (mode === "words") return " words";
    return "";
  }

  function currentOptions(): number[] {
    if ($settingsStore.mode === "time") return [...TIME_OPTIONS];
    if ($settingsStore.mode === "words") return [...WORD_COUNT_OPTIONS];
    return [];
  }

  function selectedOptionIndex(): number {
    if ($settingsStore.mode === "time") {
      return TIME_OPTIONS.indexOf($settingsStore.timeOption);
    }
    if ($settingsStore.mode === "words") {
      return WORD_COUNT_OPTIONS.indexOf($settingsStore.wordCount);
    }
    return 0;
  }

  function selectMode(mode: GameMode): void {
    settingsStore.setMode(mode);
  }

  function selectOption(value: number): void {
    if ($settingsStore.mode === "time") {
      settingsStore.setTimeOption(value as TimeOption);
    } else if ($settingsStore.mode === "words") {
      settingsStore.setWordCount(value as WordCountOption);
    }
  }

  function toggleLanguage(): void {
    const next: Language =
      $settingsStore.language === "english" ? "spanish" : "english";
    settingsStore.setLanguage(next);
  }

  function startGame(): void {
    uiStore.goGame();
  }

  function goHistory(): void {
    uiStore.goHistory();
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.altKey || event.metaKey) return;

    switch (event.key) {
      case "ArrowLeft": {
        const idx = MODES.indexOf($settingsStore.mode);
        const next = MODES[(idx - 1 + MODES.length) % MODES.length] ?? "time";
        settingsStore.setMode(next);
        event.preventDefault();
        break;
      }
      case "ArrowRight": {
        const idx = MODES.indexOf($settingsStore.mode);
        const next = MODES[(idx + 1) % MODES.length] ?? "words";
        settingsStore.setMode(next);
        event.preventDefault();
        break;
      }
      case "ArrowUp": {
        const opts = currentOptions();
        const sel = selectedOptionIndex();
        if (opts.length > 0 && sel > 0) {
          selectOption(opts[sel - 1]!);
        }
        event.preventDefault();
        break;
      }
      case "ArrowDown": {
        const opts = currentOptions();
        const sel = selectedOptionIndex();
        if (opts.length > 0 && sel < opts.length - 1) {
          selectOption(opts[sel + 1]!);
        }
        event.preventDefault();
        break;
      }
      case "Enter":
        startGame();
        event.preventDefault();
        break;
      case "h":
        goHistory();
        event.preventDefault();
        break;
      case "l":
        toggleLanguage();
        event.preventDefault();
        break;
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="screen menu-screen" role="main" aria-label="Main menu">
  <h1 class="menu-title">TypeKey</h1>

  <div class="mode-selector" role="tablist" aria-label="Game mode">
    {#each MODES as mode}
      <button
        class="mode-tab"
        role="tab"
        aria-selected={$settingsStore.mode === mode}
        onclick={() => selectMode(mode)}
      >
        {MODE_LABELS[mode]}
      </button>
    {/each}
  </div>

  {#if currentOptions().length > 0}
    <ul class="option-list" role="radiogroup" aria-label="Mode options">
      {#each currentOptions() as opt, i}
        <li
          class="option-item"
          role="radio"
          aria-checked={i === selectedOptionIndex()}
          data-selected={i === selectedOptionIndex()}
          onclick={() => selectOption(opt)}
        >
          {opt}{modeSuffix($settingsStore.mode)}
        </li>
      {/each}
    </ul>
  {:else}
    <div class="option-list">
      <p class="option-item" style="cursor: default">Type a random quote</p>
      <p class="option-item" style="cursor: default">Elapsed time tracking</p>
    </div>
  {/if}

  <div class="menu-hints" style="margin-bottom: var(--space-md)">
    Language:
    <button class="btn" onclick={toggleLanguage} aria-label="Toggle language">
      {$settingsStore.language}
    </button>
  </div>

  <div style="display: flex; gap: var(--space-md)">
    <button class="btn btn-primary" onclick={startGame}>
      Start (Enter)
    </button>
    <button class="btn" onclick={goHistory}>
      History (H)
    </button>
  </div>

  <p class="menu-hints">
    ← → Mode · ↑↓ Option · Enter Start · H History · L Language
  </p>
</div>
