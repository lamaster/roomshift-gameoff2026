import tseslint from 'typescript-eslint';
export default [
  {
    files: ['src/**/*.ts', 'art/**/*.ts'],
    languageOptions: { parser: tseslint.parser, parserOptions: { ecmaVersion: 2022, sourceType: 'module' } },
    rules: {
      'no-unreachable': 'error',
      'no-duplicate-case': 'error',
      'no-func-assign': 'error',
      'no-constant-binary-expression': 'error',
      'valid-typeof': 'error',
      'no-unsafe-finally': 'error',
      'no-dupe-keys': 'error',
      'no-cond-assign': 'error',
      'no-debugger': 'error',
      'no-async-promise-executor': 'error'
    }
  }
];
