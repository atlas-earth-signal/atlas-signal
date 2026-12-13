// ============================================================
// サイト掲載データ（種別・提供面・構成）
// 種別・提供面・全体構成・情報源の掲載内容をここに集約する。
// 件数の正本はこのファイルで、テストで件数を検証する。
// 掲載データは読み取り専用とし、描画側での書き換えを防ぐ。
// ============================================================

/** 提供面ごとの対応状況。 */
export type CoverageStatus = 'full' | 'foreign-quake-only' | 'none';

/** 情報種別1件の定義。 */
export interface Kind {
  /** URLに使う種別ID。 */
  readonly id: string;
  /** 表示名。 */
  readonly name: string;
  /** 内容の説明。 */
  readonly description: string;
  /** 主な情報源。 */
  readonly source: string;
  /** 提供面ごとの対応状況。 */
  readonly coverage: {
    readonly atlas: CoverageStatus;
    readonly global: CoverageStatus;
    readonly bosai: CoverageStatus;
    readonly clients: CoverageStatus;
  };
}

/** 提供面の外部リンクの定義。 */
export interface ServiceLink {
  /** リンクの表示名。 */
  readonly label: string;
  /** リンク先URL。 */
  readonly href: string;
}

/** Botのコマンド1件の定義。 */
export interface ServiceCommand {
  /** コマンド名。 */
  readonly name: string;
  /** コマンドの説明。 */
  readonly description: string;
}

/** 提供面1件の定義。 */
export interface Service {
  /** URLに使う提供面ID。 */
  readonly id: string;
  /** 表示名。 */
  readonly name: string;
  /** 正式名称・補足。 */
  readonly fullName: string;
  /** 対象者。 */
  readonly audience: string;
  /** 提供形態。 */
  readonly format: string;
  /** 提供状態。 */
  readonly status: string;
  /** 概要。 */
  readonly summary: string;
  /** 始め方の手順。 */
  readonly steps: readonly string[];
  /** 備考。 */
  readonly notes: readonly string[];
  /** 外部リンク（任意）。 */
  readonly link?: ServiceLink;
  /** Botのコマンド表（任意）。 */
  readonly commands?: readonly ServiceCommand[];
}

/** 構成図の項目1件の定義。 */
export interface ArchItem {
  /** 項目名。 */
  readonly name: string;
  /** 項目の説明。 */
  readonly detail: string;
}

/** 構成図の層1件の定義。 */
export interface ArchLayer {
  /** 層ID。 */
  readonly id: string;
  /** 層の見出し。 */
  readonly title: string;
  /** 層に含まれる項目。 */
  readonly items: readonly ArchItem[];
}

/** ハブ層の定義。 */
export interface ArchHub {
  /** 層の見出し。 */
  readonly title: string;
  /** ハブの表示名。 */
  readonly name: string;
  /** ハブの説明。 */
  readonly detail: string;
  /** ハブの構成要素。 */
  readonly modules: readonly ArchItem[];
}

/** マスターデータ1件の定義。 */
export interface MasterDataset {
  /** データセット名。 */
  readonly name: string;
  /** 件数。 */
  readonly count: number;
  /** 件数に添える注記（任意）。 */
  readonly note?: string;
}

/** 震度の色見本1件の定義。 */
export interface ScaleSwatch {
  /** 震度のコード。 */
  readonly code: string;
  /** 震度の表示名。 */
  readonly label: string;
  /** 見本の色。 */
  readonly color: string;
}

/** 津波の段階1件の定義。 */
export interface TsunamiLevel {
  /** 段階の表示名。 */
  readonly name: string;
  /** 段階の色。 */
  readonly color: string;
  /** 段階ごとの行動の目安。 */
  readonly guidance: string;
}

/** 情報源1件の定義。 */
export interface Source {
  /** 情報源の表示名。 */
  readonly name: string;
  /** 情報源の注記。 */
  readonly note: string;
}

/** サイト共通の定数の定義。 */
export interface SiteInfo {
  /** サイト名。 */
  readonly name: string;
  /** ハブの表示名。 */
  readonly hubName: string;
  /** bosai のURL。 */
  readonly bosaiUrl: string;
  /** GitHub 組織のURL。 */
  readonly githubOrgUrl: string;
}

/** 対応する情報34種別。 */
export const KINDS: readonly Kind[] = [
  {
    id: 'earthquake',
    name: '地震情報',
    description:
      '震源・震度・マグニチュードなどの地震の詳細情報。長周期地震動の観測結果もあわせて伝える。',
    source: '気象庁 / P2P地震情報',
    coverage: {
      atlas: 'full',
      global: 'foreign-quake-only',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'eew',
    name: '緊急地震速報',
    description:
      '強い揺れが到達する前に知らせる速報。DMDSS 経由で受信する。長周期地震動階級の予測も含む。',
    source: 'DMDSS（dmdata.jp）',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'tsunami',
    name: '津波情報',
    description:
      '津波警報・注意報・予報と、予想される津波の高さや到達時刻。沿岸・沖合で観測された実測値もあわせて伝える。',
    source: '気象庁 / PTWC（太平洋津波警報センター）',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'weather-warning',
    name: '気象警報・注意報',
    description: '大雨・暴風・大雪などの警報・注意報の発表と解除。',
    source: '気象庁防災情報XML',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'typhoon',
    name: '台風情報',
    description: '台風の位置・進路予報・強さなどの情報。',
    source: '気象庁',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'river-flood',
    name: '指定河川洪水予報',
    description: '指定河川の氾濫注意・警戒・危険・発生情報。',
    source: '気象庁 / 国土交通省',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'landslide',
    name: '土砂災害警戒情報',
    description: '土砂災害の危険度が高まった地域への警戒情報。',
    source: '気象庁防災情報XML',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'tornado',
    name: '竜巻注意情報',
    description: '竜巻などの激しい突風が発生しやすい気象状況の注意情報。',
    source: '気象庁防災情報XML',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'record-rain',
    name: '記録的短時間大雨情報',
    description: '数年に一度程度しか発生しないような猛烈な短時間の大雨の情報。',
    source: '気象庁防災情報XML',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'linear-rain',
    name: '顕著な大雨に関する情報（線状降水帯）',
    description: '線状降水帯による大雨で災害発生の危険度が急激に高まった状況の情報。',
    source: '気象庁防災情報XML',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'volcano',
    name: '火山情報',
    description: '噴火警報・予報、噴火速報などの火山に関する情報。',
    source: '気象庁防災情報XML',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'river',
    name: '河川情報',
    description: '河川の水位・雨量の観測情報。全国1万か所以上の観測点の状況を伝える。',
    source: '国土交通省 川の防災情報',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'dam',
    name: 'ダム情報',
    description: 'ダムの貯水位・放流などの情報。全国600か所以上のダムの状況を伝える。',
    source: '国土交通省 川の防災情報',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'heat',
    name: '熱中症警戒アラート',
    description: '熱中症の危険性が極めて高くなると予測された日のアラート。',
    source: '環境省熱中症予防情報サイト',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'evacuation',
    name: '避難情報',
    description: '自治体が発令する避難指示・高齢者等避難などの情報。',
    source: '自治体・都道府県の公式ポータル',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'quake-advisory',
    name: '地震関連の臨時・解説情報',
    description: '南海トラフ地震臨時情報・関連解説情報と、北海道・三陸沖後発地震注意情報。',
    source: '気象庁防災情報XML',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'weather-info',
    name: '気象情報',
    description: '大雨・大雪・台風・高温などの気象情報。',
    source: '気象庁防災情報XML',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'power-outage',
    name: '停電情報',
    description:
      '電力会社10社すべて（東電・北海道・東北・北陸・中部・中国・四国・九州・関西・沖縄）の停電情報。',
    source: '各電力会社の公開ページ',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'telecom-outage',
    name: '通信障害情報',
    description: 'ドコモ・楽天モバイル・SoftBank の通信障害情報。',
    source: '各通信会社の障害情報ページ',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'tide',
    name: '潮位観測情報',
    description: '気象庁の潮位観測情報。全国166観測点で観測された潮位の実測値を伝える。',
    source: '気象庁',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'lightning',
    name: '雷活動度',
    description: '気象庁ナウキャストによる雷活動度。都道府県単位で雷の活発さの度合いを伝える。',
    source: '気象庁',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'fdma-report',
    name: '災害被害報',
    description: '消防庁が災害のたびに公表する被害報。人的被害・住家被害の集計を伝える。',
    source: '消防庁',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'marine-warning',
    name: '海上警報',
    description: '沿岸海域に発表される海上警報。海上での強風・濃霧・着氷などへの警戒を伝える。',
    source: '気象庁防災情報XML',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'marine-forecast',
    name: '海上予報',
    description: '沿岸海域の天気・風・波などの海上予報を伝える。',
    source: '気象庁防災情報XML',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'forecast',
    name: '天気予報',
    description: '府県天気予報（時系列を含む）と週間天気予報、天気概況を伝える。',
    source: '気象庁防災情報XML',
    coverage: {
      atlas: 'none',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'outlook',
    name: '見通し情報',
    description:
      '早期注意情報・早期天候情報・季節予報・2週間気温予報など、先の見通しに関する情報を伝える。',
    source: '気象庁防災情報XML',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'userquake',
    name: '地震感知情報',
    description:
      'P2P地震情報に寄せられた「揺れた」という利用者の報告を集約し、一定以上の報告が集まった地域を伝える。計測機器による観測ではなく、利用者の報告に基づく情報。',
    source: 'P2P地震情報',
    coverage: {
      atlas: 'none',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'hazard-risk',
    name: '危険度分布（キキクル）',
    description:
      '気象庁キキクル（危険度分布）を都道府県別に集約し、土砂災害・浸水害・洪水害の危険度の高まりを伝える。',
    source: '気象庁',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'road-closure',
    name: '道路規制情報',
    description:
      '道路の通行止め・交通規制の情報。国土交通省の道路情報と高速道路会社の発表から、現在有効な規制と解除を伝える。',
    source: '国土交通省 / NEXCO東日本',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'air-quality',
    name: '大気環境（PM2.5）',
    description:
      '環境省の大気汚染物質広域監視システム（そらまめ君）の PM2.5 測定値をもとに、都道府県ごとの濃度の高まりを伝える。自治体の注意喚起が出ている地域もあわせて伝える。',
    source: '環境省大気汚染物質広域監視システム（そらまめ君）',
    coverage: {
      atlas: 'none',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'traffic-anomaly',
    name: '交通量異常',
    description:
      '国土交通省 xROAD の交通量（参考値）を平常時の交通量と比べ、異常な落ち込みが続く観測点を検出して伝える。交通量の落ち込みを示すもので、原因を示すものではない。',
    source: '国土交通省 xROAD（交通量API）',
    coverage: {
      atlas: 'full',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'wave',
    name: '波浪観測',
    description:
      '全国の港湾で観測された波浪の実況（有義波高・周期・波向）を伝える。国土交通省港湾局が観測し、港湾空港技術研究所が処理したデータ。',
    source: 'NOWPHAS（全国港湾海洋波浪情報網）',
    coverage: {
      atlas: 'none',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'global-alert',
    name: '国際災害警報',
    description:
      'GDACS（全球災害警報・調整システム）が世界の災害に付ける警報レベルを伝える。対象は熱帯低気圧・洪水・火山・干ばつ・山火事で、地震は対象外。',
    source: 'GDACS（全球災害警報・調整システム）',
    coverage: {
      atlas: 'none',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
  {
    id: 'tide-info',
    name: '潮位情報',
    description:
      '気象庁が発表する潮位に関する解説情報。副振動や大潮などによる潮位の変化への注意を伝える。潮位の観測値そのものは潮位観測情報で伝える。',
    source: '気象庁防災情報XML',
    coverage: {
      atlas: 'none',
      global: 'none',
      bosai: 'full',
      clients: 'full',
    },
  },
];

/** 提供面5件。 */
export const SERVICES: readonly Service[] = [
  {
    id: 'atlas-bot',
    name: 'ATLAS',
    fullName: 'Discord Bot（日本語。コマンド名・サブコマンドグループ名は英語）',
    audience: 'Discord サーバーの運営者・参加者',
    format: 'Discord Bot',
    status: '提供中',
    summary:
      'Discord Bot です。ATLAS が配信する34種別のうち、Bot が扱う28種別をチャンネル単位で購読して通知します。通知や通常のコマンドは日本語で、設定コマンドの /subscribe と /unsubscribe も、コマンド名・サブコマンドグループ名は英語ですが、説明文と応答は日本語で、応答は実行した人にだけ見える形式（ephemeral）です。/subscribe はカテゴリ別のサブコマンドグループ（earthquake（Earthquake & Volcano）・tsunami・weather・water（Water & Rivers）・infrastructure）に分かれており、種別ごとの ON/OFF と、地震の最小震度を設定できます。火山情報は earthquake グループに含まれます。',
    steps: [
      'Bot を自分の Discord サーバーへ招待する（招待リンクは運営からの案内をご確認ください）',
      '通知したいチャンネルで /subscribe のサブコマンドを実行する（「チャンネルの管理」権限が必要です）',
      'カテゴリ（earthquake・tsunami・weather・water・infrastructure）ごとに分かれたサブコマンドで、種別ごとの ON/OFF と最小震度を設定する',
    ],
    notes: [
      '招待リンクは本サイトには掲載していません。運営からの案内をご確認ください。',
      '購読はチャンネル単位です。サーバー内のチャンネルごとに別々の設定ができます。',
      '/subscribe と /unsubscribe は、コマンド名・サブコマンドグループ名は英語、説明文と応答は日本語のコマンドで、応答は実行した人にだけ表示されます（ephemeral）。',
      '/subscribe list で、現在の購読設定を種別ごとに確認できます。',
    ],
    commands: [
      {
        name: '/subscribe',
        description:
          '種別ごとに通知を購読する（カテゴリ別のサブコマンドグループ。グループ名は英語、説明は日本語）',
      },
      {
        name: '/subscribe list',
        description: '現在の購読設定を種別ごとに表示する',
      },
      {
        name: '/unsubscribe',
        description: 'このチャンネルの購読を解除する',
      },
      {
        name: '/status',
        description: '現在の購読設定を表示する',
      },
      {
        name: '/quake',
        description: '最近の地震情報を表示する',
      },
      {
        name: '/monitor',
        description: '接続状態を表示する',
      },
      {
        name: '/stats',
        description: '統計情報を表示する',
      },
      {
        name: '/test',
        description: 'テスト通知を送る',
      },
      {
        name: '/help',
        description: 'ヘルプを表示する',
      },
    ],
  },
  {
    id: 'atlas-global',
    name: 'ATLAS Global',
    fullName: 'ATLAS Global（Discord Bot・英語）',
    audience: '国外地震の情報を追いたい Discord サーバーの運営者・参加者',
    format: 'Discord Bot',
    status: '提供中',
    summary:
      '英語の Discord Bot です。国外地震専用で、地域フィルタと最小マグニチュードで購読条件を設定できます。',
    steps: [
      'Bot を自分の Discord サーバーへ招待する（招待リンクは運営からの案内をご確認ください）',
      '通知したいチャンネルで /subscribe を実行する',
      '地域フィルタと最小マグニチュードを設定する',
    ],
    notes: [
      '招待リンクは本サイトには掲載していません。運営からの案内をご確認ください。',
      '扱うのは国外地震のみです。国内の防災情報には ATLAS または bosai をご利用ください。',
    ],
    commands: [
      {
        name: '/subscribe',
        description: 'このチャンネルで通知を購読する',
      },
      {
        name: '/unsubscribe',
        description: 'このチャンネルの購読を解除する',
      },
      {
        name: '/subscriptions',
        description: '購読一覧を表示する',
      },
      {
        name: '/latest',
        description: '最新の国外地震を表示する',
      },
      {
        name: '/status',
        description: '現在の状態を表示する',
      },
      {
        name: '/test',
        description: 'テスト通知を送る',
      },
      {
        name: '/help',
        description: 'ヘルプを表示する',
      },
    ],
  },
  {
    id: 'bosai',
    name: 'bosai',
    fullName: 'Web サービス',
    audience: 'ブラウザで手軽に防災情報を見たい方',
    format: 'Web（PWA対応）',
    status: '提供中',
    summary:
      'ログイン不要・インストール不要で使える Web サービスです。ATLAS の34種別すべてに加えて天気も表示します。PWA に対応しており、ホーム画面に追加してアプリのように使えます。',
    steps: [
      'ブラウザで bosai（https://bosai.vercel.app）を開く',
      'そのまま閲覧する（ログインやインストールは不要です）',
      '必要に応じてホーム画面に追加し、PWA として使う',
    ],
    notes: ['URL は https://bosai.vercel.app です。'],
    link: {
      label: 'bosai を開く',
      href: 'https://bosai.vercel.app',
    },
  },
  {
    id: 'clients',
    name: 'クライアントアプリ',
    fullName: 'Python / Java / Android / Windows(Java) / Windows(C#) の5製品',
    audience: 'PC やスマートフォンで常駐表示したい方',
    format: 'デスクトップ・モバイルアプリ',
    status: '提供中',
    summary:
      'Python / Java / Android / Windows(Java) / Windows(C#) の5つのクライアントアプリです。GitHub 組織 atlas-earth-signal の Releases から入手でき、ATLAS への接続設定を行うことで利用できます。',
    steps: [
      'GitHub 組織 atlas-earth-signal（https://github.com/atlas-earth-signal）を開く',
      '使いたい製品のリポジトリの Releases から入手する',
      'ATLAS への接続設定を行って利用を開始する',
    ],
    notes: [
      '対応種別は原則として全34種別ですが、製品ごとに差があります。各製品の説明をご確認ください。',
    ],
    link: {
      label: 'GitHub 組織 atlas-earth-signal を開く',
      href: 'https://github.com/atlas-earth-signal',
    },
  },
  {
    id: 'atlas-api',
    name: 'ATLAS API',
    fullName: 'ATLAS（中継ハブ）',
    audience: 'ATLAS 系統のクライアント・Bot の接続先',
    format: 'REST + SSE 配信（名前付きトークン認証）',
    status: '限定提供',
    summary:
      '防災情報を取り込み・正規化・重複排除して配信する中継ハブそのものです。REST と SSE（Server-Sent Events）で配信し、接続には名前付きトークンによる認証を使います。',
    steps: [
      '一般公開 API ではありません。利用は名前付きクライアント単位で、運営が発行したトークンで接続します',
      '接続設定の案内は運営からの案内をご確認ください',
    ],
    notes: [
      '限定提供: 一般公開 API ではなく、利用は名前付きクライアント単位に限ります。',
      '緊急地震速報は DMDSS の二次利用制限のため、許可されたクライアントにのみ配信します。',
      '対応種別は現在34種別です。停電情報は電力会社10社すべてに対応し、河川・ダム情報は全国の観測点を対象とします。',
    ],
  },
];

/** 全体構成の層（ハブ層を除く）。 */
export const ARCH_LAYERS: readonly ArchLayer[] = [
  {
    id: 'sources',
    title: '情報源',
    items: [
      {
        name: 'DMDSS',
        detail: '緊急地震速報・地震電文',
      },
      {
        name: 'P2P地震情報',
        detail: '地震・津波の発表',
      },
      {
        name: 'Wolfx',
        detail: '地震情報の補完',
      },
      {
        name: '気象庁防災情報XML',
        detail: '気象・津波・火山などの電文',
      },
      {
        name: '国外地震',
        detail: 'USGS・EMSC・BMKG・台湾CWA',
      },
      {
        name: '避難情報',
        detail: '都道府県ポータル＋Yahoo!天気・災害',
      },
    ],
  },
  {
    id: 'delivery',
    title: '配信',
    items: [
      {
        name: 'SSE プッシュ',
        detail: '新しい発表を即時に送る',
      },
      {
        name: 'REST',
        detail: '接続回復時に取りこぼし分を取得する',
      },
    ],
  },
  {
    id: 'surfaces',
    title: '提供面',
    items: [
      {
        name: 'ATLAS',
        detail: 'Discord Bot（日本語。コマンド名は英語）',
      },
      {
        name: 'ATLAS Global',
        detail: 'Discord Bot・英語',
      },
      {
        name: 'bosai',
        detail: 'Web サイト',
      },
      {
        name: 'クライアント5件',
        detail: 'Python・Java・Android・Windows・Windows C#',
      },
      {
        name: 'ATLAS API',
        detail: '限定提供',
      },
    ],
  },
  {
    id: 'users',
    title: '利用者',
    items: [
      {
        name: 'Discord サーバーのメンバー',
        detail: 'Bot の通知を受け取る',
      },
      {
        name: 'Web 閲覧者',
        detail: 'bosai で状況を確認する',
      },
      {
        name: 'アプリ利用者',
        detail: 'クライアントアプリで受け取る',
      },
    ],
  },
];

/** ハブ層の定義。 */
export const ARCH_HUB: ArchHub = {
  title: 'ハブ',
  name: 'ATLAS',
  detail: '発表の集約と配信を担います。',
  modules: [
    {
      name: '取り込み・正規化',
      detail: '形式の異なる発表を共通形式にそろえる',
    },
    {
      name: '重複排除',
      detail: '複数経路で届いた同じ発表を1件にまとめる',
    },
    {
      name: 'マスターデータ照合',
      detail: '地名・区域・観測点を正引きする',
    },
    {
      name: 'イベント保持',
      detail: 'イベントを保持し、再接続時の回復に使う',
    },
  ],
};

/** 震度の色見本。 */
export const SCALE_SWATCHES: readonly ScaleSwatch[] = [
  {
    code: '1',
    label: '震度1',
    color: '#9e9e9e',
  },
  {
    code: '2',
    label: '震度2',
    color: '#1e88e5',
  },
  {
    code: '3',
    label: '震度3',
    color: '#43a047',
  },
  {
    code: '4',
    label: '震度4',
    color: '#fdd835',
  },
  {
    code: '5-',
    label: '震度5弱',
    color: '#fb8c00',
  },
  {
    code: '5+',
    label: '震度5強',
    color: '#e53935',
  },
  {
    code: '6-',
    label: '震度6弱',
    color: '#c2185b',
  },
  {
    code: '6+',
    label: '震度6強',
    color: '#8e24aa',
  },
  {
    code: '7',
    label: '震度7',
    color: '#6a1b9a',
  },
];

/** 津波の段階。 */
export const TSUNAMI_LEVELS: readonly TsunamiLevel[] = [
  {
    name: '大津波警報',
    color: '#6a1b9a',
    guidance: 'ただちに高台や避難ビルへ避難',
  },
  {
    name: '津波警報',
    color: '#d32f2f',
    guidance: 'ただちに高台や避難ビルへ避難',
  },
  {
    name: '津波注意報',
    color: '#f9a825',
    guidance: '海や川に近づかない',
  },
  {
    name: '津波予報',
    color: '#42a5f5',
    guidance: '若干の海面変動が予想される段階',
  },
];

/** 情報源の一覧。 */
export const SOURCES: readonly Source[] = [
  {
    name: '気象庁',
    note: '地震・津波・台風などの公式発表',
  },
  {
    name: 'P2P地震情報',
    note: '地震情報の配信サービス',
  },
  {
    name: 'DMDSS（dmdata.jp）',
    note: '緊急地震速報などの電文配信',
  },
  {
    name: '気象庁防災情報XML',
    note: '警報・注意報や各種防災情報の電文',
  },
  {
    name: '台湾中央気象署CWA',
    note: '台湾周辺の地震情報',
  },
  {
    name: 'USGS',
    note: '米国地質調査所による世界の地震情報',
  },
  {
    name: 'EMSC',
    note: '欧州地中海地震センターによる世界の地震情報',
  },
  {
    name: 'BMKG',
    note: 'インドネシア気象気候地球物理庁による地震情報',
  },
  {
    name: 'PTWC（太平洋津波警報センター）',
    note: '太平洋域の津波警報・津波情報',
  },
  {
    name: 'GDACS',
    note: '世界の災害（熱帯低気圧・洪水・火山・干ばつ・山火事）の警報情報',
  },
  {
    name: '香港天文台（HKO）',
    note: '香港周辺で揺れを感じた地震の報告',
  },
  {
    name: '国土交通省 川の防災情報',
    note: '河川の水位・ダム情報',
  },
  {
    name: '環境省熱中症予防情報サイト',
    note: '熱中症警戒アラート',
  },
  {
    name: '環境省大気汚染物質広域監視システム（そらまめ君）',
    note: 'PM2.5 などの大気汚染物質の測定値と注意喚起',
  },
  {
    name: '消防庁',
    note: '災害の被害報（人的・住家被害の集計）',
  },
  {
    name: 'NEXCO東日本',
    note: '高速道路の通行止めなどの発表',
  },
  {
    name: '国土交通省 xROAD',
    note: '全国の道路の交通量データ（交通量API）',
  },
  {
    name: 'NOWPHAS（全国港湾海洋波浪情報網）',
    note: '港湾で観測される波浪の実況（有義波高・周期・波向）',
  },
];

/** マスターデータ全67データセット。 */
export const MASTER_DATASETS: readonly MasterDataset[] = [
  { name: '表層地盤データ（J-SHIS）', count: 6224800, note: '内部利用のみ・配信なし' },
  { name: '確率論的地震動予測地図（J-SHIS）', count: 5989018, note: '内部利用のみ・配信なし' },
  { name: '深部地盤データ（J-SHIS）', count: 3266221, note: '内部利用のみ・配信なし' },
  { name: '地すべり地形', count: 2338177 },
  { name: '国勢調査メッシュ人口', count: 1163775 },
  { name: '土砂災害危険箇所', count: 909130 },
  { name: '指定緊急避難場所', count: 115984 },
  { name: '指定避難所', count: 83450 },
  { name: '農業用ため池', count: 161778 },
  { name: '緊急輸送道路', count: 15246 },
  { name: '河川', count: 6894, note: '858水系' },
  { name: '地すべり防止区域', count: 6325 },
  { name: '河川観測点', count: 4430 },
  { name: '震度観測点', count: 4361 },
  { name: '活断層', count: 3248 },
  { name: '観測点の所属都道府県', count: 2845 },
  { name: '流域界', count: 2588 },
  { name: '高速道路のインターチェンジ・ジャンクション', count: 2384 },
  { name: '市区町村', count: 1898 },
  { name: '市区町村ポリゴン', count: 1898 },
  { name: '住宅ストック', count: 1898 },
  { name: '国勢調査（人口・世帯）', count: 1898 },
  { name: '市町村等（地震津波関係）', count: 1894 },
  { name: '市町村等（気象警報等）', count: 1805 },
  { name: '市町村等（火山関係）', count: 1745 },
  { name: '市町村等（指定河川洪水予報）', count: 1741 },
  { name: 'IOC潮位観測点', count: 1341 },
  { name: 'アメダス観測点（気象庁から取得）', count: 1286 },
  { name: 'アメダス観測点（静的マスター）', count: 1286 },
  { name: '世界の火山', count: 1209 },
  { name: 'ダム観測点', count: 875 },
  { name: '災害拠点病院', count: 790 },
  { name: '市町村等をまとめた地域等', count: 375 },
  { name: '台湾の行政区画', count: 368 },
  { name: '震央地名', count: 343 },
  { name: '土砂災害警戒区域', count: 269 },
  { name: '潮位観測点', count: 251 },
  { name: 'プレート境界', count: 241 },
  { name: '津波浸水想定区域', count: 241 },
  { name: '津波観測点', count: 239 },
  { name: '海底地震津波観測点', count: 237 },
  { name: '世界の国・地域', count: 237 },
  { name: '緊急地震速報の区域ポリゴン', count: 188 },
  { name: '世界地震観測網（GSN）', count: 174 },
  { name: '地すべり地形の索引', count: 150 },
  { name: '一次細分区域', count: 142 },
  { name: '火山', count: 111 },
  { name: '高潮浸水想定区域', count: 86, note: '都道府県×浸水深' },
  { name: '波浪観測点', count: 77 },
  { name: '全国・地方予報区等', count: 67 },
  { name: '津波区域', count: 66 },
  { name: '海岸線', count: 66 },
  { name: '津波予報区の海岸線', count: 66 },
  { name: '府県予報区等', count: 64 },
  { name: '緊急地震速報の府県予報区', count: 56 },
  { name: '地方海上予報区', count: 48 },
  { name: '地震情報の都道府県等', count: 47 },
  { name: '都道府県ポリゴン', count: 47 },
  { name: '天気予報くらべ', count: 47 },
  { name: 'DART津波ブイ', count: 39 },
  { name: '境界データのパッケージ', count: 27, note: '構成データセット数' },
  { name: '緊急地震速報の地方予報区', count: 14 },
  { name: '世界の地域区分', count: 12 },
  { name: '洪水浸水想定区域（浸水継続時間）', count: 7, note: '継続時間の区分別' },
  { name: '洪水浸水想定区域', count: 6, note: '浸水深の区分別' },
  { name: '洪水浸水想定区域（計画規模）', count: 6, note: '浸水深の区分別' },
  { name: '家屋倒壊等氾濫想定区域', count: 2, note: '危険区域の区分別' },
];

/** サイト共通の定数。 */
export const SITE: SiteInfo = {
  name: 'ATLAS Signal',
  hubName: 'ATLAS',
  bosaiUrl: 'https://bosai.vercel.app',
  githubOrgUrl: 'https://github.com/atlas-earth-signal',
};
