import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { resolve } from "path";

export default defineConfig({
  plugins: [svelte()],
  resolve: {
    alias: {
      "$lib": resolve(__dirname, "src/lib"),
      "$engine": resolve(__dirname, "src/engine"),
      "$stores": resolve(__dirname, "src/stores"),
      "$components": resolve(__dirname, "src/components"),
    },
  },
  server: {
    port: 1420,
    strictPort: true,
  },
  build: {
    target: "esnext",
    outDir: "dist",
    emptyOutDir: true,
  },
});
