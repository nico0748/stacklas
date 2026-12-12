---
intro: Haskell の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは main を含む完全なプログラムなので、Main.hs に貼って runghc で実行できます。
requires: GHC 9.4 以降（GHCup で入れる推奨版で動きます。最新の LTS は 9.14 系）
playground: https://play.haskell.org/
resources:
  - { label: Haskell 公式ドキュメント（入門・リファレンスへのリンク集）, url: https://www.haskell.org/documentation/ }
  - { label: GHCup（ツールチェーンの導入）, url: https://www.haskell.org/ghcup/ }
  - { label: Hoogle（関数を名前や型で検索）, url: https://hoogle.haskell.org/ }
  - { label: Learn You a Haskell for Great Good!, url: https://learnyouahaskell.github.io/ }
---

### はじめの一歩

`Main.hs` を作って実行します。`main` が実行の入口で、画面への出力のような副作用は `IO` という型の中で行います。

```haskell
main :: IO ()
main = do
  putStrLn "Hello, World!"
  let name = "Haskeller"
  putStrLn ("こんにちは、" ++ name ++ " さん")
  print (1 + 2)   -- print は値を show した文字列を表示する
```

```sh
runghc Main.hs    # コンパイルせずに実行
ghc Main.hs       # 実行ファイル Main を作る
ghci              # 対話環境（:t 式 で型を表示、:q で終了）
```

インデント（字下げ）でブロックを表します。`--` から行末まではコメントです。`main :: IO ()` は「`main` は `IO ()` 型である」という**型シグネチャ**で、省略しても推論されますが、トップレベルの定義には書くのが慣習です。

### 値と基本の型

Haskell の値はすべて不変で、一度付けた名前の値は変わりません。型は推論されますが、`::` で明示もできます。

```haskell
main :: IO ()
main = do
  let count = 3 :: Int        -- 固定長の整数
      big = 2 ^ 100 :: Integer  -- 桁数の上限がない整数
      price = 1.5 :: Double
      ok = True               -- Bool
      initial = 'H'           -- Char（1 文字）
  print (count, price, ok, initial)          -- (3,1.5,True,'H')
  print big                                  -- 1267650600228229401496703205376
  print (7 `div` 2, 7 `mod` 2, 7 / 2)        -- (3,1,3.5)
  print (fromIntegral count * price)         -- 4.5（整数→小数は明示的に変換）
  print (round 2.6 :: Int, truncate 2.6 :: Int)  -- (3,2)
  print (read "42" + 1 :: Int)               -- 43
  print (count == 3 && not ok)               -- False
  print (3 /= 4)                             -- True（「等しくない」は /=）
```

関数名をバッククォートで囲むと `` 7 `div` 2 `` のように中置で書けます。型の異なる数どうしは自動では計算できないので、`fromIntegral` などで変換します。

### 文字列

`String` は文字（`Char`）のリストです。連結は `++` で、値を文字列にするには `show` を使います。実用のプログラムでは高速な `Data.Text` を使うことが多いです。

```haskell
import Data.Char (toUpper, isDigit)
import Data.List (intercalate, isInfixOf, isPrefixOf)

main :: IO ()
main = do
  let lang = "haskell"
  putStrLn (map toUpper lang ++ " は " ++ show (length lang) ++ " 文字")  -- HASKELL は 7 文字
  print (words "a b  c")                        -- ["a","b","c"]
  putStrLn (unwords ["x", "y", "z"])            -- x y z
  putStrLn (intercalate "-" ["x", "y", "z"])    -- x-y-z
  print ("ask" `isInfixOf` lang, "has" `isPrefixOf` lang)  -- (True,True)
  print (take 3 lang, drop 4 lang, reverse lang)  -- ("has","ell","lleksah")
  print (filter isDigit "a1b22c3")              -- "1223"
  print (lines "1 行目\n2 行目" == ["1 行目", "2 行目"])  -- True
  putStrLn (show 3.14 ++ "!")                   -- 3.14!
```

`print` に日本語を含む文字列を渡すと、`show` によってエスケープされた形（`"\26085..."`）で表示されます。日本語をそのまま出すときは `putStrLn` を使います。

### 関数と型シグネチャ

関数は「名前 引数 = 式」で定義します。呼び出しも括弧やカンマを使わず `add 1 2` と書きます。引数を一部だけ渡すと、残りの引数を待つ新しい関数になります（**部分適用**）。

```haskell
add :: Int -> Int -> Int        -- Int を 2 つ受け取って Int を返す
add x y = x + y

square :: Int -> Int
square x = x * x

bmi :: Double -> Double -> String
bmi weight height
  | value < 18.5 = "低体重"      -- ガード: 上から順に条件を調べる
  | value < 25 = "普通"
  | otherwise = "肥満"
  where
    value = weight / height ^ 2  -- where で補助的な定義を書く

main :: IO ()
main = do
  print (add 1 2)               -- 3
  let add10 = add 10            -- 部分適用
  print (add10 5)               -- 15
  print (map (* 2) [1, 2, 3])   -- [2,4,6]（演算子の部分適用「セクション」）
  print ((\x -> x + 1) 41)      -- 42（ラムダ式）
  print ((square . add 1) 4)    -- 25（. で関数を合成: add 1 してから square）
  print (square $ add 1 4)      -- 25（$ で右側を先に計算。括弧の代わり）
  putStrLn (bmi 60 1.7)         -- 普通
```

`Int -> Int -> Int` は「`Int` を受け取って『`Int` を受け取って `Int` を返す関数』を返す」という意味で、どの関数も実は引数を 1 つずつ受け取っています。

### パターンマッチと条件分岐

関数の定義を引数の形ごとに分けて書けます。`case` 式や `if` 式もあり、どれも値を返す**式**です（`if` には必ず `else` が要ります）。

```haskell
factorial :: Integer -> Integer
factorial 0 = 1
factorial n = n * factorial (n - 1)

describe :: [Int] -> String
describe [] = "空"
describe [x] = "1 つだけ: " ++ show x
describe (x : rest) = "先頭 " ++ show x ++ "、残り " ++ show (length rest) ++ " 個"

classify :: Int -> String
classify n = case compare n 0 of
  LT -> "負の数"
  EQ -> "ゼロ"
  GT -> if even n then "正の偶数" else "正の奇数"

main :: IO ()
main = do
  print (factorial 20)          -- 2432902008176640000
  putStrLn (describe [])        -- 空
  putStrLn (describe [1, 2, 3]) -- 先頭 1、残り 2 個
  putStrLn (classify (-5))      -- 負の数
  putStrLn (classify 8)         -- 正の偶数
  let (q, r) = 17 `divMod` 5    -- タプルを分解
  print (q, r)                  -- (3,2)
```

`(x : rest)` の `:` はリストの先頭に要素を付ける演算子で、パターンでは「先頭と残り」に分ける意味になります。ループ構文はなく、繰り返しは再帰か高階関数で書きます。

### リストと高階関数

リストは同じ型の値の並びです。`map`・`filter`・`foldr` などの高階関数と、**リスト内包表記**で処理します。

```haskell
import Data.List (sort, sortOn, nub)

main :: IO ()
main = do
  let nums = [5, 3, 8, 1, 4] :: [Int]
  print (map (* 10) nums)                -- [50,30,80,10,40]
  print (filter (> 3) nums)              -- [5,8,4]
  print (foldr (+) 0 nums, sum nums)     -- (21,21)
  print (sort nums, maximum nums)        -- ([1,3,4,5,8],8)
  print (take 2 nums, nums !! 2)         -- ([5,3],8)（!! で添字アクセス）
  print (0 : nums)                       -- [0,5,3,8,1,4]
  print ([1 .. 5], [2, 4 .. 10])         -- ([1,2,3,4,5],[2,4,6,8,10])
  print (zip "ab" [1 :: Int ..])         -- [('a',1),('b',2)]
  print (nub [1, 1, 2, 3, 3 :: Int])     -- [1,2,3]
  print (sortOn negate nums)             -- [8,5,4,3,1]（大きい順）
  print (any even nums, all (> 0) nums)  -- (True,True)

  print [x * x | x <- [1 .. 6 :: Int], even x]           -- [4,16,36]（内包表記）
  print [(x, y) | x <- [1, 2 :: Int], y <- "ab"]         -- [(1,'a'),(1,'b'),(2,'a'),(2,'b')]
```

### 遅延評価と無限リスト

Haskell の式は、値が本当に必要になるまで計算されません（**遅延評価**）。そのため無限に続くリストも定義でき、必要な分だけ取り出せます。

```haskell
fibs :: [Integer]
fibs = 0 : 1 : zipWith (+) fibs (tail fibs)   -- 自分自身を使って定義

primes :: [Int]
primes = sieve [2 ..]
  where
    sieve (p : xs) = p : sieve [x | x <- xs, x `mod` p /= 0]
    sieve [] = []

main :: IO ()
main = do
  print (take 10 fibs)                          -- [0,1,1,2,3,5,8,13,21,34]
  print (take 8 primes)                         -- [2,3,5,7,11,13,17,19]
  print (takeWhile (< 100) (map (^ 2) [1 ..]))  -- [1,4,9,16,25,36,49,64,81]
  print (until (> 1000) (* 2) 1)                -- 1024（条件を満たすまで繰り返し適用）
  let unused = error "使われないので評価されない" :: Int
  print (fst (42 :: Int, unused))               -- 42
```

遅延評価は便利な反面、大きな計算を溜め込んでメモリを使いすぎることがあります。合計を取るような処理では `Data.List` の `foldl'` のような正格版を使います。

### 代数的データ型とレコード

`data` で独自の型を定義します。`|` で複数の形（コンストラクタ）を並べられ、パターンマッチで形ごとに処理します。`deriving` を付けると、表示や比較の機能が自動で用意されます。

```haskell
data Shape
  = Rect Double Double
  | Circle Double
  deriving (Show, Eq)

area :: Shape -> Double
area (Rect w h) = w * h
area (Circle r) = pi * r * r

data User = User         -- レコード構文: フィールドに名前を付ける
  { name :: String
  , age :: Int
  , admin :: Bool
  }
  deriving (Show)

data Color = Red | Green | Blue
  deriving (Show, Eq, Ord, Enum, Bounded)

main :: IO ()
main = do
  print (map area [Rect 3 4, Circle 1])        -- [12.0,3.141592653589793]
  print (Rect 1 2 == Rect 1 2)                 -- True
  let ann = User {name = "Ann", age = 20, admin = False}
  putStrLn (name ann)                          -- Ann（フィールド名が取り出す関数になる）
  print ann {admin = True}                     -- User {name = "Ann", age = 20, admin = True}
  print [minBound .. maxBound :: Color]        -- [Red,Green,Blue]
  print (succ Red, Red < Blue)                 -- (Green,True)
```

`newtype` は中身が 1 つだけの型を、実行時のコストなしに別の型として区別するために使います（例: `newtype UserId = UserId Int`）。

### 型クラス

**型クラス**は「その型で使える操作の集まり」です。`Show`（文字列にできる）、`Eq`（比較できる）、`Ord`（大小を比べられる）などがあり、`instance` で自分の型を対応させます。

```haskell
class Describable a where
  describe :: a -> String
  describe _ = "説明なし"        -- 既定の実装

data Dog = Dog
data Cat = Cat

instance Describable Dog where
  describe Dog = "ワン"

instance Describable Cat         -- 既定の実装をそのまま使う

instance Describable Bool where
  describe True = "はい"
  describe False = "いいえ"

newtype Money = Money Int

instance Show Money where        -- 表示方法を自分で決める
  show (Money n) = show n ++ " 円"

largest :: Ord a => [a] -> a     -- Ord を満たす型なら何でもよい
largest = maximum

main :: IO ()
main = do
  putStrLn (describe Dog)        -- ワン
  putStrLn (describe Cat)        -- 説明なし
  putStrLn (describe True)       -- はい
  print (Money 1200)             -- 1200 円
  print (largest [3, 9, 2 :: Int], largest "hello")  -- (9,'o')
```

`Ord a =>` の部分は**型クラス制約**で、「`a` は `Ord` のインスタンスでなければならない」ことを表します。

### Maybe と Either

`null` や例外の代わりに、「値が無いかもしれない」ことは `Maybe`、「失敗するかもしれない」ことは `Either` で型として表します。

```haskell
import Text.Read (readMaybe)
import Data.Maybe (fromMaybe)

safeDiv :: Int -> Int -> Maybe Int
safeDiv _ 0 = Nothing
safeDiv a b = Just (a `div` b)

parseAge :: String -> Either String Int
parseAge text = case readMaybe text of
  Nothing -> Left ("数値ではありません: " ++ text)
  Just age
    | age < 0 -> Left "負の年齢です"
    | otherwise -> Right age

main :: IO ()
main = do
  print (safeDiv 10 2, safeDiv 1 0)          -- (Just 5,Nothing)
  print (fromMaybe 0 (safeDiv 1 0))          -- 0（Nothing のときの既定値）
  print (lookup "b" [("a", 1), ("b", 2 :: Int)])  -- Just 2
  print (readMaybe "42" :: Maybe Int)        -- Just 42
  print (parseAge "20")                      -- Right 20
  either putStrLn print (parseAge "abc")     -- 数値ではありません: abc
  case safeDiv 7 0 of
    Just v -> print v
    Nothing -> putStrLn "0 では割れません"   -- 0 では割れません
```

`Left` にはエラーの情報、`Right` には成功した値（right = 正しい）を入れるのが慣習です。

### IO と do 記法

ファイルの読み書きや入力のような副作用のある処理は `IO` 型の値として表し、`do` 記法で順番に並べます。`<-` は IO の処理を実行して結果を取り出します。

```haskell
import Control.Monad (forM_, when)
import System.IO (hFlush, stdout)

main :: IO ()
main = do
  putStr "名前は? "
  hFlush stdout                      -- 改行なしの出力をすぐ表示
  name <- getLine                    -- 1 行読み込む
  putStrLn ("こんにちは、" ++ name ++ " さん")

  forM_ [1 .. 3 :: Int] $ \i ->      -- リストの各要素で IO を実行
    putStrLn (show i ++ " 回目")

  when (length name > 5) $           -- 条件が真のときだけ実行
    putStrLn "長い名前ですね"

  writeFile "note.txt" "1 行目\n2 行目\n"
  contents <- readFile "note.txt"
  print (length (lines contents))    -- 2
```

純粋な関数（`IO` の付かない関数）からは副作用のある処理を呼べません。この区別が型で保証されるため、どこで入出力が起きるかがコードから読み取れます。

### Functor・Applicative・Monad

`Maybe`・`Either`・リスト・`IO` などの「文脈の付いた値」には、共通の操作があります。`fmap`（`<$>`）は中身に関数を適用し、`>>=` や `do` 記法は「失敗したらそこで止まる」処理をつなぎます。

```haskell
import Text.Read (readMaybe)

parsePositive :: String -> Maybe Int
parsePositive s = do
  n <- readMaybe s                 -- Nothing ならここで全体が Nothing
  if n > 0 then Just n else Nothing

addStrings :: String -> String -> Maybe Int
addStrings a b = (+) <$> parsePositive a <*> parsePositive b   -- Applicative スタイル

main :: IO ()
main = do
  print (fmap (+ 1) (Just 2))                 -- Just 3
  print ((* 2) <$> [1, 2, 3])                 -- [2,4,6]
  print (addStrings "3" "4")                  -- Just 7
  print (addStrings "3" "x")                  -- Nothing
  print (Just 5 >>= \n -> if n > 3 then Just (n * 10) else Nothing)  -- Just 50
  print (traverse parsePositive ["1", "2"])   -- Just [1,2]
  print (traverse parsePositive ["1", "-2"])  -- Nothing（1 つでも失敗すれば全体が失敗）
  print (do x <- [1, 2]; y <- "ab"; return (x, y))  -- [(1,'a'),(1,'b'),(2,'a'),(2,'b')]
```

### モジュールとパッケージ

ファイル 1 つが 1 つのモジュールです。`module 名前 (公開するもの) where` で公開範囲を決め、ほかのモジュールから `import` で読み込みます。

```haskell
-- src/Shop/Cart.hs
module Shop.Cart
  ( Cart            -- 型だけ公開し、コンストラクタは隠す
  , empty
  , addItem
  , total
  ) where

newtype Cart = Cart [Int]

empty :: Cart
empty = Cart []

addItem :: Int -> Cart -> Cart
addItem price (Cart items) = Cart (price : items)

total :: Cart -> Int
total (Cart items) = withTax (sum items)

withTax :: Int -> Int    -- 公開リストに無いのでモジュール内専用
withTax p = p * 110 `div` 100
```

```haskell
-- app/Main.hs
import qualified Shop.Cart as Cart   -- qualified で「Cart.関数名」として使う

main :: IO ()
main = do
  let cart = Cart.addItem 500 (Cart.addItem 1000 Cart.empty)
  print (Cart.total cart)             -- 1650
```

外部パッケージは Hackage で探し、cabal ファイルの `build-depends` に書きます。コマンドの一覧はこのページのチートシートを参照してください。

### よく使う標準ライブラリ

`base` に加えて、GHC に同梱される `containers`（`Data.Map` など）もよく使います。

```haskell
import qualified Data.Map.Strict as Map
import qualified Data.Set as Set
import Data.List (foldl', group, sort, sortBy)
import Data.Ord (comparing, Down (..))
import Data.IORef
import Text.Printf (printf)

main :: IO ()
main = do
  let ages = Map.fromList [("Ann", 20), ("Bob", 30 :: Int)]
      ages' = Map.insert "Cid" 40 ages
  print (Map.lookup "Bob" ages', Map.lookup "Dan" ages')   -- (Just 30,Nothing)
  print (Map.toList (Map.map (+ 1) ages))                  -- [("Ann",21),("Bob",31)]
  let counts = Map.fromListWith (+) [(w, 1 :: Int) | w <- words "a b a c a"]
  print counts                                             -- fromList [("a",3),("b",1),("c",1)]

  print (Set.toList (Set.fromList "mississippi"))          -- "imps"
  print [(c, length g) | g@(c : _) <- group (sort "banana")]      -- [('a',3),('b',1),('n',2)]
  print (sortBy (comparing Down) [3, 1, 2 :: Int])         -- [3,2,1]
  print (foldl' (+) 0 [1 .. 1000000 :: Int])              -- 500000500000（正格な畳み込み）

  printf "%.2f|%5d|%s\n" (3.14159 :: Double) (42 :: Int) "ok"  -- 3.14|   42|ok

  ref <- newIORef (0 :: Int)                               -- 書き換えられる参照（IO の中だけ）
  mapM_ (\n -> modifyIORef' ref (+ n)) [1 .. 10]
  readIORef ref >>= print                                  -- 55
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を返す関数 `topWords :: Int -> String -> [(String, Int)]` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```haskell
import Data.Char (isAlpha, toLower)
import Data.List (sortOn)
import qualified Data.Map.Strict as Map

topWords :: Int -> String -> [(String, Int)]
topWords n text =
  take n
    . sortOn (\(w, c) -> (negate c, w))       -- 回数の多い順、同数なら辞書順
    . Map.toList
    $ Map.fromListWith (+) [(w, 1) | w <- words cleaned]
  where
    cleaned = map (\c -> if isAlpha c || c == '\'' then toLower c else ' ') text

main :: IO ()
main = print (topWords 3 "The cat and the hat. The END and the start")
-- [("the",4),("and",2),("cat",1)]
```

</details>
