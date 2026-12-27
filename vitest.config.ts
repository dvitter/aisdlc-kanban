import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    include: ["docs/tests/unit/**/*.test.{ts,tsx}"],
    setupFiles: ["docs/tests/unit/setup.ts"],
    coverage: {
      include: ["src/web/**/*.{ts,tsx}"],
      exclude: ["src/web/main.tsx", "src/web/zodSetup.ts"],
      thresholds: { statements: 80, branches: 80, functions: 80, lines: 80 },
    },
  },
});
