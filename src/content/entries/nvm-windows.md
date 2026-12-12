---
name:
  en: NVM for Windows
aliases:
  - nvm-windows
  - nvm4w
category:
  main: devtools
  sub: version-manager
tags:
  - oss
  - cli
summary:
  ja: Windows向けのNode.jsバージョンマネージャ（Mac/Linux用のnvmとは別プロジェクト）。インストーラで入れ、nvm install / nvm useで切り替える。v2で全面的に書き直され、シムモードや.nvmrcによるディレクトリごとの自動切り替えに対応した。企業向けの有償Certified Buildsもある。リポジトリはnvm-windows/nvmに移った。
  en: The Microsoft/Google recommended Node.js version manager for Windows.
useCases:
  - WindowsでNode.jsの複数バージョンを切り替えたいとき
  - Windowsでも.nvmrcに合わせてNode.jsを自動で切り替えたいとき
  - 企業のWindows環境で有償サポート付きのNode.js管理を使いたいとき
links:
  website: https://nvm-windows.com/
  repo: https://github.com/nvm-windows/nvm
  docs: https://docs.nvm-windows.com/
sources:
  github: nvm-windows/nvm
platforms:
  - windows
languages:
  - go
  - javascript
relations:
  alternatives:
    - nvm
    - fnm
    - volta
  pairs:
    - nodejs
---

### よく使うコマンド

インストール可能なバージョン一覧 / インストール

```powershell
nvm list available
nvm install lts
nvm install 22.11.0
```

切り替えと確認

```powershell
nvm use 22.11.0
nvm current
nvm list
```

アンインストール

```powershell
nvm uninstall 20.18.0
```

### 注意

インストーラで入れる前に、既存の Node.js（公式インストーラ版）はアンインストールしておく。プロジェクトごとの自動切り替え（.nvmrc / .node-version）は v2 のシムモードで使える。
