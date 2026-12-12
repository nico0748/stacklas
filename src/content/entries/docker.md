---
name:
  en: Docker
category:
  main: infra
  sub: container
tags:
  - oss
  - cli
icon: devicon:docker/docker-original.svg
summary:
  ja: アプリと依存関係をコンテナイメージにまとめて、どこでも同じように動かすためのプラットフォーム。開発環境の再現やデプロイの基本。
  en: Platform for building and running containers.
useCases:
  - 開発環境をチーム全員で同じ状態に再現したいとき
  - アプリを依存ごとイメージにして本番へ持っていきたいとき
  - DBやRedisをローカルに手軽に立ち上げたいとき
links:
  website: https://www.docker.com/
  repo: https://github.com/moby/moby
  docs: https://docs.docker.com/
sources:
  github: moby/moby
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  alternatives:
    - podman
---

### イメージとコンテナ

ビルドしてタグ付け

```sh
docker build -t myapp:latest .
```

実行（ポート公開・終了時削除）

```sh
docker run --rm -p 8080:80 myapp:latest
```

動作中コンテナに入る

```sh
docker exec -it <container> sh
```

ログを追う

```sh
docker logs -f <container>
```

不要なデータを掃除

```sh
docker system prune
```

### Compose

起動 / 停止

```sh
docker compose up -d
docker compose down
```

再ビルドして起動

```sh
docker compose up -d --build
```
