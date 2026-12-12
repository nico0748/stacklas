---
name:
  en: SQLAlchemy
category:
  main: data
  sub: orm
tags:
  - oss
  - library
icon: devicon:sqlalchemy/sqlalchemy-original.svg
summary:
  ja: Pythonの定番ORM・SQLツールキット。Core（SQL式）とORMの2層構成。マイグレーションはAlembicと組み合わせる。
  en: Python SQL toolkit and ORM.
useCases:
  - Python アプリで複数の RDB に対応したデータアクセスを書きたいとき
  - FastAPI や Flask のバックエンドで ORM を使いたいとき
  - ORM を使わず Python で SQL 式を組み立てたいとき
links:
  website: https://www.sqlalchemy.org/
  repo: https://github.com/sqlalchemy/sqlalchemy
  docs: https://docs.sqlalchemy.org/
sources:
  github: sqlalchemy/sqlalchemy
  pypi: SQLAlchemy
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - python
  pairs:
    - postgresql
---
