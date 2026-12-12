---
name:
  en: Laravel
aliases:
  - artisan
  - laravel/framework
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
  - cli
icon: devicon:laravel/laravel-original.svg
summary:
  ja: PHPで最も使われているフルスタックWebフレームワーク。Eloquent ORM・マイグレーション・キュー・認証などを備え、artisan CLIで開発する。フロントはBlade、またはInertia経由でReact/Vue、LivewireでSPA風UIを作れ、ビルドにはViteを使う。
  en: The PHP framework for web artisans.
useCases:
  - PHP で認証やキュー付きの Web アプリを素早く作りたいとき
  - Inertia で React や Vue の画面を持つ PHP アプリを作りたいとき
  - artisan でマイグレーションや雛形生成を一通りこなしたいとき
links:
  website: https://laravel.com/
  repo: https://github.com/laravel/framework
  docs: https://laravel.com/docs
sources:
  github: laravel/framework
platforms:
  - linux
  - macos
  - windows
languages:
  - php
relations:
  pairs:
    - vite
    - mysql
---

### プロジェクト作成

Laravel インストーラーで作成（Composer が必要）

```sh
composer global require laravel/installer
laravel new my-app
cd my-app
composer run dev
```

### artisan

モデルとマイグレーション・コントローラーを生成

```sh
php artisan make:model Post -mc
php artisan migrate
```

ルート一覧 / 対話シェル

```sh
php artisan route:list
php artisan tinker
```

### ルーティング

`routes/web.php`

```php
use Illuminate\Support\Facades\Route;

Route::get('/posts/{id}', function (string $id) {
    return view('post', ['id' => $id]);
});
```
