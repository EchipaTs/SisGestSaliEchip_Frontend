// @ts-check
// Configurare ESLint conform paginii „Coding style frontend” din Confluence:
// @typescript-eslint/recommended + reguli de denumire + interzicerea tipului any.
// Formatarea (spații, ghilimele, punct și virgulă) este lăsată în seama Prettier.
const eslint = require('@eslint/js');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const prettier = require('eslint-config-prettier');

module.exports = tseslint.config(
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommended,
      ...tseslint.configs.stylistic,
      ...angular.configs.tsRecommended,
      prettier,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
      // Tipizare strictă: tipul any este interzis.
      '@typescript-eslint/no-explicit-any': 'error',
      // Convenții de denumire din pagina de coding style.
      '@typescript-eslint/naming-convention': [
        'error',
        // Funcții, metode, parametri, proprietăți: camelCase.
        { selector: 'default', format: ['camelCase'], leadingUnderscore: 'allow' },
        // Variabile: camelCase; constantele globale: UPPER_SNAKE_CASE.
        { selector: 'variable', format: ['camelCase', 'UPPER_CASE'] },
        // Clase, tipuri, enum-uri: PascalCase.
        { selector: 'typeLike', format: ['PascalCase'] },
        // Interfețe: PascalCase fără prefixul I (IUserProfile este neconform).
        {
          selector: 'interface',
          format: ['PascalCase'],
          custom: { regex: '^I[A-Z]', match: false },
        },
        // Cheile obiectelor pot urma formatul JSON al backend-ului sau al header-elor HTTP.
        { selector: 'objectLiteralProperty', format: null },
        { selector: 'enumMember', format: ['PascalCase', 'UPPER_CASE'] },
      ],
    },
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
    rules: {},
  },
);
