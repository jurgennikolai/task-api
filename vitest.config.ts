import { defineConfig } from "vitest/config";

// Tests unitarios: rápidos, sin base de datos. Excluyen la carpeta de integración.
export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    exclude: ["tests/integration/**", "node_modules/**"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      // server.ts y el repositorio de PostgreSQL se prueban en los tests de integración.
      exclude: ["src/server.ts", "src/postgres-repository.ts"],
      reporter: ["text", "html"],
      // Si la cobertura baja de estos porcentajes, el comando falla (y el pipeline también).
      thresholds: { lines: 80, functions: 80, branches: 70, statements: 80 },
    },
  },
});
