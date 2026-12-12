---
name:
  en: pyenv-win
aliases:
  - pyenv for Windows
category:
  main: devtools
  sub: version-manager
tags:
  - oss
  - cli
summary:
  ja: pyenvのWindows移植版。複数のPythonをインストールし、グローバル／ディレクトリごと（.python-version）に切り替えられる。コマンド体系はpyenvとほぼ同じだが別プロジェクトで、WSLではなくネイティブWindows向け。アイコンは本家pyenvのものを代用。
  en: pyenv for Windows. Simple Python version management.
useCases:
  - ネイティブのWindowsで複数のPythonバージョンを切り替えたいとき
  - Windowsでもpyenvと同じコマンド体系でPythonを管理したいとき
  - .python-versionでWindows上のプロジェクトのPythonを固定したいとき
links:
  repo: https://github.com/pyenv-win/pyenv-win
sources:
  github: pyenv-win/pyenv-win
  pypi: pyenv-win
platforms:
  - windows
languages:
  - python
relations:
  alternatives:
    - pyenv
    - uv
  pairs:
    - python
---

### セットアップ

PowerShell でインストール

```powershell
Invoke-WebRequest -UseBasicParsing -Uri "https://raw.githubusercontent.com/pyenv-win/pyenv-win/master/pyenv-win/install-pyenv-win.ps1" -OutFile "./install-pyenv-win.ps1"; &"./install-pyenv-win.ps1"
```

### よく使うコマンド

インストール可能なバージョンを探して入れる

```powershell
pyenv update
pyenv install -l | findstr 3.13
pyenv install 3.13.1
```

グローバル / カレントディレクトリ（.python-version）に設定

```powershell
pyenv global 3.13.1
pyenv local 3.12.8
pyenv versions
```

pip でコマンド付きパッケージを入れたあとはシムを更新

```powershell
pyenv rehash
```
