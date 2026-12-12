---
name:
  en: Laravel Livewire
aliases:
  - livewire
  - livewire/livewire
category:
  main: web
  sub: frontend
tags:
  - oss
  - framework
icon: devicon:livewire/livewire-original.svg
summary:
  ja: Laravel用のフルスタックフレームワークで、PHPのクラスとBladeテンプレートだけで動的なUIを作れる。操作のたびにサーバーと通信して差分を反映し、JavaScriptをほとんど書かずに済む。v4から1ファイルにまとめるシングルファイルコンポーネントが既定になった。
  en: A full-stack framework for Laravel that takes the pain out of building dynamic UIs.
useCases:
  - Laravel で JavaScript をほぼ書かずに動的な画面を作りたいとき
  - PHP と Blade だけでフォームや検索 UI を作りたいとき
  - Inertia を使わずに Laravel だけで対話的な UI を作りたいとき
links:
  website: https://livewire.laravel.com/
  repo: https://github.com/livewire/livewire
  docs: https://livewire.laravel.com/docs
sources:
  github: livewire/livewire
platforms:
  - web
languages:
  - php
relations:
  depends:
    - laravel
  pairs:
    - alpinejs
  alternatives:
    - inertia
---

### 導入とコンポーネント生成

```sh
composer require livewire/livewire
php artisan make:livewire counter
```

`resources/views/components/⚡counter.blade.php` が作られる

```blade
<?php

use Livewire\Component;

new class extends Component {
    public int $count = 0;

    public function increment(): void
    {
        $this->count++;
    }
};
?>

<div>
    <span>{{ $count }}</span>
    <button wire:click="increment">+</button>
</div>
```

### Blade から使う

```blade
<livewire:counter />
```
