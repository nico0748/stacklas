---
can:
  - { text: 状態の全履歴を持ち、好きな時点へ戻れるエディターを作れる, see: 過去の状態に戻れるドット絵エディター }
  - { text: マウスや時間で動く SVG のゲームを、画面の書き換え手順を書かずに作れる, see: 毎フレーム動く玉はね返しゲーム }
  - { text: アプリの操作をランダムに並べて流し、状態が壊れる手順を見つけられる, see: elm-test で操作の順番をランダムに試す }
  - { text: 通貨や単位の取り違えを、実行する前のエラーにできる, see: 通貨の取り違えを止めるファントム型 }
  - { text: Chart.js のような JavaScript の部品を、HTML のタグと同じように置ける, see: Chart.js をカスタム要素で使う }
checked: Elm 0.19.3 と Chromium で実行。elm-test 0.19.3、Vite 8.4、vite-plugin-elm 4.1、Chart.js 4.6。package.elm-lang.org に接続できない環境だったため、パッケージは GitHub のリリースタグから取得し、elm install は手元の一覧に対して動かした
note: 結果のコメントが付いた Elm のコードは、上から順に elm repl へ貼ると確かめられます。
---

## この言語ならではの書き方

### 型の変更をエラー文に沿って広げる

> 状態を 1 つ増やしたとき、直すべき場所の一覧をコンパイラに出させる。

```elm
module Post exposing (Post, Status(..), label, visible)


type Status
    = Draft
    | Published Int
    | Archived { reason : String }    -- いま足した


type alias Post =
    { title : String, status : Status }


label : Post -> String
label post =
    case post.status of
        Draft ->
            post.title ++ "（下書き）"

        Published views ->
            post.title ++ "（" ++ String.fromInt views ++ " 回表示）"


visible : Post -> Bool
visible post =
    case post.status of
        Draft ->
            False

        _ ->
            True
```

`src/Post.elm` に保存して `elm make src/Post.elm` を実行すると、`label` だけが止まります。

```text
-- MISSING PATTERNS ----------------------------------------------- src/Post.elm

This `case` does not have branches for all possibilities:
（該当の case が続く）
Missing possibilities include:

    Archived _

I would have to crash if I saw one of those. Add branches for them!
```

型に書き足してからエラーを順に消していくのが、Elm での仕様変更の進め方です。中身を後回しにするなら、枝に `Debug.todo "あとで"` と書けば型検査を通せます。残っていると `elm make --optimize` が失敗するので、本番のファイルに紛れ込みません。

`visible` は `_ ->` ですべてを受けているため、エラーになりません。アーカイブした記事まで `True` になります。自分で定義した型の `case` では `_` を使わず、3 つとも書きます。`_` は、書き並べられない `String` や `Int` に使います。

### 必要なフィールドだけを求める拡張可能レコード

> 継承もインターフェースも宣言せずに、形の違うレコードを同じ関数で扱う。

```elm
type alias Priced a =
    { a | price : Int, quantity : Int }

subtotal : Priced a -> Int
subtotal item =
    item.price * item.quantity

discount : Int -> { a | price : Int } -> { a | price : Int }
discount yen item =
    { item | price = item.price - yen }

pen = { name = "ペン", price = 120, quantity = 3 }

subtotal pen                               -- 360
subtotal { price = 5000, quantity = 1, nights = 2, breakfast = True }  -- 5000
discount 20 pen                            -- { name = "ペン", price = 100, quantity = 3 }
discount 500 { price = 3000, seat = "A1" } -- { seat = "A1", price = 2500 }
```

型の中の `{ a | price : Int }` は「`price : Int` を持っていれば、ほかに何があってもよいレコード」を表します。`a` には残りのフィールドが入るので、`discount` に渡した `seat` は結果の型にも残ります。

大きな `Model` を扱う関数の引数を絞るのにも使います。`header : { a | user : User } -> Html msg` と書けば、`Model` をそのまま渡せて、しかも `header` が `user` しか読まないことが型で分かります。`Model` のほかのフィールドを変えても、`header` は直さずに済みます。

値の側の `{ item | price = … }` は、今あるフィールドを置き換えるだけです。新しいフィールドを足す書き方はありません。

### 並べ替えと辞書のキーになれる comparable

> `sort` や `Dict` が受け付ける型の範囲を知り、自作の型を並べる。

```elm
type Priority = Low | Mid | High

rank : Priority -> Int
rank priority =
    case priority of
        Low -> 0
        Mid -> 1
        High -> 2

newest : (a -> comparable) -> List a -> Maybe a
newest toKey items =
    items |> List.sortBy toKey |> List.reverse |> List.head

tasks =
    [ { title = "掃除", priority = Low, day = ( 5, 2 ) }
    , { title = "税金", priority = High, day = ( 3, 15 ) }
    ]

tasks |> List.sortBy (.priority >> rank >> negate) |> List.map .title  -- ["税金","掃除"]
newest .day tasks |> Maybe.map .title      -- Just "掃除"
( 3, 15 ) < ( 5, 2 )                       -- True（前の要素から順に比べる）
Low == Low                                 -- True
```

Elm には、型ごとに比べ方を定義する仕組み（型クラスやインターフェース）がありません。代わりに `comparable`、`number`、`appendable` のような決まった名前の型変数が、特別扱いされます。`comparable` に入るのは、数、文字、文字列と、それらでできたタプルとリストです。

自作の型は入りません。`List.sort [ Low, High ]` は次のエラーになり、`Dict` のキーにもできません。

```text
Hint: I do not know how to compare `Priority` values. I can only compare ints,
floats, chars, strings, lists of comparable values, and tuples of comparable
values.
```

そこで `rank` のように数やタプルへ直す関数を書き、`sortBy` に渡します。比べ方を引数で渡すので、同じ型を場所ごとに違う順で並べられます。

`==` はどの型にも使えますが、関数を含む値を比べると、コンパイルは通っても実行時に ``Trying to use `(==)` on functions`` で止まります。`Model` に関数を入れないのはこのためです。

### 乱数の作り方を値として組み立てる

> 乱数を引く前の「作り方」を部品にして、敵や山札のデータを組み立てる。

`elm install elm/random` が必要です。

```elm
import Random exposing (Generator)

type alias Enemy =
    { name : String, hp : Int, critical : Bool }

enemy : Generator Enemy
enemy =
    Random.map3 Enemy
        (Random.weighted ( 80, "スライム" ) [ ( 20, "ドラゴン" ) ])
        (Random.int 10 20)
        (Random.map (\n -> n < 0.1) (Random.float 0 1))

wave : Generator (List Enemy)
wave =
    Random.int 1 3 |> Random.andThen (\n -> Random.list n enemy)

roll seed = Tuple.first (Random.step wave (Random.initialSeed seed))

roll 8 |> List.map .hp                     -- [14,19]
roll 8 == roll 8                           -- True
List.range 1 12 |> List.map (roll >> List.length)  -- [1,3,2,2,2,1,3,2,1,1,3,1]
```

Elm の関数は同じ引数なら必ず同じ結果を返すので、呼ぶたびに値が変わる `random()` は書けません。`Random.int 1 3` は数ではなく「1〜3 の整数の作り方」です。`Random.int 1 6 + 1` と書くと `Generator Int` は足せないというエラーになり、`Random.map (\n -> n + 1)` で中の値を加工します。前の結果で次の作り方が変わるときは `andThen` です。

アプリの中では、作り方を実行環境に渡して、結果をメッセージで受け取ります。

```elm
update msg model =
    case msg of
        Next ->
            ( model, Random.generate Arrived wave )   -- Arrived は List Enemy を受け取る Msg

        Arrived enemies ->
            ( { model | enemies = enemies }, Cmd.none )
```

`roll` のように種（seed）を自分で渡すと、同じ並びを何度でも作れます。テストや、友人と同じ問題を解く「今日の 1 問」に向いています。

## 一歩進んだ記法

### type の値で読み分ける JSON デコーダ

> 要素ごとに形が違う、入れ子の JSON を 1 つの型に読み込む。

```elm
import Json.Decode as D exposing (Decoder)

type Block = Text String | Image String Int | Quote (List Block)

width : Decoder Int
width =
    D.oneOf [ D.field "width" D.int, D.at [ "size", "w" ] D.int, D.succeed 640 ]

block : Decoder Block
block =
    D.field "type" D.string
        |> D.andThen
            (\kind ->
                case kind of
                    "text" -> D.map Text (D.field "body" D.string)
                    "image" -> D.map2 Image (D.field "url" D.string) width
                    "quote" -> D.map Quote (D.field "blocks" (D.list block))
                    _ -> D.fail ("知らない種類: " ++ kind)
            )

read = D.decodeString (D.list block)

read """[{"type":"text","body":"Hi"}]"""                              -- Ok [Text "Hi"]
read """[{"type":"image","url":"a.png","size":{"w":80}}]"""           -- Ok [Image "a.png" 80]
read """[{"type":"quote","blocks":[{"type":"text","body":"a"}]}]"""   -- Ok [Quote [Text "a"]]
read """[{"type":"image","url":"a.png","width":"80"}]"""              -- Ok [Image "a.png" 640]
```

`[{"type":"text","body":"Hi"},{"type":"video"}]` を読むと `Err` になり、`D.errorToString` で文字列にすると、どこで失敗したかが分かります。

```text
Problem with the value at json[1]:

    {
        "type": "video"
    }

知らない種類: video
```

`D.andThen` は、先に読んだ値を見て続きのデコーダを選びます。`D.oneOf` は上から順に試し、最初に成功したものを使います。古い形と新しい形の JSON を両方受け付けたいときに向いています。

4 つ目の `read` では、`width` が文字列の `"80"` なので `oneOf` の 1 つ目が失敗し、エラーにならないまま `640` になりました。`D.succeed` で終わる `oneOf` は、形の間違いまで隠します。省略だけを許すなら、先に項目の有無を調べます。

```elm
optional name decoder default =
    D.maybe (D.field name D.value)
        |> D.andThen
            (\found -> if found == Nothing then D.succeed default else D.field name decoder)

D.decodeString (optional "width" D.int 640) "{}"                -- Ok 640
D.decodeString (optional "width" D.int 640) """{"width":80}"""  -- Ok 80
```

`{"width":"80"}` を渡すと、こちらは `Err` になります。

`block` は自分自身を使っていますが、`andThen` に渡す関数の中なので、呼ばれるまで評価されません。`D.map2 Comment … (D.list comment)` のように直接使うときは、`D.lazy (\_ -> comment)` で包みます。忘れるとコンパイルできません。Linux の 0.19.3 では、エラー文も出ずにコンパイラが終了しました。

### 通貨の取り違えを止めるファントム型

> 実行時の値は同じ整数のまま、円とドルの足し算をエラーにする。

```elm
module Money exposing (JPY, Money, USD, add, convert, jpy, toInt, usd)


type Money currency        -- currency は右側に出てこない
    = Money Int


type JPY
    = JPY


type USD
    = USD


jpy : Int -> Money JPY
jpy =
    Money


usd : Int -> Money USD     -- 1 ドルを 100 とするセント
usd =
    Money


add : Money c -> Money c -> Money c
add (Money a) (Money b) =
    Money (a + b)


convert : Int -> Money USD -> Money JPY
convert rate (Money cents) =
    Money (cents * rate // 100)


toInt : Money c -> Int
toInt (Money n) =
    n
```

`src/Money.elm` に保存し、同じフォルダーの `elm repl` から使います。

```elm
import Money exposing (add, convert, jpy, usd)

add (jpy 1200) (jpy 300) |> Money.toInt                -- 1500
add (jpy 1200) (convert 150 (usd 999)) |> Money.toInt  -- 2698
```

`add (jpy 1200) (usd 999)` は型の合わないエラーになります。

```text
This `usd` call produces:

    Money.Money Money.USD

But `add` needs the 2nd argument to be:

    Money.Money Money.JPY
```

型引数の `currency` は値のどこにも使われず、型検査のときだけ区別に使われます。こういう型引数をファントム（幽霊）型といいます。`add` の型は 3 か所とも同じ `c` なので、通貨のそろわない足し算は通りません。

守りになるのは、`exposing` に `Money(..)` ではなく `Money` と書いて、中身の作り方を隠しているからです。外からは `jpy`、`usd`、`convert` を通すしかありません。通貨が利用者の選択で決まり、1 つのリストに混ぜたいときは、型引数にせず `type Currency = JPY | USD` を値として持たせます。

### URL とページの型を対応させるパーサー

> 文字列の URL を、`Article 42` のような型付きの値に変えてから画面を選ぶ。

`elm install elm/url` が必要です。

```elm
import Url
import Url.Builder as B
import Url.Parser as P exposing ((</>), (<?>), Parser)
import Url.Parser.Query as Q

type Route = Home | Article Int | Search (Maybe String) (Maybe Int)

route : Parser (Route -> a) a
route =
    P.oneOf
        [ P.map Home P.top
        , P.map Article (P.s "articles" </> P.int)
        , P.map Search (P.s "search" <?> Q.string "q" <?> Q.int "page")
        ]

read text = Url.fromString text |> Maybe.andThen (P.parse route)

read "https://example.com/articles/42"                -- Just (Article 42)
read "https://example.com/articles/latest"            -- Nothing
read "https://example.com/search?q=elm%20ui&page=2"   -- Just (Search (Just "elm ui") (Just 2))
read "https://example.com/search?page=x"              -- Just (Search Nothing Nothing)
B.absolute [ "search" ] [ B.string "q" "elm ui", B.int "page" 2 ]  -- "/search?q=elm%20ui&page=2"
```

`</>` は URL の区切り、`<?>` は `?` 以降の項目をつなぐ演算子です。Elm では自分で演算子を定義できないので、こうした記号が出てくるのは公式のパッケージだけです。`P.s "articles"` は決まった文字、`P.int` は値を取り出す部分で、取り出した値が左の `Article` に順に渡ります。`P.int` を `P.string` に替えると、`Article` が `Int` を求めているのでコンパイルエラーになります。

クエリの項目は、あってもなくても URL として正しいため、必ず `Maybe` で届きます。`page=x` のように数として読めない場合も `Nothing` です。

アプリでは `Browser.application` を使い、`onUrlChange` に届いた `Url` を `P.parse route` に渡して、結果を `Model` に入れます。`view` は `Route` の `case` で画面を選ぶので、ページを増やしたときの書き忘れもコンパイラが見つけます。

## 小さな実装例

### 過去の状態に戻れるドット絵エディター

> 状態を丸ごと配列に積み、「元に戻す」とスライダーでの巻き戻しを数行で足す。

マスを押して塗り、どの時点にも戻れる 8 × 8 のお絵かきです。`elm init` したフォルダーの `src/Main.elm` に保存します。

```elm
module Main exposing (main)

import Array exposing (Array)
import Browser
import Html exposing (Html, button, div, input, text)
import Html.Attributes as A exposing (style)
import Html.Events exposing (onClick, onInput)
import Set exposing (Set)

type alias Model =
    { steps : Array (Set ( Int, Int )), at : Int }

type Msg
    = Toggle ( Int, Int )
    | JumpTo Int

picture : Model -> Set ( Int, Int )
picture model =
    Array.get model.at model.steps |> Maybe.withDefault Set.empty

update : Msg -> Model -> Model
update msg model =
    case msg of
        Toggle cell ->
            let
                change = if Set.member cell (picture model) then Set.remove else Set.insert
                kept = Array.slice 0 (model.at + 1) model.steps
            in
            { steps = Array.push (change cell (picture model)) kept, at = model.at + 1 }

        JumpTo step ->
            { model | at = clamp 0 (Array.length model.steps - 1) step }

view : Model -> Html Msg
view model =
    let
        color cell = if Set.member cell (picture model) then "#1293d8" else "#eee"
        square cell =
            div [ style "height" "32px", style "background" (color cell), onClick (Toggle cell) ] []
        cells = List.range 0 63 |> List.map (\i -> square ( modBy 8 i, i // 8 ))
        jump = String.toInt >> Maybe.withDefault model.at >> JumpTo
        last = String.fromInt (Array.length model.steps - 1)
    in
    div []
        [ div [ style "display" "grid", style "grid-template-columns" "repeat(8, 32px)" ] cells
        , button [ onClick (JumpTo (model.at - 1)) ] [ text "元に戻す" ]
        , button [ onClick (JumpTo (model.at + 1)) ] [ text "やり直す" ]
        , input [ A.type_ "range", A.max last, A.value (String.fromInt model.at), onInput jump ] []
        , text (String.fromInt model.at ++ " / " ++ last)
        ]

main : Program () Model Msg
main =
    Browser.sandbox { init = Model (Array.fromList [ Set.empty ]) 0, update = update, view = view }
```

```sh
elm make src/Main.elm --output=paint.html    # paint.html をブラウザで開く
```

4 回塗って「元に戻す」を押すと `3 / 4` になり、スライダーを左端へ動かすと白紙に戻ります。途中まで戻してから塗ると、その先の履歴は捨てられます。

「1 つ前に戻す」ための逆の操作は、どこにも書いていません。`view` は渡された `Model` だけから画面を作り、過去の `Set` はあとから書き換わらないので、番号を変えるだけで当時の画面になります。`Set.insert` は変わらない部分を前の `Set` と共有するため、履歴を積んでも毎回まるごと複製されるわけではありません。

`Set.remove` と `Set.insert` は型が同じなので、`if` で関数のほうを選んでいます。

### 毎フレーム動く玉はね返しゲーム

> 時間とマウスの動きをメッセージとして受け取り、SVG の玉を動かす。

マウスで板を動かして玉を打ち返すゲームです。`elm install elm/svg` と `elm install elm/json` のあと、`src/Main.elm` に保存します。

```elm
module Main exposing (main)

import Browser
import Browser.Events exposing (onAnimationFrameDelta)
import Json.Decode as D
import String exposing (fromFloat, fromInt)
import Svg exposing (Svg, circle, rect, svg, text, text_)
import Svg.Attributes exposing (..)
import Svg.Events exposing (on, onClick)

type alias Model =
    { x : Float, y : Float, vx : Float, vy : Float, paddle : Float, score : Int, playing : Bool }

type Msg = Tick Float | Move Float | Start

start : Model
start =
    { x = 150, y = 40, vx = 0.11, vy = 0.17, paddle = 150, score = 0, playing = True }

update : Msg -> Model -> Model
update msg m =
    case msg of
        Tick ms -> bounce { m | x = m.x + m.vx * ms, y = m.y + m.vy * ms }
        Move to -> { m | paddle = to }
        Start -> { start | paddle = m.paddle }

bounce : Model -> Model
bounce m =
    if m.x < 8 || m.x > 292 then
        { m | x = clamp 8 292 m.x, vx = negate m.vx }
    else if m.y < 8 then
        { m | y = 8, vy = negate m.vy }
    else if m.y > 280 && abs (m.x - m.paddle) < 40 then
        { m | y = 280, vy = m.vy * -1.05, vx = (m.x - m.paddle) / 150, score = m.score + 1 }
    else
        { m | playing = m.y < 300 }

view : Model -> Svg Msg
view m =
    svg [ width "300", height "300", style "background: #222", onClick Start
        , on "mousemove" (D.map Move (D.field "offsetX" D.float)) ]
        [ circle [ cx (fromFloat m.x), cy (fromFloat m.y), r "8", fill "#f0ad00" ] []
        , rect [ x (fromFloat (m.paddle - 35)), y "288", width "70", height "8", fill "#1293d8" ] []
        , text_ [ x "12", y "28", fill "white" ]
            [ text (fromInt m.score ++ (if m.playing then "" else " クリックで再開")) ]
        ]

main : Program () Model Msg
main =
    Browser.element
        { init = \_ -> ( start, Cmd.none )
        , update = \msg model -> ( update msg model, Cmd.none ), view = view
        , subscriptions = \m -> if m.playing then onAnimationFrameDelta Tick else Sub.none
        }
```

```sh
elm make src/Main.elm --output=game.html
```

`subscriptions` は「今どの通知がほしいか」を `Model` から決める関数です。開始や解除の命令は書きません。玉を落として `playing` が `False` になると `Sub.none` に変わり、毎フレームの通知は実行環境が止めます。タイマーの解除を忘れて裏で動き続ける、という間違いが起きません。

`onAnimationFrameDelta` は前のフレームからの経過ミリ秒を渡します。速さにそれを掛けているので、画面の更新が毎秒 60 回でも 120 回でも玉の速さは変わりません。

用意された関数のないイベントは `on` で受けます。ブラウザのイベントも外から来たデータなので、JSON と同じデコーダで `offsetX` を取り出します。

## ライブラリと組み合わせる

### elm-test で操作の順番をランダムに試す

> でたらめな順の操作を `update` に流し、状態が壊れる短い手順を見つける。

```sh
npm install -g elm-test
elm-test init          # elm-explorations/test を入れ、tests/ を作る
```

買い物かごの `src/Cart.elm` をテストします。`Remove` には間違いがあります。

```elm
module Cart exposing (Msg(..), update)

import Dict exposing (Dict)


type Msg = Add String | Remove String | Clear


update : Msg -> Dict String Int -> Dict String Int
update msg cart =
    case msg of
        Add item -> Dict.update item (\n -> Just (Maybe.withDefault 0 n + 1)) cart
        Remove item -> Dict.update item (\n -> Just (Maybe.withDefault 0 n - 1)) cart
        Clear -> Dict.empty
```

テストは `tests/CartTest.elm` に書きます。1 行目は `module` にします。上に `--` のコメントを置くと、elm-test 0.19.3 はテストを見つけられません。

```elm
module CartTest exposing (suite)

import Cart exposing (Msg(..))
import Dict
import Expect
import Fuzz exposing (Fuzzer)
import Test exposing (Test, fuzz)


msg : Fuzzer Msg
msg =
    let
        item = Fuzz.oneOfValues [ "pen", "ink", "book" ]
    in
    Fuzz.oneOf [ Fuzz.map Add item, Fuzz.map Remove item, Fuzz.constant Clear ]


suite : Test
suite =
    fuzz (Fuzz.list msg) "どう操作しても、個数は 1 以上" <|
        \msgs ->
            List.foldl Cart.update Dict.empty msgs
                |> Dict.filter (\_ n -> n < 1)
                |> Expect.equal Dict.empty
```

```sh
elm-test
```

```text
✗ どう操作しても、個数は 1 以上

Given [Remove "pen"]

                   ▼▼▼▼▼▼▼▼▼▼
    Dict.fromList [("pen",-1)]
    ╷
    │ Expect.equal
    ╵
    Dict.fromList []
```

`fuzz` は 100 通りの操作の列を作って試し、失敗すると、同じ失敗になるまま列を短くして見せます。`Remove` を `Dict.update item (Maybe.andThen (\n -> if n > 1 then Just (n - 1) else Nothing)) cart` に直すと通ります。

`update` は、メッセージと状態を受け取って次の状態を返すだけの関数です。そのため `List.foldl update 初期状態 操作の列` で、ブラウザを開かずにアプリの操作を再現できます。`Cmd` を返す `update` は通信を実際には行わないので、`Tuple.first` で状態だけを取り出せば同じように試せます。クリックしてから画面に出るまでを通して確かめるときは、[Playwright](/entries/playwright/) などでブラウザを動かします。

### Chart.js をカスタム要素で使う

> JavaScript のグラフ部品を、Elm の `view` から普通のタグとして呼び出す。

[Vite](/entries/vite/) 8 と [Chart.js](/entries/chartjs/) 4 を使います。

```sh
npm init -y
npm install -D vite vite-plugin-elm elm
npm install chart.js
npx elm init
npx elm install elm/json
```

`vite.config.mjs` でプラグインを足し、`index.html` に `<div id="app"></div>` と `<script type="module" src="/main.js"></script>` を書きます。

```js
// vite.config.mjs
import { defineConfig } from "vite";
import elm from "vite-plugin-elm";

export default defineConfig({ plugins: [elm()] });
```

```js
// main.js
import Chart from "chart.js/auto";
import { Elm } from "./src/Main.elm";

customElements.define("bar-chart", class extends HTMLElement {
  set counts(data) {                          // Elm の property "counts" がここに届く
    this.data = { labels: ["東京", "大阪", "福岡"], datasets: [{ label: "件数", data }] };
    if (this.chart) { this.chart.data = this.data; this.chart.update(); }
  }
  connectedCallback() {
    const pick = (event, [bar]) =>
      bar && this.dispatchEvent(new CustomEvent("pick", { detail: bar.index }));
    const canvas = this.appendChild(document.createElement("canvas"));
    this.chart = new Chart(canvas, { type: "bar", data: this.data, options: { onClick: pick } });
  }
  disconnectedCallback() { this.chart.destroy(); }
});

Elm.Main.init({ node: document.getElementById("app") });
```

`src/Main.elm` では、`node` で好きな名前のタグを作ります。

```elm
module Main exposing (main)

import Browser
import Html exposing (Html, div, node, text)
import Html.Attributes exposing (property)
import Html.Events exposing (on)
import Json.Decode as D
import Json.Encode as E


barChart : List Int -> (Int -> msg) -> Html msg
barChart counts toMsg =
    node "bar-chart"
        [ property "counts" (E.list E.int counts)
        , on "pick" (D.map toMsg (D.field "detail" D.int))
        ]
        []


update : Int -> List Int -> List Int
update picked =
    List.indexedMap (\i n -> if i == picked then n + 1 else n)


view : List Int -> Html Int
view counts =
    div [] [ barChart counts identity, text ("合計 " ++ String.fromInt (List.sum counts)) ]


main : Program () (List Int) Int
main =
    Browser.sandbox { init = [ 3, 5, 2 ], update = update, view = view }
```

`npx vite` で開くと「合計 10」と出て、大阪の棒を押すと棒が伸びて「合計 11」になります。

Elm から JavaScript の関数は直接呼べません。カスタム要素は、ブラウザが標準で持つ「自作のタグを登録する」仕組みです。Elm から見ると `button` と同じただのタグなので、値は `property` で渡し、出来事は `on` で受け取れます。`Model` が変わると、Elm が `counts` に新しい値を入れ、グラフも追いつきます。要素が画面から消えれば `disconnectedCallback` が呼ばれます。

ポートで同じことをすると、`<canvas>` が画面に現れるのを待つ処理や、消えたときの片付けを JavaScript 側で書くことになります。画面に置く部品はカスタム要素、`localStorage` や WebSocket のように場所を持たないものはポート、と分けます。

JavaScript の側は Elm の型検査の外です。`detail` に文字列を入れるとデコーダが失敗し、エラーも出ずにクリックが無視されます。
