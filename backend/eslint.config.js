import parser from '@typescript-eslint/parser';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  { ignores: ['dist/**', 'coverage/**'] },
  {
    files: ['**/*.ts'],
    languageOptions: { parser },
    rules: {
      'no-debugger': 'error',
      'no-duplicate-imports': 'error',
      'prefer-const': 'error',
    },
  },
  {
    files: ['**/*.mjs', '**/*.js'],
    rules: {
      'no-debugger': 'error',
      'no-duplicate-imports': 'error',
      'prefer-const': 'error',
    },
  },
]);
