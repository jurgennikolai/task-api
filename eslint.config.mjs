// ESLint revisa el código en busca de errores y malas prácticas, sin ejecutarlo.
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import globals from "globals";

export default tseslint.config(
  { ignores: ["dist/", "coverage/", "node_modules/", "bundle/"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: globals.node },
    rules: {
      // Variables sin usar = error, salvo las que empiezan con "_" (convención para "no la uso a propósito").
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      eqeqeq: "error", // obliga a usar === en lugar de ==
    },
  },
);
