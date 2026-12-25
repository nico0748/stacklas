---
can:
  - { text: 候補を試して、だめなら前の選択まで戻る探索を、入れ子のループなしで書ける, see: 継続に何度も戻る探索 }
  - { text: 構文木をデータとして扱い、自分の言語の処理系を短く作れる, see: 末尾呼び出しまで動く小さな処理系 }
  - { text: 誤差のない分数のまま、方程式を解ける, see: 化学反応式の係数を分数で解く }
  - { text: C で書いたアプリに、あとから書き換えられる設定や判断を足せる, see: C のアプリに Guile を組み込む }
  - { text: OS のパッケージの定義を、関数で加工したり検索したりできる, see: Guix のパッケージを関数で変える }
note: "`(import …)` で始まる例は R7RS 用で、Guile では `guile --r7rs` を付けて動かします。`(use-modules …)` を使う例は GNU Guile 用です。"
checked: GNU Guile 3.0.11 で実行。R7RS の例は Chibi-Scheme 0.9.1 でも実行。C への組み込みは Guile 3.0.9、Guix は 1.4.0（定義の読み込みと検索だけで、パッケージのビルドは動かしていない）
---

## この言語ならではの書き方

### 継続に何度も戻る探索

> 「1 つ選んで進み、だめなら選び直す」を、選ぶ側のコードに一切書かずに済ませる。

```scheme
(import (scheme base) (scheme write))

(define (retry) (error "条件に合う組がありません"))

(define (one-of xs)                          ; xs から 1 つ選んで返す
  (let ((back retry) (again #f))
    (call/cc (lambda (k) (set! again k)))    ; 行き詰まるたびに、ここへ戻る
    (if (null? xs)
        (begin (set! retry back) (back))     ; 候補が尽きたら、1 つ前の選択へ
        (let ((x (car xs)))
          (set! xs (cdr xs))
          (set! retry (lambda () (again #f)))
          x))))

(define (need ok?) (unless ok? (retry)))

(define tries 0)
(define plan
  (let* ((ann (one-of '(mon tue wed)))
         (bob (one-of '(mon tue)))
         (cid (one-of '(tue wed))))
    (set! tries (+ tries 1))
    (need (not (or (eq? ann bob) (eq? bob cid) (eq? ann cid))))
    (need (not (eq? ann 'mon)))
    (list ann bob cid)))

(write (list plan tries))                    ; ((tue mon wed) 6)
```

継続は「この式の値を使って、このあとする計算」を関数にしたものです。`again` に取っておくと、`one-of` から値を返したあとでも呼べて、そのたびに `one-of` の途中からやり直しになります。3 人の当番を決める `let*` は、ただ上から順に選んでいるように読めます。後戻りの処理は `one-of` と `need` の中だけにあります。

戻るのは実行の位置だけで、書き換えた変数は元に戻りません。`tries` が 1 ではなく 6 なのはそのためです。`one-of` は、減っていく `xs` でどこまで試したかを覚えるために、この性質を使っています。探索以外の後戻りがない処理では、`guard` や名前付き let のほうが流れを追えます。

### 末尾呼び出しで書く状態機械

> 「いまどの状態か」を変数に持たず、状態を関数にして次の状態を呼ぶ。

```scheme
(import (scheme base) (scheme write))

(define (split-words text)
  (define len (string-length text))
  (define (at i) (string-ref text i))

  (define (between i words)                  ; 単語の外
    (cond ((= i len) (reverse words))
          ((char=? (at i) #\space) (between (+ i 1) words))
          (else (word i '() words))))

  (define (word i cs words)                  ; 単語の中
    (cond ((or (= i len) (char=? (at i) #\space))
           (between i (cons (list->string (reverse cs)) words)))
          ((char=? (at i) #\") (quoted (+ i 1) cs words))
          (else (word (+ i 1) (cons (at i) cs) words))))

  (define (quoted i cs words)                ; 引用符の中。空白も文字として集める
    (cond ((= i len) (error "引用符が閉じていません" text))
          ((char=? (at i) #\") (word (+ i 1) cs words))
          (else (quoted (+ i 1) (cons (at i) cs) words))))

  (between 0 '()))

(write (split-words "grep -n \"two words\" a\"b c\".txt"))
; ("grep" "-n" "two words" "ab c.txt")
```

3 つの関数は互いを呼ぶだけで、呼んだ側に戻ってすることは残っていません。Scheme の規格は、自分自身への呼び出しに限らず、こうした末尾の呼び出しすべてでスタックを使わないことを求めています。文字数ぶん状態を移っても、メモリーは増えません。

```scheme
(import (scheme base) (scheme write))
(define (ping n) (if (= n 0) 'done (pong (- n 1))))
(define (pong n) (if (= n 0) 'done (ping (- n 1))))
(write (ping 10000000))   ; done
```

`if` や `cond` の枝、`and` と `or` の最後の式も末尾です。`(+ 1 (pong …))` や `(guard … (pong …))` の中は、呼んだあとに足し算や例外の後始末が残るので末尾ではありません。

### 衛生的なマクロに名前を渡す

> `while` に `break` を付けるなど、使う側と名前を共有する構文を作る。

次の `while` は、`break` を呼ぶとループを抜けられるように見えますが、動きません。

```scheme
(import (scheme base) (scheme write))

(define-syntax while
  (syntax-rules ()
    ((_ test body ...)
     (call/cc (lambda (break)
                (let loop () (when test body ... (loop))))))))

(define i 0)
(while #t
  (set! i (+ i 1))
  (when (= i 3) (break i)))      ; Unbound variable: break
```

`syntax-rules` のマクロが作った名前と、使う側が書いた名前は、同じ綴りでも別のものとして扱われます。マクロの中の `loop` が使う側の `loop` を隠さないのも、この規則のおかげです。名前を共有したいときは、使う側に書いてもらいます。

```scheme
(import (scheme base) (scheme write))

(define-syntax while
  (syntax-rules ()
    ((_ break test body ...)     ; break は、使う側が書いた名前に置き換わる
     (call/cc (lambda (break)
                (let loop () (when test body ... (loop))))))))

(define i 0)
(write (while stop #t
         (set! i (+ i 1))
         (when (= i 3) (stop i))))         ; 3

(define-syntax or2
  (syntax-rules () ((_ a b) (let ((t a)) (if t t b)))))
(let ((t 5) (if list))
  (write (or2 #f t)))                      ; 5
```

最後の例では、使う側が `t` と `if` を別の意味に変えています。それでも `or2` の中の `t` と `if` は、マクロを書いた場所の意味のままです。

### SRFI と cond-expand で移植する

> 標準にない機能を番号付きの提案集から借りて、複数の処理系で同じファイルを動かす。

```scheme
(import (scheme base) (scheme write) (srfi 1) (srfi 26) (srfi 69))

(cond-expand                               ; 並べ替えは、処理系ごとに用意する
  (guile (import (only (guile) sort))
         (begin (define (list-sort less? xs) (sort xs less?))))
  ((library (srfi 132)) (import (srfi 132))))

(define (ranking words)
  (define counts (make-hash-table))        ; SRFI 69: ハッシュテーブル
  (for-each (cut hash-table-update!/default counts <> (cut + 1 <>) 0) words)
  (list-sort (lambda (a b) (> (cdr a) (cdr b)))
             (hash-table->alist counts)))

(write (take (ranking '(b a c a b a)) 2))  ; ((a . 3) (b . 2))
```

R7RS small には、ハッシュテーブルも並べ替えもありません。足りないものは SRFI という提案集にあり、処理系は番号ごとに対応します。上の `cut` は SRFI 26 で、`(cut + 1 <>)` は `(lambda (x) (+ 1 x))` と同じです。関数ではなく構文ですが、`syntax-rules` だけで書けるので、言語を変えずにライブラリとして配れます。

`cond-expand` は、処理系の名前やライブラリの有無で読み込む部分を選びます。`(guile …)` を先に置いたのは、Guile 3.0.9 と 3.0.11 が `(library (srfi 132))` のような番号を含む判定でエラーになるためです。ライブラリがある番号でも同じでした。

ライブラリをそろえても、規格が決めていない動きは残ります。引数を評価する順番がその 1 つです。

```scheme
(import (scheme base) (scheme write))
(define n 0)
(define (next!) (set! n (+ n 1)) n)
(write (list (next!) (next!) (next!)))
; Guile: (1 2 3)
; Chibi: (3 2 1)
```

ファイルから順に読むときなど、順番が結果を変える呼び出しは `let*` で 1 つずつ受け取ります。

## 一歩進んだ記法

### 準クォートと match で HTML を作る

> 木の形のデータを、できあがりと同じ形で書き、同じ形で分解する。

Guile に付属の `(ice-9 match)` と `(sxml simple)` を使います。SXML は、HTML や XML をリストで表す決まりです。

```scheme
(use-modules (ice-9 match) (sxml simple))

(define tools '((vite "Vite" (js css)) (cargo "Cargo & rustc" (rust)) (none "None" ())))

(define (row tool)
  (match tool
    ((id name ())                               ; タグがないとき
     `(li (@ (id ,id)) ,name))
    ((id name (first . others))
     `(li (@ (id ,id)) ,name " " (b ,first) ,@(map (lambda (t) `(i ,t)) others)))))

(write (row (car tools)))
; (li (@ (id vite)) "Vite" " " (b js) (i css))
(sxml->xml `(ul ,@(map row tools)))
; <ul><li id="vite">Vite <b>js</b><i>css</i></li>
; <li id="cargo">Cargo &amp; rustc <b>rust</b></li><li id="none">None</li></ul>
; （実際の出力は 1 行）

(sxml->xml `(li name))                          ; <li>name</li>
```

バッククォート（準クォート）は、`,` を付けたところだけを計算し、残りをそのままデータにします。`,@` はリストの中身を並べて埋めます。`match` のパターンも同じ形で、名前を書いた場所に値が入ります。

文字列は `sxml->xml` がエスケープするので、`&` は `&amp;` になっています。最後の行は `,` を忘れた例です。`name` というシンボルもデータとして正しいため、エラーにならず、そのまま表示されます。組み立てた木は、文字列にする前なら `match` でもう一度書き換えられます。

### プロンプトで続きを切り取る

> 木をたどる再帰を途中で止め、必要になったら続きから 1 件ずつ取り出す。

Guile の機能です。`call/cc` が「プログラムの最後まで」の続きを取るのに対し、プロンプトは目印を置いたところまでの続きを取ります。

```scheme
(define tag (make-prompt-tag "leaves"))
(define (yield x) (abort-to-prompt tag x))

(define (next thunk)                       ; 次の yield まで進め、(値 . 続き) を返す
  (call-with-prompt tag
    (lambda () (thunk) #f)                 ; 最後まで終わったら #f
    (lambda (rest x) (cons x rest))))      ; rest は「yield のあとの残り」

(define (walk tree)                        ; 葉を順にたどる、ふつうの再帰
  (cond ((pair? tree) (walk (car tree)) (walk (cdr tree)))
        ((not (null? tree)) (format #t "~a " tree) (yield tree))))

(define (same-leaves? a b)                 ; 2 つの木を交互に進めて比べる
  (let loop ((a (next (lambda () (walk a)))) (b (next (lambda () (walk b)))))
    (if (and a b)
        (and (equal? (car a) (car b))
             (loop (next (cdr a)) (next (cdr b))))
        (eq? a b))))

(display (same-leaves? '(1 (2 3) 4) '((1 2) (3 (4)))))      ; 1 1 2 2 3 3 4 4 #t
(newline)
(display (same-leaves? '(1 (2 3) 4 5 6) '(1 9 (3 4))))      ; 1 1 2 9 #f
```

`yield` を呼ぶと `call-with-prompt` まで抜け、そこまでの残りが `rest` に入ります。`rest` は呼べば値が返るふつうの関数なので、`cons` でしまっておき、必要になってから進められます。2 つ目の比較では、違いが見つかった時点で残りの葉をたどらずに終わっています。

`yield` を `next` の外で呼ぶと、目印がないので `Abort to unknown prompt` になります。1 つのリストを先頭から読むだけなら、`for-each` で足ります。

### delay-force で無限の並びを扱う

> 終わりのないデータを、必要なところまでだけ計算して使う。

```scheme
(import (scheme base) (scheme write) (scheme lazy))

(define-syntax stream-cons                 ; 残りを計算せずに持つリスト
  (syntax-rules () ((_ x rest) (delay (cons x rest)))))
(define (head s) (car (force s)))
(define (tail s) (cdr (force s)))

(define (from n) (stream-cons n (from (+ n 1))))   ; n, n+1, n+2, …
(define (keep ok? s)                       ; 条件に合うものだけの並び
  (delay-force (if (ok? (head s))
                   (stream-cons (head s) (keep ok? (tail s)))
                   (keep ok? (tail s)))))
(define (take s n)
  (if (= n 0) '() (cons (head s) (take (tail s) (- n 1)))))

(define primes                             ; 先頭の倍数を、残りから除いていく
  (let sieve ((s (from 2)))
    (define p (head s))
    (stream-cons p (sieve (keep (lambda (n) (not (zero? (modulo n p))))
                                (tail s))))))

(write (take primes 10))                   ; (2 3 5 7 11 13 17 19 23 29)
(write (head (keep (lambda (n) (> n 1000000)) (from 0))))   ; 1000001
```

`delay` は式を計算せずに包み、`force` で初めて計算します。結果は覚えているので、同じ場所を 2 度読んでも計算は 1 回です。`stream-cons` が関数ではなくマクロなのは、関数だと呼ぶ前に `rest` が計算され、`(from 0)` が終わらなくなるためです。

`keep` の `delay-force` を `(delay (force …))` に変えても、結果は同じです。ただし、条件に合わない要素を飛ばすたびに `force` が入れ子になります。最後の行を Guile 3.0.11 で動かすと、使うメモリーの最大値は数十 MB から約 300 MB に増えました。Chibi 0.9.1 ではスタックがあふれて止まりました。`delay-force` は、`force` の中の末尾呼び出しにあたります。

同じ形のストリームは、`(srfi 41)` にそろっています。全部の要素を使うなら、ふつうのリストのほうが速く、順番も追いやすくなります。

## 小さな実装例

### 末尾呼び出しまで動く小さな処理系

> `lambda`、`define`、`call/cc` が動く言語を、`read` と `match` で作る。

Scheme のファイルを読んで実行する、Scheme の一部だけの小さな処理系です。`tiny.scm` として保存します。

```scheme
(use-modules (ice-9 match))

(define (lookup name env)                       ; env は (名前 . 値) の表のリスト
  (cond ((null? env) (error "知らない名前です" name))
        ((assq name (car env)) => (lambda (pair) pair))
        (else (lookup name (cdr env)))))

(define (ev expr env)
  (match expr
    ((? symbol?) (cdr (lookup expr env)))
    (('quote x) x)
    (('if test yes no) (if (ev test env) (ev yes env) (ev no env)))
    (('define name x) (set-car! env (acons name (ev x env) (car env))))
    (('lambda params . body)
     (lambda args (ev-body body (cons (map cons params args) env))))
    ((f . args) (apply (ev f env) (map (lambda (x) (ev x env)) args)))
    (_ expr)))                                  ; 数や文字列はそのまま

(define (ev-body body env)
  (if (null? (cdr body))
      (ev (car body) env)                       ; 最後の式は末尾で呼ぶ
      (begin (ev (car body) env) (ev-body (cdr body) env))))

(define global
  (list `((+ . ,+) (- . ,-) (= . ,=) (> . ,>) (list . ,list)
          (for-each . ,for-each) (display . ,display) (call/cc . ,call/cc))))

(call-with-input-file (cadr (command-line))
  (lambda (port)
    (let loop ((expr (read port)))
      (unless (eof-object? expr)
        (ev expr global)
        (loop (read port))))))
```

試すプログラム `demo.scm` です。

```scheme
(define count (lambda (n) (if (= n 0) 'finished (count (- n 1)))))
(display (count 1000000))

(define find-over
  (lambda (limit xs)
    (call/cc (lambda (return)
      (for-each (lambda (x) (if (> x limit) (return x) x)) xs)
      'none))))
(display (list (find-over 10 '(3 12 40)) (find-over 99 '(3 12 40))))
```

```sh
guile tiny.scm demo.scm
# finished(12 none)
```

構文解析は `read` が済ませ、`match` の 1 行が文法の 1 項目になります。末尾呼び出しの処理はどこにも書いていません。`ev` が枝を末尾で呼んでいるので、もとの Scheme の性質がそのまま伝わり、100 万回の繰り返しでもスタックは伸びません。`call/cc` も、もとの関数を表に入れただけです。`let` や `cond` を足すときは、`match` に行を増やして `lambda` や `if` の式に書き換え、もう一度 `ev` に渡します。

### 化学反応式の係数を分数で解く

> 連立方程式を割り算の誤差なしで解き、整数の答えにそろえる。

`C3H8 + O2 = CO2 + H2O` のような反応式を受け取り、両辺の原子の数がそろう係数を求めるプログラムです。`balance.scm` として保存します。前半は、化学式を読む関数と、連立方程式を解く関数です。

```scheme
(use-modules (ice-9 regex) (srfi srfi-1))

(define (atoms formula)                        ; "C3H8" → (("C" . 3) ("H" . 8))
  (map (lambda (m)
         (cons (match:substring m 1)
               (or (string->number (match:substring m 2)) 1)))
       (list-matches "([A-Z][a-z]?)([0-9]*)" formula)))

(define (count-of atom formula)
  (apply + (map (lambda (p) (if (string=? (car p) atom) (cdr p) 0))
                (atoms formula))))

(define (solve rows n)                         ; 行は (係数 ... 右辺)、未知数は n 個
  (if (= n 0)
      (if (every zero? (map car rows)) '() (error "釣り合いません"))
      (let* ((row   (or (find (lambda (r) (not (zero? (car r)))) rows)
                        (error "係数を 1 組に決められません")))
             (pivot (map (lambda (a) (/ a (car row))) row))
             (rest  (map (lambda (r)           ; ほかの行から先頭の未知数を消す
                           (map (lambda (a b) (- a (* (car r) b)))
                                (cdr r) (cdr pivot)))
                         (delq row rows)))
             (xs    (solve rest (- n 1))))
        (cons (- (last pivot) (apply + (map * (cdr pivot) xs))) xs))))
```

後半は、反応式から行を作り、分母の最小公倍数を掛けて表示します。

```scheme
(define (balance left right)                   ; 最後の物質を 1 個として、残りを解く
  (let* ((all   (append left right))
         (signs (append (map (const 1) left) (map (const -1) (cdr right)) '(1)))
         (rows  (map (lambda (atom)            ; 元素 1 つにつき式が 1 本
                       (map (lambda (f sign) (* sign (count-of atom f))) all signs))
                     (delete-duplicates (map car (append-map atoms all)))))
         (xs    (append (solve rows (- (length all) 1)) '(1))))
    (format #t "分数の解: ~a~%" xs)
    (map (lambda (x) (* x (apply lcm (map denominator xs)))) xs)))

(define (show formulas ns)
  (string-join (map (lambda (f n) (if (= n 1) f (format #f "~a ~a" n f))) formulas ns)
               " + "))

(let* ((sides (map (lambda (s) (map string-trim-both (string-split s #\+)))
                   (string-split (cadr (command-line)) #\=)))
       (left  (car sides))
       (ns    (balance left (cadr sides))))
  (format #t "~a = ~a~%"
          (show left ns) (show (cadr sides) (drop ns (length left)))))
```

```sh
guile balance.scm "C3H8 + O2 = CO2 + H2O"
# 分数の解: (1/4 5/4 3/4 1)
# C3H8 + 5 O2 = 3 CO2 + 4 H2O
guile balance.scm "KMnO4 + HCl = KCl + MnCl2 + H2O + Cl2"
# 分数の解: (2/5 16/5 2/5 2/5 8/5 1)
# 2 KMnO4 + 16 HCl = 2 KCl + 2 MnCl2 + 8 H2O + 5 Cl2
```

整数を `/` で割ると分数になり、`(zero? …)` の判定も正確なので、「ほとんど 0」を 0 とみなすしきい値が要りません。答えが分数だから、`denominator` で分母を取り出して整数にそろえられます。`"H2 = O2"` のような無理な式は `釣り合いません` で止まります。`Ca(OH)2` のような、かっこの付いた化学式は読めません。

## ライブラリと組み合わせる

### C のアプリに Guile を組み込む

> 通知の条件のように変わりやすい判断を、コンパイルし直さずに書き換えられるようにする。

GNU Guile は、C のプログラムに埋め込む拡張言語としても作られています。Ubuntu では `sudo apt install guile-3.0-dev` で C 用のヘッダーが入ります。下の `app.c` は、警報が来るたびに Scheme の関数へ相談します。

```c
#include <libguile.h>
#include <stdio.h>
#include <stdlib.h>

static int muted = 0;

static SCM mute(SCM minutes) {                    /* Scheme から呼ばせる C の関数 */
    muted = scm_to_int(minutes);
    return SCM_UNSPECIFIED;
}

static void run(void *data, int argc, char **argv) {
    scm_c_define_gsubr("mute!", 1, 0, 0, mute);   /* 必須の引数が 1 個 */
    scm_c_primitive_load("config.scm");
    SCM hook = scm_variable_ref(scm_c_lookup("on-alert"));

    struct { const char *host; double load; } alerts[] = {
        {"web1", 0.7}, {"db1", 0.95}, {"web2", 0.99}};
    for (int i = 0; i < 3; i++) {
        SCM r = scm_call_2(hook, scm_from_utf8_string(alerts[i].host),
                           scm_from_double(alerts[i].load));
        if (scm_is_true(r)) {
            char *text = scm_to_utf8_string(r);
            printf("通知: %s\n", text);
            free(text);
        }
    }
    printf("消音 %d 分\n", muted);
}

int main(int argc, char **argv) {
    scm_boot_guile(argc, argv, run, NULL);
}
```

判断のほうは `config.scm` に書きます。

```scheme
(define (on-alert host load)
  (cond ((< load 0.9) #f)                          ; 通知しない
        ((string-prefix? "db" host)
         (string-append host " を先に見る"))
        (else (mute! 10) (format #f "~a: ~a%" host (* 100 load)))))
```

```sh
gcc app.c -o app $(pkg-config --cflags --libs guile-3.0)
./app
# 通知: db1 を先に見る
# 通知: web2: 99.0%
# 消音 10 分
```

設定ファイルの値を読むのと違い、条件分岐や計算、アプリの機能の呼び出しまで設定に書けます。C の側では、どの値も `SCM` という 1 つの型で受け取り、`scm_to_…` と `scm_from_…` で変換します。

`config.scm` に間違いがあると、Guile はエラーを表示してアプリごと終了します。動き続けるアプリでは、Scheme の側に `(false-if-exception (on-alert host load))` のような包みを用意し、C からはそちらを呼びます。

### Guix のパッケージを関数で変える

> 同じ変更を何十ものパッケージに当てたり、影響範囲を数えたりできる。

GNU Guix はパッケージ管理のツールで、すべてのパッケージの定義が Guile のデータです。Ubuntu では `sudo apt install guix` で入ります。下のファイルを `my/tools.scm` に置きます。

```scheme
(define-module (my tools)
  #:use-module (guix packages)
  #:use-module (guix gexp)
  #:use-module (guix utils)
  #:use-module (gnu packages base))

(define (without-nls p)                        ; 翻訳機能を外したパッケージを返す
  (package
    (inherit p)                                ; 書かない項目は p のまま
    (name (string-append (package-name p) "-small"))
    (arguments
     (substitute-keyword-arguments (package-arguments p)
       ((#:configure-flags flags #~'())
        #~(cons "--disable-nls" #$flags))))))

(define-public hello-small (without-nls hello))
(define-public sed-small   (without-nls sed))
```

```sh
guix show -L . sed-small | grep -E '^(name|version|location)'
# name: sed-small
# version: 4.8
# location: ./my/tools.scm:8:2
```

`package` が作るのはふつうのレコードなので、関数で受け取って一部だけ変えたものを返せます。`#~` と `#$` は準クォートに似た記法で、「いま計算する部分」と「ビルドの環境で実行される部分」を分けます。`guix build -L . sed-small` で、この定義からビルドが始まります。

データなので、検索も Scheme で書けます。次の `report.scm` は、OpenSSL 1.1 に直接依存するパッケージを数えます。

```scheme
(use-modules (gnu packages) (guix packages) (ice-9 match) (srfi srfi-1))

(define (uses? p name major)
  (any (match-lambda
         ((_ (? package? dep) . _)
          (and (string=? (package-name dep) name)
               (string-prefix? major (package-version dep))))
         (_ #f))
       (package-direct-inputs p)))

(define (add p found) (if (uses? p "openssl" "1.1") (cons p found) found))
(format #t "~a 個~%" (length (fold-packages add '())))
```

```sh
guix repl -- report.scm
# 481 個
```

数は Guix 1.4.0 に入っている約 2 万の定義から数えたものです。
