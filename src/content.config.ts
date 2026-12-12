import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { entrySchema } from './lib/schema.mjs';
import { architectureSchema } from './lib/architecture.mjs';

const entries = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/entries' }),
  schema: entrySchema,
});

// 構成例（アーキテクチャ図）。ファイル名 = 主役のエントリ ID
const architectures = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/architectures' }),
  schema: architectureSchema,
});

export const collections = { entries, architectures };
