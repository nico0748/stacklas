// 学習ガイド（プログラミング言語の基本文法・主要コード例）のスキーマ。
// データ: src/content/learn/<エントリID>.md（フロントマター + 本文 Markdown）
// Astro のコンテンツコレクションと scripts/validate.mjs の両方から使う。
import { z } from 'astro/zod';

const url = z.string().regex(/^https:\/\/[^\s]+$/, 'https:// で始まる URL');

export const learnSchema = z
  .object({
    /** ガイドの前置き（1〜2文）。省略可 */
    intro: z.string().min(1).optional(),
    /** 手元で動かす前提（例: 「Python 3.12 以降」） */
    requires: z.string().min(1).optional(),
    /** ブラウザで試せる公式・準公式のプレイグラウンド */
    playground: url.optional(),
    /** 次に読む教材（公式チュートリアルなど） */
    resources: z.array(z.object({ label: z.string().min(1), url })).default([]),
  })
  .strict();
