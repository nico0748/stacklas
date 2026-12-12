---
name:
  en: Django
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
icon: devicon:django/django-plain.svg
summary:
  ja: 「全部入り」のPython Webフレームワーク。ORM、管理画面、認証、テンプレートなどを標準で備える。
  en: Batteries-included Python web framework.
useCases:
  - 管理画面付きの Web アプリを Python で素早く作りたいとき
  - ORM や認証を標準機能で揃えて開発を始めたいとき
  - コンテンツ管理が中心の中〜大規模サイトを作りたいとき
links:
  website: https://www.djangoproject.com/
  repo: https://github.com/django/django
  docs: https://docs.djangoproject.com/
sources:
  github: django/django
  pypi: Django
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - python
  alternatives:
    - fastapi
    - flask
  pairs:
    - postgresql
---

### よく使うコマンド

プロジェクト作成

```sh
django-admin startproject mysite
```

アプリ作成

```sh
python manage.py startapp blog
```

マイグレーション

```sh
python manage.py makemigrations
python manage.py migrate
```

管理ユーザー作成

```sh
python manage.py createsuperuser
```

開発サーバー

```sh
python manage.py runserver
```
