// ============================================================
// ESLint 設定（gts）
// ============================================================
import gts from 'gts';

/**
 * gts の推奨設定を使い、ビルド成果物だけを除外する。
 * public 配下のブラウザ用スクリプトには window/document を許可する。
 */
export default [
  { ignores: ['dist/**'] },
  ...gts,
  {
    files: ['public/**/*.js'],
    languageOptions: {
      globals: { window: 'readonly', document: 'readonly' },
    },
  },
];
