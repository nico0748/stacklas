---
name:
  en: React Bootstrap
aliases:
  - react-bootstrap
category:
  main: web
  sub: ui
tags:
  - oss
  - library
icon: devicon:reactbootstrap/reactbootstrap-original.svg
summary:
  ja: BootstrapのコンポーネントをReactコンポーネントとして作り直したライブラリ。jQueryやBootstrap付属のJavaScriptを使わずにモーダル・ドロップダウンなどをReactの状態で制御でき、Bootstrapのテーマやクラスをそのまま使える。
  en: The most popular front-end framework, rebuilt for React.
useCases:
  - Bootstrap のデザインを React の状態で制御したいとき
  - jQuery なしで Bootstrap のモーダルやドロップダウンを使いたいとき
  - 既存の Bootstrap テーマを React アプリで使いたいとき
links:
  website: https://react-bootstrap.netlify.app/
  repo: https://github.com/react-bootstrap/react-bootstrap
  docs: https://react-bootstrap.netlify.app/docs/getting-started/introduction
sources:
  github: react-bootstrap/react-bootstrap
  npm: react-bootstrap
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  depends:
    - react
    - bootstrap
---

### インストール

```sh
npm install react-bootstrap bootstrap
```

```tsx
import 'bootstrap/dist/css/bootstrap.min.css';
```

### 使い方

```tsx
import { useState } from 'react';
import { Button, Modal } from 'react-bootstrap';

export function Example() {
  const [show, setShow] = useState(false);
  return (
    <>
      <Button variant="primary" onClick={() => setShow(true)}>Open</Button>
      <Modal show={show} onHide={() => setShow(false)}>
        <Modal.Header closeButton><Modal.Title>Title</Modal.Title></Modal.Header>
        <Modal.Body>Hello</Modal.Body>
      </Modal>
    </>
  );
}
```
