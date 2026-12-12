---
name:
  en: React Hook Form
aliases:
  - react-hook-form
  - RHF
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: si:reacthookform
summary:
  ja: 非制御コンポーネントを基本にした、再描画の少ないReact向けフォームライブラリ。register・handleSubmitでバリデーションやエラー表示を簡潔に書け、@hookform/resolversでZodなどのスキーマ検証と連携できる。
  en: Performant, flexible and extensible forms with easy-to-use validation.
useCases:
  - 入力項目の多いフォームを再描画少なく作りたいとき
  - Zod のスキーマでフォームのバリデーションをしたいとき
  - フォームのエラー表示や送信処理を簡潔に書きたいとき
links:
  website: https://react-hook-form.com/
  repo: https://github.com/react-hook-form/react-hook-form
  docs: https://react-hook-form.com/get-started
sources:
  github: react-hook-form/react-hook-form
  npm: react-hook-form
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  depends:
    - react
---

### インストール

```sh
npm install react-hook-form
```

### 基本のフォーム

```tsx
import { useForm } from 'react-hook-form';

type Inputs = { email: string };

export function SignupForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<Inputs>();
  return (
    <form onSubmit={handleSubmit((data) => console.log(data))}>
      <input {...register('email', { required: 'required' })} />
      {errors.email && <span>{errors.email.message}</span>}
      <button type="submit">Send</button>
    </form>
  );
}
```

### Zod でスキーマ検証

```sh
npm install @hookform/resolvers zod
```

```tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({ email: z.email() });
const form = useForm({ resolver: zodResolver(schema) });
```
