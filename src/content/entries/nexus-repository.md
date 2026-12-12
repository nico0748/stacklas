---
name:
  en: Sonatype Nexus Repository
aliases:
  - Nexus
  - Nexus Repository Manager
  - nexus3
category:
  main: devtools
  sub: package-manager
tags:
  - self-hosted
  - server
  - freemium
icon: si:sonatype
summary:
  ja: Sonatype製のアーティファクトリポジトリ。Maven・npm・PyPI・NuGet・Dockerなどのプライベートリポジトリとプロキシ（キャッシュ）をセルフホストで提供する。3.77以降のバイナリ配布はCommunity Edition（無料、PostgreSQL対応、コンポーネント数などの上限あり）と有償のProになり、OSS版バイナリは終了した（EPLのコアのソースはnexus-publicで公開継続）。
  en: Universal artifact repository manager.
useCases:
  - 社内向けのMavenやnpmのプライベートリポジトリを自前で立てたいとき
  - 外部レジストリをキャッシュしてビルドを安定・高速化したいとき
  - Dockerイメージなど複数形式の成果物をセルフホストで管理したいとき
links:
  website: https://www.sonatype.com/products/sonatype-nexus-repository
  repo: https://github.com/sonatype/nexus-public
  docs: https://help.sonatype.com/en/sonatype-nexus-repository.html
sources:
  github: sonatype/nexus-public
platforms:
  - linux
  - macos
  - windows
languages:
  - java
---

### Docker で起動

```sh
docker run -d -p 8081:8081 --name nexus -v nexus-data:/nexus-data sonatype/nexus3
```

初回の admin パスワード（http://localhost:8081 でログイン後に変更）

```sh
docker exec nexus cat /nexus-data/admin.password
```

### クライアントの設定例

npm の group リポジトリを使う

```sh
npm config set registry http://localhost:8081/repository/npm-group/
```

pip のプロキシリポジトリを使う

```sh
pip install --index-url http://localhost:8081/repository/pypi-proxy/simple requests
```
