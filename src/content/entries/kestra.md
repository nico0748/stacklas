---
name:
  en: Kestra
category:
  main: automation
  sub: orchestration
tags:
  - oss
  - self-hosted
  - gui
summary:
  ja: YAML でフローを宣言するイベント駆動のオーケストレーター。Python・SQL・シェルなど任意の言語のタスクを動かせ、UI エディタと豊富なプラグインを持つ。Java 製で Apache-2.0、エンタープライズ版は有料。
  en: Event-driven declarative orchestration platform.
useCases:
  - YAMLでデータパイプラインを宣言的に定義したいとき
  - PythonやSQL、シェルなど言語の違うタスクを1つのフローにまとめたいとき
  - UIエディタでフローを編集・監視したいとき
links:
  website: https://kestra.io/
  repo: https://github.com/kestra-io/kestra
  docs: https://kestra.io/docs
sources:
  github: kestra-io/kestra
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - java
  - yaml
relations:
  depends:
    - docker
---

### Docker で起動

ローカル用（http://localhost:8080）

```sh
docker run --pull=always --rm -it -p 8080:8080 --user=root \
  -v /var/run/docker.sock:/var/run/docker.sock -v /tmp:/tmp \
  kestra/kestra:latest server local
```

### フロー定義（YAML）

```yaml
id: hello_world
namespace: company.team

tasks:
  - id: hello
    type: io.kestra.plugin.core.log.Log
    message: Hello World!

triggers:
  - id: daily
    type: io.kestra.plugin.core.trigger.Schedule
    cron: "0 9 * * *"
```
