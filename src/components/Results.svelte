<script lang="ts">
  import { uiStore, gameStore, settingsStore, historyStore } from "$stores/index";
  import type { NewSession } from "$lib/types";
  import WpmChart from "./WpmChart.svelte";

  let saved = $state(false);

  function playAgain(): void {
    gameStore.reset();
    uiStore.goGame();
  }

  function goToMenu(): void {
    gameStore.reset();
    uiStore.goMenu();
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.altKey || event.metaKey) return;

    if (event.key === "Tab") {
      playAgain();
      event.preventDefault();
    } else if (event.key === "Escape") {
      goToMenu();
      event.preventDefault();
    }
  }

  async function saveSessionToDb(): Promise<void> {
    if (saved || !gameStore.result) return;
    saved = true;

    const session: NewSession = {
      timestamp: new Date().toISOString(),
      mode: settingsStore.mode,
      timeOption: settingsStore.mode === "time" ? settingsStore.timeOption : null,
      wordCount: settingsStore.mode === "words" ? settingsStore.wordCount : null,
      wpm: gameStore.result.wpm,
      rawWpm: gameStore.result.rawWpm,
      accuracy: gameStore.result.accuracy,
      correctChars: gameStore.result.correctChars,
      totalChars: gameStore.result.totalChars,
      errors: gameStore.result.errors,
      durationSeconds: Math.floor(gameStore.elapsed),
      wpmHistory: gameStore.wpmHistory,
      quoteText: null,
      quoteSource: null,
      quoteLength: null,
    };

    try {
      const { createDbAdapter } = await import("$lib/db");
      const { default: Database } = await import("@tauri-apps/plugin-sql");
      const db = await Database.load("sqlite:typekey.db");
      const adapter = createDbAdapter(db);
      await adapter.saveSession(session);
      const sessions = await adapter.getSessions();
      const aggregates = await adapter.getAggregates();
      historyStore.setSessions(sessions);
      historyStore.setAggregates(aggregates);
    } catch {
      // DB not available (dev mode) — session not persisted
    }
  }

  $effect(() => {
    if ($gameStore.result) {
      saveSessionToDb();
    }
  });
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="screen results-screen" role="main" aria-label="Game results">
  <div class="results-container">
    <h2 class="results-title">Results</h2>

    {#if $gameStore.result}
      <dl class="results-stats">
        <dt>WPM</dt>
        <dd>{$gameStore.result.wpm}</dd>
        <dt>Raw WPM</dt>
        <dd>{$gameStore.result.rawWpm}</dd>
        <dt>Accuracy</dt>
        <dd>{$gameStore.result.accuracy}%</dd>
        <dt>Correct Chars</dt>
        <dd>{$gameStore.result.correctChars} / {$gameStore.result.totalChars}</dd>
        <dt>Errors</dt>
        <dd>{$gameStore.result.errors}</dd>
      </dl>

      {#if $gameStore.wpmHistory.length > 0}
        <div class="results-chart">
          <WpmChart data={$gameStore.wpmHistory} label="WPM over time" />
        </div>
      {/if}
    {:else}
      <p>Calculating results...</p>
    {/if}

    <div class="results-actions">
      <button class="btn btn-primary" onclick={playAgain}>
        Play Again (Tab)
      </button>
      <button class="btn" onclick={goToMenu}>
        Menu (Esc)
      </button>
    </div>
  </div>
</div>
