import js from '@eslint/js'
import ts from 'typescript-eslint'
import stylistic from '@stylistic/eslint-plugin'
import globals from 'globals'

export default ts.config(
  {
    ignores: [
      'dist/**',
      'build/**',
      'node_modules/**',
      '*.tsbuildinfo',
      'coverage/**',
    ],
  },
  js.configs.recommended,
  ...ts.configs.recommended,
  {
    files: ['**/*.{js,mjs,cjs,ts}'],
    plugins: {
      '@stylistic': stylistic,
    },
    languageOptions: {
      parser: ts.parser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      // 1. Indent: exactly 2 spaces
      '@stylistic/indent': ['error', 2, { SwitchCase: 1 }],

      // 2. Semicolons: never
      '@stylistic/semi': ['error', 'never'],

      // 3. Quotes: single quotes for JS/TS
      '@stylistic/quotes': ['error', 'single', { avoidEscape: true }],

      // 4. Control structures: always wrap in braces
      curly: ['error', 'all'],

      // 5. Vertical spacing: blank line around control structures and vars
      '@stylistic/padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: '*', next: ['const', 'let', 'var'] },
        { blankLine: 'always', prev: ['const', 'let', 'var'], next: '*' },
        {
          blankLine: 'any',
          prev: ['const', 'let', 'var'],
          next: ['const', 'let', 'var'],
        },
        {
          blankLine: 'always',
          prev: '*',
          next: ['if', 'for', 'while', 'switch', 'try', 'do'],
        },
        {
          blankLine: 'always',
          prev: ['if', 'for', 'while', 'switch', 'try', 'do'],
          next: '*',
        },
        { blankLine: 'any', prev: 'case', next: 'case' },
        { blankLine: 'any', prev: 'case', next: 'default' },
      ],

      // 6. Inline objects: spacing inside braces
      '@stylistic/object-curly-spacing': ['error', 'always'],

      // 7. Parentheses: no spaces inside parentheses
      '@stylistic/space-in-parens': ['error', 'never'],

      // 8. Brackets: no spaces inside array literals or computed properties
      '@stylistic/array-bracket-spacing': ['error', 'never'],
      '@stylistic/computed-property-spacing': ['error', 'never'],

      // 9. Blocks & keywords: space before opening brace and around keywords
      '@stylistic/space-before-blocks': ['error', 'always'],
      '@stylistic/keyword-spacing': ['error', { before: true, after: true }],

      // 10. End of file: single blank line
      '@stylistic/eol-last': ['error', 'always'],

      // 11. Functions with > 2 parameters should use an object
      'max-params': ['warn', 2],

      // 12. Max column: limit code to 80 columns
      '@stylistic/max-len': [
        'warn',
        {
          code: 80,
          tabWidth: 2,
          ignoreUrls: true,
          ignoreStrings: true,
          ignoreTemplateLiterals: true,
          ignoreRegExpLiterals: true,
        },
      ],

      // TypeScript adjustments
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['**/*.cjs'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  {
    files: ['**/*.d.ts'],
    rules: {
      'max-params': 'off',
    },
  },
)
