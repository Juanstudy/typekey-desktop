<script lang="ts">
  import { uiStore } from "$stores/index";
  import Menu from "./Menu.svelte";
  import Game from "./Game.svelte";
  import Results from "./Results.svelte";
  import History from "./History.svelte";
  import HistoryDetail from "./HistoryDetail.svelte";
  import Settings from "./Settings.svelte";
</script>

{#if $uiStore.currentScreen === "menu"}
  <Menu />
{:else if $uiStore.currentScreen === "game"}
  <Game />
{:else if $uiStore.currentScreen === "results"}
  <Results />
{:else if $uiStore.currentScreen === "history"}
  <History />
{:else if $uiStore.currentScreen === "history-detail"}
  <HistoryDetail />
{:else if $uiStore.currentScreen === "settings"}
  <Settings />
{/if}
