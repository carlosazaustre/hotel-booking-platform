import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html", "lcov"],
      exclude: [
        "src/**/*.test.ts",
        "src/**/*.spec.ts",
        "src/**/*.d.ts",
        "src/**/*.config.ts",
        "src/**/*.config.js",
        "src/**/*.error.ts",
        "docs",
        "dist",
        "node_modules",
        "src/index.ts",
      ],
    },
  },
});
