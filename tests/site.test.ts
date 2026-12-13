// ============================================================
// サイト掲載データの検証
// 件数の正本（種別34件・提供面5件）と、提供面IDの集合を守る。
// ============================================================
import { describe, expect, it } from 'vitest';
import { ARCH_LAYERS, KINDS, SERVICES, SITE } from '../src/data/site-data';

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
    const reserved = new Set(['about', 'architecture', 'kinds', 'services']);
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

  it('構成図は情報源・配信・提供面・利用者の4層（ハブは別枠）', () => {
    expect(ARCH_LAYERS.map((layer) => layer.id)).toEqual([
      'sources',
      'delivery',
      'surfaces',
      'users',
    ]);
  });
});
