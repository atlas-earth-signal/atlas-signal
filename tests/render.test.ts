// ============================================================
// 主要ページの描画検証
// window を最小限スタブしてサーバー描画し、各ページが
// 掲載データを欠かさず表示することを守る。
// ============================================================
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { KINDS, MASTER_DATASETS, SERVICES } from '../src/data/site-data';

/** 指定パスでアプリ全体を描画し、HTML文字列を返す。 */
function render(path: string): string {
  vi.stubGlobal('window', {
    location: { pathname: path },
    localStorage: {
      getItem: () => null,
      setItem: () => undefined,
    },
    matchMedia: () => ({
      matches: false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }),
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    history: { pushState: () => undefined },
    dispatchEvent: () => true,
    scrollTo: () => undefined,
  });
  // ------------------
  // 動的テキストの区切りコメントとHTMLエスケープを戻す
  // ------------------
  return renderToString(createElement(App)).replaceAll('<!-- -->', '').replaceAll('&amp;', '&');
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('主要ページの描画', () => {
  it('トップは見出し・数値・提供面5件・種別34件を表示する', () => {
    const html = render('/');
    expect(html).toContain('防災情報を、ひとつの流れで届ける。');
    expect(html).toContain('対応する情報種別');
    expect(html).toContain('提供方法は5つ');
    expect(html).toContain('対応する情報は34種別');
    for (const service of SERVICES) {
      expect(html).toContain(service.name);
      expect(html).toContain(`href="/services/${service.id}"`);
    }
    for (const kind of KINDS) {
      expect(html).toContain(`href="/${kind.id}"`);
    }
  });

  it('全体構成ページは5層と配信方式を表示する', () => {
    const html = render('/architecture');
    expect(html).toContain('全体構成');
    expect(html).toContain('ハブの働き');
    expect(html).toContain('配信の方式');
    expect(html).toContain('SSE（Server-Sent Events）');
  });

  it('提供方法の一覧は5件すべてを表示する', () => {
    const html = render('/services');
    expect(html).toContain('提供方法');
    for (const service of SERVICES) {
      expect(html).toContain(service.name);
      expect(html).toContain(service.summary);
    }
  });

  it.each(SERVICES)('提供面 $id の詳細ページが描画できる', (service) => {
    const html = render(`/services/${service.id}`);
    expect(html).toContain(service.name);
    expect(html).toContain(service.fullName);
    expect(html).toContain('始め方');
    expect(html).toContain('備考');
    for (const step of service.steps) {
      expect(html).toContain(step);
    }
    if (service.commands) {
      expect(html).toContain('コマンド');
      for (const command of service.commands) {
        expect(html).toContain(command.name);
      }
    }
  });

  it('対応情報の一覧は34種別・対応表・色見本・津波の段階を表示する', () => {
    const html = render('/kinds');
    expect(html).toContain('対応情報');
    expect(html).toContain('34種別の一覧');
    expect(html).toContain('提供面ごとの対応');
    expect(html).toContain('震度の色見本');
    expect(html).toContain('津波の段階');
    expect(html).toContain('情報源と出典表記');
    for (const kind of KINDS) {
      expect(html).toContain(kind.name);
    }
  });

  it.each(KINDS)('種別 $id の詳細ページが描画できる', (kind) => {
    const html = render(`/${kind.id}`);
    expect(html).toContain(kind.name);
    expect(html).toContain(kind.description);
    expect(html).toContain(kind.source);
    expect(html).toContain('主な情報源');
    expect(html).toContain('提供面ごとの対応');
  });

  it('仕組みと運用ページはマスターデータ67件と免責を表示する', () => {
    const html = render('/about');
    expect(html).toContain('仕組みと運用');
    expect(html).toContain('処理の流れ');
    expect(html).toContain('重複排除の考え方');
    expect(html).toContain('限定提供について');
    expect(html).toContain('マスターデータ');
    expect(html).toContain('20,326,634件');
    expect(html).toContain('免責');
    for (const dataset of MASTER_DATASETS) {
      expect(html).toContain(dataset.name);
    }
  });

  it('未知のパスは404ページを表示する', () => {
    const html = render('/no-such-page');
    expect(html).toContain('ページが見つかりません');
    expect(html).toContain('トップへ戻る');
  });

  it('未知の提供面IDは404ページを表示する', () => {
    const html = render('/services/no-such-service');
    expect(html).toContain('ページが見つかりません');
  });

  it('現在のページのナビゲーションに aria-current が付く', () => {
    const html = render('/kinds');
    expect(html).toContain('href="/kinds"');
    expect(html).toContain('aria-current="page"');
  });

  it('対応なしの提供面は「対応なし」と表示する', () => {
    const html = render('/kinds');
    expect(html).toContain('対応なし');
  });

  it('検索件数が読み上げ用に表示される', () => {
    expect(render('/kinds')).toContain('34種別を表示しています。');
    expect(render('/about')).toContain('67データセットを表示しています。');
  });

  it('末尾スラッシュ付きパスも同じページを表示する', () => {
    const html = render('/about/');
    expect(html).toContain('仕組みと運用');
    expect(html).not.toContain('ページが見つかりません');
  });
});
