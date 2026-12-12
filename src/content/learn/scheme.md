---
intro: Scheme の基本を、R7RS（現行の標準仕様）に沿って上から順に読めるようにまとめています。コードは REPL に 1 式ずつ貼るか、先頭に import を書いた .scm ファイルにして Guile や Chibi-Scheme で実行できます。`; =>` の右側は、その式を REPL で評価したときの値です。
requires: R7RS に対応した処理系（GNU Guile 3.0 以降、Chibi-Scheme、Gauche など。Guile の最新は 3.0.11）。Chez Scheme は R6RS ベースのため、レコード・例外・import の書き方が一部異なる
resources:
  - { label: R7RS small（仕様書 PDF）, url: https://small.r7rs.org/attachment/r7rs.pdf }
  - { label: Scheme.org ドキュメント, url: https://docs.scheme.org/ }
  - { label: GNU Guile マニュアル, url: https://www.gnu.org/software/guile/manual/ }
  - { label: 計算機プログラムの構造と解釈（SICP）, url: https://mitp-content-server.mit.edu/books/content/sectbyfn/books_pres_0/6515/sicp.zip/index.html }
  - { label: SRFI（標準化提案の一覧）, url: https://srfi.schemers.org/ }
---

### はじめの一歩

`hello.scm` を作って実行します。Scheme のコードは `(関数 引数 ...)` という括弧の式（S 式）だけで書きます。R7RS のプログラムは、使う標準ライブラリを先頭の `import` で読み込みます。

```scheme
(import (scheme base) (scheme write))

(display "Hello, World!")
(newline)
(define name "Schemer")
(display (string-append "こんにちは、" name " さん"))
(newline)
```

```sh
guile --r7rs hello.scm          # GNU Guile で実行
chibi-scheme hello.scm          # Chibi-Scheme で実行
gosh hello.scm                  # Gauche で実行
guile                           # REPL（,q で終了）
```

`;` から行末まではコメントです。REPL では式を打つとすぐに評価され、値が表示されます。小さな関数を REPL で試しながら組み立てていくのが Scheme の基本の進め方です。

Chez Scheme（`scheme` コマンド）は R6RS ベースの処理系で、`(scheme base)` はありません。REPL では import なしで、スクリプトでは `scheme --script hello.scm`（Debian 系のパッケージではコマンド名が `chezscheme`）のように実行し、ライブラリは `(import (chezscheme))` で読み込みます。

### 式と基本の型

演算もすべて先頭に関数を置く**前置記法**です。整数は桁数の上限がなく、整数どうしの割り算は割り切れなければ**分数**になります。数には正確な数（exact）と浮動小数点の不正確な数（inexact）の区別があります。

```scheme
(+ 1 2 3)              ; => 6（引数はいくつでもよい）
(* 2 (+ 3 4))          ; => 14
(/ 7 2)                ; => 7/2（分数のまま正確に計算する）
(/ 7.0 2)              ; => 3.5
(quotient 7 2)         ; => 3
(remainder 7 2)        ; => 1
(expt 2 100)           ; => 1267650600228229401496703205376
(exact->inexact 1/3)   ; => 0.3333333333333333
(exact (floor 3.7))    ; => 3
(number->string 255 16) ; => "ff"
(string->number "42")  ; => 42
```

真偽値は `#t` と `#f` です。条件式で偽になるのは **`#f` だけ**で、`0` や空リスト `'()` も真として扱われます。

```scheme
(< 1 2 3)              ; => #t（左から順に増えているか）
(= 1 1.0)              ; => #t（数として等しい）
(eqv? 1 1.0)           ; => #f（正確さが違う）
(if 0 "真" "偽")        ; => "真"
(boolean? #f)          ; => #t
#\a                    ; 文字
'apple                 ; シンボル（名前そのものを表す値）
(symbol->string 'apple) ; => "apple"
```

### 変数と束縛

`define` で名前に値を結び付けます（束縛）。一時的な変数は `let` で作り、その式の中だけで有効になります。

```scheme
(define count 3)
(define price 1.5)
(* count price)              ; => 4.5

(let ((x 2) (y 3))           ; x と y はこの let の中だけで有効
  (* x y))                   ; => 6

(let* ((x 2) (y (* x 10)))   ; let* は前の変数を後ろで使える
  (+ x y))                   ; => 22

(define total 0)
(set! total (+ total 10))    ; 代入は set!（! は破壊的な操作の目印）
total                        ; => 10
```

`let` の変数は同時に作られるので、後ろの変数から前の変数は見えません。順番に使いたいときは `let*` を使います。名前の末尾の `?` は真偽値を返す関数（述語）、`!` は値を書き換える関数という慣習があります。

### 文字列と文字

文字列はダブルクォートで書き、文字は `#\a` のように書きます。

```scheme
(define s "Hello, Scheme")
(string-length s)                    ; => 13
(string-ref s 0)                     ; => #\H
(substring s 7 13)                   ; => "Scheme"
(string-append s "!")                ; => "Hello, Scheme!"
(string-upcase "abc")                ; => "ABC"（(scheme char) が必要）
(string=? "abc" "abc")               ; => #t
(string<? "apple" "banana")          ; => #t
(string->list "abc")                 ; => (#\a #\b #\c)
(list->string (list #\o #\k))        ; => "ok"
(string->symbol "name")              ; => name
(number->string 3.14)                ; => "3.14"
(string-map char-upcase "hi")        ; => "HI"
(char->integer #\A)                  ; => 65
```

`string-upcase` や `char-upcase` は `(scheme char)` ライブラリに入っています。ファイルで使うときは `(import (scheme base) (scheme char))` のように追加します。

文字列の分割や検索などの便利な関数は R7RS small には少なく、処理系の拡張や SRFI 13 / SRFI 130 / SRFI 152 を使います（例: Guile の `string-split`、Chibi の `(srfi 130)`）。

### 条件分岐

`if` は「条件・真のときの式・偽のときの式」を取る式で、値を返します。条件がいくつもあるときは `cond` を使います。

```scheme
(define (grade score)
  (cond ((>= score 80) "A")
        ((>= score 60) "B")
        (else "C")))
(grade 72)                          ; => "B"

(if (> 3 2) 'yes 'no)               ; => yes

(define (day-type d)
  (case d                           ; eqv? で比較する
    ((sat sun) 'weekend)
    ((mon tue wed thu fri) 'weekday)
    (else 'unknown)))
(day-type 'sun)                     ; => weekend

(and 1 2 3)                         ; => 3（すべて真なら最後の値）
(or #f "既定値")                     ; => "既定値"（最初の真の値）
(when (> 3 2) (display "表示される") (newline))
(unless (> 3 2) (display "表示されない"))
```

`when` と `unless` は「条件が合うときだけ複数の式を順に実行する」ための形です。`and` と `or` は短絡評価で、真偽値ではなく値そのものを返します。

### 関数とラムダ

`lambda` で無名の関数を作り、`define` で名前を付けます。`(define (名前 引数 ...) 本体)` はその省略形です。最後に評価した式の値が戻り値になります。

```scheme
(define square (lambda (x) (* x x)))
(define (cube x) (* x x x))          ; 上と同じ形の省略記法
(square 5)                           ; => 25
(cube 3)                             ; => 27
((lambda (a b) (+ a b)) 1 2)         ; => 3（その場で呼ぶ）

(define (sum . nums)                 ; ドットの後ろは残りの引数のリスト
  (apply + nums))
(sum 1 2 3 4)                        ; => 10

(define (greet name . opt)           ; 省略可能な引数
  (string-append (if (null? opt) "こんにちは" (car opt)) "、" name))
(greet "Ann")                        ; => "こんにちは、Ann"
(greet "Ann" "やあ")                  ; => "やあ、Ann"
```

関数は数や文字列と同じ「値」なので、変数に入れたり、引数として渡したり、戻り値にしたりできます。関数を返す関数は、外側の変数を覚えたまま（**クロージャ**）になります。

```scheme
(define (make-counter)
  (let ((n 0))
    (lambda ()
      (set! n (+ n 1))
      n)))
(define c (make-counter))
(c)                                  ; => 1
(c)                                  ; => 2

(define (compose f g) (lambda (x) (f (g x))))
(define add1-then-double (compose (lambda (x) (* x 2)) (lambda (x) (+ x 1))))
(add1-then-double 5)                 ; => 12
```

### 再帰と末尾呼び出し

Scheme には `for` や `while` がなく、繰り返しは**再帰**で書くのが基本です。処理系は**末尾呼び出しの最適化**が仕様で義務付けられているので、関数の最後で自分を呼ぶ形（末尾再帰）なら何百万回繰り返してもスタックがあふれません。

```scheme
(define (fact n)                     ; ふつうの再帰
  (if (= n 0)
      1
      (* n (fact (- n 1)))))
(fact 20)                            ; => 2432902008176640000

(define (fact-iter n)                ; 末尾再帰（結果を引数で持ち回る）
  (let loop ((i n) (acc 1))          ; 名前付き let: loop という関数を作って呼ぶ
    (if (= i 0)
        acc
        (loop (- i 1) (* acc i)))))
(fact-iter 20)                       ; => 2432902008176640000

(let loop ((i 0))                    ; while ループの代わり
  (when (< i 3)
    (display i)
    (loop (+ i 1))))                 ; 012 と表示

(do ((i 0 (+ i 1))                   ; do 構文: (変数 初期値 更新式)
     (acc '() (cons i acc)))
    ((= i 5) acc))                   ; => (4 3 2 1 0)
```

**名前付き let** はループを書くときの定番の形です。`loop` はただの名前なので、`iter` などでも構いません。

### リストとペア

リストは Scheme の中心となるデータ構造で、`cons` で作るペア（`car` と `cdr` の組）をつなげたものです。`'` （quote）を付けると、式を評価せずにデータとして扱えます。

```scheme
(define xs (list 1 2 3))
xs                            ; => (1 2 3)
'(1 2 3)                      ; => (1 2 3)（quote で書いたリスト）
(cons 0 xs)                   ; => (0 1 2 3)（先頭に追加）
(car xs)                      ; => 1（先頭の要素）
(cdr xs)                      ; => (2 3)（残りのリスト）
(cadr xs)                     ; => 2（(car (cdr xs)) の省略形）
(cons 1 2)                    ; => (1 . 2)（リストでないペア）
(null? '())                   ; => #t（空リストか）
(length xs)                   ; => 3
(list-ref xs 2)               ; => 3（0 から数える）
(append xs '(4 5))            ; => (1 2 3 4 5)
(reverse xs)                  ; => (3 2 1)
(member 2 xs)                 ; => (2 3)（見つかった位置以降を返す）
(assoc "b" '(("a" . 1) ("b" . 2)))  ; => ("b" . 2)（連想リストの検索）
```

リストを処理する関数は、「空なら終わり、そうでなければ先頭を処理して残りで再帰」という形で書けます。

```scheme
(define (my-sum lst)
  (if (null? lst)
      0
      (+ (car lst) (my-sum (cdr lst)))))
(my-sum '(1 2 3 4))           ; => 10

(define (count-if pred lst)
  (cond ((null? lst) 0)
        ((pred (car lst)) (+ 1 (count-if pred (cdr lst))))
        (else (count-if pred (cdr lst)))))
(count-if odd? '(1 2 3 4 5))  ; => 3
```

### 高階関数

関数を受け取る関数で、ループを書かずにリストを変換・集計できます。`map` と `for-each` は R7RS 標準、`filter` や `fold` は SRFI 1（リストライブラリ）にあり、ほとんどの処理系で `(import (srfi 1))` で使えます。

```scheme
(map (lambda (x) (* x x)) '(1 2 3))       ; => (1 4 9)
(map + '(1 2 3) '(10 20 30))              ; => (11 22 33)
(for-each (lambda (x) (display x) (display " ")) '(a b c))  ; a b c と表示
(apply max '(3 1 4 1 5))                  ; => 5

;; ここからは (import (srfi 1)) が必要
(filter even? '(1 2 3 4 5 6))             ; => (2 4 6)
(remove even? '(1 2 3 4 5 6))             ; => (1 3 5)
(fold + 0 '(1 2 3 4))                     ; => 10
(fold cons '() '(1 2 3))                  ; => (3 2 1)
(reduce max 0 '(3 9 2))                   ; => 9
(iota 5)                                  ; => (0 1 2 3 4)
(iota 5 1)                                ; => (1 2 3 4 5)
(delete-duplicates '(a b a c b))          ; => (a b c)
(find (lambda (x) (> x 2)) '(1 2 3 4))    ; => 3
(any odd? '(2 4 5))                       ; => #t
(every odd? '(1 3 5))                     ; => #t
```

R7RS の `sort` は標準にはありません。Guile と Gauche は組み込みの `(sort リスト 比較関数)`、Chibi は `(srfi 132)` の `list-sort` を使います。

### ベクタと連想リスト

番号で素早くアクセスしたいときは**ベクタ**（固定長の配列）を使います。キーと値の組は、小さなデータなら**連想リスト**（ペアのリスト）で表すのが手軽です。

```scheme
(define v (vector 10 20 30))
(vector-ref v 0)                       ; => 10
(vector-set! v 0 99)
v                                      ; => #(99 20 30)
(vector-length v)                      ; => 3
(vector->list v)                       ; => (99 20 30)
(vector-map (lambda (x) (* 2 x)) #(1 2 3))  ; => #(2 4 6)
(make-vector 3 0)                      ; => #(0 0 0)

(define user '((name . "Ann") (age . 20)))
(cdr (assq 'name user))                ; => "Ann"
(assq 'email user)                     ; => #f（見つからない）
(cons '(email . "ann@example.com") user)  ; 先頭に足した新しい連想リスト
```

`assq` はキーを `eq?`（シンボル向け）、`assv` は `eqv?`（数値向け）、`assoc` は `equal?`（文字列やリスト向け）で比べます。大量のデータにはハッシュテーブルを使いますが、R7RS small には含まれないため、SRFI 69 / SRFI 125 や処理系の機能（Guile の `make-hash-table` など）を使います。

### レコード型

`define-record-type` で、決まった項目を持つ新しい型を定義できます。コンストラクタ・型を調べる述語・各項目の取り出し関数（と書き換え関数）の名前を自分で決めます。

```scheme
(define-record-type point
  (make-point x y)        ; コンストラクタ
  point?                  ; 型の述語
  (x point-x)             ; 項目 x と取り出し関数
  (y point-y set-point-y!))  ; 項目 y と取り出し・書き換え関数

(define p (make-point 3 4))
(point? p)                ; => #t
(point-x p)               ; => 3
(set-point-y! p 10)
(point-y p)               ; => 10

(define (distance a b)
  (let ((dx (- (point-x a) (point-x b)))
        (dy (- (point-y a) (point-y b))))
    (sqrt (+ (* dx dx) (* dy dy)))))
(distance (make-point 0 0) (make-point 3 4))  ; => 5
```

Scheme にはクラスの仕組みが標準ではなく、レコードと関数（とクロージャ）の組み合わせでデータと処理をまとめます。Guile の GOOPS のように、処理系ごとにオブジェクト指向の拡張があります。Chez Scheme（R6RS）では `(define-record-type point (fields x (mutable y)))` のように書き方が異なります。

### 例外処理

`error` で例外を投げ、`guard` で受け止めます。`guard` の節は `cond` と同じ形で、例外オブジェクトを調べて処理を分けます。

```scheme
(define (safe-div a b)
  (if (= b 0)
      (error "0 では割れません" a)
      (/ a b)))

(guard (e ((error-object? e)
           (display (error-object-message e))   ; メッセージ
           (display (error-object-irritants e)) ; 一緒に渡した値のリスト
           (newline)
           'failed))
  (safe-div 10 0))
;; 0 では割れません(10) と表示され、値は failed

(guard (e ((string? e) (string-append "文字列: " e))
          ((symbol? e) 'シンボルを受け取った))
  (raise 'oops))                    ; => シンボルを受け取った

(guard (e (#t 'default))            ; 何でも受け止める
  (vector-ref (vector 1 2) 5))      ; => default
```

`raise` には文字列やシンボルなど、どんな値でも渡せます。後片付けを必ず実行したいときは `dynamic-wind` で「前処理・本体・後処理」の 3 つの関数を渡します。

### マクロ

`define-syntax` と `syntax-rules` で、パターンに合わせてコードを書き換える**マクロ**を定義できます。関数と違って引数を評価する前に展開されるので、新しい制御構文を作れます。

```scheme
(define-syntax swap!
  (syntax-rules ()
    ((_ a b)
     (let ((tmp a))
       (set! a b)
       (set! b tmp)))))

(define x 1)
(define y 2)
(swap! x y)
(list x y)                          ; => (2 1)

(define-syntax my-while
  (syntax-rules ()
    ((_ cond body ...)              ; ... は「0 個以上の繰り返し」
     (let loop ()
       (when cond
         body ...
         (loop))))))

(define i 0)
(my-while (< i 3)
  (display i)
  (set! i (+ i 1)))                 ; 012 と表示
```

`syntax-rules` のマクロは**衛生的**で、マクロの中の `tmp` が呼び出し側の同名の変数とぶつかることはありません。

### 継続（call/cc）

`call-with-current-continuation`（略して `call/cc`）は、「この式の計算が終わったあとに続く処理」（継続）を関数として取り出します。取り出した継続を呼ぶと、その時点まで一気に戻ります。ループからの早期脱出が代表的な使い方です。

```scheme
(define (find-first pred lst)
  (call/cc
    (lambda (return)                ; return が「find-first から戻る」継続
      (for-each (lambda (x)
                  (when (pred x) (return x)))   ; 見つかったら即座に戻る
                lst)
      #f)))

(find-first even? '(1 3 4 5 6))     ; => 4
(find-first even? '(1 3 5))         ; => #f
```

継続はジェネレーターやコルーチン、例外の仕組みそのものを作れるほど強力ですが、ふだんのコードでは `guard` や名前付き let で足りることがほとんどです。

### ライブラリとプログラム

R7RS では `define-library` でライブラリを定義し、外に出す名前を `export` で指定します。

```scheme
;; mylib/geometry.sld
(define-library (mylib geometry)
  (export square circle-area)
  (import (scheme base))
  (begin
    (define pi 3.14159)
    (define (square x) (* x x))
    (define (circle-area r) (* pi (square r)))))
```

```scheme
;; main.scm
(import (scheme base) (scheme write) (mylib geometry))
(display (circle-area 2))           ; 12.56636 と表示
(newline)
```

```sh
guile --r7rs -L . main.scm          # -L でライブラリを探すディレクトリを追加
chibi-scheme -I . main.scm
```

主な標準ライブラリは `(scheme base)`（基本）、`(scheme write)`（表示）、`(scheme read)`、`(scheme char)`（文字）、`(scheme file)`（ファイル）、`(scheme cxr)`（`caddr` など）、`(scheme inexact)`（`sqrt` 以外の数学関数）、`(scheme process-context)`（コマンドライン引数・環境変数）です。SRFI は `(srfi 1)` のように番号で読み込みます。

### 入出力とよく使う手続き

```scheme
(import (scheme base) (scheme write) (scheme file))

(write "quoted")                   ; "quoted" と引用符付きで表示（データとして）
(display "plain")                  ; plain と表示（人が読む形）
(newline)

(call-with-output-file "out.txt"   ; ファイルに書く
  (lambda (port)
    (write-string "1行目\n" port)
    (write '(1 "two" three) port)))

(call-with-input-file "out.txt"    ; 1 行ずつ読む
  (lambda (port)
    (let loop ((line (read-line port)))
      (unless (eof-object? line)
        (display line)
        (newline)
        (loop (read-line port))))))

(define out (open-output-string))  ; 文字列に書き出す
(write 'abc out)
(display 42 out)
(get-output-string out)            ; => "abc42"

(read (open-input-string "(1 2 (3))"))  ; => (1 2 (3))（S 式をデータとして読む）
```

`write` で書き出した値は `read` でそのまま読み戻せます。コードもデータも同じ S 式なので、設定ファイルやデータの保存に S 式を使うのは Scheme でよく見られる手法です。

### 練習問題

リストの中で連続して並ぶ同じ要素をまとめ、`(要素 . 個数)` のペアのリストにする関数 `run-length` を書いてみましょう。たとえば `(run-length '(a a b c c c a))` は `((a . 2) (b . 1) (c . 3) (a . 1))` を返します。

<details>
<summary>解答例</summary>

```scheme
(define (run-length lst)
  (if (null? lst)
      '()
      (let loop ((rest (cdr lst))
                 (current (car lst))
                 (count 1)
                 (acc '()))
        (cond ((null? rest)
               (reverse (cons (cons current count) acc)))
              ((equal? (car rest) current)
               (loop (cdr rest) current (+ count 1) acc))
              (else
               (loop (cdr rest) (car rest) 1
                     (cons (cons current count) acc)))))))

(run-length '(a a b c c c a))   ; => ((a . 2) (b . 1) (c . 3) (a . 1))
(run-length '())                ; => ()
```

名前付き let で「残りのリスト・数えている要素・個数・結果」を持ち回る末尾再帰です。結果は先頭に `cons` で積んでいき、最後に `reverse` で順番を戻すのが Scheme の定番の書き方です。

</details>
