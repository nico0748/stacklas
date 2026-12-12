---
name:
  en: Symfony
aliases:
  - symfony
  - symfony cli
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
  - cli
icon: devicon:symfony/symfony-original.svg
summary:
  ja: 再利用可能なコンポーネント群とフルスタックフレームワークからなるPHPのWebフレームワーク。DI・ルーティング・Doctrine ORM・Twigを中核とし、LaravelやDrupalなど多くのPHPプロジェクトがSymfonyのコンポーネントを使っている。長期サポート（LTS）版がある。
  en: A set of reusable PHP components and a PHP framework for web projects.
useCases:
  - PHP で長期サポート版に乗った大規模な業務アプリを作りたいとき
  - 既存の PHP アプリにルーティングや DI のコンポーネントだけ取り入れたいとき
  - Doctrine と Twig を中核にした堅い構成の Web アプリを作りたいとき
links:
  website: https://symfony.com/
  repo: https://github.com/symfony/symfony
  docs: https://symfony.com/doc/current/index.html
sources:
  github: symfony/symfony
platforms:
  - linux
  - macos
  - windows
languages:
  - php
relations:
  alternatives:
    - laravel
---

### プロジェクト作成

Symfony CLI で作成してローカルサーバーを起動

```sh
symfony new my_project --webapp
cd my_project
symfony server:start
```

Composer だけで作る場合

```sh
composer create-project symfony/skeleton my_project
```

### コード生成（MakerBundle）

```sh
php bin/console make:controller ProductController
php bin/console make:entity Product
php bin/console make:migration
php bin/console doctrine:migrations:migrate
```

### コントローラー

```php
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

class LuckyController
{
    #[Route('/lucky/{max}', name: 'app_lucky')]
    public function number(int $max): JsonResponse
    {
        return new JsonResponse(['number' => random_int(0, $max)]);
    }
}
```
