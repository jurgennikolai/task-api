import { defineConfig } from "vitest/config";

// Tests de integración: usan un PostgreSQL real (variable DATABASE_URL).
export default defineConfig({
  test: {
    include: ["tests/integration/**/*.test.ts"],
    // Todos los archivos comparten la misma base de datos: que corran uno tras otro.
    fileParallelism: false,
  },
});
