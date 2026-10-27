import js from '@eslint/js';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default [
  // 1. Core JavaScript recommended configurations
  js.configs.recommended,

  // 2. Your Existing Base/Global Rules configuration block
  {
    files: ['**/*.{js,jsx,mjs,cjs,ts,tsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    // Add your existing rules here...
    rules: {
      'no-unused-vars': 'warn',
      'no-console': 'off',
    }
  },

  // 3. ADDING THE NEW REACT & REACT HOOKS RULE SET HERE:
  {
    files: ['**/*.{jsx,tsx}'],
    plugins: {
      'react': react,
      'react-hooks': reactHooks,
    },
    rules: {
      // Pull in all the recommended React hooks rules automatically
      ...reactHooks.configs.recommended.rules,
      
      // Pull in recommended React syntax rules
      ...react.configs.recommended.rules,

      // You can add or override specific rules here manually if needed:
      'react-hooks/rules-of-hooks': 'error', // Checks rules of Hooks
      'react-hooks/exhaustive-deps': 'warn',  // Checks effect dependencies
      'react/react-in-jsx-scope': 'off',      // Not needed in modern React/Vite setups
    },
    settings: {
      react: {
        version: 'detect', // Automatically detects your React version
      },
    },
  }
];
