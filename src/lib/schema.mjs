// エントリのスキーマ定義。Astro のコンテンツコレクションと scripts/validate.mjs の両方から使う。
import { z } from 'astro/zod';
import { iconPattern } from './icons.mjs';

const slug = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, 'ID は英小文字・数字・ハイフンのみ');
const url = z.string().regex(/^https:\/\/[^\s]+$/, 'https:// で始まる URL');
const localized = z.object({
  ja: z.string().min(1).optional(),
  en: z.string().min(1),
});

export const versionSources = ['github', 'npm', 'pypi', 'crates', 'endoflife', 'none'];

export const entrySchema = z
  .object({
    // ID はファイル名（例: nmap.md → nmap）
    name: localized,
    aliases: z.array(z.string().min(1)).default([]),
    category: z.object({ main: slug, sub: slug }),
    tags: z.array(slug).default([]),
    summary: z.object({
      ja: z.string().min(10, '概要（日本語）は10文字以上'),
      en: z.string().optional(),
    }),
    // 「こんなときに使える」：このツールが向いている具体的な場面（「〜とき」で終える1文、2〜4項目）
    useCases: z.array(z.string().min(8).regex(/とき$/, '「〜とき」で終える')).max(5).default([]),
    links: z
      .object({
        website: url.optional(),
        repo: url.optional(),
        docs: url.optional(),
      })
      .refine((l) => l.website || l.repo || l.docs, 'links に最低1つの URL が必要'),
    // 自動取得の取得元。npm / pypi / crates / endoflife はパッケージ名・製品名
    sources: z
      .object({
        github: z.string().regex(/^[\w.-]+\/[\w.-]+$/, 'owner/repo 形式').optional(),
        npm: z.string().optional(),
        pypi: z.string().optional(),
        crates: z.string().optional(),
        endoflife: z.string().optional(),
        versionFrom: z.enum(versionSources).optional(),
        // GitHub Releases から最新版を正しく取れないとき、版を表すタグの正規表現（丸括弧があればその部分が版）
        tagPattern: z.string().refine((p) => { try { new RegExp(p); return true; } catch { return false; } }, '正規表現として読めません').optional(),
        // 2桁年などで始まる日付版。4桁の年で始まる版は自動で判定する
        versionScheme: z.enum(['calver']).optional(),
      })
      .refine((s) => !s.tagPattern || s.github, 'tagPattern には github の指定が必要')
      .default({}),
    // アイコン（devicon:<dir>/<file>.svg / si:<slug> / file:<filename>）。
    // 省略時は public/icons/<id>.png|svg|webp を自動検出し、無ければ頭文字アイコン
    icon: z.string().regex(iconPattern, 'devicon:<dir>/<file>.svg / si:<slug> / file:<filename> のいずれか').optional(),
    // 自動取得できない場合の手動値
    license: z.string().optional(),
    version: z.string().optional(),
    platforms: z.array(slug).default([]),
    languages: z.array(slug).default([]),
    relations: z
      .object({
        depends: z.array(slug).default([]),
        alternatives: z.array(slug).default([]),
        pairs: z.array(slug).default([]),
      })
      .default({ depends: [], alternatives: [], pairs: [] }),
    security: z
      .object({
        // true のとき詳細ページに「許可された環境・対象に対してのみ使用」の注意書きを表示
        caution: z.boolean(),
      })
      .optional(),
  })
  .strict();
