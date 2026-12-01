import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    coverage: {
      provider: "v8",
      // Lo que se prueba sin servidor: la lógica pura de seguridad y formato.
      include: ["src/lib/security/**", "src/lib/format.ts"],
      reporter: ["text", "json-summary", "html"],
      reportsDirectory: "coverage",
      // Umbral del quality gate (docs/calidad/plan_sqa.md).
      thresholds: { lines: 90, functions: 90, branches: 80, statements: 90 },
    },
  },
});
