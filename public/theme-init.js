// ============================================================
// テーマ初期化
// 本体スクリプトより前に読み込み、保存済みの選択かOS設定で
// data-theme を決めて、描画時のテーマのちらつきを防ぐ。
// CSP（script-src 'self'）に合わせ、インラインではなく
// 同一オリジンの外部ファイルとして配信する。
// ============================================================
(() => {
  let saved = null;
  try {
    saved = window.localStorage.getItem('atlas-signal-theme');
  } catch {
    saved = null;
  }
  const theme =
    saved === 'light' || saved === 'dark'
      ? saved
      : window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
  document.documentElement.dataset.theme = theme;
})();
