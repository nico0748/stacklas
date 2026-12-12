---
name:
  en: MySQL
category:
  main: data
  sub: rdb
tags:
  - oss
  - server
icon: devicon:mysql/mysql-original.svg
summary:
  ja: 世界で広く使われているオープンソースのリレーショナルデータベース。Webアプリの定番。Oracleが開発し、フォークにMariaDBがある。
  en: Popular open source relational database.
useCases:
  - レンタルサーバーや CMS で定番の RDB を使いたいとき
  - WordPress など MySQL 前提のアプリを動かしたいとき
  - Web アプリの RDB を情報の多い定番構成で組みたいとき
links:
  website: https://www.mysql.com/
  repo: https://github.com/mysql/mysql-server
  docs: https://dev.mysql.com/doc/
sources:
  github: mysql/mysql-server
  endoflife: mysql
  versionFrom: endoflife
platforms:
  - linux
  - macos
  - windows
languages:
  - sql
relations:
  alternatives:
    - postgresql
---

### よく使うコマンド

接続

```sh
mysql -h 127.0.0.1 -u root -p mydb
```

ダンプ

```sh
mysqldump -u root -p mydb > mydb.sql
```
