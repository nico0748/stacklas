---
name:
  en: Echo
aliases:
  - labstack echo
  - echo-go
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
summary:
  ja: LabStack製の高性能で拡張しやすいGoのWebフレームワーク。高速なルーター、ミドルウェア（ログ・リカバリ・CORS・JWTなど）、データバインド・検証を備える。2026年にv5が出てハンドラーの引数が *echo.Context になった（v4も保守継続）。
  en: High performance, minimalist Go web framework.
links:
  website: https://echo.labstack.com/
  repo: https://github.com/labstack/echo
  docs: https://echo.labstack.com/docs
sources:
  github: labstack/echo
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
---

### インストール

```sh
go get github.com/labstack/echo/v5
```

### サーバー（v5）

```go
package main

import (
	"log/slog"
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"
)

func main() {
	e := echo.New()
	e.Use(middleware.RequestLogger())
	e.Use(middleware.Recover())

	e.GET("/users/:id", func(c *echo.Context) error {
		return c.JSON(http.StatusOK, map[string]string{"id": c.Param("id")})
	})

	if err := e.Start(":8080"); err != nil {
		slog.Error("failed to start server", "error", err)
	}
}
```
