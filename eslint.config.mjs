import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'dist',
      'coverage',
      'node_modules',
      'preview/bundle.js',
      'preview/shots',
    ],
  },
  ...tseslint.configs.recommended,
  {
    rules: {
      complexity: 'off',
    },
  },
  {
    // Fixture and test files hold long data tables, so only line-length style is relaxed.
    files: ['src/**/*.test.ts', 'src/__fixtures__/**'],
    rules: {'max-lines-per-function': 'off', 'max-params': 'off'},
  },
);
