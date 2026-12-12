---
name:
  en: jQuery
aliases:
  - jquery
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: devicon:jquery/jquery-original.svg
summary:
  ja: DOM操作・イベント・Ajaxを簡潔に書けるJavaScriptライブラリ。新規開発での採用は減ったが、既存サイトやWordPress・CMSのテーマでは今も非常に広く使われている。2026年にv4系が出て古いブラウザ対応や非推奨APIを整理した（v3系も保守継続）。
  en: jQuery JavaScript Library.
links:
  website: https://jquery.com/
  repo: https://github.com/jquery/jquery
  docs: https://api.jquery.com/
sources:
  github: jquery/jquery
  npm: jquery
platforms:
  - web
languages:
  - javascript
---

### 導入

```sh
npm install jquery
```

```html
<script src="https://code.jquery.com/jquery-4.1.0.min.js"></script>
```

### DOM 操作・イベント

```js
$(function () {
  $('.btn').on('click', function () {
    $(this).toggleClass('active');
    $('#panel').slideToggle();
  });
});
```

### Ajax

```js
$.getJSON('/api/users', (users) => {
  $('#list').html(users.map((u) => `<li>${u.name}</li>`).join(''));
});

$.ajax({ url: '/api/users', method: 'POST', data: { name: 'Alice' } });
```
