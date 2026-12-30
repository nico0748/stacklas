---
can:
  - { text: エラーが起きた場所を離れずに、続け方だけを外側から選べる, see: 再起動でエラーの続きを選ぶ }
  - { text: 動いているプロセスへ接続して、止めずに関数を直せる, see: 動いているプログラムに外からつなぐ }
  - { text: 実行中に受け取った式を加工して、その場で機械語の関数にできる, see: 式を微分して機械語にする }
  - { text: クラスの動きや文字の読み方まで、自分で差し替えられる, see: MOP でクラスの仕組みを変える }
  - { text: Lisp の中に静的型付けの言語を持ち込める, see: Coalton で型検査のある関数を足す }
checked: SBCL 2.6.11 で実行（ライブラリを使わない例は 2.2.9 でも実行）。Hunchentoot は 1.2.38、Coalton は 2026 年 12 月の main。Quicklisp は使えない環境だったので、ライブラリは ASDF で読み込んで確かめた
---

## この言語ならではの書き方

### 再起動でエラーの続きを選ぶ

> 途中までの計算を捨てずに、「代わりの値で続ける」「飛ばす」を呼ぶ側が決める。

```lisp
(define-condition bad-price (error)
  ((text :initarg :text :reader text))
  (:report (lambda (c s) (format s "価格ではありません: ~a" (text c)))))

(defun total (rows)
  (loop for row in rows
        sum (restart-case (or (parse-integer row :junk-allowed t)
                              (error 'bad-price :text row))
              (use-value (v) v)          ; 渡された値で続ける
              (skip-row () 0))))         ; この行を数えない

(defparameter *rows* '("1200" "未定" "800"))

(print (handler-bind ((bad-price (lambda (c)
                                   (format t "~a~%" c)
                                   (invoke-restart 'use-value 500))))
         (total *rows*)))
; 価格ではありません: 未定
; 2500

(handler-case (total *rows*)
  (bad-price () (invoke-restart 'use-value 500)))
; No restart USE-VALUE is active.
```

`restart-case` は、エラーのときに選べる続け方（再起動）を並べておく書き方です。`handler-bind` の関数は、`total` の途中で止まったまま呼ばれます。そこで `use-value` を選ぶと、足しかけの 1200 が残った状態でループが続きます。読み込む側は選択肢だけを用意し、どれを選ぶかは画面用、夜間バッチ用など呼ぶ側ごとに変えられます。

`handler-case` は、受け止めた時点で `total` を抜けています。上の最後の例のように、そこから再起動を選ぼうとしても、もうありません。失敗として終わってよいなら `handler-case`、続けたいなら `handler-bind` です。

誰も選ばなければデバッガーが開き、同じ選択肢が人間に出ます。

```text
debugger invoked on a BAD-PRICE in thread ...:
  価格ではありません: 未定

restarts (invokable by number or by possibly-abbreviated name):
  0: [USE-VALUE] USE-VALUE
  1: [SKIP-ROW ] SKIP-ROW
  2: [ABORT    ] Exit debugger, returning to top level.
```

### 動いたままクラスを作り替える

> 項目の名前や単位を変えても、すでにメモリーにあるデータを新しい形に移せる。

```lisp
(defclass session ()
  ((user    :initarg :user    :reader user)
   (minutes :initarg :minutes :accessor minutes)))

(defparameter *s* (make-instance 'session :user "ann" :minutes 3))

;; 古い項目が消えるとき、その値から新しい項目を作る
(defmethod update-instance-for-redefined-class :after
    ((s session) added discarded old &key)
  (when (member 'minutes discarded)
    (setf (slot-value s 'seconds) (* 60 (getf old 'minutes)))))

(defclass session ()                       ; 同じ名前で、もう一度定義する
  ((user    :initarg :user    :reader user)
   (seconds :initarg :seconds :accessor seconds)))

(print (list (user *s*) (seconds *s*)))    ; ("ann" 180)
```

`defclass` をもう一度評価しても、作り済みの `*s*` は消えません。次に触ったときに新しい形へ直され、そのときに `update-instance-for-redefined-class` が呼ばれます。捨てられる項目の名前は `discarded`、値は `old` に届くので、ここがデータの移行処理になります。

REPL につないだまま何日も動かすプログラムを想定した仕組みです。関数の再定義は、次の呼び出しから反映されます。ただし、マクロは展開済みのコードに残るので、使っている側の関数も評価し直します。`defstruct` の構造体は対象外で、項目を増やすと `attempt to redefine the STRUCTURE-OBJECT class POINT incompatibly` のエラーになります。開発中によく形が変わるデータは `defclass` にしておきます。

### スペシャル変数の動的束縛

> 引数を増やさずに、「この処理の間だけ」設定や出力先を切り替える。

```lisp
(defvar *user* "guest")
(defun log-line (msg) (format t "[~a] ~a~%" *user* msg))

(let ((*user* "ann"))              ; この中から呼ばれる関数すべてに効く
  (log-line "ログイン"))           ; [ann] ログイン
(log-line "終了")                  ; [guest] 終了

(let ((*print-base* 2))            ; 標準の変数も同じ。表示を 2 進数にする
  (print (list 5 10)))             ; (101 1010)
(print (with-output-to-string (*standard-output*)   ; 表示を文字列で受け取る
         (log-line "記録")))
; "[guest] 記録
; "
```

`defvar` で作った変数は「スペシャル変数」になり、`let` の意味が変わります。ふつうの `let` は書いた範囲の中だけで有効ですが、スペシャル変数の `let` は、終わるまでの間に呼ばれる関数すべてから見えます。抜けると元の値に戻り、エラーで抜けても同じです。名前を `*` で囲む習慣は、この違いに気づくためのものです。

SBCL では、この束縛は新しいスレッドに引き継がれません。

```lisp
(let ((*user* "ann"))
  (print (sb-thread:join-thread
          (sb-thread:make-thread (lambda () *user*)))))   ; "guest"

(let* ((*user* "ann") (user *user*))         ; ふつうの変数に写して渡す
  (print (sb-thread:join-thread
          (sb-thread:make-thread (lambda () user)))))     ; "ann"
```

`sb-thread` は SBCL のスレッドです。設定や出力先のように「深いところで使うが、毎回渡したくない値」に使い、計算の入力は引数で渡します。

### メソッドの結果をつなぎ合わせる

> 継承したクラスそれぞれの答えを、上書きせずに 1 つの結果へまとめる。

```lisp
(defclass item () ())
(defclass fragile (item) ())
(defclass imported (item) ())
(defclass wine (fragile imported) ())

(defgeneric notes (item) (:method-combination append))   ; 結果を append でつなぐ
(defmethod notes append ((i item))     '("伝票を貼る"))
(defmethod notes append ((i fragile))  '("緩衝材を入れる"))
(defmethod notes append ((i imported)) '("通関書類を付ける"))

(print (notes (make-instance 'wine)))
; ("緩衝材を入れる" "通関書類を付ける" "伝票を貼る")
```

ふつうは一番近いクラスのメソッドが 1 つ選ばれます。`:method-combination` を指定すると、当てはまるメソッドをすべて呼び、結果を `append`、`+`、`max`、`and` などでまとめます。`wine` にはメソッドが 1 つもありませんが、親の答えが全部そろいます。各メソッドにも同じ `append` を書かないと、呼んだときに `invalid method error` になります。

メソッドはクラスではなく `notes` という関数の側に属しています。そのため、選ぶ手がかりは 1 つ目の引数に限りません。

```lisp
(defgeneric fee (item region))
(defmethod fee ((i item) region) 500)
(defmethod fee ((i item) (r (eql :okinawa))) 1200)       ; 値そのものでも選べる
(defmethod fee ((i fragile) region) (+ 300 (call-next-method)))

(print (list (fee (make-instance 'fragile) :tokyo)       ; (800 1500)
             (fee (make-instance 'fragile) :okinawa)))
```

`call-next-method` は「次に当てはまるメソッド」を呼びます。沖縄あての割れ物では 1200 の側に続き、300 が足されます。

## 一歩進んだ記法

### リーダーマクロで値の書き方を増やす

> ハッシュテーブルを `{"web" 80}` と書けるように、ファイルの読み方を変える。

```lisp
(setf *readtable* (copy-readtable))         ; 変更をこのファイルの中にとどめる

(defun read-map (stream char)
  (declare (ignore char))
  (let ((items (read-delimited-list #\} stream t))
        (h (gensym)))
    `(let ((,h (make-hash-table :test #'equal)))
       ,@(loop for (k v) on items by #'cddr
               collect `(setf (gethash ,k ,h) ,v))
       ,h)))

(set-macro-character #\{ #'read-map)                 ; { が来たら read-map で読む
(set-macro-character #\} (get-macro-character #\)))  ; } を閉じかっこの仲間にする

(defparameter *ports* {"web" 80 "app" (+ 8000 80)})
(print (gethash "app" *ports*))             ; 8080
(print '{"web" 80})
; (LET ((#:G128 (MAKE-HASH-TABLE :TEST #'EQUAL)))
;   (SETF (GETHASH "web" #:G128) 80)
;   #:G128)
```

ふつうのマクロは、読み終わったリストを書き換えます。リーダーマクロはその手前で働き、文字の並びからリストを作るところを受け持ちます。最後の `print` のとおり、コンパイラには `{` が残っていない式が届きます。記号の割り当ては `*readtable*` という表にあり、写しを作ってから変えればほかのファイルに影響しません。`compile-file` でコンパイルするファイルでは、`{` を使う行より前の設定全体を `eval-when` で囲み、コンパイル時にも動くようにします。

標準の記法にも、読む途中で動くものがあります。

```lisp
(print '(#+sbcl :sbcl #-sbcl :other #.(* 60 60 24)))   ; (:SBCL 86400)

(let ((*read-eval* nil))
  (read-from-string "#.(delete-file \"data.db\")"))
; can't read #. while *READ-EVAL* is NIL
```

`#.` は、続く式を読んだ時点で実行します。外から来た文字列を `read-from-string` に渡すと、評価していないつもりでもコードが動きます。`*read-eval*` を `nil` にしてから読みます。

### loop と format で集計表を書く

> 件数や最大値を 1 回のループで集め、桁のそろった表にして表示する。

```lisp
(defparameter *log* '((:get "/" 200 12) (:get "/api/users" 200 48)
                      (:post "/api/login" 500 340) (:get "/api/users" 503 95)))

(loop for (nil path status ms) in *log*         ; nil の位置は読み捨てる
      for ng = (>= status 500)
      count ng into errors
      maximize ms into slowest
      maximize (length path) into width
      collect (list path ms ng) into rows
      finally
         (format t "~:{~va ~4d ms~:[~; NG~]~%~}"
                 (loop for row in rows collect (cons width row)))
         (format t "~d error~:p, slowest ~d ms~%" errors slowest))
; /            12 ms
; /api/users   48 ms
; /api/login  340 ms NG
; /api/users   95 ms NG
; 2 errors, slowest 340 ms
```

`loop` の中は、かっこの入れ子ではなく `for`、`count`、`into` という単語で進む小さな言語です。集め方に `into 名前` を付けると、1 回のループで何種類も集計し、`finally` で使えます。

`format` の書式にも、繰り返しと条件分岐があります。`~:{ ~}` はリストのリストを 1 件ずつ回し、`~va` は桁数を引数から取り、`~:[~; NG~]` は偽と真で文字を切り替えます。`~:p` は直前の数を見て、複数なら `s` を付けます。

書式の文字列に、外から来た文字列を直接渡してはいけません。

```lisp
(let ((path "~user/memo.txt"))
  (format t path))
; error in FORMAT: Unknown directive (character: LATIN_CAPITAL_LETTER_U)
```

`~` が命令として読まれるためで、`(format t "~a" path)` と書きます。条件が込み入ってきたら、`loop` は `dolist` と関数に、`format` は 1 行ずつの出力に分けます。

### MOP でクラスの仕組みを変える

> 代入のたびに記録を残す、定義から SQL を作るなど、クラスの動き自体を作り替える。

MOP（メタオブジェクトプロトコル）は ANSI 規格の外の機能ですが、主な処理系が備えています。下は SBCL の `sb-mop` を使った例です。ほかの処理系でも動かすなら `closer-mop` ライブラリを使います。

```lisp
(defclass tracked (standard-class) ())          ; 「クラスの種類」を作る
(defmethod sb-mop:validate-superclass ((c tracked) (super standard-class)) t)

(defmethod (setf sb-mop:slot-value-using-class) :before
    (new (class tracked) object slot)
  (format t "~a ← ~a~%" (sb-mop:slot-definition-name slot) new))

(defclass account ()
  ((owner   :initarg :owner :type string)
   (balance :initform 0 :accessor balance :type integer))
  (:metaclass tracked))                         ; この種類のクラスとして定義

(defparameter *a* (make-instance 'account :owner "ann"))
; OWNER ← ann
; BALANCE ← 0
(incf (balance *a*) 500)
; BALANCE ← 500
```

クラスもオブジェクトで、ふつうは `standard-class` のインスタンスです。`:metaclass` でその種類を差し替えると、項目への代入やインスタンスの作成といった動きを、いつもの `defmethod` で横取りできます。`account` を使う側のコードは変わりません。

定義そのものを読むこともできます。

```lisp
(defun create-table (name)
  (format nil "CREATE TABLE ~(~a~) (~:{~(~a~) ~a~:^, ~})" name
          (loop for slot in (sb-mop:class-slots (find-class name))
                for type = (sb-mop:slot-definition-type slot)
                collect (list (sb-mop:slot-definition-name slot)
                              (if (subtypep type 'integer) "INTEGER" "TEXT")))))

(print (create-table 'account))
; "CREATE TABLE account (owner TEXT, balance INTEGER)"
```

O/R マッパーの Mito は、この仕組みで `defclass` をテーブルの定義として使えるようにしています。1 つのクラスの 1 項目だけを見張るなら、`(defmethod (setf balance) :before …)` で足ります。

## 小さな実装例

### 式を微分して機械語にする

> 受け取った式をデータとして変形し、できた式をコンパイルして方程式を解く。

コマンドラインから `x` の式を受け取り、微分した式を作って、ニュートン法で「式 = 0」の解を求めるプログラムです。`solve.lisp` として保存します。

```lisp
(defun simplify (op a b)                      ; 0 を足す、1 を掛けるなどを省く
  (cond ((and (numberp a) (numberp b)) (funcall op a b))
        ((and (eq op '*) (or (eql a 0) (eql b 0))) 0)
        ((and (eq op '*) (eql a 1)) b)
        ((and (eq op '+) (eql a 0)) b)
        ((eql b (if (eq op '*) 1 0)) a)
        (t (list op a b))))

(defun d (e)                                  ; 式 e を x で微分した式を返す
  (if (atom e)
      (if (eq e 'x) 1 0)
      (destructuring-bind (op a &optional b) e
        (unless (= (length (rest e))          ; 知らない演算子と引数の数違いを止める
                   (ecase op ((+ - *) 2) ((sin exp) 1)))
          (error "引数の数が違います: ~a" e))
        (case op
          ((+ -) (simplify op (d a) (d b)))
          (*     (simplify '+ (simplify '* (d a) b) (simplify '* a (d b))))
          (sin   (simplify '* `(cos ,a) (d a)))
          (exp   (simplify '* e (d a)))))))

(defun fn (e)                                 ; 式を機械語の関数にする
  (compile nil `(lambda (x) (declare (double-float x) (ignorable x)) ,e)))

(defun solve (e start)
  (loop with f = (fn e) and slope = (fn (d e))
        repeat 50
        for x = (float start 1d0) then (- x (/ y (funcall slope x)))
        for y = (funcall f x)
        when (< (abs y) 1d-12) return x))

(destructuring-bind (text start) (last sb-ext:*posix-argv* 2)
  (let ((e (let ((*read-eval* nil)) (read-from-string text))))
    (format t "式:   ~(~a~)~%微分: ~(~a~)~%解:   ~a~%"
            e (d e) (solve e (parse-integer start)))))
```

```sh
sbcl --script solve.lisp "(- (* x x) 2)" 1
sbcl --script solve.lisp "(- (* x (exp x)) 5)" 1
```

```text
式:   (- (* x x) 2)
微分: (+ x x)
解:   1.4142135623730951d0
式:   (- (* x (exp x)) 5)
微分: (+ (exp x) (* x (exp x)))
解:   1.3267246652422002d0
```

式の文字列は `read-from-string` でリストになり、構文解析のコードは要りません。`d` が返すのもリストなので、`lambda` の形に埋め込んで `compile` に渡せます。`compile` は規格にある関数で、SBCL では実行時に機械語を作ります。`d` はコンパイルより先に式の全体をたどります。`ecase` に並べていない演算子は `fell through ECASE expression` のエラーになり、`(delete-file x)` のような式はコンパイルされません。引数の数も調べます。調べないと `(sin x (delete-file "data.db"))` の 3 つ目が素通りし、実行時にファイルが消えます。

### 動いているプログラムに外からつなぐ

> 注文を処理し続けるプロセスに REPL の入口を付け、計算の間違いを止めずに直す。

1 秒ごとに注文を処理しながら、4005 番ポートで式を受け付けるプログラムです。`live.lisp` として保存します。ソケットは SBCL に付属の `sb-bsd-sockets` を使います。

```lisp
(require :sb-bsd-sockets)
(use-package :sb-bsd-sockets)

(defun tax (price) (* price 8/100))            ; 本当は 10% にしたい

(defun talk (io)                               ; 式を読み、評価し、結果を返す
  (loop for form = (read io nil io)            ; 相手が切ると io 自身が返る
        until (eq form io)
        do (format io "~s~%" (handler-case (eval form)
                               (error (c) (princ-to-string c))))
           (finish-output io)))

(defun serve (port)
  (let ((server (make-instance 'inet-socket :type :stream :protocol :tcp)))
    (setf (sockopt-reuse-address server) t)
    (socket-bind server #(127 0 0 1) port)     ; 自分のマシンからだけ受け付ける
    (socket-listen server 1)
    (loop (with-open-stream
              (io (socket-make-stream (socket-accept server) :input t :output t
                                      :external-format :utf-8))
            (talk io)))))

(sb-thread:make-thread #'serve :arguments '(4005))

(loop for n from 1 to 6
      do (format t "注文 ~d: 税 ~d 円~%" n (tax 1000))
         (finish-output)
         (sleep 1))
```

`sbcl --script live.lisp` を動かし、別の端末から新しい定義を送ります。

```sh
echo '(defun tax (price) (floor price 10)) (tax 1980)' | nc -q1 127.0.0.1 4005
# TAX
# 198
```

```text
注文 1: 税 80 円
注文 2: 税 80 円
注文 3: 税 80 円
WARNING: redefining COMMON-LISP-USER::TAX in DEFUN
注文 4: 税 100 円
注文 5: 税 100 円
注文 6: 税 100 円
```

`eval` に届いた `defun` は、その場でコンパイルされて `tax` という名前に結び付きます。ループは毎回その名前から関数を引くので、次の注文から新しい計算になります。同じプロセスにいるため、`*package*` や変数の中身を調べる式も送れます。

ここにつながる人は何でも実行できます。外から見えるアドレスで待ち受けず、離れたサーバーには SSH のポート転送でつなぎます。ふだんの開発では、[Emacs](/entries/emacs/) の SLIME や SLY が同じことを補完やデバッガー付きで行います。

## ライブラリと組み合わせる

### Hunchentoot で Web の窓口を付ける

> 手元のデータを HTTP で返し、サーバーを起動したまま応答を書き換える。

Hunchentoot は Common Lisp で書かれた Web サーバーです。Quicklisp の `ql:quickload` で入ります。

```lisp
(ql:quickload :hunchentoot)

(defvar *notes* '((1 . "リリース手順") (2 . "障害の連絡先")))

(hunchentoot:define-easy-handler (notes :uri "/notes")
    ((id :parameter-type 'integer))            ; ?id=2 を整数で受け取る
  (setf (hunchentoot:content-type*) "text/plain; charset=utf-8")
  (let ((note (assoc id *notes*)))
    (cond ((null id) (format nil "~:{~d: ~a~%~}"
                             (loop for (i . text) in *notes*
                                   collect (list i text))))
          (note (cdr note))
          (t (setf (hunchentoot:return-code*) 404)
             (format nil "~a はありません" id)))))

(defvar *server*
  (hunchentoot:start (make-instance 'hunchentoot:easy-acceptor
                                    :address "127.0.0.1" :port 8080)))
```

REPL で読み込むと、別のスレッドでサーバーが動き、REPL はそのまま使えます。

```sh
curl '127.0.0.1:8080/notes?id=2'                     # 障害の連絡先
curl -w ' %{http_code}\n' '127.0.0.1:8080/notes?id=9'   # 9 はありません 404
curl '127.0.0.1:8080/notes?id=abc'
# 1: リリース手順
# 2: 障害の連絡先
```

ハンドラーはクエリの項目を引数に取り、本文を文字列で返す関数です。リクエストと応答は引数に現れず、スペシャル変数 `*request*` と `*reply*` にスレッドごとに束縛されます。`content-type*` のように `*` で終わる関数は、それを読み書きします。`define-easy-handler` を書き直して評価すると、次のリクエストから新しい応答になり、再起動は要りません。`(push '(3 . "当番表") *notes*)` のようなデータの変更も同じです。

最後の `id=abc` のように、整数に直せない値はエラーにならず `nil` になります。指定がない場合と区別したいときは、文字列で受け取って自分で調べます。

### Coalton で型検査のある関数を足す

> お金の計算など間違えたくない部分だけを、型を調べてから動かす言語で書く。

Coalton は、Common Lisp のマクロとして実装された静的型付けの関数型言語です。まだ 1.0 に届いておらず、書き方が変わることがあります。準備には Quicklisp を使います。[公式リポジトリ](https://github.com/coalton-lang/coalton)を `~/common-lisp/` に置き、README の手順で依存ライブラリを取ってから `(asdf:load-system "coalton")` で読み込みます。

```lisp
(defpackage :shop
  (:use :coalton :coalton-prelude)
  (:import-from :coalton/math :div)
  (:export :discounted :Percent :Yen))
(in-package :shop)
(named-readtables:in-readtable coalton:coalton)

(coalton-toplevel
  (define-type Coupon
    (Percent Integer)              ; 10 なら 10% 引き
    (Yen Integer))                 ; 500 なら 500 円引き

  (declare discounted (Integer * Coupon -> Integer))
  (define (discounted price coupon)
    (match coupon
      ((Percent p) (- price (div (* price p) 100)))
      ((Yen y)     (max 0 (- price y))))))

(cl:in-package :cl-user)           ; ここから先はふつうの Common Lisp
(print (mapcar (lambda (p) (shop:discounted p (shop:Yen 500))) '(1980 300)))
; (1480 0)
```

`coalton-toplevel` の中は、コンパイル時に型推論と検査を受けます。`match` から `Yen` の行を消すと警告が、`(discounted (sum prices) "10%")` と書くとエラーが、実行する前に出ます。

```text
warn: non-exhaustive match
 6 | ||       ((Percent p) (- price (div (* price p) 100))))))
   | ||____________________________________________________- missing case (YEN _)

error: Type mismatch
 5 |      (discounted (sum prices) "10%")))
   |                               ^^^^^ Expected type 'Coupon' but got 'String'
```

検査を通った関数は Common Lisp の関数になるので、`mapcar` からそのまま呼べます。型が守られるのは Coalton の中だけです。Common Lisp の側で書いた呼び出しは、Coalton の型検査を受けません。
