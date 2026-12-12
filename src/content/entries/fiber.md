---
name:
  en: Fiber
aliases:
  - gofiber
  - go fiber
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
icon: devicon:fiber/fiber-original.svg
summary:
  ja: Expressに似たAPIを持つGoのWebフレームワーク。標準のnet/httpではなく高速なfasthttp上に作られており、ゼロアロケーション志向で高いスループットを出せる。現行はv3（net/httpハンドラーとの互換レイヤーあり）。
  en: Express inspired web framework written in Go.
useCases:
  - Express に近い書き方で Go の Web API を作りたいとき
  - fasthttp ベースで高いスループットを狙いたいとき
  - Node.js から Go へ移行するチームでバックエンドを書きたいとき
links:
  website: https://gofiber.io/
  repo: https://github.com/gofiber/fiber
  docs: https://docs.gofiber.io/
sources:
  github: gofiber/fiber
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  depends:
    - go
  alternatives:
    - gin
    - echo
    - express
---

### インストール

```sh
go get -u github.com/gofiber/fiber/v3
```

### サーバー（v3）

```go
package main

import (
	"log"

	"github.com/gofiber/fiber/v3"
)

func main() {
	app := fiber.New()

	app.Get("/", func(c fiber.Ctx) error {
		return c.SendString("Hello, World!")
	})

	app.Get("/users/:id", func(c fiber.Ctx) error {
		return c.JSON(fiber.Map{"id": c.Params("id")})
	})

	log.Fatal(app.Listen(":3000"))
}
```

`fiber.Ctx` の値はリクエスト後に再利用されるため、ハンドラーの外へ参照を持ち出さない
