---
can:
  - { text: 動いているプログラムに入り、止めずに関数を直せる, see: 動かしたまま直せる在庫の見張り番 }
  - { text: 売上などのデータを、自作の部品を並べた HTML のページにできる, see: 売上データから HTML の報告書を作る }
  - { text: URL と処理の対応を 1 つのデータに書き、JSON の API を動かせる, see: Ring と Reitit で API を作る }
  - { text: 検索条件をマップに足していき、値を分けた安全な SQL にできる, see: HoneySQL でマップから SQL を作る }
  - { text: 絞り込みと変換の手順を 1 つの値にして、一覧にも集計にも使い回せる, see: トランスデューサーで手順だけを持つ }
checked: Clojure 1.12.8（JDK 25）で実行。Ring 1.15.6、Reitit 0.15.6、HoneySQL 2.8.85、next.jdbc 1.4.72 は、Clojars に接続できないため GitHub のリリースタグのソースで実行し、deps.edn での取得は試していない（版はタグで確認）。Hiccup 2.0.0 もソースで動作を確認
---

## この言語ならではの書き方

### マップやセットを関数として渡す

> 変換表や「この中のどれか」という条件を、ラムダを書かずに `map` や `filter` へ渡す。

```clojure
(def orders [{:id 1 :user "ann" :status :paid    :yen 1200}
             {:id 2 :user "bob" :status :shipped :yen 300}
             {:id 3 :user "ann" :status :new     :yen 4500}])

(def label {:paid "入金済み" :shipped "発送済み"})   ; キーを渡すと値を返す関数でもある
(def done? #{:paid :shipped})                        ; 入っていればその値、なければ nil を返す

(println (map (comp label :status) orders))          ; (入金済み 発送済み nil)
(println (map :id (filter (comp done? :status) orders)))         ; (1 2)
(println (some #{"bob" "cid"} (map :user orders)))   ; bob

(println (map (juxt :user :yen) orders))             ; ([ann 1200] [bob 300] [ann 4500])
(println (map :id (sort-by (juxt :user (comp - :yen)) orders)))  ; (3 1 2)
```

`(f x)` の先頭に置けるのは `defn` で作った関数だけではありません。キーワード、マップ、セット、ベクターは、どれも引数を 1 つ受け取って中を探す関数として動きます。`juxt` は複数の関数を並べ、結果をベクターにします。最後の行は「ユーザー名の順、同じなら金額の多い順」で、ベクター同士の比較が先頭の要素から進むことを使っています。

`nil` も多くの関数が「空」として受け取るので、途中に値がなくても例外になりません。

```clojure
(println (:name nil) (get-in nil [:a :b]) (count nil) (conj nil 1))  ; nil nil 0 (1)
(println (some #{false} [true false]))       ; nil（false は入っているのに）
(println (contains? ["a" "b"] "a"))          ; false
```

セットは見つけた値そのものを返すため、`false` や `nil` を探すと「なかった」と区別できません。`contains?` が調べるのはキーで、ベクターでは添字です。値を探すなら `(some #{"a"} v)` と書きます。

### 遅延シーケンスが計算されるとき

> 終わりの分からない並びを書けるようにする仕組みと、ファイルを閉じたあとに失敗する理由。

```clojure
(def api {"/1" {:items ["vite" "rollup"] :next "/2"}
          "/2" {:items ["esbuild" "swc"] :next "/3"}
          "/3" {:items ["webpack"]}})
(defn fetch [url] (println "GET" url) (api url))     ; 本来は HTTP で取りに行く

(defn items [url]                                    ; ページをまたいだ 1 本の並び
  (lazy-seq
    (when url
      (let [page (fetch url)]
        (concat (:items page) (items (:next page)))))))

(println (first (drop-while #(not= % "esbuild") (items "/1"))))
; GET /1
; GET /2
; esbuild
```

`lazy-seq` の中身は、値を求められるまで動きません。`items` は自分自身を呼び続ける書き方ですが、3 ページ目は取りに行きません。1 度計算した要素は覚えているので、同じ並びを 2 回読んでも `GET` は増えません。

計算が後回しになるため、`with-open` の外で初めて読むと、ファイルはもう閉じています。

```clojure
(require '[clojure.java.io :as io] '[clojure.string :as str])
(spit "app.log" "10:00 INFO ok\n10:02 ERROR timeout\n")
(def error? #(str/includes? % "ERROR"))

(defn errors [path]
  (with-open [r (io/reader path)]
    (filter error? (line-seq r))))                   ; まだ 1 行も調べていない
(println (try (count (errors "app.log")) (catch Exception e (ex-message e))))
; Stream closed

(defn errors-now [path]
  (with-open [r (io/reader path)]
    (doall (filter error? (line-seq r)))))           ; 閉じる前に最後まで読む
(println (errors-now "app.log"))                     ; (10:02 ERROR timeout)

(defn big? [n] (print n "") (> n 2))
(println "→" (first (filter big? (range 100))))
; 0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 → 3
```

最後の例は 3 で止まらず、31 まで調べています。`range` やベクターから作った並びは、速さのために 32 個ずつまとめて計算されるからです。1 件ごとに通信や課金が起きる処理を `map` に入れると、余分に呼ばれます。その場合は `loop` か、「トランスデューサーで手順だけを持つ」の節のように `into` と `take` で書きます。

### 名前空間つきのキーワード

> 別々の場所で作ったマップを、項目名がぶつからないまま 1 つにまとめる。

```clojure
(ns shop.order)

(println (merge {:id 7 :name "Ann"} {:id 42 :total 1200}))
; {:id 42, :name Ann, :total 1200}（ユーザーの id が消えた）

(def user  #:user{:id 7 :name "Ann"})        ; {:user/id 7, :user/name "Ann"} と同じ
(def order #:order{:id 42 :total 1200 :kind ::frozen})
(def row (merge user order))

(let [{:user/keys [name] :order/keys [id total]} row]
  (println name id total))                   ; Ann 42 1200
(println (:order/kind row))                  ; :shop.order/frozen
```

Clojure では専用のクラスを作らず、素のマップに項目を足しながら関数の間を渡していきます。`:user/id` の `/` の左は名前空間で、項目名がどこの言葉なのかを示します。先頭が 2 つの `::frozen` は、今いる名前空間（ここでは `shop.order`）を補う書き方です。データベースのライブラリ next.jdbc も、検索結果を `:note/id` のようにテーブル名つきで返します。

名前空間つきのキーワードには親子関係を付けられ、`defmulti` の振り分けに使えます。上のコードの続きです。

```clojure
(derive ::frozen ::parcel)                   ; 冷凍便は荷物の一種
(derive ::books  ::parcel)

(defmulti fee :order/kind)
(defmethod fee ::parcel [_] 500)
(defmethod fee ::frozen [_] 900)

(println (fee order) (fee {:order/kind ::books}))   ; 900 500
```

`::books` の実装はないので、親の `::parcel` が選ばれます。`derive` に `:books` のような名前空間のないキーワードを渡すと、エラーになります。

### 条件つきでつなぐ cond-> と some->

> 指定された項目だけを検索条件へ足す、値がなければ途中でやめる、を `if` なしで書く。

```clojure
(defn search [{:keys [q newest? limit]}]
  (cond-> {:from :notes}
    q       (assoc :where [:like :title (str "%" q "%")])
    newest? (assoc :order-by [[:created :desc]])
    limit   (assoc :limit limit)))

(prn (search {}))                       ; {:from :notes}
(prn (search {:q "clj" :limit 5}))
; {:from :notes, :where [:like :title "%clj%"], :limit 5}

(defn port [env]
  (some-> (get env "URL")               ; nil になったら、そこで nil を返して終わる
          (->> (re-find #":(\d+)"))     ; ここだけ最後の引数へ渡す
          second
          parse-long))

(println (port {"URL" "http://localhost:8080/"})   ; 8080
         (port {"URL" "http://localhost/"})        ; nil
         (port {}))                                ; nil
```

`cond->` は「条件 処理」の組を上から見て、条件が真の処理にだけ値を通します。変数への再代入がない Clojure で「条件に合えば書き換える」を続けて書く形です。`some->` は、`nil` を渡すと例外になる `parse-long` や Java のメソッドを、`nil` のまま呼ばずに済ませます。

`cond` と違って、1 つ目が真でも止まりません。

```clojure
(defn price [yen member?]
  (cond-> yen
    member?      (- 500)
    (> yen 4000) (* 0.9)))
(println (price 5000 true))             ; 4050.0（2 つとも効く）
```

条件の式には、途中の値は渡されません（2 つ目の `yen` も 5000 のままです）。ここまでの結果で分けたいときは、`as->` で名前を付けるか `let` に分けます。

## 一歩進んだ記法

### トランスデューサーで手順だけを持つ

> 絞り込みと変換の手順を 1 つの値にして、一覧、辞書、最大値の計算に使い回す。

```clojure
(def lines ["GET /a 120" "GET /b 900" "再起動しました" "GET /a 340" "GET /c 80"])

(def slow                                            ; 何を読み、何に入れるかは決めない
  (comp (keep #(re-matches #"\S+ (\S+) (\d+)" %))    ; 上から順に通る
        (map (fn [[_ path ms]] {:path path :ms (parse-long ms)}))
        (filter #(> (:ms %) 200))))

(println (into [] slow lines))             ; [{:path /b, :ms 900} {:path /a, :ms 340}]
(println (into {} (comp slow (map (juxt :path :ms))) lines))   ; {/b 900, /a 340}
(println (transduce (comp slow (map :ms)) max 0 lines))        ; 900
```

`map` や `filter` にコレクションを渡さずに呼ぶと、「1 件受け取ったらどうするか」だけを表す関数が返ります。これがトランスデューサーで、`comp` でつなぐと 1 本の手順になります。`->>` で `map` と `filter` を重ねると段ごとに途中の並びができますが、こちらは 1 件ずつ最後まで通すので、途中の並びができません。

余分に計算されないことも、出力で確かめられます。

```clojure
(defn noisy [n] (print "読む" n "") n)
(println "→" (into [] (comp (map noisy) (filter even?) (take 2)) (range 100)))
; 読む 0 読む 1 読む 2 → [0 2]

(println ((comp inc #(* 2 %)) 10)                      ; 21（ふつうの comp は右から）
         (into [] (comp (map inc) (map #(* 2 %))) [10]))   ; [22]（手順は左から）
```

`comp` の読む向きは、ふつうの関数と逆に見えます。`comp` が右から包んでいった結果、いちばん左の手順が最初にデータを受け取るためです。数十件を 1 回変換するだけなら、`->>` のままで足ります。

### 途中の値を見せる -> をマクロで作る

> `->` を `trace->` に書き換えるだけで、書いた式とその結果を 1 段ずつ表示する。

```clojure
(defmacro trace-> [start & forms]
  (let [x (gensym "x")]                              ; ほかと重ならない変数名を作る
    `(let [~x ~start
           ~@(mapcat (fn [form]
                       (let [[f & args] (if (seq? form) form [form])]
                         [x  `(~f ~x ~@args)         ; 最初の引数に x を差し込む
                          '_ `(println '~form "=>" (pr-str ~x))]))
                     forms)]
       ~x)))

(trace-> {:item "本" :yen 1200}
  (assoc :qty 3)
  (update :yen * 1.1)
  :yen
  Math/round)
; (assoc :qty 3) => {:item "本", :yen 1200, :qty 3}
; (update :yen * 1.1) => {:item "本", :yen 1320.0, :qty 3}
; :yen => 1320.0
; Math/round => 1320
```

マクロに届くのは計算した値ではなく、`(assoc :qty 3)` という 3 要素のリストそのものです。だから、分解して `x` を差し込むことも、元の式を文字として表示することも、同じリストの操作で書けます。関数で作った場合、呼ばれた時点で式は値に変わっているので、式の見た目は残りません。

引数を 2 か所に埋め込むと、式が 2 回実行されます。

```clojure
(defmacro spy [x] `(do (println "値:" ~x) ~x))
(def n (atom 0))
(spy (swap! n inc))        ; 値: 1
(println @n)               ; 2（1 回だけ足したつもり）
```

`trace->` のように `let` で 1 度だけ受けてから使います。マクロは `map` に渡せず、関数より直しにくいので、値だけで足りる処理は関数で書きます。

### 既存の型へプロトコルを後付けする

> Java の日付クラスや `nil` に、クラスを継承も包みもせず、自分の関数への対応を足す。

```clojure
(require '[clojure.string :as str])
(import '(java.time LocalDate) '(java.util List Map UUID))

(defprotocol Json
  (json [x]))

(extend-protocol Json
  nil       (json [_] "null")
  Number    (json [n] (str n))
  Boolean   (json [b] (str b))
  String    (json [s] (pr-str s))
  List      (json [xs] (str "[" (str/join "," (map json xs)) "]"))
  Map       (json [m]
              (let [pairs (for [[k v] m] (str (json (name k)) ":" (json v)))]
                (str "{" (str/join "," pairs) "}")))
  LocalDate (json [d] (json (str d))))

(println (json {:title "本" :on (LocalDate/of 2026 4 1) :tags ["a" nil] :ok true}))
; {"title":"本","on":"2026-04-01","tags":["a",null],"ok":true}
```

インターフェースに対応するかどうかは、ふつうクラスを書く人が決めます。プロトコルなら、型もプロトコルも他人が作ったものでも、あとから 2 つを結び付けられます。`List` のようなインターフェースに足せば、ベクターにも `map` の結果にも効きます。対応を書いていない型を渡すと、次のように止まります。上のコードの続きです。

```clojure
(def order {:id (UUID/fromString "0191f3a0-0000-7000-8000-000000000001")})
(println (try (json order) (catch IllegalArgumentException e (ex-message e))))
; No implementation of method: :json of protocol: #'user/Json found for class: java.util.UUID

(extend-type UUID Json (json [id] (json (str id))))
(println (json order))     ; {"id":"0191f3a0-0000-7000-8000-000000000001"}
```

`nil` にはクラスがないので、`Object` に足しても `nil` には効かず、別に書きます。1 つの値が、継承関係のない 2 つのインターフェースに当てはまるとき、どちらが選ばれるかは決まっていません。`List` の代わりに `Iterable` を使うと、マップも当てはまってしまいます。

型ではなく値で分けたいときは `defmulti` を使います。実際の JSON の出力には、制御文字のエスケープまで扱う data.json などを使います。

## 小さな実装例

### 動かしたまま直せる在庫の見張り番

> 動いているプログラムにつないで中の値を見て、関数を差し替え、そのまま動かし続ける。

2 秒ごとに在庫を調べ、残り 5 個未満の商品を表示するプログラムです。わざと、個数が `nil` の商品で失敗するようにしてあります。`watcher.clj` として保存します。

```clojure
(ns watcher
  (:require [clojure.core.server :as server]))

(def stock (atom {"本" 3, "ペン" 12, "地図" nil}))   ; 本来は外の API から取りに行く

(defn check [[item n]]
  (when (< n 5) (str item " が残り " n)))

(defn tick []
  (doseq [entry @stock]
    (try
      (some-> (check entry) println)
      (catch Exception _ (println "エラー:" entry)))))

(server/start-server {:name "repl" :address "127.0.0.1" :port 5555
                      :accept 'clojure.core.server/repl})
(while true
  (tick)
  (Thread/sleep 2000))
```

```sh
clj -M watcher.clj
```

別の端末からつなぐと、動いているプログラムの中で REPL が開きます。

```sh
nc 127.0.0.1 5555
```

```text
user=> (in-ns 'watcher)
#object[clojure.lang.Namespace 0x2aa511a2 "watcher"]
watcher=> (check ["地図" nil])
Execution error (NullPointerException) at watcher/check (watcher.clj:7).
Cannot invoke "Object.getClass()" because "x" is null
watcher=> (defn check [[item n]]
  (cond (nil? n) (str item " は未入荷")
        (< n 5)  (str item " が残り " n)))
#'watcher/check
watcher=> (swap! stock assoc "ペン" 1)
{"本" 3, "ペン" 1, "地図" nil}
```

`watcher.clj` を動かしている側の表示が、止まらずに変わります。

```text
本 が残り 3
エラー: [地図 nil]
本 が残り 3
ペン が残り 1
地図 は未入荷
```

`defn` は `#'watcher/check` という入れ物（var）に関数を入れる操作で、`tick` の中の `check` は呼ぶたびにこの入れ物を見に行きます。だから、`defn` をもう一度実行するだけで差し替わります。エディタから REPL につないで関数を 1 つずつ直す、Clojure のふだんの開発も同じ仕組みです。

関数をデータの中にしまうと、その時点の中身が残ります。差し替えたいものは、`#'` を付けて入れ物のほうを渡します。

```clojure
(defn greet [] "古い")
(def handlers [greet #'greet])
(defn greet [] "新しい")
(println (map #(%) handlers))     ; (古い 新しい)
```

つないだ人は何でも実行できるので、`:address` は `127.0.0.1` のままにし、外へは開けません。差し替えた内容はメモリーの中だけにあるため、ファイルも忘れずに直します。

### 売上データから HTML の報告書を作る

> タグをベクターで書き、文字列にする前なら、見出しを拾うような加工も普通の関数でできる。

売上の一覧（EDN 形式）を読み、店ごとの棒グラフを並べた HTML を書き出すコマンドです。`report.clj` として保存します。

```clojure
(ns report
  (:require [clojure.edn :as edn]
            [clojure.string :as str]))

(defn esc [x] (str/escape (str x) {\& "&amp;" \< "&lt;" \> "&gt;" \" "&quot;"}))

(defn html [node]
  (if-not (vector? node)
    (if (seq? node) (str/join (map html node)) (esc node))   ; for の結果は順に並べる
    (let [[tag & more] node
          [attrs body] (if (map? (first more)) [(first more) (rest more)] [nil more])]
      (if (fn? tag)
        (html (apply tag more))                              ; 部品は、ベクターを返す関数
        (str "<" (name tag)
             (str/join (for [[k v] attrs] (str " " (name k) "=\"" (esc v) "\"")))
             ">" (str/join (map html body)) "</" (name tag) ">")))))
```

変換するのはここまでで、残りはページの中身です。同じファイルに続けて書きます。

```clojure
(defn bar [{:keys [item yen]} max-yen]
  [:div {:style (str "background:#9cf;margin:4px;width:"
                     (quot (* 100 yen) max-yen) "%")}
   item ": " yen " 円"])

(defn store [[title sales]]
  (list [:h2 title]
        (for [s (sort-by :yen > sales)]
          [bar s (apply max (map :yen sales))])))

(defn page [data]
  (let [body   (map store (group-by :store data))
        titles (for [node (tree-seq sequential? seq body)    ; 本文から見出しを集める
                     :when (and (vector? node) (= :h2 (first node)))]
                 (second node))]
    [:body [:h1 "売上"] [:p "店: " (str/join "、" titles)] body]))

(let [[in out] *command-line-args*
      data (edn/read-string (slurp in))]
  (spit out (str "<!doctype html><meta charset=\"utf-8\">" (html (page data))))
  (println out "を書きました"))
```

`sales.edn` を次の内容で用意します。

```clojure
[{:store "東京" :item "本 <新刊>" :yen 1200}
 {:store "大阪" :item "本" :yen 900}
 {:store "東京" :item "ペン" :yen 300}]
```

```sh
clj -M report.clj sales.edn report.html
```

できた HTML の先頭は、次のとおりです（見やすいように改行を入れています）。

```html
<!doctype html><meta charset="utf-8"><body><h1>売上</h1><p>店: 東京、大阪</p>
<h2>東京</h2>
<div style="background:#9cf;margin:4px;width:100%">本 &lt;新刊&gt;: 1200 円</div>
```

ページは文字列になる直前まで、キーワードとベクターの入れ子です。`tree-seq` で見出しだけを集める、`postwalk` で全部のリンクに属性を足す、といった加工に HTML の解析は要りません。文字列は必ず `esc` を通るので、`<新刊>` もタグになりません。

タグをベクターで書くこの形は Hiccup と呼ばれ、同じ名前のライブラリがあります。関数を先頭に置く部品は、ブラウザの画面を作る ClojureScript の Reagent と同じ書き方です。実際の用途では、`<br>` のような閉じタグのない要素も扱える、これらのライブラリを使います。Hiccup は `hiccup2.core` を使います。古い `hiccup.core` の `html` は、文字列を自動ではエスケープしません。

## ライブラリと組み合わせる

### Ring と Reitit で API を作る

> リクエストを受け取りレスポンスを返す処理を、マップからマップへの関数として書く。

`deps.edn` に依存を書きます。

```clojure
{:deps {ring/ring-jetty-adapter {:mvn/version "1.15.6"}
        metosin/reitit-ring     {:mvn/version "0.15.6"}
        org.clojure/data.json   {:mvn/version "2.5.2"}}}
```

```clojure
(ns notes
  (:require [clojure.data.json :as json]
            [reitit.ring :as ring]
            [ring.adapter.jetty :refer [run-jetty]]
            [ring.middleware.params :refer [wrap-params]]))

(def notes (atom {1 {:id 1 :title "買い物" :tag "home"}
                  2 {:id 2 :title "REPL を試す" :tag "clj"}}))

(defn wrap-json [handler]                    ; 関数を受け取り、前後に処理を足した関数を返す
  (fn [request]
    (-> (handler request)
        (update :body json/write-str {:escape-unicode false})
        (assoc-in [:headers "Content-Type"] "application/json; charset=utf-8"))))

(defn list-notes [{:keys [query-params]}]
  (let [tag (get query-params "tag")]
    {:status 200 :body (filter #(or (nil? tag) (= tag (:tag %))) (vals @notes))}))

(defn get-note [{{:keys [id]} :path-params}]
  (if-let [note (@notes (parse-long id))]
    {:status 200 :body note}
    {:status 404 :body {:error "見つかりません"}}))

(def router
  (ring/router
    ["/notes" {:middleware [wrap-params wrap-json]}   ; 下の URL すべてに効く
     ["" {:get list-notes}]
     ["/:id" {:get get-note}]]))
(def app (ring/ring-handler router (ring/create-default-handler)))
```

`notes.clj` の最後に次の行を足し、`clj -M notes.clj` で起動します。

```clojure
(run-jetty #'app {:port 3000 :host "127.0.0.1"})
```

```sh
curl 'localhost:3000/notes?tag=clj'   # [{"id":2,"title":"REPL を試す","tag":"clj"}]
curl localhost:3000/notes/9           # {"error":"見つかりません"}
```

Ring は、HTTP のやり取りを `{:request-method :get :uri "/notes/1"}` や `{:status 200 :body …}` というマップで表す約束です。Ring だけで書くと、1 つの関数の中で `:uri` を見て自分で分けます。Reitit は、その分け方を入れ子のベクターに書き、共通の処理も同じ場所に足せるようにします。

リクエストがただのマップなので、サーバーを起動しなくても `app` を呼んで確かめられます。

```clojure
(println (:body (app {:request-method :get :uri "/notes/1"})))
; {"id":1,"title":"買い物","tag":"home"}
(println (:status (app {:request-method :delete :uri "/notes/1"})))   ; 405

(ring/router [["/notes/:id" {:get get-note}] ["/notes/new" {:get get-note}]])
; Router contains conflicting route paths:
;
; -> /notes/:id
; -> /notes/new
```

最後のように、2 つの URL が同じリクエストに当てはまると、アクセスされる前、ルーターを作る時点で例外になります。

### HoneySQL でマップから SQL を作る

> 検索条件を文字列でつながず、マップに足していき、最後に SQL と値の組へ変える。

```clojure
{:deps {com.github.seancorfield/honeysql  {:mvn/version "2.8.85"}
        com.github.seancorfield/next.jdbc {:mvn/version "1.4.72"}
        org.xerial/sqlite-jdbc            {:mvn/version "3.55.0.0"}}}
```

```clojure
(require '[honey.sql :as sql]
         '[next.jdbc :as jdbc])

(def ds (jdbc/get-datasource {:dbtype "sqlite" :dbname "notes.db"}))
(defn query [q] (jdbc/execute! ds (sql/format q)))

(query {:drop-table [:if-exists :note]})
(query {:create-table :note
        :with-columns [[:id :integer [:primary-key]] [:title :text] [:tag :text]]})
(query {:insert-into :note
        :values [{:title "REPL の使い方" :tag "clj"} {:title "SQL 入門" :tag "db"}
                 {:title "索引" :tag "db"}]})

(defn search [{:keys [tag q limit]}]
  (cond-> {:select [:id :title] :from :note :where [:and]}
    tag   (update :where conj [:= :tag tag])
    q     (update :where conj [:like :title (str "%" q "%")])
    limit (assoc :limit limit)))

(prn (sql/format (search {:tag "db" :q "SQL"})))
; ["SELECT id, title FROM note WHERE (tag = ?) AND (title LIKE ?)" "db" "%SQL%"]
(prn (query (search {:tag "db"})))
; [#:note{:id 2, :title "SQL 入門"} #:note{:id 3, :title "索引"}]
(prn (query {:select [:tag [[:count :*] :n]] :from :note :group-by :tag}))
; [{:note/tag "clj", :n 1} {:note/tag "db", :n 2}]
```

[SQLite](/entries/sqlite/) につなぐ例です。SQL を文字列で書くと、条件の有無で `WHERE` や `AND` を出し分け、`?` の順番に値をそろえる処理が要ります。マップなら `conj` で条件を足すだけで、値は自動で `?` に分かれます。条件が 1 つもなければ `WHERE TRUE` になります。できた SQL は next.jdbc が実行し、行を 1 つずつマップにして返します。

キーワードは列の名前、文字列は値として扱われます。値のつもりでキーワードを書くと、列を探しに行きます。

```clojure
(prn (sql/format {:select :* :from :note :where [:= :tag :db]}))
; ["SELECT * FROM note WHERE tag = db"]
(prn (try (query {:select :* :from :note :where [:= :tag :db]})
          (catch Exception e (ex-message e))))
; "[SQLITE_ERROR] SQL error or missing database (no such column: db)"
```

外から来た文字列を `keyword` で変換して渡すと、この区別がなくなります。並べ替えの列名などは、`(#{:id :title} (keyword s))` のように、許す名前の中から選びます。
