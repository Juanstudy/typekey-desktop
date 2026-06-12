<script lang="ts">
  import type { ScreenName } from "$lib/types";
  import { uiStore } from "$stores/ui";

  // Placeholder screens — implemented in Phase 4
  function MenuPlaceholder() { return "Menu Screen"; }
  function GamePlaceholder() { return "Game Screen"; }
  function ResultsPlaceholder() { return "Results Screen"; }
  function HistoryPlaceholder() { return "History Screen"; }
  function HistoryDetailPlaceholder() { return "History Detail Screen"; }
  function SettingsPlaceholder() { return "Settings Screen"; }
</script>

{#if $uiStore.currentScreen === "menu"}
  <p>{MenuPlaceholder()}</p>
{:else if $uiStore.currentScreen === "game"}
  <p>{GamePlaceholder()}</p>
{:else if $uiStore.currentScreen === "results"}
  <p>{ResultsPlaceholder()}</p>
{:else if $uiStore.currentScreen === "history"}
  <p>{HistoryPlaceholder()}</p>
{:else if $uiStore.currentScreen === "history-detail"}
  <p>{HistoryDetailPlaceholder()}</p>
{:else}
  <p>{SettingsPlaceholder()}</p>
{/if}
