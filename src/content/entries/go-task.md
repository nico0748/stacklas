---
name:
  en: Task (go-task)
aliases:
  - go-task
  - Taskfile
  - task
category:
  main: devtools
  sub: task-runner
tags:
  - oss
  - cli
icon: si:task
summary:
  ja: Go製のタスクランナー／ビルドツール。Taskfile.ymlにYAMLでタスクを書き、依存関係、sources/generatesによる変更検知でのスキップ、変数やインクルードに対応する。単一バイナリでクロスプラットフォーム。
  en: A fast, cross-platform build tool inspired by Make, designed for modern workflows.
useCases:
  - よく使う開発コマンドをYAMLでタスクとしてまとめたいとき
  - ソースに変更がないときはビルドタスクをスキップさせたいとき
  - Makefileの癖を避けてWindowsでも同じタスク定義を動かしたいとき
links:
  website: https://taskfile.dev/
  repo: https://github.com/go-task/task
sources:
  github: go-task/task
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - yaml
relations:
  alternatives:
    - make-gnu
    - mise
---

### Taskfile.yml の例

```yaml
version: '3'

tasks:
  build:
    deps: [generate]
    sources:
      - ./**/*.go
    generates:
      - ./bin/app
    cmds:
      - go build -o bin/app .

  generate:
    cmds:
      - go generate ./...

  test:
    desc: Run tests
    cmds:
      - go test ./... {{.CLI_ARGS}}
```

### 実行

雛形を作る / タスク一覧 / 実行（`--` 以降は CLI_ARGS）

```sh
task --init
task --list
task build
task test -- -run TestFoo
```
