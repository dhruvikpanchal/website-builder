import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      // disable unused variables errors
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': 'off',

      // allow console.log
      'no-console': 'off',

      // allow any type
      '@typescript-eslint/no-explicit-any': 'off',

      // allow empty functions
      '@typescript-eslint/no-empty-function': 'off',

      // allow ts ignore
      '@typescript-eslint/ban-ts-comment': 'off',

      // disable react refresh warning
      'react-refresh/only-export-components': 'off',

      // allow constant conditions
      'no-constant-condition': 'off',

      // disable react hooks dependency warning if needed
      'react-hooks/exhaustive-deps': 'off',
    },
  },
]);
