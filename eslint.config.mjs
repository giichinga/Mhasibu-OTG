import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'node_modules', 'preview/bundle.js', 'preview/shots'] },
  ...tseslint.configs.recommended,
  {
    rules: {
      // The complexity lint you asked for: no function above 5.
      complexity: ['error', 5],
      'max-lines-per-function': ['warn', { max: 40, skipBlankLines: true, skipComments: true }],
      'max-params': ['warn', 4],
    },
  },
  {
    // Fixture and test files hold long data tables, so only line-length style is relaxed.
    files: ['src/**/*.test.ts', 'src/__fixtures__/**'],
    rules: { 'max-lines-per-function': 'off', 'max-params': 'off' },
  },
);
