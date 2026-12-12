---
name:
  en: MongoDB
aliases:
  - mongo
category:
  main: data
  sub: nosql
tags:
  - server
  - freemium
icon: devicon:mongodb/mongodb-original.svg
summary:
  ja: JSONライクなドキュメントを保存するNoSQLデータベース。スキーマが柔軟で、マネージド版のAtlasもある。
  en: Document-oriented NoSQL database.
useCases:
  - スキーマが頻繁に変わるデータを JSON のまま保存したいとき
  - 入れ子構造のドキュメントをそのまま扱うアプリを作りたいとき
  - Atlas でデータベースの運用をマネージドに任せたいとき
links:
  website: https://www.mongodb.com/
  repo: https://github.com/mongodb/mongo
  docs: https://www.mongodb.com/docs/
sources:
  github: mongodb/mongo
  endoflife: mongodb
  versionFrom: endoflife
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
relations:
  alternatives:
    - postgresql
---

### mongosh

接続

```sh
mongosh "mongodb://localhost:27017/mydb"
```

検索と挿入

```javascript
db.users.find({ age: { $gte: 20 } })
db.users.insertOne({ name: "nico" })
```
