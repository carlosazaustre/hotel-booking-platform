import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    coverage: {
      reporter: ["text", "json", "html"],
      exclude: [
        "**/*.spec.ts",
        "**/index.ts",
        "docs/**",
        "dist/**",
        "node_modules/**",
        "src/_shared/mocks/**",
        "src/_shared/fixtures/**",
        "**/*.error.ts",
      ],
    },
  },
});
