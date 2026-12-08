// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // 公開URLが決まったら設定する（Cloudflare Pages の *.pages.dev など）
  site: process.env.SITE_URL || 'https://stacklas.pages.dev',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
