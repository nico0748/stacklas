---
name:
  en: NordPass
category:
  main: security
  sub: secret-vault
tags:
  - saas
  - freemium
  - gui
summary:
  ja: NordVPN と同じ Nord Security 製のパスワードマネージャ。XChaCha20 による暗号化、パスキー、データ漏えいスキャナー、パスワードの健全性チェック、メールマスクを備え、企業向けの NordPass Business では共有フォルダ・グループ管理・SSO などが使える。無料プランは同時にログインできるセッションが1つに限られる。プロプライエタリ。
  en: Password manager by Nord Security.
useCases:
  - 個人で漏えいチェック付きのパスワードマネージャを使いたいとき
  - メールマスクで登録用のメールアドレスを隠したいとき
  - 小規模な企業で共有フォルダ付きのパスワード管理を導入したいとき
links:
  website: https://nordpass.com/
  docs: https://support.nordpass.com/
license: Proprietary
platforms:
  - windows
  - macos
  - linux
  - ios
  - android
  - web
relations:
  alternatives:
    - 1password
    - bitwarden
security:
  caution: false
---

### 他のパスワードマネージャから移行

1. 移行元から CSV（またはサポートされている形式）でエクスポート
2. 設定 → インポートで移行元を選んでファイルを取り込む
3. 取り込みが済んだら、平文のエクスポートファイルを確実に削除する

### 共有とチーム利用

- アイテムやフォルダを他のユーザーと共有し、閲覧のみ／編集可などの権限を選ぶ
- Business では管理コンソールでメンバー・グループ・共有フォルダとポリシーを管理する
