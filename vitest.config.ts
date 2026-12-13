// ============================================================
// Vitest 設定
// ============================================================
import { defineConfig } from 'vitest/config';

/** Vitest の設定。 */
export default defineConfig({ test: { include: ['tests/**/*.test.ts'] } });
