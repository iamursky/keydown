import globals from "globals";

import { config as baseConfig } from "./base.mjs";

/**
 * ESLint config for Node.js scripts and backend apps.
 *
 * @type {import("eslint").Linter.Config[]}
 */
export const nodeConfig = [
  ...baseConfig,
  {
    languageOptions: {
      globals: { ...globals.node },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
];
