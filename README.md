# Stacklas

**Stack + Atlas** — 開発で使う技術スタックを、分野の垣根なく一覧・検索するための自分用リファレンスサイト。
Web・モバイル・DB・機械学習・画像処理・AIエージェント・セキュリティ・インフラ・開発ツールを一つの地図として扱います。

- 一覧と説明は手で書き（YAML/Markdown）、変わりやすいメタ情報（バージョン・ライセンス・スター数・更新日）は API から自動取得します。
- PR のたびにデータを自動検証し、定期実行でメタ情報を更新します。

## 機能（MVP）

| ID | 機能 | 実装 |
| --- | --- | --- |
| F-01 | 一覧 | `/` にカード表示、`/c/<カテゴリ>/` でカテゴリ別表示 |
| F-02 | 全文検索 | 一覧の即時検索（名前・別名・概要・タグを日英で。表記ゆれを吸収）＋ `/search/` で Pagefind によるチートシート込みの全文検索 |
| F-03 | 絞り込み・並び替え | カテゴリ・中カテゴリ（セキュリティ用途区分）・タグ・ライセンス・OS・言語・要許可フラグ／名前・スター数・更新日。状態は URL に保存 |
| F-04 | 詳細ページ | 基本情報、メタ情報（取得元・取得日時つき）、双方向の関係、チートシート（コピーボタンつき）、セキュリティ注意書き |
| F-05 | My Stack | `/my-stack/` 使っているツールを登録し、前回の確認後に出た新しいバージョンを一覧。登録は端末の localStorage のみ。ホーム画面に置いてオフラインでも使える（PWA）。要件は [docs/requirements/my-stack.md](docs/requirements/my-stack.md) |
| F-06 | Compare | `/compare/?ids=a,b` 2〜4 個のツールを並べて、用途・対応環境・ライセンス・更新状況・使われ方の違いを確認し、選定メモを書き出す。要件は [docs/requirements/compare.md](docs/requirements/compare.md) |
| F-09 | メタ情報の自動更新 | `.github/workflows/update-meta.yml`（毎日 03:00 JST）。失敗した項目は前回値を保持 |
| F-10 | データの自動検証 | `.github/workflows/validate.yml`（PR ごと）。スキーマ・分類 ID・関係先 ID・重複・リンク切れ |

## 開発

```sh
npm install
npm run dev            # 開発サーバー（全文検索は build 後のみ動作）
npm run build          # 静的ビルド + Pagefind インデックス生成 → dist/
npm run preview        # ビルド結果を確認
npm test               # 単体テスト（バージョン比較・My Stack の保存処理・Compare の判定）
npm run validate       # データ検証
npm run validate:links # データ検証 + リンク切れチェック
GITHUB_TOKEN=xxx npm run update-meta   # メタ情報を取得（ID を渡すとその分だけ）
```

Node.js 22（`.nvmrc`）が必要です。

## エントリの追加

`src/content/entries/<id>.md` を1ファイル追加するだけです。ファイル名が ID（URL）になります。

~~~markdown
---
name:
  en: Nmap
  # ja: 日本語名（英語名と同じなら省略）
aliases: [nmap]                # 検索用の別名
category: { main: security, sub: recon }
tags: [oss, cli]
# icon: devicon:<dir>/<file>.svg | si:<slug> | file:<filename>   （nmap は public/icons/nmap.png を自動検出するので省略）
summary:
  ja: ネットワーク探索・ポートスキャンの定番ツール。…
  en: Network discovery and security auditing tool.   # 省略可
useCases:                      # 「こんなときに使える」：向いている具体的な場面（「〜とき」で終える1文、2〜4項目）
  - 社内ネットワークで稼働中のホストと開いているポートを洗い出したいとき
  - 許可を得たサーバーのサービスや OS のバージョンを特定したいとき
links:
  website: https://nmap.org/
  repo: https://github.com/nmap/nmap
  docs: https://nmap.org/book/man.html
sources:                       # 自動取得の取得元（あるものだけ）
  github: nmap/nmap            # スター数・最終更新・ライセンス・Releases
  # npm: パッケージ名 / pypi: パッケージ名 / crates: クレート名 / endoflife: 製品名
  # versionFrom: github | npm | pypi | crates | endoflife | none  （省略時 npm > pypi > crates > endoflife > github）
  # tagPattern: '^v?(\d+\.\d+\.\d+)$'  … Releases が無い・別部品と混ざるとき、版を表すタグの正規表現
  # versionScheme: calver                … 26.12.0 のような 2 桁年の日付版
license: NPSL                  # 自動取得できない場合の手動値
platforms: [linux, macos, windows]
languages: [c, cpp, lua]
relations:                     # 片方に書けば両方の詳細ページに表示される
  depends: []
  alternatives: [masscan]
  pairs: [httpx-pd, nuclei]
security:
  caution: true                # 攻撃にも使えるツールは true（セキュリティカテゴリでは必須）
---

### よく使うコマンド

ホスト発見のみ

```sh
nmap -sn 192.168.1.0/24
```
~~~

`useCases` はページ上部の「こんなときに使える」に表示されます。無いと `npm run validate` が警告を出します。本文（Markdown）がチートシートになります。コードブロックにはコピーボタンが自動で付きます。

### アイコン

すべてのエントリにアイコンを付けます。指定方法は次の3つで、上から順に優先されます。

| 方法 | 書き方 | 例 |
| --- | --- | --- |
| [devicon](https://devicon.dev/)（カラーロゴ） | `icon: devicon:<dir>/<file>.svg` | `devicon:react/react-original.svg` |
| [Simple Icons](https://simpleicons.org/)（ブランドカラーの単色ロゴ） | `icon: si:<slug>` | `si:bitwarden` |
| 自前の画像 | `icon: file:<filename>`（`public/icons/` 内） | `file:nmap.png` |

`icon` を省略すると `public/icons/<id>.png|svg|webp` を自動で使います。どれも無い場合はカテゴリ色の頭文字アイコンで代用し、`npm run validate` が警告を出します。自前の画像は公式リポジトリ・公式サイトのロゴを、透過背景の正方形（128px 程度）にして置いてください。devicon・Simple Icons の SVG はビルド時に `/icons/gen/<id>.svg` として書き出されます。

カテゴリ・タグ・OS・言語の ID は [`src/data/taxonomy.yaml`](src/data/taxonomy.yaml) に定義されたものだけが使えます。新しく必要なら先にそちらへ追加してください。

## 構成例（アーキテクチャ図）

各ツールの詳細ページには、そのツールが実際のシステムのどこに入るかを示す構成例を載せています。`src/content/architectures/<エントリID>.yaml` にノードとエッジを書くだけで、ビルド時に [ELK](https://eclipse.dev/elk/) が自動でレイアウトし、SVG として埋め込みます。図に出てくるほかのツールのページにも「ほかの構成例での登場」として自動で表示されます。書き方は [docs/architecture.md](docs/architecture.md) を参照してください。

## My Stack とオフライン対応

- 登録内容は `localStorage` の `stacklas:stack` にだけあり、サーバーには送りません（`src/lib/stack.ts`）。
- バージョンの比較と、自動取得した値を採用するかの判断は `src/lib/version.mjs` を画面と `scripts/update-meta.mjs` で共用します。プレリリースや旧系列への後退は採用せず、前回の値を残して警告します。
- `scripts/build-sw.mjs` がビルド後に `dist/sw.js` を作ります。オフラインで開けるのは My Stack だけで、通信できるときは常に最新のページを表示します。開発サーバーでは Service Worker を登録しません。

## Compare の判定

- 違いの判定は `src/lib/compare.ts`、データの組み立ては `src/lib/compare-data.ts`（`/compare/data/<id>.json` を 1 ツール 1 ファイルで出力）にあります。
- 片方でも未記入の項目は「違い」と扱いません。点数や順位は付けません。
- `languages` には、ツールが対応する言語と、ツール自体が書かれている言語が混ざっています。違いの判定に使うのは、全員がライブラリ・フレームワーク、またはリンターやテストなど言語を対象にする分類のときだけです。

## 表示の速さ

- トップ・構成例の一覧・詳細ページの「ほかの構成例での登場」は、先頭だけを HTML に入れ、残りは `src/pages/parts/` が `/parts/…` に書き出した断片を、使うときに読み込みます（`src/scripts/parts.ts`）。件数は `src/lib/parts.ts` で決めています。断片は検索エンジンにも Pagefind にも載せません。
- 日本語フォントは、使っている文字をよく使う順にまとめたもの（`src/assets/fonts/`、書体名 `Stacklas Sans`）を先に使い、そこに無い文字だけ @fontsource の IBM Plex Sans JP を読み込みます。文章を足すたびに作り直す必要はありません。作り直すときは `scripts/fonts/measure.mjs`（文字を数える）と `scripts/fonts/build.py`（ファイルを作る）を順に実行します。
- リンクにポインターを載せると、対応ブラウザは移動先の HTML を先読みします（`Base.astro` の Speculation Rules）。

## 構成

```
src/
  content/entries/*.md   エントリ（手動データ）
  content/architectures/*.yaml  構成例（アーキテクチャ図のノードとエッジ）
  lib/architecture.mjs   構成例のスキーマと検証
  lib/diagram.mjs        構成例の自動レイアウト（ELK）と SVG 生成
  content.config.ts      コンテンツコレクション定義
  lib/schema.mjs         エントリのスキーマ（Astro と検証スクリプトで共有）
  data/taxonomy.yaml     分類体系（カテゴリ・タグ・OS・言語）
  data/meta.json         自動取得したメタ情報（手で編集しない）
  lib/icons.mjs          アイコンの解決と SVG 生成
public/icons/            公式ロゴを加工したアイコン画像
  pages/                 一覧・カテゴリ・詳細・構成例・全文検索
scripts/
  validate.mjs           データ検証（F-10）
  update-meta.mjs        メタ情報の取得（F-09）
  build-sw.mjs           Service Worker の生成（F-05）
  fonts/                 日本語フォントのまとめ直し
tests/                   単体テスト
```

## 技術選定

| 領域 | 採用 | 理由 |
| --- | --- | --- |
| サイト生成 | Astro（SSG） | コンテンツコレクションで YAML/Markdown を型付き・スキーマ検証つきで扱える。JS は一覧の絞り込みとコピーボタンだけ |
| データ | リポジトリ内の Markdown（YAML フロントマター） | PR で編集・レビューしやすい。手動データと自動データ（meta.json）をファイルで分離 |
| 検索 | 一覧: 埋め込みインデックスでの部分一致 / 全文: Pagefind | 日本語の名前・別名は部分一致の方が確実なため一覧は自前で即時検索。チートシートまで含む全文検索はビルド時インデックスの Pagefind |
| 自動更新 | GitHub Actions の定期実行 | 無料枠内。`GITHUB_TOKEN` で認証して API レート制限内に収める |
| ホスティング | Vercel | GitHub 連携で main への push ごとに自動デプロイ。静的サイトなら Hobby プランの無料枠内 |

## デプロイ（Vercel）

1. Vercel ダッシュボード → Add New… → Project → このリポジトリを Import
2. ビルド設定は [`vercel.json`](vercel.json) で固定済み（Framework `Astro`、Build Command `npm run build`、Output Directory `dist`）。`npm run build` に Pagefind の索引生成が含まれるので、上書きしないでください
3. Node.js は `package.json` の `engines`（22.x）が使われます
4. 独自ドメインを使う場合は環境変数 `SITE_URL=https://…` を設定（未設定なら Vercel の本番ドメインを自動で使います）

main への push（メタ情報の毎日の自動コミットを含む）で本番デプロイ、PR ごとにプレビューデプロイが作られます。
