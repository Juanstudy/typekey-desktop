<script lang="ts">
  import { uiStore, historyStore, settingsStore } from "$stores/index";
  import type { StoredSession, TimeOption, WordCountOption } from "$lib/types";

  const TIME_OPTIONS: TimeOption[] = [15, 30, 60, 120];
  const WORD_COUNT_OPTIONS: WordCountOption[] = [10, 25, 50, 100];

  let session: StoredSession | null = $derived($historyStore.selectedSession);

  function formatDate(iso: string): string {
    return iso.slice(0, 10);
  }

  function formatModeOption(s: StoredSession): string {
    if (s.mode === "time" && s.timeOption !== null) {
      return `time ${s.timeOption}s`;
    }
    if (s.mode === "words" && s.wordCount !== null) {
      return `words ${s.wordCount}`;
    }
    if (s.mode === "quote" && s.quoteSource) {
      return s.quoteSource;
    }
    return s.mode;
  }

  function goBack(): void {
    uiStore.goHistory();
  }

  function rerunSession(): void {
    if (!session) return;
    settingsStore.setMode(session.mode);
    if (session.mode === "time" && session.timeOption !== null) {
      const idx = TIME_OPTIONS.indexOf(session.timeOption as TimeOption);
      if (idx >= 0) settingsStore.setTimeOption(session.timeOption as TimeOption);
    } else if (session.mode === "words" && session.wordCount !== null) {
      const idx = WORD_COUNT_OPTIONS.indexOf(session.wordCount as WordCountOption);
      if (idx >= 0) settingsStore.setWordCount(session.wordCount as WordCountOption);
    }
    uiStore.goGame();
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.altKey || event.metaKey) return;

    if (event.key === "Escape") {
      goBack();
      event.preventDefault();
    } else if (event.key === "Tab") {
      rerunSession();
      event.preventDefault();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="screen detail-screen" role="main" aria-label="Session detail">
  <div class="detail-container">
    {#if session}
      <h2 class="detail-title">Session #{session.id}</h2>
      <p class="detail-meta">
        {formatDate(session.timestamp)} · {formatModeOption(session)} · {session.durationSeconds}s
      </p>

      <dl class="detail-stats">
        <dt>WPM</dt>
        <dd>{Math.round(session.wpm)}</dd>
        <dt>Raw WPM</dt>
        <dd>{Math.round(session.rawWpm)}</dd>
        <dt>Accuracy</dt>
        <dd>{session.accuracy}%</dd>
        <dt>Correct Chars</dt>
        <dd>{session.correctChars} / {session.totalChars}</dd>
        <dt>Errors</dt>
        <dd>{session.errors}</dd>
      </dl>

      {#if session.mode === "quote" && session.quoteText && session.quoteSource}
        <div class="results-quote">
          <p>"{session.quoteText}"</p>
          <p>— {session.quoteSource}</p>
        </div>
      {/if}

      <div class="detail-actions">
        <button class="btn btn-primary" onclick={rerunSession}>
          Re-run (Tab)
        </button>
        <button class="btn" onclick={goBack}>
          Back (Esc)
        </button>
      </div>
    {:else}
      <div class="empty-state">
        <p>Session not found.</p>
      </div>
      <button class="btn" onclick={goBack}>Back (Esc)</button>
    {/if}
  </div>
</div>
