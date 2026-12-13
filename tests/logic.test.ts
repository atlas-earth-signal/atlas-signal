// ============================================================
// 画面ロジックの検証
// パス・検索・クリック・テーマ・ルート判定の純粋な関数を守る。
// ============================================================
import { describe, expect, it } from 'vitest';
import {
  coverageLabel,
  isPlainLeftClick,
  kindMatchesSearch,
  matchesSearch,
  normalizePath,
  normalizeSearchText,
  resolveInitialTheme,
  routeForPath,
  titleForRoute,
} from '../src/App';

describe('パス正規化', () => {
  it('末尾スラッシュを取り除く', () => {
    expect(normalizePath('/about/')).toBe('/about');
    expect(normalizePath('/about///')).toBe('/about');
    expect(normalizePath('/')).toBe('/');
    expect(normalizePath('')).toBe('/');
  });

  it('パーセントエンコードを復号し、不正な列はそのまま返す', () => {
    expect(normalizePath('/%65arthquake')).toBe('/earthquake');
    expect(normalizePath('/%E0%A4%A')).toBe('/%E0%A4%A');
  });
});

describe('検索の正規化', () => {
  it('全角・大文字・前後の空白を吸収する', () => {
    expect(normalizeSearchText('  ＰＭ２．５ ')).toBe('pm2.5');
    expect(matchesSearch('ｐｍ2.5', ['大気環境（PM2.5）'])).toBe(true);
    expect(matchesSearch('DMDSS', ['緊急地震速報', 'DMDSS（dmdata.jp）'])).toBe(true);
    expect(matchesSearch('  ', ['地震情報'])).toBe(true);
    expect(matchesSearch('津波', ['地震情報'])).toBe(false);
  });

  it('種別は英字IDでも検索できる', () => {
    const eew = {
      id: 'eew',
      name: '緊急地震速報',
      description: '強い揺れが到達する前に知らせる速報。',
      source: 'DMDSS（dmdata.jp）',
      coverage: { atlas: 'full', global: 'none', bosai: 'full', clients: 'full' },
    } as const;
    expect(kindMatchesSearch(eew, 'eew')).toBe(true);
    expect(kindMatchesSearch(eew, 'ＥＥＷ')).toBe(true);
    expect(kindMatchesSearch(eew, '津波')).toBe(false);
  });
});

describe('リンクのクリック判定', () => {
  const plain = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false };

  it('通常の左クリックだけをSPA遷移にする', () => {
    expect(isPlainLeftClick(plain)).toBe(true);
    expect(isPlainLeftClick({ ...plain, button: 1 })).toBe(false);
    expect(isPlainLeftClick({ ...plain, metaKey: true })).toBe(false);
    expect(isPlainLeftClick({ ...plain, ctrlKey: true })).toBe(false);
    expect(isPlainLeftClick({ ...plain, shiftKey: true })).toBe(false);
    expect(isPlainLeftClick({ ...plain, altKey: true })).toBe(false);
  });
});

describe('テーマ判定', () => {
  it('保存済みの選択を優先し、不正値はOS設定に従う', () => {
    expect(resolveInitialTheme('dark', false)).toBe('dark');
    expect(resolveInitialTheme('light', true)).toBe('light');
    expect(resolveInitialTheme(null, true)).toBe('dark');
    expect(resolveInitialTheme('invalid', false)).toBe('light');
  });
});

describe('対応状況ラベル', () => {
  it('全状態に読み取れるラベルがある', () => {
    expect(coverageLabel('full')).toBe('対応');
    expect(coverageLabel('foreign-quake-only')).toBe('国外地震のみ');
    expect(coverageLabel('none')).toBe('対応なし');
  });
});

describe('ルート判定とタイトル', () => {
  it('固定ページ・詳細ページ・404を振り分ける', () => {
    expect(routeForPath('/').name).toBe('home');
    expect(routeForPath('/architecture').name).toBe('architecture');
    expect(routeForPath('/services').name).toBe('services');
    expect(routeForPath('/services/bosai').name).toBe('service');
    expect(routeForPath('/kinds').name).toBe('kinds');
    expect(routeForPath('/about').name).toBe('about');
    expect(routeForPath('/earthquake').name).toBe('kind');
    expect(routeForPath('/no-such-page').name).toBe('not-found');
    expect(routeForPath('/services/no-such-service').name).toBe('not-found');
    expect(routeForPath('/services/bosai/extra').name).toBe('not-found');
  });

  it('未知の提供面IDでも404タイトルになる', () => {
    expect(titleForRoute(routeForPath('/services/no-such-service'))).toBe(
      'ページが見つかりません | ATLAS Signal',
    );
    expect(titleForRoute(routeForPath('/'))).toContain('ATLAS Signal');
    expect(titleForRoute(routeForPath('/services/bosai'))).toBe('bosai | ATLAS Signal');
    expect(titleForRoute(routeForPath('/earthquake'))).toBe('地震情報 | ATLAS Signal');
  });
});
