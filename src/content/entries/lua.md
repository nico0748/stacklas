---
name:
  en: Lua
category:
  main: languages
  sub: language
tags:
  - oss
  - embedded
icon: devicon:lua/lua-original.svg
summary:
  ja: ブラジルの PUC-Rio で生まれた、アプリに組み込んで使うための軽量なスクリプト言語。ゲームの拡張スクリプトや Neovim の設定、Redis・Nginx（OpenResty）・Wireshark・Nmap のスクリプトとして広く使われている。2025年12月の 5.5 では、グローバル変数を明示的に宣言する global 文が入った。
  en: Powerful, efficient, lightweight, embeddable scripting language.
useCases:
  - ゲームやアプリにスクリプトによる拡張機能を組み込みたいとき
  - Neovimの設定やプラグインを書きたいとき
  - Nginx（OpenResty）やRedisの中で軽い処理を動かしたいとき
links:
  website: https://www.lua.org/
  repo: https://github.com/lua/lua
  docs: https://www.lua.org/manual/5.5/
sources:
  github: lua/lua
  versionFrom: none
version: 5.5.1
license: MIT
platforms:
  - linux
  - macos
  - windows
languages:
  - lua
relations:
  pairs:
    - neovim
    - redis
    - nmap
    - wireshark
  alternatives:
    - python
---

### 実行と REPL

バージョン確認とスクリプトの実行

```sh
lua -v
lua script.lua arg1 arg2      # 引数はテーブル arg に入る
```

1 行だけ実行・対話モード

```sh
lua -e 'print(_VERSION, 2^10)'
lua                           # REPL（終了は Ctrl+D）
lua -i script.lua             # 実行後に REPL に入る
```

### LuaRocks でモジュールを管理

```sh
luarocks install luasocket
luarocks install --local penlight   # ~/.luarocks に入れる
luarocks list
eval "$(luarocks path)"             # LUA_PATH / LUA_CPATH を設定
```

### バイトコードのコンパイル

構文チェックとバイトコードへのコンパイル（バイトコードはバージョン間で互換性がない）

```sh
luac -p script.lua
luac -o script.luac script.lua
lua script.luac
```
