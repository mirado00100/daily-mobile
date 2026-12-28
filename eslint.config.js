const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

const RAW_COLOUR = '/^(#[0-9a-fA-F]{3,8}|(rgb|hsl)a?\\(.*)$/';
const message = 'Visual identity belongs in src/theme: use a token instead.';

module.exports = defineConfig([
  globalIgnores(['dist/*', '.expo/*']),
  expoConfig,
  prettierConfig,
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/theme/**', '**/__tests__/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: `Literal[value=${RAW_COLOUR}]`, message },
        { selector: 'Property[key.name="fontFamily"] > Literal', message },
        { selector: 'Property[key.name="fontSize"] > Literal', message },
        { selector: 'Property[key.name=/[cC]olor$/] > Literal', message },
        {
          selector:
            'JSXAttribute[name.name=/^(color|fill|stroke|stopColor)$/] > Literal[value!=/^(none$|url)/]',
          message,
        },
      ],
    },
  },
]);
