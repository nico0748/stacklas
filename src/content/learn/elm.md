---
intro: Elm の基本文法を、手を動かしながら上から順に読めるようにまとめています。前半の文法のコードは elm repl に貼るとそのまま結果を確かめられ、後半のアプリのコードは src/Main.elm に保存して elm reactor や elm make で動かせます。
requires: Elm 0.19.1 以降（0.19.2・0.19.3 は言語の変更がないため同じコードが動く）。elm repl には Node.js が必要
playground: https://elm-lang.org/try
resources:
  - { label: An Introduction to Elm（公式ガイド）, url: https://guide.elm-lang.org/ }
  - { label: Elm パッケージ（標準ライブラリのリファレンス）, url: https://package.elm-lang.org/ }
  - { label: elm/core のドキュメント, url: https://package.elm-lang.org/packages/elm/core/latest/ }
  - { label: Ellie（ブラウザで動かせるエディター）, url: https://ellie-app.com/ }
---

### はじめの一歩

プロジェクトを作り、`src/Main.elm` を書いて表示します。Elm のプログラムは「画面に何を表示するか」を返す関数として書きます。

```sh
mkdir hello && cd hello
elm init                 # elm.json と src/ を作る
elm reactor              # http://localhost:8000 で src/Main.elm を開く
elm repl                 # 対話環境（:exit で終了）
```

```elm
module Main exposing (main)

import Html exposing (text)


main =
    text "Hello, World!"
```

ファイルの先頭で `module 名前 exposing (公開するもの)` を宣言し、`import` でほかのモジュールを読み込みます。インデントでブロックを表し、書式は `elm-format` で整えるのが一般的です。

### 値と基本の型

Elm の値はすべて不変です。整数（`Int`）と小数（`Float`）は別の型で、変換は明示的に行います。ここからしばらくのコードは `elm repl` に 1 行ずつ（複数行の定義はまとめて）貼ると結果を確かめられます。

```elm
count = 3
price = 1.5
title = "Stacklas"
ok = True

toFloat count * price          -- 4.5（Int を Float に変換してから掛ける）
7 // 2                         -- 3（整数の割り算）
7 / 2                          -- 3.5（小数の割り算）
modBy 2 7                      -- 1（余り）
2 ^ 10                         -- 1024
round 2.6                      -- 3
3 /= 4                         -- True（「等しくない」は /=）
not ok || count > 2            -- True
'A'                            -- 'A'（Char は 1 文字）
```

REPL では結果の後ろに型も表示されます（`4.5 : Float` など）。複数行の定義は、最後に空行を入力すると確定します。`3` のように型がまだ決まっていない数は `number` と表示されます。

### 文字列

文字列の連結は `++` です。数値を文字列にするには `String.fromInt` を使い、自動では変換されません。

```elm
lang = "elm"

String.toUpper lang ++ " は " ++ String.fromInt (String.length lang) ++ " 文字"  -- "ELM は 3 文字"
String.split "," "a,b,c"                -- ["a","b","c"]
String.join "-" [ "x", "y", "z" ]       -- "x-y-z"
String.contains "l" lang                -- True
String.replace "e" "E" lang             -- "Elm"
String.slice 1 3 "elmish"               -- "lm"
String.trim "  hi  "                    -- "hi"
String.toInt "42"                       -- Just 42
String.toInt "abc"                      -- Nothing
String.fromFloat 3.14                   -- "3.14"
String.length "日本語"                  -- 3
```

`String.toInt` は失敗するかもしれないので、結果が `Just 値` か `Nothing` の `Maybe` 型で返ります（後の節で扱います）。

### 関数とパイプ

関数は「名前 引数 = 式」で定義し、呼び出しも `add 1 2` と書きます。型注釈は関数の上の行に書きます。引数の一部だけを渡すと、残りを待つ関数になります（部分適用）。

```elm
add : Int -> Int -> Int
add x y =
    x + y

add 1 2                        -- 3
add10 = add 10                 -- 部分適用
add10 5                        -- 15
(\x -> x * 2) 21               -- 42（無名関数）

"  Elm is FUN  " |> String.trim |> String.toLower |> String.words  -- ["elm","is","fun"]
String.length <| String.repeat 3 "ab"   -- 6（<| は右側を先に計算）
(String.toUpper >> String.reverse) "elm"  -- "MLE"（>> で関数を合成）
```

`|>` は左の値を右の関数の**最後の引数**として渡します。Elm の標準ライブラリは、操作対象のデータを最後の引数に置くように作られているので、パイプでつなぎやすくなっています。

### if と case

条件分岐は `if` 式と `case` 式です。どちらも値を返す**式**で、`if` には必ず `else` が要ります。`case` は場合分けに漏れがあるとコンパイルエラーになります。

```elm
grade score =
    if score >= 80 then
        "A"
    else if score >= 60 then
        "B"
    else
        "C"

grade 72                       -- "B"

describe list =
    case list of
        [] -> "空"
        [ x ] -> "1 つだけ: " ++ String.fromInt x
        x :: rest -> "先頭 " ++ String.fromInt x ++ "、残り " ++ String.fromInt (List.length rest) ++ " 個"

describe [ 1, 2, 3 ]           -- "先頭 1、残り 2 個"

area shape =
    let
        pi_ = 3.14
    in
    case shape of
        ( "circle", r ) -> pi_ * r * r
        ( _, side ) -> side * side

area ( "circle", 1 )           -- 3.14
```

`let ... in` は、その式の中だけで使う名前を定義します。ループ構文はなく、繰り返しは `List` の関数か再帰で書きます。

### リスト

リストは同じ型の値の並びで、`[ 1, 2, 3 ]` のように書きます。処理は `List` モジュールの関数で行います。

```elm
nums = [ 5, 3, 8, 1, 4 ]

List.map (\x -> x * 10) nums           -- [50,30,80,10,40]
List.filter (\x -> x > 3) nums         -- [5,8,4]
List.foldl (+) 0 nums                  -- 21
List.sum nums                          -- 21
List.sort nums                         -- [1,3,4,5,8]
List.reverse (List.sort nums)          -- [8,5,4,3,1]
List.take 2 nums                       -- [5,3]
0 :: nums                              -- [0,5,3,8,1,4]
List.range 1 5                         -- [1,2,3,4,5]
List.member 8 nums                     -- True
List.head nums                         -- Just 5
List.head []                           -- Nothing
List.indexedMap Tuple.pair [ "a", "b" ]  -- [(0,"a"),(1,"b")]
List.sortBy String.length [ "ccc", "a", "bb" ]  -- ["a","bb","ccc"]
```

`List.head` が `Maybe` を返すように、空のリストでも実行時エラーにならないよう設計されています。

### レコードとタプル

**レコード**は名前付きのフィールドを持つ値です。フィールドは `.name` で取り出し、`{ user | age = 21 }` で一部を変えた新しいレコードを作ります。

```elm
ann = { name = "Ann", age = 20, admin = False }

ann.name                               -- "Ann"
.age ann                               -- 20（.age はフィールドを取り出す関数）
{ ann | admin = True }                 -- { admin = True, age = 20, name = "Ann" }
ann.admin                              -- False（元の値は変わらない）
List.map .name [ ann, { ann | name = "Bob" } ]  -- ["Ann","Bob"]

type alias User =
    { name : String
    , age : Int
    }

User "Cid" 30                          -- { age = 30, name = "Cid" }（型の別名がコンストラクタになる）

point = ( 10, 20 )                     -- タプル（要素は 3 つまで）
Tuple.first point                      -- 10
Tuple.mapSecond (\y -> y * 2) point    -- (10,40)
```

`type alias` は型に別名を付ける宣言です。レコードの型に名前を付けると、同じ名前の関数でレコードを作れます。

### カスタム型

`type` で独自の型を定義します。`|` で複数の形（バリアント）を並べ、`case` で形ごとに処理を分けます。「状態」を正確に表せるのが Elm の大きな強みです。

```elm
type Shape
    = Rect Float Float
    | Circle Float

shapeArea shape =
    case shape of
        Rect w h -> w * h
        Circle r -> 3.14 * r * r

List.map shapeArea [ Rect 3 4, Circle 1 ]   -- [12,3.14]

type RemoteData
    = Loading
    | Failure String
    | Success (List String)

viewStatus data =
    case data of
        Loading -> "読み込み中…"
        Failure err -> "エラー: " ++ err
        Success items -> String.fromInt (List.length items) ++ " 件"

viewStatus (Success [ "a", "b" ])           -- "2 件"
viewStatus (Failure "timeout")              -- "エラー: timeout"
```

「読み込み中なのにデータもある」のようなありえない組み合わせを、型の段階で表現できなくするのがコツです。

### Maybe と Result

`null` や例外はありません。「無いかもしれない値」は `Maybe`、「失敗するかもしれない処理」は `Result` で表し、使う側に必ず両方の場合を処理させます。

```elm
parseAge text =
    case String.toInt text of
        Nothing -> Err ("数値ではありません: " ++ text)
        Just age -> if age < 0 then Err "負の年齢です" else Ok age

checkAdult age =
    if age >= 18 then Ok age else Err "18 歳未満です"

parseAge "20" |> Result.andThen checkAdult   -- Ok 20
parseAge "abc" |> Result.andThen checkAdult  -- Err ("数値ではありません: abc")
parseAge "15" |> Result.andThen checkAdult   -- Err ("18 歳未満です")
Result.withDefault 0 (parseAge "x")          -- 0

Maybe.withDefault 0 (String.toInt "x")       -- 0
Maybe.map (\n -> n + 1) (String.toInt "41")  -- Just 42
List.filterMap String.toInt [ "1", "x", "3" ]  -- [1,3]
```

### The Elm Architecture

Elm のアプリは **Model（状態）・update（状態の更新）・view（表示）** の 3 つで組み立てます。ボタンが押されるとメッセージ（`Msg`）が `update` に届き、新しい `Model` から `view` が画面を作り直します。この形は The Elm Architecture と呼ばれ、Redux などにも影響を与えました。

```elm
module Main exposing (main)

import Browser
import Html exposing (Html, button, div, text)
import Html.Events exposing (onClick)


type alias Model =
    { count : Int }


init : Model
init =
    { count = 0 }


type Msg
    = Increment
    | Decrement
    | Reset


update : Msg -> Model -> Model
update msg model =
    case msg of
        Increment ->
            { model | count = model.count + 1 }

        Decrement ->
            { model | count = model.count - 1 }

        Reset ->
            init


view : Model -> Html Msg
view model =
    div []
        [ button [ onClick Decrement ] [ text "-" ]
        , text (" " ++ String.fromInt model.count ++ " ")
        , button [ onClick Increment ] [ text "+" ]
        , button [ onClick Reset ] [ text "リセット" ]
        ]


main : Program () Model Msg
main =
    Browser.sandbox { init = init, update = update, view = view }
```

`view` は HTML を直接書き換えず、「こう表示してほしい」という値を返すだけです。差分の反映は Elm のランタイムが行います。

### フォームと入力

入力欄の値も、メッセージを通して `Model` に反映します。`onInput` は入力された文字列をメッセージに包んで届けます。

```elm
module Main exposing (main)

import Browser
import Html exposing (Html, div, input, p, text)
import Html.Attributes exposing (placeholder, value)
import Html.Events exposing (onInput)


type alias Model =
    { name : String }


type Msg
    = ChangeName String


update : Msg -> Model -> Model
update (ChangeName newName) model =
    { model | name = newName }


view : Model -> Html Msg
view model =
    div []
        [ input [ placeholder "名前", value model.name, onInput ChangeName ] []
        , p [] [ text (greeting model.name) ]
        ]


greeting : String -> String
greeting name =
    if String.isEmpty name then
        "名前を入力してください"

    else
        "こんにちは、" ++ name ++ " さん（" ++ String.fromInt (String.length name) ++ " 文字）"


main : Program () Model Msg
main =
    Browser.sandbox { init = { name = "" }, update = update, view = view }
```

### HTTP と JSON デコーダ

外部とのやり取り（HTTP など）は、`update` から**コマンド**（`Cmd`）を返して Elm のランタイムに頼みます。届いた JSON は**デコーダ**で型付きの値に変換し、形が合わなければ `Err` として扱われます。`elm install elm/http` と `elm install elm/json` が必要です。

```elm
module Main exposing (main)

import Browser
import Html exposing (Html, li, text, ul)
import Http
import Json.Decode as D


type alias Repo =
    { name : String
    , stars : Int
    }


repoDecoder : D.Decoder Repo
repoDecoder =
    D.map2 Repo
        (D.field "name" D.string)
        (D.field "stargazers_count" D.int)


type Model
    = Loading
    | Failure String
    | Success (List Repo)


type Msg
    = GotRepos (Result Http.Error (List Repo))


init : () -> ( Model, Cmd Msg )
init _ =
    ( Loading
    , Http.get
        { url = "https://api.github.com/orgs/elm/repos"
        , expect = Http.expectJson GotRepos (D.list repoDecoder)
        }
    )


update : Msg -> Model -> ( Model, Cmd Msg )
update msg _ =
    case msg of
        GotRepos (Ok repos) ->
            ( Success repos, Cmd.none )

        GotRepos (Err _) ->
            ( Failure "読み込みに失敗しました", Cmd.none )


view : Model -> Html Msg
view model =
    case model of
        Loading ->
            text "読み込み中…"

        Failure err ->
            text err

        Success repos ->
            ul [] (List.map (\r -> li [] [ text (r.name ++ " ★" ++ String.fromInt r.stars) ]) repos)


main : Program () Model Msg
main =
    Browser.element
        { init = init
        , update = update
        , view = view
        , subscriptions = \_ -> Sub.none
        }
```

デコーダだけなら REPL でも試せます。

```elm
import Json.Decode as D

D.decodeString (D.field "name" D.string) """{"name": "elm"}"""   -- Ok "elm"
D.decodeString (D.list D.int) "[1, 2, 3]"                          -- Ok [1,2,3]
```

### ポートで JavaScript と連携する

`localStorage` のように Elm から直接触れないブラウザの機能は、**ポート**を通して JavaScript 側に頼みます。モジュールの宣言を `port module` にして、送信用と受信用のポートを定義します。

```elm
port module Main exposing (main)

import Browser
import Html exposing (Html, button, div, text)
import Html.Events exposing (onClick)


port saveNote : String -> Cmd msg          -- Elm → JavaScript


port noteLoaded : (String -> msg) -> Sub msg  -- JavaScript → Elm


type Msg
    = Save
    | Loaded String


update : Msg -> String -> ( String, Cmd Msg )
update msg note =
    case msg of
        Save ->
            ( note, saveNote "Elm から保存" )

        Loaded text ->
            ( text, Cmd.none )


view : String -> Html Msg
view note =
    div [] [ text note, button [ onClick Save ] [ text "保存" ] ]


main : Program () String Msg
main =
    Browser.element
        { init = \_ -> ( "", Cmd.none )
        , update = update
        , view = view
        , subscriptions = \_ -> noteLoaded Loaded
        }
```

```javascript
// elm make src/Main.elm --output=main.js でビルドし、HTML から読み込む
const app = Elm.Main.init({ node: document.getElementById("app") });

app.ports.saveNote.subscribe((text) => {
  localStorage.setItem("note", text);
  app.ports.noteLoaded.send(text);   // 結果を Elm に送り返す
});
```

### モジュール

ファイル 1 つが 1 つのモジュールで、`src/Shop/Cart.elm` は `Shop.Cart` になります。`exposing` に書いたものだけが外から使えます。

```elm
module Shop.Cart exposing (Cart, add, empty, total)

-- Cart(..) ではなく Cart とだけ書くと、型は公開しても中身は隠せる


type Cart
    = Cart (List Int)


empty : Cart
empty =
    Cart []


add : Int -> Cart -> Cart
add price (Cart items) =
    Cart (price :: items)


total : Cart -> Int
total (Cart items) =
    withTax (List.sum items)


withTax : Int -> Int
withTax price =
    price * 110 // 100
```

```elm
import Shop.Cart as Cart

Cart.empty |> Cart.add 1000 |> Cart.add 500 |> Cart.total   -- 1650
```

外部のパッケージは `elm install 作者/パッケージ名` で追加します。コマンドの一覧はこのページのチートシートを参照してください。

### よく使う標準ライブラリ

`elm/core` に含まれる `Dict`（キーと値）・`Set`（集合）・`Array`（添字で高速に読める配列）をよく使います。

```elm
import Dict
import Set
import Array

ages = Dict.fromList [ ( "Ann", 20 ), ( "Bob", 30 ) ]

Dict.get "Bob" ages                           -- Just 30
Dict.get "Dan" ages                           -- Nothing
Dict.insert "Cid" 40 ages |> Dict.keys        -- ["Ann","Bob","Cid"]（キーの順に並ぶ）
Dict.update "Ann" (Maybe.map (\a -> a + 1)) ages |> Dict.toList  -- [("Ann",21),("Bob",30)]

Set.fromList [ 3, 1, 3, 2 ] |> Set.toList     -- [1,2,3]
Array.fromList [ 10, 20, 30 ] |> Array.get 1  -- Just 20
String.toList "abc"                           -- ['a','b','c']
Char.toCode 'A'                               -- 65
```

時刻や乱数のように実行するたびに結果が変わるものは、HTTP と同じくコマンド（`Time.now`、`Random.generate`）として扱います。

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を返す関数 `topWords : Int -> String -> List ( String, Int )` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```elm
import Dict

topWords n text =
    text
        |> String.toLower
        |> String.map (\c -> if Char.isAlpha c || c == '\'' then c else ' ')
        |> String.words
        |> List.foldl (\w acc -> Dict.update w (\c -> Just (Maybe.withDefault 0 c + 1)) acc) Dict.empty
        |> Dict.toList
        |> List.sortBy (\( w, c ) -> ( negate c, w ))
        |> List.take n

topWords 3 "The cat and the hat. The END and the start"  -- [("the",4),("and",2),("cat",1)]
```

</details>
