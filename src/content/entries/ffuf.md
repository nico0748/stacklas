---
name:
  en: ffuf
category:
  main: security
  sub: web-assessment
tags:
  - oss
  - cli
summary:
  ja: Go製の高速Webファザー。ディレクトリ・ファイル・パラメータ・仮想ホストの探索に使う。
  en: Fast web fuzzer written in Go.
useCases:
  - 診断を依頼された Web アプリの隠しパスを探したいとき
  - CTF でパラメータや仮想ホストを総当たりで探索したいとき
  - 自社サイトに公開されたままのファイルがないか確認したいとき
links:
  repo: https://github.com/ffuf/ffuf
sources:
  github: ffuf/ffuf
platforms:
  - linux
  - macos
  - windows
languages:
  - go
security:
  caution: true
---

### よく使うコマンド

ディレクトリ探索（404を除外）

```sh
ffuf -u https://target.example/FUZZ -w wordlist.txt -fc 404
```

拡張子をつけて探索

```sh
ffuf -u https://target.example/FUZZ -w words.txt -e .php,.bak,.txt
```

仮想ホスト探索（サイズで除外）

```sh
ffuf -u https://target.example -H "Host: FUZZ.target.example" -w subs.txt -fs 1234
```

レート制限

```sh
ffuf -u https://target.example/FUZZ -w words.txt -rate 50
```
