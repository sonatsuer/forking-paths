import pluginVue from 'eslint-plugin-vue'
import vueTsEslintConfig from '@vue/eslint-config-typescript'

export default [
  {
    name: 'app/files-to-lint',
    files: ['**/*.{ts,mts,tsx,vue}'],
  },
  {
    name: 'app/files-to-ignore',
    ignores: ['**/dist/**', '**/dist-ssr/**', '**/coverage/**'],
  },
  ...pluginVue.configs['flat/recommended'],
  ...vueTsEslintConfig(),
  {
    name: 'app/rule-overrides',
    rules: {
      // Allow up to 3 attributes on a single-line element (e.g. <button class="x" @click="y">).
      // Multiline elements still get 1 attribute per line.
      'vue/max-attributes-per-line': ['warn', {
        singleline: { max: 3 },
        multiline:  { max: 1 },
      }],

      // Don't require a newline after the opening tag of single-line elements like
      // <button @click="fn">Label</button> — that's readable as-is.
      'vue/singleline-html-element-content-newline': 'off',

      // Allow the _-prefixed convention to suppress unused-vars warnings for
      // intentionally ignored callback parameters.
      '@typescript-eslint/no-unused-vars': ['error', {
        varsIgnorePattern: '^_',
        argsIgnorePattern: '^_',
      }],
    },
  },
]
