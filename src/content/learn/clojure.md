---
intro: Clojure の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは .clj ファイルに保存して clj -M ファイル名 で実行できます。REPL に 1 式ずつ貼り付けて結果を確かめながら進めるのが、Clojure らしい学び方です。
requires: Clojure 1.12 以降（Java メソッドを関数として渡す書き方を使うため）。JDK 21 以降を推奨
playground: https://tryclojure.org/
resources:
  - { label: Clojure 公式ガイド, url: https://clojure.org/guides/learn/clojure }
  - { label: Clojure API リファレンス, url: https://clojure.github.io/clojure/ }
  - { label: ClojureDocs（用例つきリファレンス）, url: https://clojuredocs.org/ }
  - { label: Clojure CLI と deps.edn, url: https://clojure.org/guides/deps_and_cli }
---

### はじめの一歩

`hello.clj` を作って実行します。Clojure のコードはすべて `(関数 引数 ...)` の形のリスト（S 式）で、先頭に関数、続けて引数を書きます。

```clojure
(println "Hello, World!")
(def lang "Clojure")
(println (str "こんにちは、" lang " さん"))
(println (+ 1 2 3))   ; 6（演算子も関数なので先頭に書く）
```

```sh
clj -M hello.clj        # ファイルを実行
clj                     # 対話モード（REPL）
clojure -M -e '(+ 1 2)' # 1 式だけ評価
```

`;` から行末まではコメントです。カンマは空白と同じ扱いなので、読みやすさのために自由に入れられます。

### 式と基本の型

数値・文字列・真偽値のほかに、`:name` のような「キーワード」と、`nil`（値がない）があります。整数同士の割り算は、割り切れなければ分数（Ratio）になります。

```clojure
(println (/ 7 2) (quot 7 2) (rem 7 2) (/ 7.0 2))  ; 7/2 3 1 3.5
(println (* 1.5 3) (inc 41) (dec 1))              ; 4.5 42 0
(println (type 42) (type 1.5) (type :ok))         ; java.lang.Long java.lang.Double clojure.lang.Keyword
(println (* 99999999999 99999999999N))            ; 9999999999800000000001N（N で多倍長）
(println (= 1 1) (= "a" "a") (not= 1 2))          ; true true true
(println (nil? nil) (some? 0) (boolean ""))       ; true true true（nil と false 以外はすべて真）

(require '[clojure.string :as str])
(def lang "clojure")
(println (str/upper-case lang) (count lang))       ; CLOJURE 7
(println (format "%.2f|%5d|" 3.14159 42))          ; 3.14|   42|
(println (str/join "-" ["a" "b" "c"]))             ; a-b-c
(println (str/split "a,b,c" #","))                 ; [a b c]（#"..." は正規表現）
(println (str/trim "  hi  ") (subs lang 0 3))      ; hi clo
(println (str/includes? lang "jure") (str/replace lang "c" "C")) ; true Clojure
(println (re-seq #"\d+" "a1b22c333"))              ; (1 22 333)
(println (parse-long "42") (parse-long "abc"))     ; 42 nil（Clojure 1.11 以降）
```

### 変数と関数の定義

`def` で名前に値を結び付け、`defn` で関数を定義します。値は基本的に変更できず、「変数に再代入する」という考え方はしません。関数の最後の式が戻り値です。

```clojure
(def max-size 100)

(defn add [a b]
  (+ a b))

(defn greet
  "名前を受け取って挨拶を返す"          ; ドキュメント文字列
  ([name] (greet name "こんにちは"))   ; 引数の数ごとに本体を書ける
  ([name greeting] (str greeting "、" name " さん")))

(defn sum [& nums]                     ; 可変長引数
  (apply + nums))

(println (add 1 2))                    ; 3
(println (greet "Ann"))                ; こんにちは、Ann さん
(println (greet "Bob" "やあ"))         ; やあ、Bob さん
(println (sum 4 5 6))                  ; 15

(let [x 10                             ; let でその場だけの名前を付ける
      y (* x 2)]
  (println x y))                       ; 10 20

(def square (fn [x] (* x x)))          ; 無名関数
(println (square 5))                   ; 25
(println (map #(* % 10) [1 2 3]))      ; (10 20 30)（#() は短い無名関数。% が引数）

(def add10 (partial + 10))             ; 引数の一部を固定
(def inc-then-double (comp #(* 2 %) inc)) ; 関数の合成（右から順に適用）
(println (add10 5) (inc-then-double 3)) ; 15 8
(println max-size)                     ; 100
```

### 条件分岐

`if` は「条件 真のとき 偽のとき」の 3 つを取る式で、値を返します。`nil` と `false` だけが偽で、`0` や空文字は真として扱われます。

```clojure
(def score 72)

(println (if (>= score 60) "合格" "不合格"))   ; 合格

(println (cond                                  ; 上から順に条件を調べる
           (>= score 80) "A"
           (>= score 60) "B"
           :else "C"))                          ; B

(defn kind [day]
  (case day                                     ; 定数との比較
    ("sat" "sun") "週末"
    "平日"))
(println (kind "sat") (kind "mon"))             ; 週末 平日

(when (> score 50)                              ; 偽のときは何もしない（複数の式を書ける）
  (println "50 点より上")
  (println "when の中"))

(def users {"ann" {:email "ann@example.com"}})
(if-let [u (get users "bob")]                   ; 値が nil でなければ束縛して実行
  (println (:email u))
  (println "見つかりません"))                   ; 見つかりません

(println (or nil false "既定値"))               ; 既定値（最初の真の値）
(println (and 1 2 3))                           ; 3（すべて真なら最後の値）
```

### コレクション

ベクター `[1 2 3]`、マップ `{:a 1}`、セット `#{1 2}`、リスト `'(1 2 3)` の 4 種類が基本です。どれも不変（イミュータブル）で、`conj` や `assoc` は新しいコレクションを返します。内部で構造を共有するので、コピーのコストは小さく済みます。

```clojure
(def nums [3 1 2])
(println (conj nums 5) nums)               ; [3 1 2 5] [3 1 2]（元は変わらない）
(println (sort nums) (count nums))         ; (1 2 3) 3
(println (first nums) (last nums) (nth nums 1) (get nums 9 :none)) ; 3 2 1 :none
(println (conj '(1 2) 0))                  ; (0 1 2)（リストは先頭に追加）

(def user {:name "Ann" :age 20})
(println (:name user) (get user :email "未登録")) ; Ann 未登録（キーワードは関数としても使える）
(println (assoc user :email "ann@example.com"))   ; {:name Ann, :age 20, :email ann@example.com}
(println (dissoc user :age))               ; {:name Ann}
(println (update user :age inc))           ; {:name Ann, :age 21}
(println (keys user) (vals user))          ; (:name :age) (Ann 20)
(println (merge user {:lang "clojure"}))   ; {:name Ann, :age 20, :lang clojure}

(def config {:db {:host "localhost" :port 5432}})
(println (get-in config [:db :port]))      ; 5432（入れ子をたどる）
(println (assoc-in config [:db :port] 6543)) ; {:db {:host localhost, :port 6543}}

(def tags #{"clj" "jvm"})
(println (contains? tags "clj") (conj tags "clj")) ; true #{clj jvm}（重複しない）
(println (tags "jvm"))                     ; jvm（セットも関数として使える）
```

### シーケンス関数とスレッディングマクロ

`map` / `filter` / `reduce` などの関数は、どのコレクションにも同じように使えます。処理をつなげるときは `->>`（各結果を最後の引数に渡す）や `->`（最初の引数に渡す）で上から下へ読める形に書きます。

```clojure
(println (map inc [1 2 3]))                     ; (2 3 4)
(println (filter even? (range 10)))             ; (0 2 4 6 8)
(println (reduce + [1 2 3 4 5]))                ; 15
(println (take 5 (iterate #(* 2 %) 1)))         ; (1 2 4 8 16)（無限の遅延シーケンスから 5 件）
(println (partition-all 2 [1 2 3 4 5]))         ; ((1 2) (3 4) (5))
(println (frequencies ["a" "b" "a"]))           ; {a 2, b 1}
(println (group-by count ["go" "rust" "java" "c"])) ; {2 [go], 4 [rust java], 1 [c]}
(println (some #(when (> % 2) %) [1 2 3 4]))    ; 3

(def tools [{:name "lein" :stars 7000}
            {:name "deps" :stars 800}
            {:name "babashka" :stars 4300}])

(->> tools                                      ; ->> は結果を最後の引数に渡す
     (filter #(> (:stars %) 1000))
     (sort-by :stars >)                         ; スター数の多い順
     (map :name)
     println)                                   ; (lein babashka)

(-> {:name "Ann"}                               ; -> は結果を最初の引数に渡す
    (assoc :age 20)
    (update :name str " Smith")
    println)                                    ; {:name Ann Smith, :age 20}

(println (into {} (map (fn [t] [(:name t) (:stars t)]) tools))) ; {lein 7000, deps 800, babashka 4300}
(println (mapv #(* % %) [1 2 3]))               ; [1 4 9]（mapv はベクターを返す）
```

`map` や `filter` の結果は遅延シーケンスで、必要になるまで計算されません。副作用（表示やファイル書き込み）は `doseq` や `run!` で行います。

### ループと再帰

繰り返しは `doseq`（副作用用）、`for`（値を作るリスト内包）、`loop` / `recur`（末尾再帰）で書きます。`recur` はスタックを消費しないので、深い繰り返しでも安全です。

```clojure
(doseq [fruit ["apple" "banana"]]
  (println fruit))                         ; apple / banana

(dotimes [i 3] (print i ""))               ; 0 1 2
(println)

(println (for [x [1 2 3]
               y ["a" "b"]
               :when (not= x 2)]           ; 条件で絞り込む
           (str x y)))                     ; (1a 1b 3a 3b)

(defn factorial [n]
  (loop [i n acc 1]                        ; loop で初期値を決め、recur で次の周回へ
    (if (<= i 1)
      acc
      (recur (dec i) (*' acc i)))))        ; *' は必要に応じて多倍長になる
(println (factorial 20))                   ; 2432902008176640000

(defn countdown [n]
  (when (pos? n)
    (print n "")
    (recur (dec n))))                      ; 関数自身への末尾再帰
(countdown 3)                              ; 3 2 1
(println)
```

### 分配束縛

ベクターやマップの形に合わせて、中身を一度に名前へ取り出せます（destructuring）。`let`・関数の引数・`doseq` など、名前を付けるところならどこでも使えます。

```clojure
(let [[a b & more] [1 2 3 4]]                ; ベクターを位置で分解
  (println a b more))                        ; 1 2 (3 4)

(let [{:keys [name age] :or {age 0}} {:name "Ann"}] ; マップをキーで分解（既定値付き）
  (println name age))                        ; Ann 0

(defn describe [{:keys [name langs] :as user}] ; 引数で直接分解し、:as で全体も受け取る
  (str name " は " (count langs) " 言語を使う（キー数 " (count user) "）"))
(println (describe {:name "Bob" :langs ["clj" "java"]})) ; Bob は 2 言語を使う（キー数 2）

(doseq [[k v] {:a 1 :b 2}]                   ; マップの各要素は [キー 値] のペア
  (println k v))                             ; :a 1 / :b 2

(defn connect [host & {:keys [port timeout] :or {port 80 timeout 30}}] ; キーワード引数
  (str host ":" port " (" timeout "s)"))
(println (connect "example.com" :port 8080)) ; example.com:8080 (30s)
```

### レコード・プロトコル・マルチメソッド

Clojure では、データは基本的に素のマップで表します。型ごとに振る舞いを変えたいときは、`defprotocol`（インターフェースに相当）と `defrecord`、または値で振り分ける `defmulti` を使います。

```clojure
(defprotocol Shape
  (area [s])
  (label [s]))

(defrecord Circle [r]
  Shape
  (area [_] (* Math/PI r r))
  (label [_] "円"))

(defrecord Rect [w h]
  Shape
  (area [_] (* w h))
  (label [_] "長方形"))

(doseq [s [(->Circle 1) (->Rect 3 4)]]
  (println (label s) (format "%.2f" (double (area s))))) ; 円 3.14 / 長方形 12.00

(def r (map->Rect {:w 2 :h 5}))
(println (:w r) (assoc r :w 10))       ; 2 #user.Rect{:w 10, :h 5}（レコードはマップとしても使える）

(defmulti notify :channel)             ; :channel の値で実装を選ぶ
(defmethod notify :email [m] (str "メール送信: " (:to m)))
(defmethod notify :slack [m] (str "Slack 投稿: " (:to m)))
(defmethod notify :default [m] (str "未対応: " (:channel m)))

(println (notify {:channel :email :to "ann@example.com"})) ; メール送信: ann@example.com
(println (notify {:channel :fax :to "000"}))               ; 未対応: :fax
```

### 状態の管理（atom）

変化する状態は `atom` に入れて、`swap!` で「今の値から新しい値を計算する関数」を渡して更新します。複数のスレッドから同時に更新しても、値が壊れません。

```clojure
(def counter (atom 0))
(swap! counter inc)
(swap! counter + 10)
(println @counter)                         ; 11（@ で現在の値を読む）

(def inventory (atom {:apple 3}))
(swap! inventory update :apple dec)
(swap! inventory assoc :banana 5)
(println @inventory)                       ; {:apple 2, :banana 5}
(reset! counter 0)                         ; 値を丸ごと置き換える

(let [workers (doall (for [_ (range 10)]
                       (future (dotimes [_ 1000] (swap! counter inc)))))] ; 10 スレッドで並行に更新
  (run! deref workers))                    ; 全員の完了を待つ
(println @counter)                         ; 10000

(def answer (future (Thread/sleep 100) 42)) ; 別スレッドで計算
(println @answer)                          ; 42（完了まで待つ）
(shutdown-agents)                          ; future のスレッドプールを止める
```

### 例外処理

Java の例外を `try` / `catch` / `finally` で扱います。Clojure では、エラーの情報をマップで持たせられる `ex-info` を使うのが定番です。

```clojure
(defn parse-port [text]
  (let [port (parse-long text)]
    (cond
      (nil? port) (throw (ex-info "数値ではありません" {:input text}))
      (not (< 0 port 65536)) (throw (ex-info "範囲外のポート" {:port port}))
      :else port)))

(doseq [s ["8080" "http" "70000"]]
  (try
    (println "ポート" (parse-port s))
    (catch clojure.lang.ExceptionInfo e
      (println (ex-message e) (ex-data e)))  ; メッセージと付加情報のマップ
    (finally
      (println "--" s "を処理"))))
; ポート 8080 / 数値ではありません {:input http} / 範囲外のポート {:port 70000}（各行のあとに -- ... を処理）

(println (try (/ 1 0)
              (catch ArithmeticException e (str "失敗: " (.getMessage e))))) ; 失敗: Divide by zero
```

### 名前空間と deps.edn

ファイルの先頭で `ns` を宣言し、ほかの名前空間は `:require` で読み込みます。名前空間 `my-app.core` は `src/my_app/core.clj` に置きます（ハイフンはファイル名ではアンダースコア）。依存ライブラリはプロジェクト直下の `deps.edn` に書きます。

```clojure
;; deps.edn
{:paths ["src"]
 :deps {org.clojure/clojure {:mvn/version "1.12.8"}
        org.clojure/data.json {:mvn/version "2.5.2"}}
 :aliases {:run {:main-opts ["-m" "my-app.core"]}}}
```

```clojure
;; src/my_app/core.clj
(ns my-app.core
  (:require [clojure.string :as str]        ; 別名を付けて読み込む
            [clojure.data.json :as json]))

(defn- shout [s] (str (str/upper-case s) "!")) ; defn- は名前空間の中だけで使える

(defn -main [& args]                        ; -main がコマンドラインの入口
  (println (json/write-str {:message (shout "hello") :args args})))
```

```sh
clj -M:run a b        # {"message":"HELLO!","args":["a","b"]}
clj -X:deps tree      # 依存関係のツリーを表示
```

### Java との相互運用

JVM 上で動くので、Java のクラスやライブラリをそのまま呼び出せます。Clojure 1.12 からは、Java のメソッドをそのまま関数として `map` などに渡せます。

```clojure
(import '(java.time LocalDate)
        '(java.util UUID))

(println (.toUpperCase "clojure"))          ; CLOJURE（インスタンスメソッド）
(println (Math/max 3 7) Math/PI)            ; 7 3.141592653589793（static メンバー）
(def d (LocalDate/of 2026 4 1))
(println (str (.plusWeeks d 1)) (str (.getDayOfWeek d))) ; 2026-04-08 WEDNESDAY
(println (count (str (UUID/randomUUID))))   ; 36

(println (map String/.toUpperCase ["a" "b"])) ; (A B)（Clojure 1.12: メソッドを関数として渡す）
(println (map Long/parseLong ["1" "2"]))      ; (1 2)

(def sb (doto (StringBuilder.)              ; doto で同じオブジェクトに続けて呼ぶ
          (.append "a")
          (.append "b")))
(println (str sb))                          ; ab
(println (.. "hello" (substring 1) (toUpperCase))) ; ELLO（メソッドを連鎖）
```

### マクロ

Clojure のコードはそれ自体がリストやベクターといったデータです。マクロはこの「コード」というデータを受け取って、別のコードに書き換えてから実行させる仕組みで、`when` や `->` もマクロで作られています。

```clojure
(defmacro unless [test & body]           ; test が偽のときだけ body を実行する
  `(if ~test nil (do ~@body)))           ; ` でコードのひな形、~ と ~@ で値を埋め込む

(unless (> 1 2)
  (println "1 は 2 より大きくない"))      ; 1 は 2 より大きくない

(println (macroexpand-1 '(unless false (println "x")))) ; 展開後のコードを確認
; (if false nil (do (println x)))

(defmacro timed [expr]
  `(let [start# (System/nanoTime)        ; # を付けると名前の衝突を防ぐ
         result# ~expr]
     (println "所要時間(ms):" (quot (- (System/nanoTime) start#) 1000000))
     result#))

(println (timed (reduce + (range 1000)))) ; 所要時間(ms): 0（環境による）のあとに 499500
```

関数で書けることは関数で書き、マクロは構文そのものを増やしたいときだけに使うのが Clojure の流儀です。

### よく使う標準ライブラリ

文字列は `clojure.string`、集合演算は `clojure.set`、設定ファイルなどに使う EDN 形式は `clojure.edn` で扱います。ファイルの読み書きは `slurp` / `spit` が手軽です。

```clojure
(require '[clojure.string :as str]
         '[clojure.set :as set]
         '[clojure.edn :as edn]
         '[clojure.java.io :as io])

(println (set/union #{1 2} #{2 3}) (set/difference #{1 2 3} #{2})) ; #{1 3 2} #{1 3}
(println (edn/read-string "{:port 8080 :hosts [\"a\" \"b\"]}"))     ; {:port 8080, :hosts [a b]}
(prn {:name "Ann" :tags ["clj"]})                                  ; {:name "Ann", :tags ["clj"]}（prn は読み戻せる形で表示）

(def path (str (System/getProperty "java.io.tmpdir") "/note.txt"))
(spit path "1 行目\n2 行目\n")                 ; ファイルに書き込む
(println (count (str/split-lines (slurp path)))) ; 2
(with-open [r (io/reader path)]                ; with-open で自動的に閉じる
  (doseq [line (line-seq r)]
    (println line)))                           ; 1 行目 / 2 行目

(println (str/capitalize "clojure") (str/blank? "  ")) ; Clojure true
(println (rand-nth [:a :a :a]) (abs -4))       ; :a 4
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を返す関数 `top-words` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```clojure
(require '[clojure.string :as str])

(defn top-words [text n]
  (->> (re-seq #"[a-z']+" (str/lower-case text))
       frequencies                                  ; {"the" 4, "cat" 1, ...}
       (sort-by (fn [[word cnt]] [(- cnt) word]))   ; 回数の多い順、同数なら辞書順
       (take n)))

(println (top-words "The cat and the hat. The END and the start" 3))
; ([the 4] [and 2] [cat 1])
```

</details>
