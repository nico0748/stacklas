---
name:
  en: WordPress
aliases:
  - wp
  - wp-cli
  - WordPress.org
category:
  main: web
  sub: backend
tags:
  - oss
  - self-hosted
  - cli
icon: devicon:wordpress/wordpress-plain.svg
summary:
  ja: Web全体の4割前後を占めるとされる、PHP製の世界で最も使われているCMS。プラグインとテーマで機能やデザインを拡張でき、ブロックエディタ（Gutenberg）で編集する。REST APIを使ってヘッドレスCMSとしても使える。GPLv2以降。
  en: Open source software you can use to create a beautiful website, blog, or app.
useCases:
  - プログラミングなしで更新できるブログやサイトを立ち上げたいとき
  - プラグインで問い合わせフォームや EC 機能を足したいとき
  - 既存の WordPress をヘッドレス CMS としてフロントと分離したいとき
links:
  website: https://wordpress.org/
  repo: https://github.com/WordPress/WordPress
  docs: https://developer.wordpress.org/
sources:
  github: WordPress/WordPress
  endoflife: wordpress
  versionFrom: endoflife
platforms:
  - linux
  - macos
  - windows
languages:
  - php
  - javascript
relations:
  pairs:
    - mysql
---

### WP-CLI でインストール

```sh
wp core download --locale=ja
wp config create --dbname=wordpress --dbuser=wp --dbpass=secret
wp core install --url=example.test --title="My Site" \
  --admin_user=admin --admin_email=admin@example.com
```

### プラグイン・テーマ・更新

```sh
wp plugin install query-monitor --activate
wp theme install twentytwentyfive --activate
wp core update && wp plugin update --all
```

### REST API

```sh
curl "https://example.com/wp-json/wp/v2/posts?per_page=5"
```
