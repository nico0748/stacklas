---
intro: Racket の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは先頭の #lang racket を含む完全なプログラムなので、.rkt ファイルに保存して racket コマンドで実行するか、DrRacket に貼って Run ボタンで実行できます。
requires: Racket 8.0 以降（Chez Scheme ベースの Racket CS。最新は 9 系）
resources:
  - { label: The Racket Guide（公式ガイド）, url: https://docs.racket-lang.org/guide/ }
  - { label: Quick（絵を描きながら学ぶ入門）, url: https://docs.racket-lang.org/quick/ }
  - { label: The Racket Reference, url: https://docs.racket-lang.org/reference/ }
  - { label: How to Design Programs, url: https://htdp.org/ }
  - { label: Racket パッケージ一覧, url: https://pkgs.racket-lang.org/ }
---

### はじめの一歩

`hello.rkt` を作って実行します。1 行目の `#lang racket` は「このファイルを Racket 言語で読む」という宣言で、Racket ではこの行を変えるだけで別の言語として書けます。

```racket
#lang racket

(displayln "Hello, World!")
(define name "Racketeer")
(printf "こんにちは、~a さん\n" name)
(+ 1 2)   ; モジュールの最上位に書いた式の値は自動で表示される → 3
```

```sh
racket hello.rkt     # 実行
racket               # REPL（(exit) で終了）
drracket hello.rkt   # 付属の IDE で開く
```

コードはすべて `(関数 引数 ...)` という括弧の式（S 式）です。`;` から行末まではコメントで、`#;` を付けると直後の式 1 つをコメントにできます。

### 式と基本の型

演算も関数呼び出しも、先頭に関数名を置く**前置記法**で書きます。整数どうしの割り算は割り切れなければ**正確な分数**のままになり、小数は誤差を含む「不正確な数」として区別されます。

```racket
#lang racket

(displayln (+ 1 2 3))            ; 6
(displayln (* 2 (+ 3 4)))        ; 14
(displayln (/ 7 2))              ; 7/2（正確な分数）
(displayln (/ 7.0 2))            ; 3.5
(displayln (quotient 7 2))       ; 3
(displayln (remainder 7 2))      ; 1
(displayln (expt 2 100))         ; 1267650600228229401496703205376
(displayln (exact->inexact 1/3)) ; 0.3333333333333333
(displayln (sqrt -4))            ; 0+2i（複素数も扱える）
(displayln (list (number? 3) (string? "a") (symbol? 'foo)))  ; (#t #t #t)
(displayln (list (= 1 1.0) (equal? 1 1.0)))                  ; (#t #f)
(writeln #\A)                    ; #\A（文字）
(writeln 'hello)                 ; hello（シンボル）
```

真偽値は `#t` と `#f` で、条件式では `#f` 以外のすべての値が真として扱われます。`'foo` のように `'` を付けると、評価しないでそのままの値（シンボルやリスト）になります。

### 定義と局所変数

`define` で名前を定義します。局所変数は `let` で作ります。値の書き換え（`set!`）もできますが、Racket では新しい値を作って返すスタイルが基本です。

```racket
#lang racket

(define count 3)
(define price 1.5)
(displayln (* count price))      ; 4.5

(let ([x 10]
      [y 20])                    ; let の中だけで有効（[] は () と同じ意味）
  (displayln (+ x y)))           ; 30

(let* ([x 10]
       [y (* x 2)])              ; let* は前の変数を使える
  (displayln y))                 ; 20

(define-values (q r) (quotient/remainder 17 5))   ; 多値を受け取る
(printf "商 ~a 余り ~a\n" q r)                     ; 商 3 余り 2

(define total 0)
(set! total (+ total 10))        ; 書き換え（! の付く関数は状態を変える慣習）
(displayln total)                ; 10
```

### 文字列

文字列の連結は `string-append`、書式付きの組み立ては `format` です。`~a` は値をそのまま、`~s` は引用符付きの形で埋め込みます。

```racket
#lang racket

(define lang "racket")
(printf "~a は ~a 文字\n" (string-upcase lang) (string-length lang))  ; RACKET は 6 文字
(writeln (string-split "a,b,c" ","))          ; ("a" "b" "c")
(displayln (string-join '("x" "y" "z") "-"))  ; x-y-z
(displayln (string-append "Hello, " "World")) ; Hello, World
(displayln (substring lang 0 4))              ; rack
(displayln (string-contains? lang "ack"))     ; #t
(displayln (string-replace lang "r" "R"))     ; Racket
(writeln (string-trim "  hi  "))              ; "hi"
(displayln (+ (string->number "42") 1))       ; 43
(displayln (string-append (number->string 7) "!"))  ; 7!
(writeln (format "~a|~s" "a" "b"))            ; "a|\"b\""
(displayln (~r 3.14159 #:precision 2))        ; 3.14
(displayln (string-length "日本語"))          ; 3
```

### 条件分岐

`if` は「条件 真のときの式 偽のときの式」を取ります。条件を並べるときは `cond`、値で分けるときは `case` を使います。どれも値を返す式です。

```racket
#lang racket

(define (grade score)
  (cond [(>= score 80) "A"]
        [(>= score 60) "B"]
        [else "C"]))

(define (classify n)
  (if (zero? n)
      "ゼロ"
      (if (negative? n) "負の数" "正の数")))

(displayln (grade 72))          ; B
(displayln (classify -5))       ; 負の数

(when (> 3 2)                   ; 条件が真のとき、中の式を順に実行
  (displayln "3 は 2 より大きい"))

(displayln (case 3
             [(1 2) "小"]
             [(3 4) "中"]
             [else "大"]))      ; 中

(displayln (and 1 2 3))         ; 3（すべて真なら最後の値）
(displayln (or #f "既定値"))    ; 既定値
```

`?` で終わる関数は真偽値を返すもの（述語）を表す慣習です。

### 関数

関数は `(define (名前 引数 ...) 本体)` で定義します。省略可能な引数は `[名前 既定値]`、キーワード引数は `#:名前` で書けます。`lambda`（`λ` とも書ける）で無名関数を作ります。

```racket
#lang racket

(define (add a b)
  (+ a b))

(define (greet name #:greeting [greeting "こんにちは"])   ; キーワード引数（既定値あり）
  (format "~a、~aさん" greeting name))

(define (sum-all . numbers)          ; 可変長引数はリストで受け取る
  (apply + numbers))

(define (factorial n)
  (if (= n 0) 1 (* n (factorial (- n 1)))))

(displayln (add 1 2))                         ; 3
(displayln (greet "Ann"))                     ; こんにちは、Annさん
(displayln (greet "Bob" #:greeting "やあ"))   ; やあ、Bobさん
(displayln (sum-all 1 2 3 4))                 ; 10
(displayln (factorial 20))                    ; 2432902008176640000
(displayln ((lambda (x) (* x 2)) 21))         ; 42
(displayln (map (λ (x) (* x x)) '(1 2 3)))    ; (1 4 9)

(define (make-counter)
  (define count 0)
  (λ () (set! count (+ count 1)) count))      ; 変数を閉じ込めた関数（クロージャ）

(define next (make-counter))
(displayln (list (next) (next)))              ; (1 2)

(define add10 (curry add 10))                 ; 部分適用
(displayln (add10 5))                         ; 15
(displayln ((compose add10 add10) 1))         ; 21（関数の合成）
```

### リストと高階関数

リストは `(list 1 2 3)` または `'(1 2 3)` で作ります。`first` で先頭、`rest` で残りを取り出し、`map`・`filter`・`foldl` などで処理します。

```racket
#lang racket

(define nums '(5 3 8 1 4))

(displayln (first nums))                     ; 5
(displayln (rest nums))                      ; (3 8 1 4)
(displayln (cons 0 nums))                    ; (0 5 3 8 1 4)
(displayln (append '(1 2) '(3)))             ; (1 2 3)
(displayln (list-ref nums 2))                ; 8
(displayln (map (λ (x) (* x 10)) nums))      ; (50 30 80 10 40)
(displayln (filter (λ (x) (> x 3)) nums))    ; (5 8 4)
(displayln (foldl + 0 nums))                 ; 21
(displayln (sort nums <))                    ; (1 3 4 5 8)（元のリストは変わらない）
(displayln (member 8 nums))                  ; (8 1 4)
(displayln (findf even? nums))               ; 8
(displayln (count odd? nums))                ; 3
(displayln (remove-duplicates '(1 1 2 3 3))) ; (1 2 3)
(displayln (range 5))                        ; (0 1 2 3 4)
(displayln (take nums 2))                    ; (5 3)

(define ages '((ann . 20) (bob . 30)))       ; 連想リスト
(displayln (cdr (assoc 'bob ages)))          ; 30
```

### for ループと内包表記

Racket には `for` 系のループがそろっていて、結果をリストやハッシュにまとめる形（`for/list` など）も選べます。

```racket
#lang racket

(for ([fruit '("apple" "banana")])
  (printf "~a " fruit))                              ; apple banana
(newline)

(displayln (for/list ([i (in-range 1 6)]) (* i i)))  ; (1 4 9 16 25)
(displayln (for/sum ([x '(5 3 8 1 4)] #:when (> x 3)) x))  ; 17
(displayln (for/list ([i 3] [c "abc"]) (cons i c)))  ; ((0 . a) (1 . b) (2 . c))
(displayln (for*/list ([x '(1 2)] [y '(a b)]) (list x y)))  ; ((1 a) (1 b) (2 a) (2 b))
(displayln (for/hash ([w '("a" "bb")]) (values w (string-length w))))  ; #hash((a . 1) (bb . 2))
(displayln (for/fold ([total 0]) ([n (in-range 1 101)]) (+ total n)))  ; 5050
(displayln (for/first ([x '(1 4 9)] #:when (> x 3)) x))  ; 4
```

`for` は並べたシーケンスを同時に進め、`for*` は入れ子にして全組み合わせを回します。

### 構造体

決まったフィールドを持つデータは `struct` で定義します。フィールドを取り出す関数（`user-name` など）や、判定用の関数（`user?`）が自動で作られます。

```racket
#lang racket

(struct user (name age admin) #:transparent)

(define ann (user "Ann" 20 #f))
(displayln (user-name ann))                ; Ann
(displayln (user? ann))                    ; #t
(println ann)                              ; (user "Ann" 20 #f)（#:transparent で中身が見える）
(println (struct-copy user ann [age 21]))  ; (user "Ann" 21 #f)（一部だけ変えたコピー）

(struct point (x y) #:mutable #:transparent)  ; 書き換え可能な構造体
(define p (point 1 2))
(set-point-x! p 10)
(println p)                                ; (point 10 2)

(struct shape ())                          ; 継承もできる
(struct rect shape (w h))
(struct circle shape (r))

(define (area s)
  (cond [(rect? s) (* (rect-w s) (rect-h s))]
        [(circle? s) (* pi (circle-r s) (circle-r s))]))

(displayln (map area (list (rect 3 4) (circle 1))))  ; (12 3.141592653589793)
```

### パターンマッチ

`match` を使うと、リストや構造体の形で分岐しながら中身を取り出せます。

```racket
#lang racket

(struct rect (w h))
(struct circle (r))

(define (area s)
  (match s
    [(rect w h) (* w h)]
    [(circle r) (* 3.14 r r)]))

(define (describe lst)
  (match lst
    ['() "空"]
    [(list x) (format "1 つだけ: ~a" x)]
    [(list x rest ...) (format "先頭 ~a、残り ~a 個" x (length rest))]))

(define (route path)
  (match (string-split path "/")
    [(list "users" id) (format "ユーザー ~a" id)]
    ['() "トップ"]
    [_ "見つかりません"]))                     ; _ はその他すべて

(displayln (area (rect 3 4)))                 ; 12
(displayln (describe '()))                    ; 空
(displayln (describe '(1 2 3)))               ; 先頭 1、残り 2 個
(displayln (route "/users/42"))               ; ユーザー 42

(match '(1 (2 3))
  [(list a (list b c)) (displayln (+ a b c))])  ; 6（入れ子の形も分解できる）

(match 15
  [(? even? n) (displayln "偶数")]
  [(? (λ (n) (> n 10)) n) (printf "~a は 10 より大きい奇数\n" n)])  ; 15 は 10 より大きい奇数
```

### ハッシュテーブルとベクター

キーと値の表は**ハッシュテーブル**、添字で高速にアクセスしたい並びは**ベクター**を使います。ハッシュには変更できない版と、`!` 付きの関数で書き換えられる版があります。

```racket
#lang racket

(define ages (hash "Ann" 20 "Bob" 30))          ; 変更できないハッシュ
(displayln (hash-ref ages "Bob"))               ; 30
(displayln (hash-ref ages "Dan" 'none))         ; none（無いときの既定値）
(define ages2 (hash-set ages "Cid" 40))         ; 追加した新しいハッシュを返す
(displayln (hash-count ages2))                  ; 3
(displayln (sort (hash-keys ages2) string<?))   ; (Ann Bob Cid)

(define counts (make-hash))                     ; 書き換えられるハッシュ
(for ([w '("a" "b" "a" "c" "a")])
  (hash-update! counts w add1 0))
(displayln (hash-ref counts "a"))               ; 3

(define v (vector 10 20 30))
(vector-set! v 1 99)
(displayln (vector-ref v 1))                    ; 99
(displayln (vector-length v))                   ; 3
(displayln (vector-map add1 #(1 2 3)))          ; #(2 3 4)
```

### 例外処理

エラーは `raise` や `error` で発生させ、`with-handlers` で種類ごとに捕まえます。

```racket
#lang racket

(define (check-port p)
  (unless (< 0 p 65536)
    (raise-argument-error 'check-port "0〜65535 のポート番号" p))
  p)

(with-handlers ([exn:fail:contract? (λ (e) (displayln "不正なポート番号です"))])
  (check-port 70000))                           ; 不正なポート番号です

(with-handlers ([exn:fail? (λ (e) (printf "エラー: ~a\n" (exn-message e)))])
  (error "設定ファイルが見つかりません"))        ; エラー: 設定ファイルが見つかりません

(define result
  (with-handlers ([exn:fail:contract:divide-by-zero? (λ (e) 'infinity)])
    (/ 1 0)))
(displayln result)                              ; infinity

(with-handlers ([string? (λ (s) (printf "投げられた値: ~a\n" s))])
  (raise "どんな値でも投げられる"))              ; 投げられた値: どんな値でも投げられる

(dynamic-wind
  void
  (λ () (displayln "処理中"))
  (λ () (displayln "後片付け")))                ; 抜けるときに必ず実行
```

### マクロ

Racket のマクロは、構文を変換して新しい構文を作る仕組みです。`define-syntax-rule` を使うと、パターンとテンプレートで簡単に書けます。変数名の衝突は自動で避けられます（衛生的マクロ）。

```racket
#lang racket

(define-syntax-rule (my-unless condition body ...)
  (if condition (void) (begin body ...)))

(my-unless (> 1 2)
  (displayln "1 は 2 より大きくない"))      ; 1 は 2 より大きくない

(define-syntax-rule (swap! a b)
  (let ([tmp a])                            ; tmp は呼び出し側の tmp と衝突しない
    (set! a b)
    (set! b tmp)))

(define tmp 1)
(define other 2)
(swap! tmp other)
(displayln (list tmp other))                ; (2 1)

(define-syntax-rule (with-timing label body ...)
  (let-values ([(results cpu real gc) (time-apply (λ () body ...) '())])
    (printf "~a: ~a ms\n" label real)
    (apply values results)))

(displayln (with-timing "合計" (for/sum ([i 1000000]) i)))  ; 経過時間と 499999500000
```

より複雑な構文は `syntax-parse` で書き、エラーメッセージや入力の検査まで定義できます。`#lang` で使える独自の言語も、このマクロの仕組みの上に作られています。

### モジュールとテスト

ファイル 1 つが 1 つのモジュールです。`provide` で公開するものを決め、ほかのファイルから `require` で読み込みます。テストは `module+ test` の中に `rackunit` で書くのが定番です。

```racket
#lang racket
;; cart.rkt

(provide make-cart add-item total)   ; 公開する名前

(define (make-cart) '())
(define (add-item cart price) (cons price cart))
(define (with-tax price) (quotient (* price 110) 100))   ; 公開しない
(define (total cart) (with-tax (apply + cart)))

(module+ test                        ; raco test cart.rkt で実行される
  (require rackunit)
  (check-equal? (total (add-item (make-cart) 1000)) 1100)
  (check-equal? (total (make-cart)) 0))
```

```racket
#lang racket
;; main.rkt
(require "cart.rkt")                 ; 同じディレクトリのファイルを読み込む

(displayln (total (add-item (add-item (make-cart) 1000) 500)))   ; 1650
```

型を付けたいときは、先頭を `#lang typed/racket` に変えると Typed Racket として型検査されます。パッケージの導入やテストのコマンドはこのページのチートシートを参照してください。

### よく使う標準ライブラリ

```racket
#lang racket
(require json)

(displayln (regexp-match* #rx"[0-9]+" "a1b22c333"))       ; (1 22 333)
(displayln (regexp-replace* #rx"o" "foo boo" "0"))        ; f00 b00
(displayln (jsexpr->string (hash 'name "Ann" 'tags '(1 2))))  ; {"name":"Ann","tags":[1,2]}
(displayln (hash-ref (string->jsexpr "{\"ok\": true}") 'ok))  ; #t

(define path (build-path (find-system-path 'temp-dir) "note.txt"))
(with-output-to-file path #:exists 'replace
  (λ () (printf "1 行目\n2 行目\n")))
(displayln (length (file->lines path)))                   ; 2
(displayln (file-exists? path))                           ; #t

(displayln (with-output-to-string (λ () (display "文字列に出力"))))  ; 文字列に出力
(displayln (date-year (seconds->date 0 #f)))              ; 1970
(displayln (~a "左寄せ" #:min-width 8 #:pad-string "."))  ; 左寄せ.....
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を返す関数 `top-words` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```racket
#lang racket

(define (top-words text n)
  (define words (regexp-match* #rx"[a-z']+" (string-downcase text)))
  (define counts (make-hash))
  (for ([w words])
    (hash-update! counts w add1 0))
  (define sorted
    (sort (hash->list counts)
          (λ (a b)
            (or (> (cdr a) (cdr b))                 ; 回数の多い順
                (and (= (cdr a) (cdr b))            ; 同数なら辞書順
                     (string<? (car a) (car b)))))))
  (take sorted (min n (length sorted))))

(writeln (top-words "The cat and the hat. The END and the start" 3))
;; (("the" . 4) ("and" . 2) ("cat" . 1))
```

</details>
