import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { entrySchema } from './lib/schema.mjs';
import { architectureSchema } from './lib/architecture.mjs';
import { learnSchema, learnMoreSchema } from './lib/learn.mjs';

const entries = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/entries' }),
  schema: entrySchema,
});

// 構成例（アーキテクチャ図）。ファイル名 = 主役のエントリ ID
const architectures = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/architectures' }),
  schema: architectureSchema,
});

// 学習ガイド（言語の基本文法・主要コード例）。ファイル名 = エントリ ID
const learn = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/learn' }),
  schema: learnSchema,
});

// 学習ガイドの続き（その言語ならではの書き方・実装例・ライブラリ）。書き方は docs/learn.md
const learnMore = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/learn-more' }),
  schema: learnMoreSchema,
});

export const collections = { entries, architectures, learn, learnMore };
