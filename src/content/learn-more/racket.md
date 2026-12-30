---
can:
  - { text: 日本語で書いた規則のファイルを、そのまま実行できる言語にできる, see: 規則ファイルを読む言語を作る }
  - { text: 他人のコードを、時間・メモリー・ファイルの制限つきで動かせる, see: 提出されたコードを安全に採点する }
  - { text: 画面をまたぐ Web の入力を、1 本の手続きとして書ける, see: 画面をまたぐ入力を続けて書く }
  - { text: 図を部品から組み立てて、SVG や PNG に書き出せる, see: pict で構成図を組み立てる }
  - { text: 書き間違いを、使う人の言葉で指摘する構文を足せる, see: syntax-parse でエラー文を作る }
checked: Racket 8.18 と 8.10 で実行（採点の例は直したあと 8.10 で実行）。9 系では動かしていない。例のライブラリはすべて標準の配布物に入っているもの
---

## この言語ならではの書き方

### #lang でファイルごとに言語を選ぶ

> 論理プログラムや文章のひな型を、それに向いた言語で書いて 1 つのプログラムにまぜる。

`#lang datalog` は、事実と規則を書いて質問する言語です。`deps.rkt` として保存します。

```text
#lang datalog
uses(web, api).
uses(api, db).
uses(batch, db).
needs(X, Y) :- uses(X, Y).
needs(X, Y) :- uses(X, Z), needs(Z, Y).
needs(X, db)?
```

`racket deps.rkt` で動かすと、`db` を直接または間接に必要とするものが並びます。

```text
needs(api, db).
needs(batch, db).
needs(web, db).
```

このファイルもモジュールなので、ふつうの Racket から `require` して、続きの質問ができます。

```racket
#lang racket
(require datalog "deps.rkt")                     ; 上の 3 行もここで表示される

(define answers (datalog theory (? (needs web X))))
(displayln (sort (map (λ (a) (hash-ref a 'X)) answers) symbol<?))   ; (api db)
```

`#lang` の行は、残りの文字をどう読み、どの構文を使えるようにするかを決めます。だから、かっこのない言語も置けます。文章が主役のファイルには `#lang at-exp racket` があり、`@` で始めたところだけが式になります。

```racket
#lang at-exp racket
(define (mail name items)
  @~a{@name 様
      ご注文は @(length items) 点です。
      合計が $100 を超えると "送料" は無料です。})
(displayln (mail "佐藤" '("ペン" "ノート")))
; 佐藤 様
; ご注文は 2 点です。
; 合計が $100 を超えると "送料" は無料です。
```

どの言語で書いても、やり取りするのは同じ Racket の値です。1 つのファイルの中で小さな構文を足すだけなら、`#lang` ではなくマクロで足ります。

### 契約で間違えた側を突き止める

> モジュールの境目に条件を書き、破ったのが呼んだ側か作った側かを表示させる。

```racket
#lang racket
;; stock.rkt
(provide
 (contract-out
  [reserve (->i ([stock (hash/c symbol? natural-number/c)]
                 [item symbol?]
                 [n exact-positive-integer?])
                #:pre/name (stock item n) "在庫が足りる数だけ取り置ける"
                (<= n (hash-ref stock item 0))
                [result (hash/c symbol? natural-number/c)])]))

(define (reserve stock item n)
  (if (eq? item 'ink)
      (hash-set stock item "なし")          ; わざと入れた間違い
      (hash-update stock item (λ (have) (- have n)))))
```

```racket
#lang racket
;; shop.rkt
(require "stock.rkt")
(define stock (hash 'pen 5 'ink 2))
(displayln (reserve stock 'pen 3))   ; #hash((ink . 2) (pen . 2))
(reserve stock 'pen 9)               ; 呼んだ側の間違い
(reserve stock 'ink 1)               ; 作った側の間違い（上の行を消すと出る）
```

2 つのエラー文を抜き出すと、`blaming` の行が違います（パスは省略）。

```text
reserve: contract violation;
 在庫が足りる数だけ取り置ける
      n: 9
  blaming: shop.rkt

reserve: broke its own contract
  promised: natural-number/c
  produced: "なし"
  blaming: stock.rkt
```

`contract-out` は、モジュールの外から使うときだけ検査する印です。`->i` では引数に名前を付け、「n は在庫以下」のように引数どうしの関係も書けます。関数の中で `raise-argument-error` を並べる書き方と違い、戻り値も調べられ、どちらを直せばよいかまで分かります。

検査は呼ぶたびに動きます。`hash/c` は要素を 1 つずつ見るので、大きなデータを何度も渡す関数では、境目の外側にだけ付けるか、`hash?` のような軽い条件にします。

### custodian で資源をまとめて片付ける

> プラグインが開いたスレッド、ポート、ファイルを、中身を知らなくても全部閉じられる。

```racket
#lang racket
(define box (make-custodian))

(define-values (worker log)
  (parameterize ([current-custodian box])        ; この中で作るものを box が預かる
    (tcp-listen 9123 4 #t "127.0.0.1")
    (values (thread (λ () (let loop () (sleep 0.01) (loop))))
            (open-output-file "plugin.log" #:exists 'truncate))))

(define (state) (list (thread-running? worker) (port-closed? log)))
(displayln (state))                              ; (#t #f)
(custodian-shutdown-all box)
(displayln (state))                              ; (#f #t)
(tcp-close (tcp-listen 9123 4 #t "127.0.0.1"))   ; 同じポートをもう一度開ける

(define small (make-custodian))
(custodian-limit-memory small (* 50 1024 1024))  ; 50 MB を超えたら閉じる
(define hog
  (parameterize ([current-custodian small])
    (thread (λ () (let loop ([xs '()])
                    (loop (cons (make-bytes 100000) xs)))))))
(void (sync hog))                                ; 使いすぎたスレッドだけが終わる
(displayln "本体は動いている")                    ; 本体は動いている
```

custodian（管理人）は、スレッド、ソケット、ファイルなどを作られたときに預かり、まとめて終わらせる値です。開いた側が `close` を忘れていても漏れません。DrRacket も、応答しなくなった利用者のプログラムをこの仕組みで丸ごと終わらせます。

スレッドは作業の途中で消えるので、その中の `dynamic-wind` に書いた後始末は動きません。書きかけのデータを整える処理が要るなら、先に終わるよう合図を送り、それでも残ったものを custodian で止めます。1 つのファイルを読むだけなら、`call-with-input-file` で足ります。

### 構造体を関数や並びとして使う

> 自作の型を `(p 3)` と呼んだり、`for` で回したり、好きな形で表示したりできる。

```racket
#lang racket
(struct poly (coefs)                              ; 多項式。係数を低い次数から並べる
  #:property prop:procedure                       ; 呼び出せる値にする
  (λ (self x)
    (for/fold ([sum 0]) ([c (reverse (poly-coefs self))])
      (+ c (* x sum))))
  #:property prop:sequence                        ; for で回せる値にする
  (λ (self) (in-list (poly-coefs self)))
  #:methods gen:custom-write                      ; 表示のしかたを決める
  [(define (write-proc self port mode)
     (define terms
       (for/list ([c self] [i (in-naturals)] #:unless (zero? c))
         (case i [(0) (~a c)] [(1) (~a c "x")] [else (~a c "x^" i)])))
     (write-string (string-join terms " + ") port))])

(define p (poly '(1 0 2)))
(println p)                          ; 1 + 2x^2
(println (p 3))                      ; 19
(println (map p '(0 1 2)))           ; '(1 3 9)
(println (for/sum ([c p]) c))        ; 3
(println (procedure? p))             ; #t
```

`prop:` で始まる「構造体の性質」を付けると、言語の側がその値を特別に扱います。`prop:procedure` を持つ値は関数そのものとして通るので、`map` にも渡せます。設定を中に持った関数を、中身を取り出せるまま配りたいときに向いています。

性質は `struct` の宣言で決まり、あとから足せません。すでにある型を `for` で回したいだけなら、並びを返す関数を 1 つ書きます。

## 一歩進んだ記法

### syntax-parse でエラー文を作る

> 自作の構文に、「何が書けるか」と「間違いをどう伝えるか」を一緒に定義する。

```racket
#lang racket
(require (for-syntax syntax/parse racket/list))

(begin-for-syntax
  (define-syntax-class http-method            ; 「何が書けるか」に名前を付ける
    #:description "HTTP メソッド（GET か POST）" #:opaque
    (pattern (~or* (~datum GET) (~datum POST)))))

(define-syntax (define-routes stx)
  (syntax-parse stx
    [(_ name:id [m:http-method path:str body:expr] ...)
     #:fail-when (check-duplicates (syntax->list #'(path ...)) #:key syntax-e)
                 "同じパスが 2 回あります"
     #'(define (name method url)
         (match* (method url)
           [('m path) body] ...
           [(_ _) "404"]))]))

(define-routes app
  [GET  "/"      "トップ"]
  [POST "/login" (string-append "ようこそ")])

(displayln (list (app 'GET "/") (app 'POST "/login") (app 'GET "/login")))
; (トップ ようこそ 404)
```

`define-syntax-rule` で書いた構文は、間違えると展開した後のコードのエラーになりがちです。`syntax-parse` では `name:id`、`path:str` のように書ける種類を指定し、`#:fail-when` で組み合わせの条件も足せます。`GET` を `GTE` と書いたとき、`"/"` を 2 回書いたときの表示です。

```text
app.rkt:19:0: define-routes: expected HTTP メソッド（GET か POST）
  at: GTE

app.rkt:19:0: define-routes: 同じパスが 2 回あります
  at: "/"
```

どちらも、プログラムが 1 行も動かないうちに、間違えた単語を示して止まります。`begin-for-syntax` の中と `for-syntax` で読み込んだものは、コンパイル時にだけ使われます。`racket/list` を `for-syntax` なしで読み込むと、`check-duplicates` は構文の側から見えません。並べ替えるだけの構文なら、`define-syntax-rule` で足ります。

### 型のある側とない側をつなぐ

> 型検査を 1 ファイルずつ足し、型のない古いコードも安全に呼ぶ。

Typed Racket（`#lang typed/racket`）では、条件で調べた結果が型に反映されます。

```racket
#lang typed/racket
(define-type Price (U Integer String #f))      ; 整数か、文字列か、#f

(: yen (-> Price Integer))
(define (yen p)
  (cond [(string? p)
         (define n (string->number p))         ; n は Complex か #f
         (if (exact-integer? n) n 0)]          ; 調べたので n は Integer
        [p p]                                  ; 残るのは Integer か #f
        [else 0]))

(displayln (map yen (list 100 "250" "未定" #f)))   ; (100 250 0 0)
```

`U` は「どれか」という型です。`string?` を通った枝では `p` が `String`、通らなかった枝では `(U Integer #f)` として扱われます。`string->number` の結果をそのまま返すと、`expected: Integer`、`given: (U Complex False)` というエラーになります。

型のないモジュールは、型を宣言して読み込みます。

```racket
#lang racket
;; legacy.rkt（型なし。"book" のときだけ文字列を返す）
(provide price-of)
(define (price-of name) (if (equal? name "pen") 100 "未定"))
```

```racket
#lang typed/racket
(require/typed "legacy.rkt" [price-of (-> String Integer)])
(displayln (+ 10 (price-of "pen")))     ; 110
(displayln (+ 10 (price-of "book")))
; price-of: broke its own contract
;   promised: exact-integer?
;   produced: "未定"
```

宣言した型は実行時の検査にもなり、うその型は境目で見つかります。その分、型のある側とない側を何度も行き来する関数は遅くなります。よく呼び合うファイルは、まとめて `typed/racket` に変えます。

### 待つものを sync で組み合わせる

> 返事、時間切れ、行の到着、スレッドの終了を、同じ書き方で 1 つの待ちにする。

```racket
#lang racket
(define (ask name seconds)                       ; 返事を 1 通だけ送るスレッド
  (define ch (make-channel))
  (thread (λ () (sleep seconds) (channel-put ch (~a name " の返事"))))
  ch)

(define (first-reply limit . channels)           ; limit ミリ秒まで待つ
  (sync (apply choice-evt channels)              ; どれか早いもの
        (handle-evt (alarm-evt (+ (current-inexact-milliseconds) limit))
                    (λ (_) "時間切れ"))))

(displayln (first-reply 200 (ask "東京" 0.05) (ask "大阪" 0.02)))   ; 大阪 の返事
(displayln (first-reply 30 (ask "東京" 0.5)))                       ; 時間切れ

(define-values (in out) (make-pipe))
(define worker
  (thread (λ () (sleep 0.03) (displayln "進捗 50%" out) (sleep 0.03))))
(let loop ()                                     ; 行が届くたびに表示し、終わるまで待つ
  (sync (handle-evt (read-line-evt in) (λ (line) (displayln line) (loop)))
        (handle-evt worker (λ (_) (displayln "終了")))))
; 進捗 50%
; 終了
```

`sync` に渡せるものを「イベント」と呼びます。チャネルもスレッドもそのままイベントで、`alarm-evt` は時刻、`read-line-evt` は 1 行の到着をイベントにします。`handle-evt` は、起きたあとにすることを付けた新しいイベントを返します。`choice-evt` でまとめたものもイベントなので、`first-reply` の結果をさらに別の待ちに入れる部品も作れます。

選ばれなかった側のスレッドは、`channel-put` の相手が来ないまま待ち続けます。どこからも参照されなくなれば回収されますが、通信など外の資源を持つ場合は custodian で止めます。時間切れだけなら `(sync/timeout 0.2 ch)` が短く、間に合わなければ `#f` が返ります。

## 小さな実装例

### 規則ファイルを読む言語を作る

> 「id 必須」のような行を並べたファイルを、CSV を調べるコマンドにする。

表の列ごとの規則を日本語で書き、合わない行を報告する言語です。前半は `rules.rkt` で、文字を構文に直す部分と、規則 1 つの意味を書きます。

```racket
#lang racket
(require syntax/readerr)
(provide #%app #%datum required number-in one-of
         (rename-out [read-rules read-syntax] [rules-module #%module-begin]))

(define (read-rules src in)                     ; 1 行を、関数呼び出しの式 1 つに直す
  (define forms
    (for/list ([line (in-lines in)] [n (in-naturals 1)]
               #:unless (string=? (string-trim line) ""))
      (match (string-split line)
        [(list col "必須") `(required ,col)]
        [(list col "数" lo "から" hi)
         `(number-in ,col ,(string->number lo) ,(string->number hi))]
        [(list* col "どれか" words) `(one-of ,col ,@words)]
        [_ (raise-read-error (~a "読めない規則です: " line) src n 0 #f #f)])))
  (datum->syntax #f `(module rules "rules.rkt" ,@forms)))

;; 規則は (列名 . 値を受け取り、問題の説明か #f を返す関数)
(define (required col)
  (cons col (λ (v) (and (equal? v "") "空です"))))
(define (one-of col . words)
  (cons col (λ (v) (and (not (member v words)) (~a v " は使えません")))))
(define (number-in col lo hi)
  (cons col (λ (v) (and (not (<= lo (or (string->number v) -inf.0) hi))
                        (~a v " は " lo "〜" hi " の数ではありません")))))
```

後半も `rules.rkt` に続けて書きます。規則を並べたファイル全体を、`rules` を公開し、直接実行すると CSV を調べるモジュールにします。

```racket
(define-syntax-rule (rules-module rule ...)
  (#%module-begin
   (provide rules)
   (define rules (list rule ...))
   (module+ main
     (check-csv (vector-ref (current-command-line-arguments) 0) rules))))

(define (check-csv path rules)
  (define table
    (map (λ (line) (string-split line "," #:trim? #f)) (file->lines path)))
  (for* ([(row n) (in-indexed (rest table))] [rule rules])
    (define value (list-ref row (index-of (first table) (car rule))))
    (define problem ((cdr rule) value))
    (when problem (printf "~a 行目 ~a: ~a\n" (+ n 2) (car rule) problem))))
```

この言語で書いた `orders.rkt` と、調べる `orders.csv` です。

```text
#lang reader "rules.rkt"
id     必須
price  数 0 から 100000
status どれか new paid sent
```

```text
id,price,status
A1,1200,paid
,300,new
A3,-5,cancelled
```

```sh
racket orders.rkt orders.csv
# 3 行目 id: 空です
# 4 行目 price: -5 は 0〜100000 の数ではありません
# 4 行目 status: cancelled は使えません
```

言語を作る仕事は 2 つだけです。`read-syntax` という名前の関数が文字を構文に直し、`#%module-begin` という名前のマクロがファイル全体を包みます。規則は Racket の式になるので、`raco make` でコンパイルでき、ほかのファイルから `(require "orders.rkt")` で `rules` を使えます。`price 0 以上` のような読めない行は、`broken.rkt:3:0: 読めない規則です` と行番号付きで止まります。`#lang rules` と名前で書けるようにするには、`main.rkt` に `reader` というサブモジュールを置いてパッケージにします。

### 提出されたコードを安全に採点する

> 無限ループやファイルの削除を含むかもしれないコードを、制限つきで動かして試す。

課題「大きい順に n 個を返す `top`」の提出ファイルを読み、テストごとに結果を表示するプログラムです。`grade.rkt` として保存します。

```racket
#lang racket
(require racket/sandbox)

(define (first-line e) (first (string-split (exn-message e) "\n")))

(define cases                                     ; (呼び出す式  期待する答え)
  '([(top 2 (list 3 1 2)) (3 2)]
    [(top 9 (list 3 1 2)) (3 2 1)]))

(define (grade path)
  (define run
    (parameterize ([sandbox-eval-limits '(1 50)]  ; 式 1 つにつき 1 秒、50 MB まで
                   [sandbox-path-permissions '()])
      (make-evaluator 'racket/base #:requires '(racket/list) (file->string path))))
  (for ([c cases])
    (match-define (list expr expected) c)
    (define result
      (with-handlers ([exn:fail? first-line])
        (run expr)))
    (printf "  ~a ~a\n" (if (equal? result expected) "合格  " "不合格") result))
  (kill-evaluator run))

(for ([path (current-command-line-arguments)])
  (printf "~a\n" path)
  (with-handlers ([exn:fail? (λ (e) (printf "  読み込めません ~a\n" (first-line e)))])
    (grade path)))
```

4 人分の提出を用意して、まとめて採点します。

```sh
mkdir -p sub
echo '(define (top n xs) (take (sort xs >) (min n (length xs))))' > sub/ann.rkt
echo '(define (top n xs) (take (sort xs >) n))'                   > sub/bob.rkt
echo '(define (top n xs) (let loop () (loop)))'                   > sub/cid.rkt
echo '(define (top n xs) (delete-file "grade.rkt"))'              > sub/dan.rkt
racket grade.rkt sub/*.rkt
```

```text
sub/ann.rkt
  合格   (3 2)
  合格   (3 2 1)
sub/bob.rkt
  合格   (3 2)
  不合格 take: contract violation
sub/cid.rkt
  不合格 with-limit: out of time
  不合格 with-limit: out of time
sub/dan.rkt
  不合格 delete-file: `delete' access denied for grade.rkt
  不合格 delete-file: `delete' access denied for grade.rkt
```

`make-evaluator` は、別の custodian、読み書きの許可、使える言語を持つ小さな Racket を、同じプロセスの中に作ります。時間を超えた式だけが止まり、採点は次へ進みます。文法の間違いや、ファイルの最上位に書かれた無限ループは `make-evaluator` の時点でエラーになるので、外側の `with-handlers` で受けて次の人へ進みます。使える構文は、第 1 引数の言語（ここでは `racket/base`）と `#:requires` で決まります。同じプロセスなので、Racket 自体の不具合までは防げません。知らない人のコードを公開サーバーで受け付けるなら、コンテナなどの隔離も重ねます。

## ライブラリと組み合わせる

### 画面をまたぐ入力を続けて書く

> 質問、送信、次の質問という Web の流れを、`read-line` で聞くのと同じ形で書ける。

Racket に付属の `web-server` ライブラリを使います。最小構成の Minimal Racket では、`raco pkg install web-server-lib` で入れます。

```racket
#lang racket
(require web-server/servlet web-server/servlet-env)

(define (ask question)                          ; 質問の画面を出し、答えを返す
  (define req
    (send/suspend
     (λ (next-url)                              ; 「続き」に付いた URL
       (response/xexpr
        `(html (body (form ((action ,next-url) (method "post"))
                           (p ,question)
                           (input ((name "answer")))
                           (button "次へ"))))))))
  (extract-binding/single 'answer (request-bindings req)))

(define (start req)
  (define name  (ask "お名前は？"))
  (define count (string->number (ask (~a name "さん、何名ですか？"))))
  (define fee   (if (and count (>= count 10)) 0 500))
  (response/xexpr
   `(html (body (p ,(~a name "さん、" count " 名の予約料は " fee " 円です"))))))

(serve/servlet start #:port 8080 #:servlet-path "/reserve" #:launch-browser? #f)
```

`http://localhost:8080/reserve` を開き、「佐藤」「12」と答えると次の画面になります。

```text
佐藤さん、12 名の予約料は 0 円です
```

ふつうの Web フレームワークでは、画面ごとに関数を分け、名前をセッションや隠し項目で持ち回ります。`send/suspend` は、この行から先の計算（継続）を保存して URL を付け、画面を返します。その URL に答えが届くと続きから動くので、`name` はただの変数のままです。戻るボタンで人数だけ入れ直しても、`name` はその時点の値に戻ります。差し込んだ文字列は `response/xexpr` がエスケープします。

保存した続きはサーバーのメモリーにあるため、再起動すると途中の URL は `Sorry, this page has expired.` になります。何日も後に開くページや、ほかから参照される URL には、`dispatch-rules` でふつうの経路を定義します。

### pict で構成図を組み立てる

> 図を「大きさを持つ値」として並べ、つなぎ、関数で増やして SVG にする。

`pict` も標準の配布物に入っています。`fig.rkt` として保存します。

```racket
#lang racket
(require pict file/convertible)

(define (box label color)
  (define t (text label 'swiss 16))
  (cc-superimpose                                 ; 中央をそろえて重ねる
   (filled-rounded-rectangle (+ (pict-width t) 28) 40 8
                             #:color color #:border-color "gray")
   t))

(define web   (box "web" "lightblue"))
(define api   (box "api" "lightblue"))
(define db    (box "db" "khaki"))
(define cache (box "cache" "khaki"))

(define layout (hc-append 60 web api (vl-append 24 db cache)))
(define figure                                    ; 矢印を 1 本ずつ描き足す
  (for/fold ([scene layout])
            ([edge (list (list web api) (list api db) (list api cache))])
    (match-define (list from to) edge)
    (pin-arrow-line 8 scene from rc-find to lc-find #:line-width 2)))

(define (save pict path format)
  (call-with-output-file path #:exists 'truncate
    (λ (out) (void (write-bytes (convert pict format) out)))))

(save (inset figure 10) "system.svg" 'svg-bytes)
(save (inset (scale figure 2) 20) "system.png" 'png-bytes)
(displayln (list (pict-width figure) (pict-height figure)))   ; (298.0 104.0)
```

できあがる図は、次の形です。

```text
[web] ──▶ [api] ─┬▶ [db]
                 └▶ [cache]
```

`hc-append` は横に、`vl-append` は縦に並べた新しい図を返します。座標は 1 つも書いていません。`pin-arrow-line` は、`layout` の中から `api` の図を探し、その右端（`rc-find`）から線を引きます。箱の文字を長くしても、線は付いてきます。最後の数は、文字の幅が環境のフォントで変わるため、少し違うことがあります。

同じ `api` を 2 か所に置くと、探したときに見つかるのは片方だけです。2 つ置く場合は `(launder api)` で別の図として扱わせます。DrRacket で実行すると、図は REPL に値としてそのまま表示されます。
