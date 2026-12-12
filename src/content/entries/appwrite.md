---
name:
  en: Appwrite
aliases:
  - appwrite
  - appwrite-cli
category:
  main: web
  sub: backend
tags:
  - oss
  - self-hosted
  - saas
  - freemium
  - cli
icon: devicon:appwrite/appwrite-original.svg
summary:
  ja: オープンソースのBaaS。認証・DB・ストレージ・Functions・メッセージング・リアルタイム・サイトホスティング（Sites）をまとめて提供し、Dockerでセルフホストするか、無料枠のあるAppwrite Cloudを使う。Web・Flutter・Apple・Android向けSDKがある。BSD-3-Clause。
  en: The developer infrastructure for building web, mobile, and AI apps.
useCases:
  - 認証・DB・ストレージをまとめた BaaS をセルフホストしたいとき
  - Flutter やモバイルアプリのバックエンドを手早く用意したいとき
  - Firebase に近い機能を OSS で使いたいとき
links:
  website: https://appwrite.io/
  repo: https://github.com/appwrite/appwrite
  docs: https://appwrite.io/docs
sources:
  github: appwrite/appwrite
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - php
  - typescript
relations:
  depends:
    - docker
  alternatives:
    - supabase
    - firebase
---

### セルフホスト（Docker）

セットアップウィザードが `127.0.0.1:20080` で起動する

```sh
docker run -it --rm \
    --publish 127.0.0.1:20080:20080 \
    --volume /var/run/docker.sock:/var/run/docker.sock \
    --volume "$(pwd)"/appwrite:/usr/src/code/appwrite:rw \
    --entrypoint="install" \
    appwrite/appwrite:2.8.0
```

### CLI

```sh
npm install -g appwrite-cli
appwrite login
appwrite init project
```

### Web SDK

```js
import { Client, Databases } from 'appwrite';

const client = new Client()
  .setEndpoint('https://<REGION>.cloud.appwrite.io/v1')
  .setProject('<PROJECT_ID>');
const databases = new Databases(client);
```
