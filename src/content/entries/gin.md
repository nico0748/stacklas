---
name:
  en: Gin
aliases:
  - gin-gonic
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
icon: si:gin
summary:
  ja: Go製の高速なHTTP Webフレームワーク。httprouter由来の高速ルーティングにミドルウェア・JSONバインディング・バリデーションを加えたもので、GoのREST API構築で最もよく使われる。
  en: Gin is a high-performance HTTP web framework written in Go.
useCases:
  - Go で REST API を素早く作りたいとき
  - JSON のバインディングとバリデーションを手軽に使いたいとき
  - 情報量の多い定番フレームワークで Go の Web 開発を始めたいとき
links:
  website: https://gin-gonic.com/
  repo: https://github.com/gin-gonic/gin
  docs: https://gin-gonic.com/en/docs/
sources:
  github: gin-gonic/gin
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  depends:
    - go
---

### 導入

モジュールに追加

```sh
go get -u github.com/gin-gonic/gin
```

### 最小構成

```go
package main

import "github.com/gin-gonic/gin"

func main() {
	r := gin.Default() // Logger と Recovery ミドルウェア付き
	r.GET("/ping", func(c *gin.Context) {
		c.JSON(200, gin.H{"message": "pong"})
	})
	r.Run(":8080")
}
```

### パラメーターとバインディング

パスパラメーター・JSON の受け取り

```go
type User struct {
	Name string `json:"name" binding:"required"`
}

r.GET("/users/:id", func(c *gin.Context) {
	c.JSON(200, gin.H{"id": c.Param("id")})
})

r.POST("/users", func(c *gin.Context) {
	var u User
	if err := c.ShouldBindJSON(&u); err != nil {
		c.JSON(400, gin.H{"error": err.Error()})
		return
	}
	c.JSON(201, u)
})
```
