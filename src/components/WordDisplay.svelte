<script lang="ts">
  import type { Word, Letter } from "$lib/types";

  interface Props {
    words: Word[];
    currentWordIndex: number;
    visibleLines?: number;
  }

  let { words, currentWordIndex, visibleLines = 3 }: Props = $props();

  function letterClass(state: Letter["state"]): string {
    switch (state) {
      case "correct":
        return "letter-correct";
      case "incorrect":
        return "letter-incorrect";
      case "extra":
        return "letter-extra";
      default:
        return "letter-untyped";
    }
  }

  function wordClass(index: number, word: Word): string {
    const classes: string[] = ["word"];
    if (index === currentWordIndex) {
      classes.push("word-current");
    } else if (word.isCompleted) {
      classes.push("word-completed");
    }
    return classes.join(" ");
  }

  let startIdx = $derived(Math.max(0, currentWordIndex - 1));
  let endIdx = $derived(Math.min(words.length, startIdx + visibleLines));
  let visibleWords = $derived(words.slice(startIdx, endIdx));
</script>

<div class="word-display" role="textbox" aria-label="Typing area">
  {#each visibleWords as word, i (startIdx + i)}
    <span class={wordClass(startIdx + i, word)}>
      {#each word.letters as letter}
        <span class={letterClass(letter.state)}>{letter.char}</span>
      {/each}
    </span>
    <span> </span>
  {/each}
</div>
