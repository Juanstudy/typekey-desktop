<script lang="ts">
  import Router from "./Router.svelte";
  import { createAnnouncer } from "$lib/a11y";

  // Create screen reader announcer
  const announcer = createAnnouncer();
  document.body.appendChild(announcer);
</script>

<Router />
