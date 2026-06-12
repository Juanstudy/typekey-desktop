<script lang="ts">
  import type { GameMode, TimeOption, WordCountOption } from "$lib/types";
  import { uiStore, gameStore, settingsStore } from "$stores/index";
  import { shuffleWords } from "$lib/wordlists";
  import { getRandomQuote, quoteToWords } from "$lib/quotes";
  import { playKeystroke, playComplete, setSoundEnabled } from "$lib/sounds";
  import WordDisplay from "./WordDisplay.svelte";

  const TIME_OPTIONS: TimeOption[] = [15, 30, 60, 120];
  const WORD_COUNT_OPTIONS: WordCountOption[] = [10, 25, 50, 100];

  let gameWords: import("$lib/types").Word[] = $derived(
    gameStore.engine?.getGameState().words ?? []
  );
  let currentWordIdx: number = $derived(
    gameStore.engine?.getGameState().currentWordIndex ?? 0
  );
  let totalWords: number = $derived(
    gameStore.engine?.getGameState().words.length ?? 0
  );
  let progress: number = $derived(
    totalWords > 0 ? Math.round((currentWordIdx / totalWords) * 100) : 0
  );

  function formatElapsed(totalSeconds: number): string {
    const mins = Math.floor(totalSeconds / 60);
    const secs = Math.floor(totalSeconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function initializeGame(): void {
    const mode: GameMode = settingsStore.mode;
    const wordCount = settingsStore.wordCount;
    const timeOpt = settingsStore.timeOption;

    let words: string[];
    if (mode === "quote") {
      const quote = getRandomQuote(settingsStore.language);
      if (quote) {
        words = quoteToWords(quote);
      } else {
        words = shuffleWords(wordCount);
      }
    } else {
      words = shuffleWords(wordCount);
    }

    const duration = mode === "time" ? timeOpt : 0;
    gameStore.startGame({ words, durationSeconds: duration });
    gameStore.setOnComplete(() => {
      uiStore.goResults();
    });
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.altKey || event.metaKey) return;

    if (event.key === "Escape") {
      gameStore.reset();
      uiStore.goMenu();
      event.preventDefault();
      return;
    }

    if (!gameStore.engine || gameStore.isComplete) return;

    if (event.key === "Backspace") {
      gameStore.handleBackspace();
      event.preventDefault();
    } else if (event.key === " ") {
      gameStore.typeCharacter(" ");
      playKeystroke();
      event.preventDefault();
    } else if (event.key.length === 1) {
      gameStore.typeCharacter(event.key);
      playKeystroke();
      event.preventDefault();
    }
  }

  function handleTimeDisplay(): string {
    if (settingsStore.mode === "time") {
      return `${gameStore.remainingSeconds}s`;
    }
    return formatElapsed(gameStore.elapsed);
  }

  // Sync sound enabled state from settings
  setSoundEnabled(settingsStore.soundEnabled);

  // Play completion sound when game finishes
  $effect(() => {
    if (gameStore.isComplete) {
      playComplete();
    }
  });

  initializeGame();
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="screen game-screen" role="main" aria-label="Typing game">
  <div class="game-header">
    <span>
      ⏱ <span class="game-stat-value">{handleTimeDisplay()}</span>
    </span>
    <span>
      WPM: <span class="game-stat-value">{$gameStore.liveWpm}</span>
    </span>
    <span>
      RAW: <span class="game-stat-value">{$gameStore.liveRawWpm}</span>
    </span>
    <span>
      Acc: <span class="game-stat-value">
        {$gameStore.errors === 0 && $gameStore.elapsed === 0
          ? 100
          : Math.round(
              (($gameStore.engine?.getGameState().correctChars ?? 0) /
                ($gameStore.engine?.getGameState().totalChars || 1)) *
                100
            )}
        %
      </span>
    </span>
    {#if settingsStore.mode !== "time"}
      <span>
        Progress: <span class="game-stat-value">{progress}%</span>
      </span>
    {/if}
  </div>

  {#if gameStore.engine}
    <WordDisplay words={gameWords} currentWordIndex={currentWordIdx} />
  {:else}
    <div class="empty-state">
      <p>Loading...</p>
    </div>
  {/if}

  <p class="game-footer">Esc: Menu</p>
</div>
