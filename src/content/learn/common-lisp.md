---
intro: Common Lisp の基本文法を、手を動かしながら上から順に読めるようにまとめています。コードは処理系 SBCL を前提にしており、.lisp ファイルに保存して sbcl --script で実行するか、REPL に貼って試せます。
requires: SBCL 2.0 以降（ANSI 規格の範囲のコードなので、CCL や ECL などほかの処理系でもほぼそのまま動く。SBCL の最新は 2.6 系）
resources:
  - { label: Common Lisp HyperSpec（規格のリファレンス）, url: https://www.lispworks.com/documentation/HyperSpec/Front/ }
  - { label: The Common Lisp Cookbook, url: https://lispcookbook.github.io/cl-cookbook/ }
  - { label: Practical Common Lisp, url: https://gigamonkeys.com/book/ }
  - { label: SBCL マニュアル, url: https://www.sbcl.org/manual/ }
  - { label: Quicklisp, url: https://www.quicklisp.org/beta/ }
---

### はじめの一歩

`hello.lisp` を作って実行します。Lisp のコードはすべて `(関数 引数 ...)` という括弧の式（S 式）で書きます。

```lisp
(format t "Hello, World!~%")
(defvar *name* "Lisper")
(format t "こんにちは、~a さん~%" *name*)
(print (+ 1 2))   ; 3
```

```sh
sbcl --script hello.lisp   # ファイルを実行
sbcl                       # REPL（(exit) で終了）
```

`;` から行末まではコメントです。`format` の `t` は「標準出力へ」、`~a` は値の埋め込み、`~%` は改行を表します。REPL では式を入力するとすぐに評価され、結果が表示されます。開発では REPL に定義を送り込みながら少しずつ組み立てるのが Lisp の流儀です。

### 式と基本の型

関数の呼び出しも演算も、先頭に関数名を置く**前置記法**で書きます。整数は桁数の上限がなく、整数どうしの割り算は割り切れなければ**分数**になります。

```lisp
(print (+ 1 2 3))             ; 6（引数はいくつでもよい）
(print (* 2 (+ 3 4)))         ; 14
(print (/ 7 2))               ; 7/2（分数）
(print (/ 7.0 2))             ; 3.5
(print (floor 7 2))           ; 3（商。余り 1 も「多値」として返る）
(print (mod 7 2))             ; 1
(print (expt 2 100))          ; 1267650600228229401496703205376
(print (float 1/3))           ; 0.33333334
(print (sqrt 16))             ; 4.0
(print (list (integerp 3) (stringp "a") (symbolp 'foo)))  ; (T T T)
(print (list (= 1 1.0) (eql 1 1.0)))                      ; (T NIL)
(print #\A)                   ; #\A（文字）
(print 'hello)                ; HELLO（シンボル。名前は大文字に変換される）
```

真偽値は `t`（真）と `nil`（偽）です。`nil` は空リスト `()` と同じもので、`nil` 以外の値はすべて真として扱われます。`'foo` のように先頭に `'` を付けると、評価せずにそのままの値（シンボルやリスト）として扱います。

### 変数

グローバル変数は `defvar` / `defparameter` で定義し、名前を `*` で囲む慣習があります。局所変数は `let` で作り、値の書き換えは `setf` で行います。

```lisp
(defparameter *count* 3)          ; 再評価すると値を上書きする
(defvar *config* "初期値")         ; すでに定義されていれば上書きしない
(defconstant +max-size+ 100)      ; 定数

(let ((x 10)
      (y 20))                     ; let の中だけで有効な変数
  (print (+ x y)))                ; 30

(let* ((x 10)
       (y (* x 2)))               ; let* は前の変数を使える
  (print y))                      ; 20

(setf *count* (+ *count* 1))
(print *count*)                   ; 4
(incf *count* 10)                 ; 足して書き換える
(print *count*)                   ; 14

(multiple-value-bind (q r) (floor 17 5)   ; 多値を受け取る
  (format t "~%商 ~a 余り ~a~%" q r))      ; 商 3 余り 2
```

### 文字列と format

文字列の操作には、汎用の**シーケンス関数**（`length`、`subseq`、`search` など）と文字列専用の関数を使います。`format` はとても高機能な書式指定を持っています。

```lisp
(defparameter *lang* "common lisp")
(format t "~a は ~d 文字~%" (string-upcase *lang*) (length *lang*))  ; COMMON LISP は 11 文字
(print (subseq *lang* 0 6))                   ; "common"
(print (concatenate 'string "Hello, " "World"))  ; "Hello, World"
(print (search "lisp" *lang*))                ; 7（見つかった位置）
(print (string-trim " " "  hi  "))            ; "hi"
(print (parse-integer "42"))                  ; 42
(print (char *lang* 0))                       ; #\c
(print (string= "abc" "abc"))                 ; T
(terpri)

(format t "~,2f|~5d|~s~%" 3.14159 42 "ok")    ; 3.14|   42|"ok"（~s は引用符付き）
(format t "~{~a~^, ~}~%" '(1 2 3))            ; 1, 2, 3（リストを区切って表示）
(format t "~r / ~:d~%" 42 1234567)            ; forty-two / 1,234,567
(print (format nil "~a-~a" "x" "y"))          ; "x-y"（nil を渡すと文字列を返す）
(print (length "日本語"))                     ; 3
```

### 条件分岐

`if` は「条件 真のときの式 偽のときの式」を取ります。複数の処理をしたいときは `when` / `unless`、条件を並べるときは `cond` を使います。どれも値を返す式です。

```lisp
(defun grade (score)
  (cond ((>= score 80) "A")
        ((>= score 60) "B")
        (t "C")))                     ; t はどれにも当てはまらないとき

(defun classify (n)
  (if (zerop n)
      "ゼロ"
      (if (minusp n) "負の数" "正の数")))

(print (grade 72))                    ; "B"
(print (classify -5))                 ; "負の数"

(when (> 3 2)                         ; 条件が真なら中の式を順に実行
  (print "3 は 2 より大きい"))

(print (case 3                        ; eql で比べて分岐
         ((1 2) "小")
         ((3 4) "中")
         (otherwise "大")))           ; "中"

(print (and 1 2 3))                   ; 3（すべて真なら最後の値）
(print (or nil "既定値"))             ; "既定値"（最初の真の値）
```

### 関数

関数は `defun` で定義します。`&optional`（省略可能な引数）、`&key`（キーワード引数）、`&rest`（可変長引数）を使えます。関数そのものは `#'名前` で取り出し、`funcall` や `apply` で呼びます。

```lisp
(defun add (a b)
  (+ a b))

(defun greet (name &key (greeting "こんにちは"))
  (format nil "~a、~aさん" greeting name))

(defun sum-all (&rest numbers)
  (reduce #'+ numbers))

(defun factorial (n)
  (if (= n 0) 1 (* n (factorial (- n 1)))))

(print (add 1 2))                           ; 3
(print (greet "Ann"))                       ; "こんにちは、Annさん"
(print (greet "Bob" :greeting "やあ"))      ; "やあ、Bobさん"
(print (sum-all 1 2 3 4))                   ; 10
(print (factorial 20))                      ; 2432902008176640000

(print (funcall #'add 3 4))                 ; 7
(print (apply #'add '(5 6)))                ; 11（リストを引数に展開）
(print (mapcar (lambda (x) (* x x)) '(1 2 3)))   ; (1 4 9)（無名関数）

(defun make-counter ()
  (let ((count 0))
    (lambda () (incf count))))              ; 変数を閉じ込めた関数（クロージャ）

(let ((next (make-counter)))
  (funcall next)
  (print (funcall next)))                   ; 2
```

### リスト

Lisp（LISt Processing）の中心となるデータ構造がリストです。リストは `cons`（2 つの値の組）を連ねて作られていて、`car` で先頭、`cdr` で残りを取り出します。

```lisp
(defparameter *nums* (list 5 3 8 1 4))

(print (car *nums*))                          ; 5（first とも書ける）
(print (cdr *nums*))                          ; (3 8 1 4)（rest とも書ける）
(print (cons 0 *nums*))                       ; (0 5 3 8 1 4)
(print (append '(1 2) '(3)))                  ; (1 2 3)
(print (nth 2 *nums*))                        ; 8
(print (mapcar (lambda (x) (* x 10)) *nums*)) ; (50 30 80 10 40)
(print (remove-if-not (lambda (x) (> x 3)) *nums*))  ; (5 8 4)
(print (reduce #'+ *nums*))                   ; 21
(print (sort (copy-list *nums*) #'<))         ; (1 3 4 5 8)（sort は元を壊すのでコピーを渡す）
(print (member 8 *nums*))                     ; (8 1 4)（見つかった位置以降。真として使える）
(print (find-if #'evenp *nums*))              ; 8
(print (count-if #'oddp *nums*))              ; 3
(print (remove-duplicates '(1 1 2 3 3)))      ; (1 2 3)

(defparameter *ages* '((ann . 20) (bob . 30)))   ; 連想リスト（キーと値の組のリスト）
(print (cdr (assoc 'bob *ages*)))             ; 30
```

`sort` のように引数のリストを書き換えてしまう（破壊的な）関数があるので、元のデータを残したいときは `copy-list` してから渡します。

### ループ

繰り返しは `dolist`（リストの各要素）、`dotimes`（回数）、そして強力な `loop` マクロで書きます。

```lisp
(dolist (fruit '("apple" "banana"))
  (format t "~a " fruit))                    ; apple banana
(terpri)

(dotimes (i 3)
  (format t "~a 回目 " i))                   ; 0 回目 1 回目 2 回目
(terpri)

(print (loop for i from 1 to 5 collect (* i i)))          ; (1 4 9 16 25)
(print (loop for x in '(5 3 8 1 4) when (> x 3) sum x))   ; 17
(print (loop for i from 1 to 10 maximize (mod i 4)))      ; 3
(print (loop for (k v) on '(:a 1 :b 2) by #'cddr collect (list v k)))  ; ((1 :A) (2 :B))
(print (loop for c across "abc" collect (char-upcase c)))  ; (#\A #\B #\C)
(print (loop with total = 0
             for n from 1 to 100
             do (incf total n)
             finally (return total)))                     ; 5050
```

### ハッシュテーブルと構造体

キーと値の表は**ハッシュテーブル**、決まったフィールドを持つデータは `defstruct` の**構造体**で表します。

```lisp
(defparameter *table* (make-hash-table :test #'equal))   ; 文字列キーは :test #'equal
(setf (gethash "Ann" *table*) 20)
(setf (gethash "Bob" *table*) 30)
(print (gethash "Bob" *table*))               ; 30
(print (gethash "Dan" *table* :none))         ; :NONE（無いときの既定値）
(print (hash-table-count *table*))            ; 2
(maphash (lambda (k v) (format t "~%~a=~a" k v)) *table*)  ; Ann=20 / Bob=30（順序は不定）
(terpri)

(defstruct user
  name
  (age 0)
  (admin nil))

(defparameter *ann* (make-user :name "Ann" :age 20))
(print (user-name *ann*))                     ; "Ann"（アクセサ関数が自動で作られる）
(setf (user-admin *ann*) t)
(print *ann*)                                 ; #S(USER :NAME "Ann" :AGE 20 :ADMIN T)
(print (user-p *ann*))                        ; T
```

### CLOS（オブジェクト指向）

Common Lisp のオブジェクト指向は **CLOS** と呼ばれます。クラスは `defclass`、メソッドは**総称関数**（`defgeneric`）に対して `defmethod` で型ごとに定義します。メソッドはクラスの中ではなく外に書くのが特徴です。

```lisp
(defclass shape () ())

(defclass rect (shape)                       ; shape を継承
  ((width :initarg :width :reader width)
   (height :initarg :height :reader height)))

(defclass circle (shape)
  ((radius :initarg :radius :accessor radius)))

(defgeneric area (shape)
  (:documentation "図形の面積を返す"))

(defmethod area ((s rect))
  (* (width s) (height s)))

(defmethod area ((s circle))
  (* pi (radius s) (radius s)))

(defmethod print-object ((s rect) stream)    ; 表示方法を決める
  (format stream "#<RECT ~ax~a>" (width s) (height s)))

(let ((shapes (list (make-instance 'rect :width 3 :height 4)
                    (make-instance 'circle :radius 1))))
  (dolist (s shapes)
    (format t "~,2f~%" (area s)))            ; 12.00 / 3.14
  (print (first shapes)))                    ; #<RECT 3x4>

(defmethod area :before ((s shape))          ; 補助メソッド: 本体の前に実行
  (format t "~%面積を計算します"))
(print (area (make-instance 'rect :width 2 :height 5)))  ; 面積を計算します / 10
```

### コンディションとエラー処理

エラーは**コンディション**として通知され、`handler-case` で捕まえます。`unwind-protect` は、エラーがあってもなくても後片付けを実行します。

```lisp
(define-condition invalid-port (error)       ; 独自のコンディション
  ((port :initarg :port :reader port))
  (:report (lambda (c stream)
             (format stream "不正なポート番号: ~a" (port c)))))

(defun check-port (p)
  (if (< 0 p 65536)
      p
      (error 'invalid-port :port p)))

(handler-case (check-port 70000)
  (invalid-port (c)
    (format t "エラー: ~a~%" c)))            ; エラー: 不正なポート番号: 70000

(handler-case (parse-integer "abc")
  (parse-error ()                            ; 種類ごとに捕まえる
    (format t "数値ではありません~%")))       ; 数値ではありません

(print (ignore-errors (parse-integer "x")))  ; NIL（エラーなら nil を返す）
(terpri)

(unwind-protect
     (format t "処理中~%")
  (format t "後片付け~%"))                   ; 必ず実行される
```

Common Lisp には、エラーが起きた場所を離れずに「どう回復するか」を外側から選べる**再起動**（restart）という仕組みもあります。REPL でエラーになったとき表示される選択肢（`ABORT` など）がその例です。

### マクロ

**マクロ**はコードを受け取ってコードを返す関数で、コンパイル前に展開されます。Lisp のコードはリストそのものなので、構文を自由に追加できます。バッククォート（`` ` ``）で雛形を書き、`,` で値を埋め込みます。

```lisp
(defmacro my-unless (condition &body body)
  `(if ,condition nil (progn ,@body)))       ; ,@ はリストを展開して埋め込む

(my-unless (> 1 2)
  (print "1 は 2 より大きくない"))

(defmacro with-timing (&body body)
  (let ((start (gensym)))                    ; gensym で名前の衝突を防ぐ
    `(let ((,start (get-internal-real-time)))
       (prog1 (progn ,@body)
         (format t "~%経過: ~a ms~%"
                 (round (* 1000 (- (get-internal-real-time) ,start))
                        internal-time-units-per-second))))))

(print (with-timing (reduce #'+ (loop for i from 1 to 1000000 collect i))))  ; 経過時間と 500000500000
(print (macroexpand-1 '(my-unless x (foo))))  ; (IF X NIL (PROGN (FOO)))
```

`when`・`loop`・`defun` なども実はマクロです。`macroexpand-1` で展開結果を確認しながら書くのが定石です。

### パッケージと ASDF

名前の衝突を避けるため、シンボルは**パッケージ**（名前空間）に属します。複数ファイルからなるプロジェクトは **ASDF** の「システム」として定義し、ライブラリは Quicklisp で取得します（コマンドはこのページのチートシートを参照）。

```lisp
;; src/cart.lisp
(defpackage :shop.cart
  (:use :cl)                       ; 標準の関数を使う
  (:export #:make-cart #:add-item #:total))   ; 外に公開する名前
(in-package :shop.cart)

(defun make-cart () (list))
(defun add-item (cart price) (cons price cart))
(defun with-tax (price) (floor (* price 110) 100))   ; 公開しない
(defun total (cart) (with-tax (reduce #'+ cart)))
```

```lisp
;; shop.asd（システムの定義）
(defsystem "shop"
  :version "0.1.0"
  :depends-on ("alexandria")       ; Quicklisp で取得できるライブラリ
  :components ((:module "src"
                :components ((:file "cart")))))
```

```lisp
;; REPL から読み込んで使う
(ql:quickload "shop")
(print (shop.cart:total (shop.cart:add-item (shop.cart:make-cart) 1000)))  ; 1100
```

公開されたシンボルは `パッケージ名:名前`、公開されていないものは `パッケージ名::名前` で参照できます。

### ファイルとストリーム

入出力は**ストリーム**を通して行います。`with-open-file` はファイルを開き、処理が終わると（エラーでも）必ず閉じます。

```lisp
(defparameter *path* "/tmp/note.txt")

(with-open-file (out *path* :direction :output :if-exists :supersede
                            :external-format :utf-8)
  (format out "1 行目~%2 行目~%"))

(with-open-file (in *path* :external-format :utf-8)
  (loop for line = (read-line in nil)        ; nil: 終わりでエラーにせず nil を返す
        while line
        do (format t "読んだ: ~a~%" line)))  ; 読んだ: 1 行目 / 読んだ: 2 行目

(print (with-output-to-string (s)            ; 文字列に書き出す
         (format s "~a+~a" 1 2)))            ; "1+2"
(print (with-input-from-string (s "(1 2 3)")
         (read s)))                          ; (1 2 3)（文字列から S 式を読む）
(print (probe-file *path*))                  ; #P"/tmp/note.txt"
(print (multiple-value-list (get-decoded-time)))  ; 秒・分・時・日・月・年 などの多値
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を返す関数 `top-words` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```lisp
(defun split-words (text)
  (let ((words '()) (current '()))
    (loop for c across (string-downcase text)
          do (if (or (alpha-char-p c) (char= c #\'))
                 (push c current)
                 (when current
                   (push (coerce (reverse current) 'string) words)
                   (setf current '()))))
    (when current
      (push (coerce (reverse current) 'string) words))
    (nreverse words)))

(defun top-words (text n)
  (let ((counts (make-hash-table :test #'equal)))
    (dolist (w (split-words text))
      (incf (gethash w counts 0)))
    (let ((pairs (loop for k being the hash-keys of counts using (hash-value v)
                       collect (cons k v))))
      (subseq (sort pairs (lambda (a b)
                            (or (> (cdr a) (cdr b))       ; 回数の多い順
                                (and (= (cdr a) (cdr b))  ; 同数なら辞書順
                                     (string< (car a) (car b))))))
              0 (min n (length pairs))))))

(print (top-words "The cat and the hat. The END and the start" 3))
;; (("the" . 4) ("and" . 2) ("cat" . 1))
```

</details>
