---
name:
  en: btop
aliases:
  - btop++
  - bpytop
  - bashtop
category:
  main: observability
  sub: monitoring
tags:
  - oss
  - cli
summary:
  ja: C++ 製のモダンなターミナル用リソースモニタ。CPU・メモリ・ディスク・ネットワーク・プロセスをグラフ付きで一画面に表示し、マウス操作・テーマ・GPU 使用率の表示に対応する。bashtop／bpytop の後継。Apache-2.0。
  en: A monitor of resources.
useCases:
  - サーバーの CPU・メモリ・ネットワークの負荷をグラフで一目で確認したいとき
  - ターミナル上でマウス操作しながらプロセスを調べたいとき
  - GPU 使用率も含めてマシンのリソース状況を見たいとき
links:
  repo: https://github.com/aristocratos/btop
sources:
  github: aristocratos/btop
platforms:
  - linux
  - macos
languages:
  - cpp
relations:
  alternatives:
    - htop
---

### インストールと起動

```sh
sudo apt install btop      # Debian / Ubuntu
brew install btop          # macOS
btop
btop --preset 1            # 表示プリセットを指定して起動
```

### キー操作

```text
Esc / m    メインメニュー（設定・ヘルプ）
1〜4       CPU / メモリ / ネットワーク / プロセスの各ボックスを表示切り替え
p          表示プリセットの切り替え
← / →      プロセスの並べ替え列を変更、r で昇順／降順
f          プロセスのフィルタ
e          ツリー表示の切り替え
t / k      選択中のプロセスに SIGTERM / SIGKILL
q          終了
```

設定ファイルは `~/.config/btop/btop.conf`（メニューの Options からも変更できる）
