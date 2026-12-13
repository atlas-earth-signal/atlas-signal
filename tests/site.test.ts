// ============================================================
// サイト掲載データの検証
// 件数の正本（種別34件・提供面5件・マスターデータ67件）と、
// 提供面IDの集合を守る。
// ============================================================
import { describe, expect, it } from 'vitest';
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
} from '../src/data/site-data';

describe('掲載データ', () => {
  it('種別は34件でIDが重複しない', () => {
    expect(KINDS).toHaveLength(34);
    expect(new Set(KINDS.map((kind) => kind.id)).size).toBe(34);
  });

  it('提供面は5件でIDが重複しない', () => {
    expect(SERVICES).toHaveLength(5);
    expect(new Set(SERVICES.map((service) => service.id)).size).toBe(5);
  });

  it('種別IDは固定ページのパスと衝突しない', () => {
    const reserved = new Set([
      'about',
      'architecture',
      'assets',
      'favicon',
      'index',
      'kinds',
      'manifest',
      'robots',
      'services',
      'theme-init',
    ]);
    for (const kind of KINDS) {
      expect(reserved.has(kind.id)).toBe(false);
    }
  });

  it('全種別に説明と情報源がある', () => {
    for (const kind of KINDS) {
      expect(kind.description.length).toBeGreaterThan(0);
      expect(kind.source.length).toBeGreaterThan(0);
    }
  });

  it('Botが扱う種別は28件、国外地震のみは地震情報だけ', () => {
    expect(KINDS.filter((kind) => kind.coverage.atlas === 'full')).toHaveLength(28);
    expect(KINDS.filter((kind) => kind.coverage.global === 'foreign-quake-only')).toHaveLength(1);
  });

  it('提供面IDは想定の5件である', () => {
    expect(SERVICES.map((service) => service.id)).toEqual([
      'atlas-bot',
      'atlas-global',
      'bosai',
      'clients',
      'atlas-api',
    ]);
    expect(SITE.name).toBe('ATLAS Signal');
  });

  it('マスターデータは67件で名前が重複せず、合計件数が一致する', () => {
    expect(MASTER_DATASETS).toHaveLength(67);
    expect(new Set(MASTER_DATASETS.map((dataset) => dataset.name)).size).toBe(67);
    expect(MASTER_DATASETS.reduce((sum, dataset) => sum + dataset.count, 0)).toBe(20326634);
    expect(MASTER_DATASETS.find((dataset) => dataset.name === '震度観測点')?.count).toBe(4361);
    for (const dataset of MASTER_DATASETS) {
      expect(dataset.count).toBeGreaterThan(0);
    }
  });

  it('構成図は情報源・配信・提供面・利用者の4層（ハブは別枠）', () => {
    expect(ARCH_LAYERS.map((layer) => layer.id)).toEqual([
      'sources',
      'delivery',
      'surfaces',
      'users',
    ]);
  });
});

describe('掲載データの整合性', () => {
  it('種別・提供面のIDはURLに使える形式である', () => {
    for (const kind of KINDS) {
      expect(kind.id).toMatch(/^[a-z0-9-]+$/);
      expect(kind.name.length).toBeGreaterThan(0);
    }
    expect(new Set(KINDS.map((kind) => kind.name)).size).toBe(34);
    for (const service of SERVICES) {
      expect(service.id).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it('対応状況は定義済みの値だけで、提供面ごとの件数が一致する', () => {
    const statuses = new Set(['full', 'foreign-quake-only', 'none']);
    for (const kind of KINDS) {
      for (const status of Object.values(kind.coverage)) {
        expect(statuses.has(status)).toBe(true);
      }
    }
    expect(KINDS.filter((kind) => kind.coverage.bosai === 'full')).toHaveLength(34);
    expect(KINDS.filter((kind) => kind.coverage.clients === 'full')).toHaveLength(34);
    expect(KINDS.filter((kind) => kind.coverage.global === 'full')).toHaveLength(0);
  });

  it('提供面の掲載項目がすべて埋まっている', () => {
    for (const service of SERVICES) {
      expect(service.name.length).toBeGreaterThan(0);
      expect(service.fullName.length).toBeGreaterThan(0);
      expect(service.audience.length).toBeGreaterThan(0);
      expect(service.format.length).toBeGreaterThan(0);
      expect(service.status.length).toBeGreaterThan(0);
      expect(service.summary.length).toBeGreaterThan(0);
      expect(service.steps.length).toBeGreaterThan(0);
      expect(service.notes.length).toBeGreaterThan(0);
      if (service.link) {
        expect(service.link.href).toMatch(/^https:\/\//);
        expect(service.link.label.length).toBeGreaterThan(0);
      }
    }
  });

  it('Botのコマンド表は提供面ごとに重複しない', () => {
    const withCommands = SERVICES.filter((service) => service.commands);
    expect(withCommands.map((service) => service.id)).toEqual(['atlas-bot', 'atlas-global']);
    for (const service of withCommands) {
      const commands = service.commands ?? [];
      expect(new Set(commands.map((command) => command.name)).size).toBe(commands.length);
      for (const command of commands) {
        expect(command.description.length).toBeGreaterThan(0);
      }
    }
  });

  it('情報源は18件で名前が重複せず、注記がある', () => {
    expect(SOURCES).toHaveLength(18);
    expect(new Set(SOURCES.map((source) => source.name)).size).toBe(18);
    for (const source of SOURCES) {
      expect(source.note.length).toBeGreaterThan(0);
    }
  });

  it('震度の色見本と津波の段階は色コード形式が正しい', () => {
    expect(SCALE_SWATCHES).toHaveLength(9);
    expect(new Set(SCALE_SWATCHES.map((swatch) => swatch.code)).size).toBe(9);
    for (const swatch of SCALE_SWATCHES) {
      expect(swatch.color).toMatch(/^#[0-9a-f]{6}$/);
      expect(swatch.label.length).toBeGreaterThan(0);
    }
    expect(TSUNAMI_LEVELS).toHaveLength(4);
    expect(new Set(TSUNAMI_LEVELS.map((level) => level.name)).size).toBe(4);
    for (const level of TSUNAMI_LEVELS) {
      expect(level.color).toMatch(/^#[0-9a-f]{6}$/);
      expect(level.guidance.length).toBeGreaterThan(0);
    }
  });

  it('構成図の各層とハブに項目があり、説明が埋まっている', () => {
    for (const layer of ARCH_LAYERS) {
      expect(layer.title.length).toBeGreaterThan(0);
      expect(layer.items.length).toBeGreaterThan(0);
      for (const item of layer.items) {
        expect(item.name.length).toBeGreaterThan(0);
        expect(item.detail.length).toBeGreaterThan(0);
      }
    }
    expect(ARCH_HUB.modules).toHaveLength(4);
    expect(ARCH_HUB.name).toBe('ATLAS');
  });

  it('マスターデータの件数は正の整数である', () => {
    for (const dataset of MASTER_DATASETS) {
      expect(Number.isInteger(dataset.count)).toBe(true);
      if (dataset.note !== undefined) {
        expect(dataset.note.length).toBeGreaterThan(0);
      }
    }
  });

  it('サイト共通の外部URLはHTTPSである', () => {
    expect(new URL(SITE.bosaiUrl).protocol).toBe('https:');
    expect(new URL(SITE.githubOrgUrl).protocol).toBe('https:');
    expect(SITE.hubName).toBe('ATLAS');
  });

  it('種別詳細からリンクする提供面IDがすべて存在する', () => {
    const ids = new Set(SERVICES.map((service) => service.id));
    for (const id of ['atlas-bot', 'atlas-global', 'bosai', 'clients']) {
      expect(ids.has(id)).toBe(true);
    }
  });
});
