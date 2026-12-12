---
name:
  en: chi
aliases:
  - go-chi
category:
  main: web
  sub: backend
tags:
  - oss
  - library
summary:
  ja: Go標準のnet/httpと完全互換の軽量ルーター。http.Handlerをそのまま使えるため標準ライブラリ寄りの構成を好む場合の定番で、ルートのグループ化・サブルーター・豊富なミドルウェア（chi/middleware）を備える。
  en: Lightweight, idiomatic and composable router for building Go HTTP services.
useCases:
  - Go の標準 net/http の流儀のままルーティングを整理したいとき
  - 既存の http.Handler やミドルウェアをそのまま使いたいとき
  - 依存を増やさずに軽量な Go の API サーバーを作りたいとき
links:
  website: https://go-chi.io/
  repo: https://github.com/go-chi/chi
  docs: https://go-chi.io/
sources:
  github: go-chi/chi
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
---

### インストール

```sh
go get -u github.com/go-chi/chi/v5
```

### ルーター

```go
package main

import (
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
)

func main() {
	r := chi.NewRouter()
	r.Use(middleware.Logger)

	r.Get("/", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte("welcome"))
	})

	r.Route("/articles", func(r chi.Router) {
		r.Get("/{articleID}", func(w http.ResponseWriter, r *http.Request) {
			w.Write([]byte(chi.URLParam(r, "articleID")))
		})
	})

	http.ListenAndServe(":3000", r)
}
```
