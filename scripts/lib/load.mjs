// エントリと分類体系を読み込む（Astro を介さずに Node から使う）
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load as yamlLoad } from 'js-yaml';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const entriesDir = join(root, 'src/content/entries');
export const metaPath = join(root, 'src/data/meta.json');

export function loadTaxonomy() {
  return yamlLoad(readFileSync(join(root, 'src/data/taxonomy.yaml'), 'utf8'));
}

/** @returns {{ id: string, file: string, data: any, body: string }[]} */
export function loadEntries() {
  return readdirSync(entriesDir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((file) => {
      const raw = readFileSync(join(entriesDir, file), 'utf8');
      const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
      if (!m) throw new Error(`${file}: フロントマター（--- で囲んだ YAML）が見つかりません`);
      return { id: file.replace(/\.md$/, ''), file, data: yamlLoad(m[1]) ?? {}, body: m[2] };
    });
}
