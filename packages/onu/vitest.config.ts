import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [react()],
  // `@javaabu/i18n` may be a `link:` to a local checkout, which has its own React: use this one.
  resolve: { dedupe: ["react", "react-dom"] },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}", "test/**/*.test.{ts,tsx}"],
    css: false,
    // axe scans and chart rendering are slow on shared CI runners.
    testTimeout: 15_000,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.{ts,tsx}", "src/**/index.ts", "src/**/types.ts"],
      reporter: ["text", "lcov", "json-summary"],
      thresholds: {
        lines: 90,
        statements: 90,
        functions: 90,
        branches: 85,
        "src/thaana/**": { lines: 100, statements: 100, functions: 100, branches: 100 },
        "src/ui/**": { lines: 70, statements: 70, functions: 70, branches: 70 },
      },
    },
  },
})
