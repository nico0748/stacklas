---
name:
  en: Axios
aliases:
  - axios
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: devicon:axios/axios-plain.svg
summary:
  ja: ブラウザとNode.jsの両方で使えるPromiseベースのHTTPクライアント。JSONの自動変換・インターセプター・タイムアウト・共通設定のインスタンスを備え、fetch普及後も広く使われる。2026年3月に悪意ある版（1.14.1 / 0.30.4）が公開・削除されるサプライチェーン攻撃を受けた。
  en: Promise based HTTP client for the browser and node.js.
useCases:
  - インターセプターで認証トークンやエラー処理を共通化したいとき
  - ブラウザと Node.js で同じ HTTP クライアントを使いたいとき
  - タイムアウトやベース URL を設定したインスタンスで API を呼びたいとき
links:
  website: https://axios-http.com/
  repo: https://github.com/axios/axios
  docs: https://axios-http.com/docs/intro
sources:
  github: axios/axios
  npm: axios
platforms:
  - web
  - linux
  - macos
  - windows
languages:
  - javascript
  - typescript
relations:
  pairs:
    - tanstack-query
---

### 基本

```sh
npm install axios
```

```js
import axios from 'axios';

const { data } = await axios.get('/api/users', { params: { page: 1 } });
await axios.post('/api/users', { name: 'Alice' });
```

### インスタンスとインターセプター

ベース URL・タイムアウトを共通化し、リクエストごとにトークンを付与

```js
const api = axios.create({ baseURL: 'https://api.example.com', timeout: 5000 });

api.interceptors.request.use((config) => {
  config.headers.Authorization = `Bearer ${getToken()}`;
  return config;
});
```

### エラー処理

```js
try {
  await api.get('/me');
} catch (err) {
  if (axios.isAxiosError(err)) console.log(err.response?.status);
}
```
