---
name:
  en: KeePass
aliases:
  - KeePass Password Safe
  - KeePass 2
category:
  main: security
  sub: secret-vault
tags:
  - oss
  - gui
summary:
  ja: Dominik Reichl によるオープンソースのパスワードマネージャ。パスワードを AES-256 や ChaCha20 で暗号化したローカルのデータベースファイル（KDBX）に保存し、クラウドに依存しない。Windows 向けの .NET アプリで、自動入力（Auto-Type）、トリガー、豊富なプラグイン、日本語を含む言語ファイルを備える。KDBX は KeePassXC などの互換アプリでも開ける。GPL-2.0。
  en: Free, open source, light-weight and easy-to-use password manager.
useCases:
  - パスワードをクラウドに置かずに Windows のローカルで管理したいとき
  - 自動入力で Windows アプリのログインを楽にしたいとき
  - プラグインでパスワード管理の機能を拡張したいとき
links:
  website: https://keepass.info/
  docs: https://keepass.info/help/base/index.html
license: GPL-2.0
platforms:
  - windows
languages:
  - csharp
relations:
  alternatives:
    - keepassxc
    - bitwarden
security:
  caution: false
---

### 基本の使い方

1. ファイル → 新規 でデータベース（.kdbx）を作り、マスターパスワード（必要ならキーファイルも）を設定
2. エントリーを追加して URL・ユーザー名・パスワードを登録
3. 入力したいフォームにカーソルを置き、Auto-Type のホットキー（既定は Ctrl+Alt+A）

### Auto-Type のシーケンス

```text
{USERNAME}{TAB}{PASSWORD}{ENTER}
```

### コマンドラインで開く

```bat
KeePass.exe "C:\Vault\passwords.kdbx" -pw-stdin
KeePass.exe "C:\Vault\passwords.kdbx" -keyfile:"D:\keys\vault.keyx"
```
