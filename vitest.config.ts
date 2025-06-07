import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@/shared": path.resolve(__dirname, "packages/core/src/_shared"),
      "@/auth": path.resolve(__dirname, "packages/core/src/auth"),
      "@/users": path.resolve(__dirname, "packages/core/src/users"),
      "@/rooms": path.resolve(__dirname, "packages/core/src/rooms"),
      "@/bookings": path.resolve(__dirname, "packages/core/src/bookings"),
      "@/payments": path.resolve(__dirname, "packages/core/src/payments"),
      "@/test": path.resolve(__dirname, "packages/core/src/__tests__"),
    },
  },
  test: {
    globals: true,
    environment: "node",
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html", "lcov"],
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
