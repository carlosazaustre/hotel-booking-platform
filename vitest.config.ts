import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    coverage: {
      reporter: ["text", "json", "html"],
      exclude: ["src/core/_shared/mocks/**", "src/core/_shared/fixtures/**", "**/*.spec.ts", "**/index.ts", "docs/**"],
    },
  },
});
