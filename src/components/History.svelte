<script lang="ts">
  import { uiStore, historyStore } from "$stores/index";
  import type { StoredSession } from "$lib/types";

  function formatModeOption(session: StoredSession): string {
    if (session.mode === "time" && session.timeOption !== null) {
      return `time ${session.timeOption}s`;
    }
    if (session.mode === "words" && session.wordCount !== null) {
      return `words ${session.wordCount}`;
    }
    if (session.mode === "quote" && session.quoteSource) {
      return session.quoteSource;
    }
    return session.mode;
  }

  function formatDate(iso: string): string {
    return iso.slice(0, 10);
  }

  function goBack(): void {
    uiStore.goMenu();
  }

  function viewDetail(): void {
    const session = $historyStore.sessions[$historyStore.selectedIndex] ?? null;
    if (session) {
      historyStore.setSelectedSession(session);
      uiStore.goHistoryDetail();
    }
  }

  async function loadHistory(): Promise<void> {
    try {
      const { createDbAdapter } = await import("$lib/db");
      const { default: Database } = await import("@tauri-apps/plugin-sql");
      const db = await Database.load("sqlite:typekey.db");
      const adapter = createDbAdapter(db);
      const sessions = await adapter.getSessions();
      const aggregates = await adapter.getAggregates();
      historyStore.setSessions(sessions);
      historyStore.setAggregates(aggregates);
    } catch {
      // DB not available
    }
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.altKey || event.metaKey) return;

    switch (event.key) {
      case "Escape":
        goBack();
        event.preventDefault();
        break;
      case "ArrowUp":
        historyStore.selectIndex(Math.max(0, $historyStore.selectedIndex - 1));
        event.preventDefault();
        break;
      case "ArrowDown":
        historyStore.selectIndex(
          Math.min($historyStore.sessions.length - 1, $historyStore.selectedIndex + 1)
        );
        event.preventDefault();
        break;
      case "ArrowLeft":
        historyStore.previousPage();
        event.preventDefault();
        break;
      case "ArrowRight":
        historyStore.nextPage();
        event.preventDefault();
        break;
      case "Enter":
        viewDetail();
        event.preventDefault();
        break;
    }
  }

  loadHistory();
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="screen history-screen" role="main" aria-label="Session history">
  <div class="history-container">
    <h2 class="history-title">History</h2>

    {#if $historyStore.aggregates}
      <div class="history-aggregates">
        {#if $historyStore.aggregates.time.sessions > 0}
          <div>
            <span class="stat-label">Time Best:</span>
            <span class="stat-value">{$historyStore.aggregates.time.bestWpm} WPM</span>
          </div>
        {/if}
        {#if $historyStore.aggregates.words.sessions > 0}
          <div>
            <span class="stat-label">Words Best:</span>
            <span class="stat-value">{$historyStore.aggregates.words.bestWpm} WPM</span>
          </div>
        {/if}
        {#if $historyStore.aggregates.quote.sessions > 0}
          <div>
            <span class="stat-label">Quotes Best:</span>
            <span class="stat-value">{$historyStore.aggregates.quote.bestWpm} WPM</span>
          </div>
        {/if}
        <div>
          <span class="stat-label">Total:</span>
          <span class="stat-value">{$historyStore.aggregates.totalSessions} sessions</span>
        </div>
        <div>
          <span class="stat-label">Best:</span>
          <span class="stat-value">{$historyStore.aggregates.bestWpm} WPM</span>
        </div>
      </div>
    {/if}

    {#if $historyStore.sessions.length === 0}
      <div class="empty-state">
        <p>No sessions yet.</p>
        <p>Complete a typing test to see your history here.</p>
      </div>
    {:else}
      <ul class="session-list" role="listbox" aria-label="Session history">
        {#each $historyStore.sessions as session, i}
          <li
            class="session-row"
            role="option"
            aria-selected={i === $historyStore.selectedIndex}
            data-selected={i === $historyStore.selectedIndex}
            onclick={() => {
              historyStore.selectIndex(i);
              viewDetail();
            }}
          >
            <span>#{session.id} {Math.round(session.wpm)} WPM</span>
            <span>{formatModeOption(session)} {formatDate(session.timestamp)}</span>
          </li>
        {/each}
      </ul>

      <p class="history-pagination">
        Page {$historyStore.page}/{$historyStore.totalPages}
      </p>
    {/if}

    <p class="history-footer">
      ↑↓ Select · ← → Page · Enter View · Esc Menu
    </p>
  </div>
</div>
