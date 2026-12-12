---
name:
  en: Ghost
aliases:
  - ghost-cli
  - Ghost CMS
category:
  main: web
  sub: backend
tags:
  - oss
  - self-hosted
  - saas
  - cli
icon: devicon:ghost/ghost-original.svg
summary:
  ja: Node.js製のブログ・メディア向け出版プラットフォーム。エディタ・テーマ・会員登録・有料購読・ニュースレター配信を標準で備え、Content APIでヘッドレスCMSとしても使える。セルフホストのほか公式のGhost(Pro)がある。MITライセンス。
  en: Independent technology for modern publishing, memberships, subscriptions and newsletters.
links:
  website: https://ghost.org/
  repo: https://github.com/TryGhost/Ghost
  docs: https://docs.ghost.org/
sources:
  github: TryGhost/Ghost
  npm: ghost
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
  - typescript
relations:
  depends:
    - nodejs
  alternatives:
    - wordpress
---

### ローカルで起動

```sh
npm install ghost-cli@latest -g
mkdir my-blog && cd my-blog
ghost install local
```

管理画面は `http://localhost:2368/ghost/`

### 操作

```sh
ghost start
ghost stop
ghost ls
ghost update
```

### Content API

```sh
curl "https://example.com/ghost/api/content/posts/?key=$CONTENT_API_KEY&limit=5"
```
