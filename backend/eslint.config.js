'use strict';

const js = require('@eslint/js');
const globals = require('globals');

// Static safety net for the Express backend: catches undefined identifiers,
// dead variables and other recommended-rule mistakes that tests only reach
// when the broken branch executes.
module.exports = [
  { ignores: ['node_modules/**', 'coverage/**'] },
  js.configs.recommended,
  {
    files: ['**/*.js', '**/*.cjs', '**/*.mjs'],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'commonjs',
      globals: { ...globals.node },
    },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['error', {
        args: 'after-used',
        argsIgnorePattern: '^_',
        caughtErrors: 'none',
        ignoreRestSiblings: true,
      }],
      // Mongoose 9 guards: pre hooks get no next(), the new option gives way to
      // returnDocument, and array (pipeline) updates need updatePipeline.
      'no-restricted-syntax': [
        'error',
        {
          selector: "CallExpression[callee.property.name='pre'] > :function[params.length>0]",
          message: 'Mongoose 9 calls pre hooks without next(). Declare the hook without parameters; return, throw or use an async function instead.',
        },
        {
          selector: "CallExpression[callee.property.name=/^(findOneAndUpdate|findByIdAndUpdate|findOneAndReplace)$/] > ObjectExpression:nth-child(3) > Property:matches([key.name='new'], [key.value='new'])",
          message: "Use returnDocument: 'after' (or 'before') instead of the deprecated new option.",
        },
        {
          selector: "CallExpression[callee.property.name=/^(updateOne|updateMany|findOneAndUpdate|findByIdAndUpdate)$/][arguments.1.type='ArrayExpression']:not(:has(Property[key.name='updatePipeline'][value.value=true]))",
          message: 'Mongoose 9 refuses an array (pipeline) update unless the options include updatePipeline: true.',
        },
      ],
    },
  },
  {
    files: ['**/*.mjs'],
    languageOptions: { sourceType: 'module' },
  },
  {
    files: ['tests/**/*.js'],
    languageOptions: { globals: { ...globals.node, ...globals.jest } },
  },
];
