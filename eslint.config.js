import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    // 路由檔與 shadcn ui 本來就會在同一檔案匯出 Route／variants 與元件，
    // 此規則只影響 dev 熱更新，不影響 production。
    files: ['src/routes/**', 'src/components/ui/**'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  {
    // 解析引擎是從舊版逐行照搬的 regex／全形空白比對（LIS 報告含全形空白），
    // 為避免動到解析行為，不為此改寫。
    files: ['src/lib/*-engine.ts', 'src/lib/drugs-search.ts', 'src/routes/lab.tsx'],
    rules: { 'no-useless-escape': 'off', 'no-irregular-whitespace': 'off' },
  },
])
