import js from "@eslint/js";
import { globalIgnores } from "eslint/config";
import eslintConfigPrettier from "eslint-config-prettier";
import eslintPluginPrettierRecommended from "eslint-plugin-prettier/recommended";
import onlyWarn from "eslint-plugin-only-warn";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import turboPlugin from "eslint-plugin-turbo";
import tseslint from "typescript-eslint";

const commonRules = [
  eslintPluginPrettierRecommended,
  eslintConfigPrettier,
  {
    plugins: { turbo: turboPlugin },
    rules: { "turbo/no-undeclared-env-vars": "warn" },
  },
  {
    plugins: { "simple-import-sort": simpleImportSort },
    rules: {
      "simple-import-sort/imports": [
        "error",
        {
          groups: [["^\\u0000"], ["^.*\\u0000$"], ["^\\w", "^@(?!/)"], ["^@/"], ["^\\."]],
        },
      ],
      "simple-import-sort/exports": "error",
    },
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      /* no-undef flags TS-only globals like RequestInit / BodyInit that
       * live in lib.dom.d.ts and have no runtime equivalent. The
       * TypeScript compiler already enforces "undefined identifier"
       * checks more accurately, so typescript-eslint recommends disabling
       * no-undef for TS files. */
      "no-undef": "off",
      "@typescript-eslint/naming-convention": [
        "error",
        { selector: "interface", format: ["PascalCase"], prefix: ["I"] },
        { selector: "typeAlias", format: ["PascalCase"], prefix: ["T"] },
      ],
    },
  },
  { plugins: { onlyWarn } },
  globalIgnores(["dist/**", "build/**", "node_modules/**"]),
];

/**
 * Shared ESLint base — TypeScript + Prettier + import sort + naming
 * convention rules common to every package in this repo.
 *
 * @type {import("eslint").Linter.Config[]}
 */
export const config = [js.configs.recommended, ...tseslint.configs.recommended, ...commonRules];
