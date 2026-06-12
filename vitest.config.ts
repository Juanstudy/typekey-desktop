import { defineConfig } from "vitest/config";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { resolve } from "path";

export default defineConfig({
  plugins: [
    svelte({ hot: false }),
  ],
  resolve: {
    alias: {
      "$lib": resolve(__dirname, "src/lib"),
      "$engine": resolve(__dirname, "src/engine"),
      "$stores": resolve(__dirname, "src/stores"),
      "$components": resolve(__dirname, "src/components"),
    },
    conditions: ["browser"],
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.vitest.ts"],
    globals: true,
    setupFiles: ["./src/test-setup.ts"],
  },
});
