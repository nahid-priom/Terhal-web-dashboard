import antfu from '@antfu/eslint-config';
import nextPlugin from '@next/eslint-plugin-next';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import tailwind from 'eslint-plugin-tailwindcss';

export default antfu(
  {
    files: ['**/*.{js,jsx,ts,tsx}'],

    react: true,
    typescript: true,

    lessOpinionated: true,
    isInEditor: false,
    stylistic: false,

    formatters: {
      css: true,
    },

    ignores: [
      'node_modules/**',
      '.next/**',
      'dist/**',
      'build/**',
      'migrations/**/*',
      'next-env.d.ts',
    ],
  },

  // Tailwind (Flat Config compatible)
  ...tailwind.configs['flat/recommended'],

  // JSX A11y
  jsxA11y.flatConfigs.recommended,

  // Next.js rules
  {
    plugins: {
      '@next/next': nextPlugin,
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
    },
  },

  // Import sorting
  {
    plugins: {
      'simple-import-sort': simpleImportSort,
    },
    rules: {
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',
    },
  },

  // Overrides / conflicts cleanup
  {
    rules: {
      'import/order': 'off',
      'sort-imports': 'off',
      'react/prefer-destructuring-assignment': 'off',
      'node/prefer-global/process': 'off',
    },
  }
);
