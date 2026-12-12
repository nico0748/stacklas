// @ts-check
import { defineConfig } from 'astro/config';

// 公開URL: SITE_URL > Vercel の本番ドメイン（システム環境変数）> 既定値
const site =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  'https://stacklas.vercel.app';

export default defineConfig({
  site,
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  // フォントのサブセットを CSS に base64 で埋め込まない（CSS が肥大化して描画を止めるため）
  vite: { build: { assetsInlineLimit: 0 } },
});
