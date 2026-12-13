// ============================================================
// ATLAS Signal 公式サイト
// トップ・全体構成・提供方法・対応情報・仕組みと運用と、
// 提供面5件・種別34件の詳細ページをデータ駆動で描画する。
// ページはパスで振り分け、未知のパスは404ページを表示する。
// ============================================================
import { useEffect, useMemo, useState } from 'react';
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
import type { Kind, Service } from './data/site-data';

/** ナビゲーション項目。 */
const NAV = [
  { href: '/', label: 'トップ' },
  { href: '/architecture', label: '全体構成' },
  { href: '/services', label: '提供方法' },
  { href: '/kinds', label: '対応情報' },
  { href: '/about', label: '仕組みと運用' },
];

/** 現在のパスを正規化して返す。 */
function currentPath(): string {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '' ? '/' : path;
}

/** 内部リンク。SPA遷移として履歴へ積む。 */
function Link(props: { href: string; children: ReactNode; className?: string }) {
  return (
    <a
      href={props.href}
      className={props.className}
      onClick={(event) => {
        event.preventDefault();
        window.history.pushState(null, '', props.href);
        window.dispatchEvent(new PopStateEvent('popstate'));
        window.scrollTo({ top: 0 });
      }}
    >
      {props.children}
    </a>
  );
}

/** 対応状況の表示ラベル。 */
function coverageLabel(status: string): string {
  if (status === 'full') return '対応';
  if (status === 'foreign-quake-only') return '国外地震のみ';
  return '—';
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
  const layers = [
    ARCH_LAYERS[0],
    { id: 'hub', title: ARCH_HUB.title, items: ARCH_HUB.modules },
    ARCH_LAYERS[1],
    ARCH_LAYERS[2],
    ARCH_LAYERS[3],
  ];
  return (
    <div className="flow" role="img" aria-label="情報源から利用者までの全体構成">
      {layers.map((layer, index) => (
        <div className="flow-step" key={layer?.id ?? index}>
          {index > 0 && (
            <span className="flow-arrow" aria-hidden="true">
              →
            </span>
          )}
          <div className={layer?.id === 'hub' ? 'flow-box hub' : 'flow-box'}>
            <h3>{layer?.id === 'hub' ? ARCH_HUB.name : layer?.title}</h3>
            <ul>
              {layer?.items.map((item) => (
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
                  <th>コマンド</th>
                  <th>説明</th>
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
  const filtered = useMemo(
    () =>
      KINDS.filter(
        (kind) =>
          kind.name.includes(query) ||
          kind.description.includes(query) ||
          kind.source.includes(query),
      ),
    [query],
  );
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
        {filtered.length === 0 ? (
          <p className="muted">「{query}」に一致する種別はありません。</p>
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
                <th>種別</th>
                <th>ATLAS Bot</th>
                <th>ATLAS Global</th>
                <th>bosai</th>
                <th>クライアント</th>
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
              <span key={swatch.code} className="swatch" style={{ backgroundColor: swatch.color }}>
                {swatch.label}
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
  const surfaces = [
    { label: 'ATLAS Bot', status: kind.coverage.atlas, href: '/services/atlas-bot' },
    { label: 'ATLAS Global', status: kind.coverage.global, href: '/services/atlas-global' },
    { label: 'bosai', status: kind.coverage.bosai, href: '/services/bosai' },
    { label: 'クライアントアプリ', status: kind.coverage.clients, href: '/services/clients' },
  ];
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
                <Link href={surface.href}>{surface.label}</Link> — {coverageLabel(surface.status)}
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
      MASTER_DATASETS.filter(
        (dataset) => dataset.name.includes(query) || (dataset.note ?? '').includes(query),
      ),
    [query],
  );
  const total = MASTER_DATASETS.reduce((sum, dataset) => sum + dataset.count, 0);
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
        地名や区域の解決には、ATLAS が保持するマスターデータを使います。
        震度観測点4,361件をはじめ、全{MASTER_DATASETS.length}データセットがあります。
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
          <strong>4,361件</strong>
          <span>震度観測点</span>
        </div>
      </div>
      {filtered.length === 0 ? (
        <p className="muted">「{query}」に一致するデータセットはありません。</p>
      ) : (
        <div className="master-tables">
          {columns.map((column, columnIndex) =>
            column.length === 0 ? null : (
              <div className="table-wrap" key={columnIndex}>
                <table className="master-table">
                  <thead>
                    <tr>
                      <th>データセット</th>
                      <th className="count">件数</th>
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

/** アプリ全体。ヘッダー・フッターとパス振り分け。 */
export default function App() {
  const [path, setPath] = useState(currentPath);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = window.localStorage.getItem('atlas-signal-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    const onPop = () => setPath(currentPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('atlas-signal-theme', theme);
  }, [theme]);

  let page: ReactNode;
  let title = 'ATLAS Signal | 防災情報をひとつの流れで届ける';
  const serviceMatch = path.match(/^\/services\/([^/]+)$/);
  const kind = KINDS.find((item) => `/${item.id}` === path);
  if (path === '/') {
    page = <HomePage />;
  } else if (path === '/architecture') {
    page = <ArchitecturePage />;
    title = '全体構成 | ATLAS Signal';
  } else if (path === '/services') {
    page = <ServicesPage />;
    title = '提供方法 | ATLAS Signal';
  } else if (serviceMatch) {
    const id = serviceMatch[1];
    const service = SERVICES.find((item) => item.id === id);
    page = service ? <ServicePage service={service} /> : <NotFoundPage />;
    title = service ? `${service.name} | ATLAS Signal` : title;
  } else if (path === '/kinds') {
    page = <KindsPage />;
    title = '対応情報 | ATLAS Signal';
  } else if (path === '/about') {
    page = <AboutPage />;
    title = '仕組みと運用 | ATLAS Signal';
  } else if (kind) {
    page = <KindPage kind={kind} />;
    title = `${kind.name} | ATLAS Signal`;
  } else {
    page = <NotFoundPage />;
    title = 'ページが見つかりません | ATLAS Signal';
  }

  useEffect(() => {
    document.title = title;
  }, [title]);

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
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className="theme-toggle"
          aria-label={theme === 'dark' ? 'ライトテーマに切り替え' : 'ダークテーマに切り替え'}
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? 'ライト' : 'ダーク'}
        </button>
      </header>
      <main id="main" className="container">
        {page}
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
