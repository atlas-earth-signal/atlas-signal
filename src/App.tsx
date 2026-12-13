// ============================================================
// ATLAS Signal 公式サイト
// トップ・全体構成・提供方法・対応情報・仕組みと運用と、
// 提供面5件・種別34件の詳細ページをデータ駆動で描画する。
// ページはパスで振り分け、未知のパスは404ページを表示する。
// ============================================================
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ARCH_HUB,
  ARCH_LAYERS,
  KINDS,
  MASTER_DATASETS,
  SCALE_SWATCHES,
  SERVICES,
  SITE,
  SOURCES,
  TSUNAMI_LEVELS,
} from './data/site-data';
import type { CoverageStatus, Kind, Service } from './data/site-data';

/** ナビゲーション項目。 */
const NAV: ReadonlyArray<{ href: string; label: string }> = [
  { href: '/', label: 'トップ' },
  { href: '/architecture', label: '全体構成' },
  { href: '/services', label: '提供方法' },
  { href: '/kinds', label: '対応情報' },
  { href: '/about', label: '仕組みと運用' },
];

/** パスを正規化する。末尾スラッシュを取り除き、空ならトップを返す。 */
export function normalizePath(pathname: string): string {
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    decoded = pathname;
  }
  const path = decoded.replace(/\/+$/, '');
  return path === '' ? '/' : path;
}

/** 現在のパスを正規化して返す。 */
function currentPath(): string {
  return normalizePath(window.location.pathname);
}

/** 検索文字列を正規化する。全角・大文字・前後の空白の違いを吸収する。 */
export function normalizeSearchText(text: string): string {
  return text.normalize('NFKC').trim().toLowerCase();
}

/** 検索語が対象文字列のいずれかに含まれるかを返す。空の検索語は常に一致する。 */
export function matchesSearch(query: string, texts: readonly string[]): boolean {
  const normalizedQuery = normalizeSearchText(query);
  if (normalizedQuery === '') return true;
  return texts.some((text) => normalizeSearchText(text).includes(normalizedQuery));
}

/** 種別が検索語に一致するか。英字ID（eew等）でも引けるようにする。 */
export function kindMatchesSearch(kind: Kind, query: string): boolean {
  return matchesSearch(query, [kind.id, kind.name, kind.description, kind.source]);
}

/** リンクのクリックイベントのうち、遷移方法の判定に使う項目。 */
export interface LinkClickModifiers {
  /** 押されたボタンの番号（0が左ボタン）。 */
  readonly button: number;
  /** Metaキーが押されているか。 */
  readonly metaKey: boolean;
  /** Ctrlキーが押されているか。 */
  readonly ctrlKey: boolean;
  /** Shiftキーが押されているか。 */
  readonly shiftKey: boolean;
  /** Altキーが押されているか。 */
  readonly altKey: boolean;
}

/** 修飾キーなしの左クリックだけをSPA遷移として扱う。 */
export function isPlainLeftClick(event: LinkClickModifiers): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/** 表示テーマ。 */
export type Theme = 'light' | 'dark';

/** 保存済みの選択とOS設定から初期テーマを決める。 */
export function resolveInitialTheme(saved: string | null, prefersDark: boolean): Theme {
  if (saved === 'light' || saved === 'dark') return saved;
  return prefersDark ? 'dark' : 'light';
}

/** 保存済みのテーマ選択を読む。ストレージが使えない環境では未選択として扱う。 */
function storedTheme(): Theme | null {
  try {
    const saved = window.localStorage.getItem('atlas-signal-theme');
    return saved === 'light' || saved === 'dark' ? saved : null;
  } catch {
    return null;
  }
}

/** テーマ選択を保存する。ストレージが使えない環境では保存せずに続行する。 */
function persistTheme(theme: Theme): void {
  try {
    window.localStorage.setItem('atlas-signal-theme', theme);
  } catch {
    return;
  }
}

/** 内部リンク。通常の左クリックだけをSPA遷移として履歴へ積む。 */
function Link(props: {
  href: string;
  children: ReactNode;
  className?: string;
  ariaCurrent?: 'page' | undefined;
}) {
  return (
    <a
      href={props.href}
      className={props.className}
      aria-current={props.ariaCurrent}
      onClick={(event) => {
        if (!isPlainLeftClick(event)) return;
        event.preventDefault();
        if (currentPath() !== props.href) {
          window.history.pushState(null, '', props.href);
          window.dispatchEvent(new PopStateEvent('popstate'));
        }
        window.scrollTo({ top: 0 });
      }}
    >
      {props.children}
    </a>
  );
}

/** 対応状況の表示ラベル。 */
export function coverageLabel(status: CoverageStatus): string {
  switch (status) {
    case 'full':
      return '対応';
    case 'foreign-quake-only':
      return '国外地震のみ';
    case 'none':
      return '対応なし';
  }
}

/** ページ見出し。 */
function PageHead(props: { kicker: string; title: string; lead: string }) {
  return (
    <section className="page-head">
      <p className="kicker">{props.kicker}</p>
      <h1>{props.title}</h1>
      <p className="lead">{props.lead}</p>
    </section>
  );
}

/** 提供面カード。 */
function ServiceCard(props: { service: Service }) {
  const service = props.service;
  return (
    <article className="card service-card">
      <div className="card-top">
        <h3>
          <Link href={`/services/${service.id}`}>{service.name}</Link>
        </h3>
        <span className="badge">{service.status}</span>
      </div>
      <p className="muted">{service.fullName}</p>
      <p>{service.summary}</p>
      <p className="card-link">
        <Link href={`/services/${service.id}`}>詳細を見る →</Link>
      </p>
    </article>
  );
}

/** 種別カード。 */
function KindCard(props: { kind: Kind }) {
  const kind = props.kind;
  return (
    <article className="card kind-card">
      <h3>
        <Link href={`/${kind.id}`}>{kind.name}</Link>
      </h3>
      <p>{kind.description}</p>
      <p className="muted">主な情報源: {kind.source}</p>
    </article>
  );
}

/** 全体構成の流れ図（横並び、狭い画面では縦積み）。 */
function FlowDiagram() {
  const layerById = new Map(ARCH_LAYERS.map((layer) => [layer.id, layer]));
  const steps = [
    layerById.get('sources'),
    { id: 'hub', title: ARCH_HUB.name, items: ARCH_HUB.modules },
    layerById.get('delivery'),
    layerById.get('surfaces'),
    layerById.get('users'),
  ].filter((step) => step !== undefined);
  return (
    <div className="flow" role="group" aria-label="情報源から利用者までの全体構成">
      {steps.map((step, index) => (
        <div className="flow-step" key={step.id}>
          {index > 0 && (
            <span className="flow-arrow" aria-hidden="true">
              →
            </span>
          )}
          <div className={step.id === 'hub' ? 'flow-box hub' : 'flow-box'}>
            <h3>{step.title}</h3>
            <ul>
              {step.items.map((item) => (
                <li key={item.name}>
                  <strong>{item.name}</strong>
                  <span>{item.detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}

/** トップページ。重要情報をファーストビューに集約する。 */
function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <p className="kicker">ATLAS SIGNAL</p>
          <h1>防災情報を、ひとつの流れで届ける。</h1>
          <p className="lead">
            ATLAS は、地震・津波・気象などの防災情報を集約し、正規化と重複排除を経て Discord
            Bot・Web・アプリへ届ける系統です。情報源ごとにバラバラだった発表を、
            ひとつの流れとして提供します。
          </p>
          <div className="hero-actions">
            <Link href="/services" className="button primary">
              提供方法を見る
            </Link>
            <a href={SITE.bosaiUrl} className="button">
              bosai を開く
            </a>
          </div>
        </div>
        <div className="hero-stats" aria-label="概要の数値">
          <div className="stat">
            <strong>{KINDS.length}</strong>
            <span>対応する情報種別</span>
          </div>
          <div className="stat">
            <strong>{SERVICES.length}</strong>
            <span>提供方法</span>
          </div>
          <div className="stat">
            <strong>{SOURCES.length}</strong>
            <span>主な情報源</span>
          </div>
          <div className="stat">
            <strong>REST + SSE</strong>
            <span>配信の方式</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>全体構成</h2>
          <Link href="/architecture">構成の詳細を見る →</Link>
        </div>
        <FlowDiagram />
      </section>

      <section className="section">
        <div className="section-head">
          <h2>提供方法は{SERVICES.length}つ</h2>
          <Link href="/services">提供方法の一覧 →</Link>
        </div>
        <p className="muted">使う場面に合わせて、Discord Bot・Web・アプリ・API から選べます。</p>
        <div className="grid services-grid">
          {SERVICES.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>対応する情報は{KINDS.length}種別</h2>
          <Link href="/kinds">対応情報の一覧 →</Link>
        </div>
        <div className="chip-cloud">
          {KINDS.map((kind) => (
            <Link key={kind.id} href={`/${kind.id}`} className="chip">
              {kind.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="section cta">
        <div>
          <h2>まずは bosai から</h2>
          <p>ログイン不要・インストール不要で、ブラウザからそのまま防災情報を確認できます。</p>
        </div>
        <a href={SITE.bosaiUrl} className="button primary">
          bosai を開く
        </a>
      </section>
    </>
  );
}

/** 全体構成ページ。 */
function ArchitecturePage() {
  return (
    <>
      <PageHead
        kicker="ARCHITECTURE"
        title="全体構成"
        lead="ATLAS 全体の構成を、情報源から利用者までの5つの層で示します。中心の ATLAS が各地の公式発表を集約し、各提供面へ配信します。"
      />
      <section className="section">
        <FlowDiagram />
      </section>
      <section className="section grid two">
        <article className="card">
          <h2>ハブの働き</h2>
          <ul className="plain-list">
            {ARCH_HUB.modules.map((item) => (
              <li key={item.name}>
                <strong>{item.name}</strong> — {item.detail}
              </li>
            ))}
          </ul>
        </article>
        <article className="card">
          <h2>配信の方式</h2>
          <p>
            新しい発表は SSE（Server-Sent Events）で即時に送り、接続が切れた場合は 再接続後に REST
            で取りこぼし分を取得して回復します。接続には名前付きトークンによる 認証を使い、一般公開
            API ではありません。
          </p>
          <p>
            <Link href="/about">仕組みと運用の詳細 →</Link>
          </p>
        </article>
      </section>
    </>
  );
}

/** 提供方法の一覧ページ。 */
function ServicesPage() {
  return (
    <>
      <PageHead
        kicker="SERVICES"
        title="提供方法"
        lead={`ATLAS が集約した防災情報は、${SERVICES.length}つの提供面から利用できます。対象・提供形態・状態・始め方・備考をまとめました。`}
      />
      <section className="section">
        <div className="grid services-grid">
          {SERVICES.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>
    </>
  );
}

/** 提供面の詳細ページ。 */
function ServicePage(props: { service: Service }) {
  const service = props.service;
  const index = SERVICES.findIndex((item) => item.id === service.id);
  const prev = SERVICES[index - 1];
  const next = SERVICES[index + 1];
  return (
    <>
      <PageHead kicker="SERVICE" title={service.name} lead={service.summary} />
      <section className="section grid two">
        <article className="card">
          <h2>概要</h2>
          <dl className="facts">
            <div>
              <dt>正式名称</dt>
              <dd>{service.fullName}</dd>
            </div>
            <div>
              <dt>対象</dt>
              <dd>{service.audience}</dd>
            </div>
            <div>
              <dt>提供形態</dt>
              <dd>{service.format}</dd>
            </div>
            <div>
              <dt>状態</dt>
              <dd>{service.status}</dd>
            </div>
          </dl>
          {service.link && (
            <p>
              <a href={service.link.href} className="button primary">
                {service.link.label}
              </a>
            </p>
          )}
        </article>
        <article className="card">
          <h2>始め方</h2>
          <ol className="steps">
            {service.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <h2>備考</h2>
          <ul className="plain-list">
            {service.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </article>
      </section>
      {service.commands && (
        <section className="section">
          <h2>コマンド</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">コマンド</th>
                  <th scope="col">説明</th>
                </tr>
              </thead>
              <tbody>
                {service.commands.map((command) => (
                  <tr key={command.name}>
                    <td>
                      <code>{command.name}</code>
                    </td>
                    <td>{command.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <nav className="pager" aria-label="前後の提供面">
        {prev ? <Link href={`/services/${prev.id}`}>← {prev.name}</Link> : <span />}
        {next ? <Link href={`/services/${next.id}`}>{next.name} →</Link> : <span />}
      </nav>
    </>
  );
}

/** 対応情報の一覧ページ。検索と対応表つき。 */
function KindsPage() {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => KINDS.filter((kind) => kindMatchesSearch(kind, query)), [query]);
  return (
    <>
      <PageHead
        kicker="COVERAGE"
        title="対応情報"
        lead={`ATLAS が提供する防災情報は${KINDS.length}種別です。種別ごとの内容と情報源、提供面ごとの対応状況をまとめました。`}
      />
      <section className="section">
        <div className="section-head">
          <h2>{KINDS.length}種別の一覧</h2>
          <label className="search">
            <span className="visually-hidden">種別を検索</span>
            <input
              type="search"
              placeholder="種別・内容・情報源で検索"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        </div>
        <p className="search-count" role="status">
          {normalizeSearchText(query) === ''
            ? `${KINDS.length}種別を表示しています。`
            : `「${query.trim()}」に一致する種別は${filtered.length}件です。`}
        </p>
        {filtered.length === 0 ? (
          <p className="muted">検索語を変えてお試しください。</p>
        ) : (
          <div className="grid kinds-grid">
            {filtered.map((kind) => (
              <KindCard key={kind.id} kind={kind} />
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <h2>提供面ごとの対応</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">種別</th>
                <th scope="col">ATLAS Bot</th>
                <th scope="col">ATLAS Global</th>
                <th scope="col">bosai</th>
                <th scope="col">クライアント</th>
              </tr>
            </thead>
            <tbody>
              {KINDS.map((kind) => (
                <tr key={kind.id}>
                  <td>
                    <Link href={`/${kind.id}`}>{kind.name}</Link>
                  </td>
                  <td>{coverageLabel(kind.coverage.atlas)}</td>
                  <td>{coverageLabel(kind.coverage.global)}</td>
                  <td>{coverageLabel(kind.coverage.bosai)}</td>
                  <td>{coverageLabel(kind.coverage.clients)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted">
          追加予定の情報は現在ありません。計画していた拡張はすべて提供を開始しています。
        </p>
      </section>

      <section className="section grid two">
        <article className="card">
          <h2>震度の色見本</h2>
          <div className="swatches">
            {SCALE_SWATCHES.map((swatch) => (
              <span key={swatch.code} className="swatch">
                <span
                  className="swatch-chip"
                  style={{ backgroundColor: swatch.color }}
                  aria-hidden="true"
                />
                <span>{swatch.label}</span>
              </span>
            ))}
          </div>
        </article>
        <article className="card">
          <h2>津波の段階</h2>
          <ul className="plain-list">
            {TSUNAMI_LEVELS.map((level) => (
              <li key={level.name}>
                <span className="dot" style={{ backgroundColor: level.color }} aria-hidden="true" />
                <strong>{level.name}</strong> — {level.guidance}
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="section">
        <h2>情報源と出典表記</h2>
        <div className="grid sources-grid">
          {SOURCES.map((source) => (
            <article className="card compact" key={source.name}>
              <h3>{source.name}</h3>
              <p className="muted">{source.note}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

/** 種別の詳細ページ。 */
function KindPage(props: { kind: Kind }) {
  const kind = props.kind;
  const index = KINDS.findIndex((item) => item.id === kind.id);
  const prev = KINDS[index - 1];
  const next = KINDS[index + 1];
  const surfaceDefs = [
    { label: 'ATLAS Bot', status: kind.coverage.atlas, serviceId: 'atlas-bot' },
    { label: 'ATLAS Global', status: kind.coverage.global, serviceId: 'atlas-global' },
    { label: 'bosai', status: kind.coverage.bosai, serviceId: 'bosai' },
    { label: 'クライアントアプリ', status: kind.coverage.clients, serviceId: 'clients' },
  ];
  const surfaces = surfaceDefs.map((surface) => {
    const service = SERVICES.find((item) => item.id === surface.serviceId);
    return { ...surface, href: service ? `/services/${service.id}` : undefined };
  });
  return (
    <>
      <PageHead kicker="KIND" title={kind.name} lead={kind.description} />
      <section className="section grid two">
        <article className="card">
          <h2>主な情報源</h2>
          <p>{kind.source}</p>
          <p className="muted">
            発表の内容や時刻は情報源の公式発表が正本です。本サイトは提供方法の案内であり、
            避難の判断は自治体・気象庁の公式情報をご確認ください。
          </p>
        </article>
        <article className="card">
          <h2>提供面ごとの対応</h2>
          <ul className="plain-list">
            {surfaces.map((surface) => (
              <li key={surface.label}>
                {surface.href ? <Link href={surface.href}>{surface.label}</Link> : surface.label} —{' '}
                {coverageLabel(surface.status)}
              </li>
            ))}
          </ul>
        </article>
      </section>
      <nav className="pager" aria-label="前後の種別">
        {prev ? <Link href={`/${prev.id}`}>← {prev.name}</Link> : <span />}
        {next ? <Link href={`/${next.id}`}>{next.name} →</Link> : <span />}
      </nav>
    </>
  );
}

/** マスターデータ全件の表。検索つき、広い画面では2カラム表。 */
function MasterDataSection() {
  const [query, setQuery] = useState('');
  const filtered = useMemo(
    () =>
      MASTER_DATASETS.filter((dataset) => matchesSearch(query, [dataset.name, dataset.note ?? ''])),
    [query],
  );
  const total = MASTER_DATASETS.reduce((sum, dataset) => sum + dataset.count, 0);
  const seismicStations =
    MASTER_DATASETS.find((dataset) => dataset.name === '震度観測点')?.count ?? 0;
  const half = Math.ceil(filtered.length / 2);
  const columns = [filtered.slice(0, half), filtered.slice(half)];
  return (
    <section className="section">
      <div className="section-head">
        <h2>マスターデータ</h2>
        <label className="search">
          <span className="visually-hidden">データセットを検索</span>
          <input
            type="search"
            placeholder="データセット名で検索"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>
      <p>
        地名や区域の解決には、ATLAS が保持するマスターデータを使います。 震度観測点
        {seismicStations.toLocaleString('ja-JP')}件をはじめ、全{MASTER_DATASETS.length}
        データセットがあります。
      </p>
      <div className="grid master-stats">
        <div className="stat">
          <strong>{MASTER_DATASETS.length}</strong>
          <span>データセット</span>
        </div>
        <div className="stat">
          <strong>{total.toLocaleString('ja-JP')}件</strong>
          <span>合計件数</span>
        </div>
        <div className="stat">
          <strong>{seismicStations.toLocaleString('ja-JP')}件</strong>
          <span>震度観測点</span>
        </div>
      </div>
      <p className="search-count" role="status">
        {normalizeSearchText(query) === ''
          ? `${MASTER_DATASETS.length}データセットを表示しています。`
          : `「${query.trim()}」に一致するデータセットは${filtered.length}件です。`}
      </p>
      {filtered.length === 0 ? (
        <p className="muted">検索語を変えてお試しください。</p>
      ) : (
        <div className="master-tables">
          {columns.map((column, columnIndex) =>
            column.length === 0 ? null : (
              <div className="table-wrap" key={columnIndex}>
                <table className="master-table">
                  <thead>
                    <tr>
                      <th scope="col">データセット</th>
                      <th scope="col" className="count">
                        件数
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {column.map((dataset) => (
                      <tr key={dataset.name}>
                        <td>{dataset.name}</td>
                        <td className="count">
                          {dataset.count.toLocaleString('ja-JP')}件
                          {dataset.note ? (
                            <span className="dataset-note">（{dataset.note}）</span>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ),
          )}
        </div>
      )}
    </section>
  );
}

/** 仕組みと運用ページ。 */
function AboutPage() {
  const flow = [
    {
      title: '取り込み',
      body: '気象庁、P2P地震情報、DMDSS（dmdata.jp）、気象庁防災情報XML、台湾中央気象署CWA、USGS、EMSC、BMKG、PTWC、GDACS、香港天文台（HKO）、国土交通省 川の防災情報・xROAD、NOWPHAS、環境省の各サイトなどから発表を受け取ります。',
    },
    {
      title: '正規化',
      body: '情報源ごとに異なる形式を、種別ごとの共通形式にそろえます。同じ地震でも発表元によって発生時刻の表記がずれることがあるため、統合の際に時刻の扱いもそろえます。',
    },
    {
      title: '重複排除',
      body: '同じ発表が複数の経路から届いても、重複して配信しないように取り除きます。',
    },
    {
      title: '配信',
      body: 'REST と SSE（Server-Sent Events）で各クライアントへ届けます。接続には名前付きトークンによる認証を使います。',
    },
  ];
  return (
    <>
      <PageHead
        kicker="HOW IT WORKS"
        title="仕組みと運用"
        lead="ATLAS が、各地の公式発表をどう取り込み、整え、届けているかを説明します。"
      />
      <section className="section">
        <h2>処理の流れ</h2>
        <div className="grid flow-cards">
          {flow.map((step, index) => (
            <article className="card" key={step.title}>
              <p className="step-number">{index + 1}</p>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="section">
        <h2>動作環境・配信の仕組み</h2>
        <FlowDiagram />
        <p className="muted">
          配信は SSE
          のプッシュ方式です。取り込み側は情報源ごとに、即時受信と定期取得を併用しています。
        </p>
      </section>
      <section className="section grid two">
        <article className="card">
          <h2>重複排除の考え方</h2>
          <p>
            各イベントはキーで識別し、更新日時の組を基準に「実質的な変化があるか」を判定します。
            変化のない再配信では更新日時を上げないため、クライアント側は同じ内容を二重に通知しません。
            国内の地震については、震源名・マグニチュード・震源位置・発生時刻が近い発表同士を
            同一の地震として統合します。
          </p>
        </article>
        <article className="card">
          <h2>配信と回復</h2>
          <ul className="plain-list">
            <li>
              <strong>SSE による即時配信</strong> — 新しい発表は即座にクライアントへ送られます。
            </li>
            <li>
              <strong>REST による回復</strong> —
              接続が切れた場合は、再接続後に取りこぼした分を取得し直します。
            </li>
            <li>
              <strong>保持</strong> — イベントを保持し、再接続時の回復に使います。
            </li>
          </ul>
        </article>
        <article className="card">
          <h2>限定提供について</h2>
          <p>
            ATLAS は一般公開 API ではなく、利用は名前付きクライアント単位の限定提供です。
            緊急地震速報は DMDSS の二次利用制限のため、許可されたクライアントにのみ配信します。
          </p>
        </article>
      </section>
      <MasterDataSection />
      <section className="section grid two">
        <article className="card">
          <h2>こんなときは</h2>
          <ul className="plain-list">
            <li>
              <strong>通知が来ない</strong> — 購読設定と、Bot のチャンネル権限をご確認ください。
            </li>
            <li>
              <strong>古い情報が表示される</strong> —
              再読み込みし、発表時刻をご確認ください。公式発表が正本です。
            </li>
            <li>
              <strong>招待リンクが分からない</strong> —
              本サイトには掲載していません。運営からの案内をご確認ください。
            </li>
          </ul>
        </article>
        <article className="card">
          <h2>免責</h2>
          <p>
            本サイトと ATLAS の各提供面は、防災情報の案内・表示を目的としたものです。
            情報の正確性・完全性・即時性を保証するものではなく、避難などの判断は
            自治体・気象庁などの公式情報をご確認のうえで行ってください。
          </p>
        </article>
      </section>
    </>
  );
}

/** 404ページ。 */
function NotFoundPage() {
  return (
    <section className="page-head">
      <p className="kicker">404</p>
      <h1>ページが見つかりません</h1>
      <p className="lead">URL が変わったか、ページが移動した可能性があります。</p>
      <p>
        <Link href="/" className="button primary">
          トップへ戻る
        </Link>
      </p>
    </section>
  );
}

/** パスから決まるページの種類。 */
export type Route =
  | { readonly name: 'home' | 'architecture' | 'services' | 'kinds' | 'about' | 'not-found' }
  | { readonly name: 'service'; readonly service: Service }
  | { readonly name: 'kind'; readonly kind: Kind };

/** 正規化済みパスに対応するページを返す。未知のパスは404ページになる。 */
export function routeForPath(path: string): Route {
  if (path === '/') return { name: 'home' };
  if (path === '/architecture') return { name: 'architecture' };
  if (path === '/services') return { name: 'services' };
  if (path === '/kinds') return { name: 'kinds' };
  if (path === '/about') return { name: 'about' };
  const serviceMatch = path.match(/^\/services\/([^/]+)$/);
  if (serviceMatch) {
    const service = SERVICES.find((item) => item.id === serviceMatch[1]);
    return service ? { name: 'service', service } : { name: 'not-found' };
  }
  const kind = KINDS.find((item) => `/${item.id}` === path);
  return kind ? { name: 'kind', kind } : { name: 'not-found' };
}

/** ページごとの文書タイトルを返す。 */
export function titleForRoute(route: Route): string {
  switch (route.name) {
    case 'home':
      return 'ATLAS Signal | 防災情報をひとつの流れで届ける';
    case 'architecture':
      return '全体構成 | ATLAS Signal';
    case 'services':
      return '提供方法 | ATLAS Signal';
    case 'service':
      return `${route.service.name} | ATLAS Signal`;
    case 'kinds':
      return '対応情報 | ATLAS Signal';
    case 'about':
      return '仕組みと運用 | ATLAS Signal';
    case 'kind':
      return `${route.kind.name} | ATLAS Signal`;
    case 'not-found':
      return 'ページが見つかりません | ATLAS Signal';
  }
}

/** ルートに対応するページ要素を返す。 */
function pageForRoute(route: Route): ReactNode {
  switch (route.name) {
    case 'home':
      return <HomePage />;
    case 'architecture':
      return <ArchitecturePage />;
    case 'services':
      return <ServicesPage />;
    case 'service':
      return <ServicePage service={route.service} />;
    case 'kinds':
      return <KindsPage />;
    case 'about':
      return <AboutPage />;
    case 'kind':
      return <KindPage kind={route.kind} />;
    case 'not-found':
      return <NotFoundPage />;
  }
}

/** アプリ全体。ヘッダー・フッターとパス振り分け。 */
export function App() {
  const [path, setPath] = useState(currentPath);
  const [themeChoice, setThemeChoice] = useState<Theme | null>(storedTheme);
  const [systemPrefersDark, setSystemPrefersDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  );
  const theme = resolveInitialTheme(themeChoice, systemPrefersDark);
  const mainRef = useRef<HTMLElement>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    const onPop = () => setPath(currentPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setSystemPrefersDark(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const route = routeForPath(path);
  const title = titleForRoute(route);

  useEffect(() => {
    document.title = title;
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    mainRef.current?.focus({ preventScroll: true });
  }, [path, title]);

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setThemeChoice(next);
    persistTheme(next);
  };

  return (
    <>
      <a className="skip-link" href="#main">
        本文へスキップ
      </a>
      <header className="site-header">
        <Link href="/" className="brand">
          <img src="/favicon.svg" alt="" width="32" height="32" />
          <span>ATLAS Signal</span>
        </Link>
        <nav aria-label="主なページ">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={path === item.href ? 'nav-link active' : 'nav-link'}
              ariaCurrent={path === item.href ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className="theme-toggle"
          aria-label={theme === 'dark' ? 'ライトテーマに切り替え' : 'ダークテーマに切り替え'}
          aria-pressed={theme === 'dark'}
          onClick={toggleTheme}
        >
          {theme === 'dark' ? 'ライト' : 'ダーク'}
        </button>
      </header>
      <main id="main" className="container" ref={mainRef} tabIndex={-1}>
        {pageForRoute(route)}
      </main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>ATLAS Signal</strong>
            <p>ATLAS の提供方法と仕組みを案内する公式サイトです。</p>
          </div>
          <nav aria-label="フッター">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
            <a href={SITE.bosaiUrl}>bosai</a>
            <a href={SITE.githubOrgUrl}>GitHub</a>
          </nav>
        </div>
      </footer>
    </>
  );
}
