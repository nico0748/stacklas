---
can:
  - { text: 検索条件のような小さな言語を設計し、読み取って実行するコマンドを作れる, see: 条件式でログを絞り込むコマンド }
  - { text: 普通に書いた関数を、計算にも、数式の表示や微分にも使い回せる, see: 普通の関数を微分して方程式を解く }
  - { text: 守りたい条件を並べるだけで、勤務表のような組み合わせを探せる, see: 条件を並べて勤務表を組む }
  - { text: ロックを書かずに、複数の残高や在庫をまとめて矛盾なく書き換えられる, see: STM でロックなしに残高を動かす }
  - { text: Web API の形を型で 1 つ書き、サーバーの検査と呼び出し用の関数を両方得られる, see: servant で API の型を共有する }
checked: GHC 9.12.5 と cabal 3.18（Linux）で実行。ライブラリを使わない例は GHC 9.4.7 でも同じ結果。aeson 2.3、megaparsec 9.8、QuickCheck 2.19、servant 0.20
note: 先頭に cabal の指定がない例は、GHC 付属のパッケージだけで動きます。Main.hs に貼り、runghc Main.hs で実行します。cabal では default-language を GHC2021 にします。
---

## この言語ならではの書き方

### 自分で決める演算子と優先順位

> パスの連結や「無ければこのエラー」を、専用の記号にして式の中へ書く。

```haskell
import Data.Function (on, (&))
import Data.List (groupBy)

infixr 5 </>                         -- 右から結び付き、強さは 5（0〜9、大きいほど強い）
(</>) :: FilePath -> FilePath -> FilePath
a </> b = a ++ "/" ++ b

infix 1 <?                           -- ++ より弱いので、右側に式をそのまま書ける
(<?) :: Maybe a -> String -> Either String a
Just x <? _ = Right x
Nothing <? message = Left message

main :: IO ()
main = do
  let config = [("port", 80)] :: [(String, Int)]
  putStrLn ("src" </> "pages" </> "index" ++ ".md")     -- src/pages/index.md
  print (lookup "port" config <? "port" ++ " がない")    -- Right 80
  either putStrLn print (lookup "host" config <? "host" ++ " がない")  -- host がない

  let sizes = [120, 80, 300] :: [Int]
  print (sizes & filter (> 100) & map (`div` 10) & sum)  -- 42
  print (groupBy ((==) `on` (`div` 100)) [101, 150, 230, 299, 310 :: Int])
  -- [[101,150],[230,299],[310]]
  print (map (subtract 1) sizes)                         -- [119,79,299]
```

記号だけでできた名前は、2 つの引数の間に置く関数になります。`$` や `.` や `++` も構文ではなく、標準ライブラリで定義された関数です。`infixr` / `infixl` / `infix` は、右から、左から、続けて書けない、という結び付き方と強さを決めます。書かないと `infixl 9` になり、上の `<?` は `++` より先に結び付いて型エラーになります。知らない演算子に出会ったら、GHCi で `:info <$>` と打つと型と強さが出ます。

`&` は値を左から右へ流し、`` (==) `on` f `` は「両方に `f` を通してから比べる」という意味です。

`(- 1)` だけは「1 を引く関数」ではなく、負の数 `-1` と読まれます。そのため `map (- 1) sizes` はエラーになり、`subtract 1` を使います。独自の記号は読み手が検索しにくいので、同じ形が何度も並ぶ場所に絞ります。

### 実行前の処理を値として渡す IO

> やり直しや前後の記録を、構文ではなく普通の関数として作る。

```haskell
import Control.Monad (forM_)
import Data.IORef (modifyIORef', newIORef, readIORef)

retry :: Int -> IO Bool -> IO Bool          -- 処理そのものを引数で受け取る
retry n action = do
  ok <- action
  if ok || n <= 1 then pure ok else retry (n - 1) action

labeled :: String -> IO a -> IO a
labeled name action = do
  putStrLn ("開始 " ++ name)
  result <- action
  putStrLn ("終了 " ++ name)
  pure result

main :: IO ()
main = do
  calls <- newIORef (0 :: Int)
  let flaky = modifyIORef' calls (+ 1) >> fmap (>= 3) (readIORef calls)  -- 3 回目で成功する
      steps = [("test", retry 5 flaky), ("lint", pure True)]             -- まだ何も動かない
  forM_ (reverse steps) $ \(name, step) -> labeled name step >>= print
  -- 開始 lint → 終了 lint → True → 開始 test → 終了 test → True
  readIORef calls >>= print                    -- 3

  mapM_ (\n -> pure (print n)) [1, 2 :: Int]   -- 何も表示されない
  mapM_ (\n -> print n) [1, 2 :: Int]          -- 1 → 2
```

`IO Bool` は「実行すると `Bool` が得られる手順書」という値です。変数に入れても、リストに並べても、関数に渡しても動きません。`main` の `do` につながったものだけが、その順に実行されます。ほかの言語で `() => …` と包んで渡す処理を、Haskell では包まずに渡せます。`when` や `forM_` も構文ではなく、`retry` と同じただの関数です。

裏返しとして、つなぎ忘れた手順書は黙って捨てられます。`pure (print n)` は「`print n` という手順書を結果として返す」だけなので、`mapM_` の中では `-Wall` を付けても警告が出ません。`map print [1, 2]` は `[IO ()]` というリストになるだけで、`do` の中に置くと ``Couldn't match type ‘[]’ with ‘IO’`` で止まります。実行するなら `mapM_` を使います。

### 受け取る型で変わる読み取り処理

> CSV の 1 行を、使う側が求めた型の組に合わせて読み分ける。

```haskell
import Text.Read (readMaybe)

class FromCell a where
  fromCell :: String -> Maybe a       -- 引数はどれも String。違うのは戻り値の型だけ

instance FromCell Int where fromCell = readMaybe
instance FromCell String where fromCell = Just
instance FromCell Bool where fromCell s = lookup s [("yes", True), ("no", False)]
instance FromCell a => FromCell (Maybe a) where
  fromCell "" = Just Nothing          -- 空の欄は「値なし」として読めたことにする
  fromCell s = Just <$> fromCell s

row :: (FromCell a, FromCell b, FromCell c) => [String] -> Maybe (a, b, c)
row [x, y, z] = (,,) <$> fromCell x <*> fromCell y <*> fromCell z
row _ = Nothing

server :: [String] -> String
server cells = case row cells of
  Just (name, Just port, True) -> name ++ " の次は " ++ show (port + 1 :: Int)
  Just (name, _, _) -> name ++ " は停止中"
  Nothing -> "読めない行"

main :: IO ()
main = do
  putStrLn (server ["web", "8080", "yes"])   -- web の次は 8081
  putStrLn (server ["db", "", "no"])         -- db は停止中
  putStrLn (server ["mail", "x", "no"])      -- 読めない行
  print (row @Int @Int @Bool ["1", "2", "yes"])  -- Just (1,2,True)
  print (minBound @Int, mempty @String)      -- (-9223372036854775808,"")
```

`server` の中に「2 列目は整数で、空でもよい」という指示はありません。`Just port` と `port + 1 :: Int` という使い方から、型が `Maybe Int` と決まり、対応する実装が選ばれます。メソッドを呼ぶ対象のオブジェクトで処理が決まる言語と違い、戻り値だけが違う実装も持てます。`minBound` のように、引数のない「型ごとの値」も書けます。

`instance FromCell a => FromCell (Maybe a)` は「`a` を読めるなら `Maybe a` も読める」という規則で、組み合わせの数だけ実装を書かずに済みます。`(,,)` は 3 つ組を作る関数です。

型を決める手がかりがないと `show (read "42")` のように ``Ambiguous type variable ‘a0’`` というエラーになります。`@Int` を付けるか、`:: Int` で型を書きます。

### 集計や並べ替えの条件をつなぐ <>

> 合計・最大・有無の判定を 1 回の走査にまとめ、並べ替えの条件もつなぐ。

```haskell
import Data.List (sortBy)
import qualified Data.Map.Strict as Map
import Data.Monoid (Any (..), Sum (..))
import Data.Ord (Down (..), comparing)
import Data.Semigroup (Max (..))

data Req = Req {path :: String, status :: Int, ms :: Int}

main :: IO ()
main = do
  let reqs = [Req "/a" 200 12, Req "/b" 500 340, Req "/a" 200 30, Req "/a" 500 90]
      order = comparing (Down . status) <> comparing ms   -- 状態の大きい順、同じなら速い順
  print [(path r, status r, ms r) | r <- sortBy order reqs]
  -- [("/a",500,90),("/b",500,340),("/a",200,12),("/a",200,30)]

  let stats r = (Sum (ms r), Max (ms r), Any (status r >= 500))
  print (foldMap stats reqs)
  -- (Sum {getSum = 472},Max {getMax = 340},Any {getAny = True})

  let byPath = Map.fromListWith (<>) [(path r, stats r) | r <- reqs]
  print [(p, total, worst) | (p, (Sum total, Max worst, _)) <- Map.toList byPath]
  -- [("/a",132,90),("/b",340,340)]

  let mon = Map.fromList [("/a", Sum 3)]
      tue = Map.fromList [("/a", Sum 4), ("/b", Sum (1 :: Int))]
  print (getSum <$> mon <> tue)                   -- fromList [("/a",3),("/b",1)]
  print (getSum <$> Map.unionWith (<>) mon tue)   -- fromList [("/a",7),("/b",1)]
```

`<>` は「同じ型の 2 つを 1 つにまとめる」という型クラス `Semigroup` の演算子です。空の値 `mempty` もある型は `Monoid` といい、`foldMap` でたたみ込めます。数のまとめ方は足し算、最大など 1 つに決まらないので、`Sum` や `Max` で包んで選びます。組は要素ごとに、関数は戻り値どうしでまとまります。`order` が動くのは、比較の結果 `Ordering` が「先に差が付いたほうを残す」とまとまるためです。

`stats` は 1 件分の値を作るだけなので、全体の集計にもパスごとの集計にも、そのまま使えます。

`Map` の `<>` は中身をまとめません。キーが重なると左側だけが残り、上の `mon <> tue` では `/a` の 4 が消えています。中身も足すときは `Map.unionWith (<>)` を使います。

### 自分自身を参照して埋まる表

> 動的計画法の表を、埋める順番を考えずに漸化式のまま書く。

入力ミスに近いコマンドを、編集距離（何文字直せば同じになるか）で探します。

```haskell
import Data.Array (listArray, (!))

distance :: String -> String -> Int
distance a b = table ! (m, n)
  where
    (m, n) = (length a, length b)
    (xs, ys) = (listArray (1, m) a, listArray (1, n) b)
    table = listArray ((0, 0), (m, n)) [cost i j | i <- [0 .. m], j <- [0 .. n]]
    cost i 0 = i
    cost 0 j = j
    cost i j                            -- 表の中身を決める式が、同じ表を読む
      | xs ! i == ys ! j = table ! (i - 1, j - 1)
      | otherwise = 1 + minimum [table ! (i - 1, j), table ! (i, j - 1), table ! (i - 1, j - 1)]

suggest :: String -> [String]
suggest input = filter ((<= 2) . distance input) ["commit", "checkout", "clone", "pull", "push"]

main :: IO ()
main = do
  print (distance "kitten" "sitting")   -- 3
  print (suggest "comit")               -- ["commit"]
  print (suggest "pul")                 -- ["pull","push"]
  print (distance (replicate 400 'a') (replicate 500 'b'))  -- 500
```

`table` を作った時点では、各マスに「まだ計算していない式」が入っているだけです。右下のマスを読むと、必要なマスが順にたどられ、一度計算したマスは値に置き換わります。メモ化の辞書も、左上から埋めるループも要りません。使われないマスは計算もされません。

参照が輪になると答えが出ません。`listArray (0, 1) [t ! 1, t ! 0]` のような表 `t` を読むと、コンパイルした実行ファイルでは `<<loop>>` という例外になりました。必ず見つけてもらえるわけではなく、黙って止まらないこともあります。大きな表を速く埋めたいときは、書き換えられる配列を使う `Data.Array.ST` の `runSTUArray` に替えます。

### 型の穴でコンパイラに候補を聞く

> 書きかけの式に `_` を置き、そこに入る型と使える関数を教わる。

```haskell
import Data.Map.Strict (Map)
import qualified Data.Map.Strict as Map
import Text.Read (readMaybe)

parseAll :: [String] -> Maybe [Int]
parseAll cells = _join (map (readMaybe @Int) cells)

slowPaths :: Int -> Map String Int -> [String]
slowPaths limit times = Map.foldrWithKey _step [] times

main :: IO ()
main = do
  print (parseAll ["1", "2"], parseAll ["1", "x"])
  print (slowPaths 100 (Map.fromList [("/a", 30), ("/b", 340)]))
```

`_` で始まる未定義の名前は「穴」とみなされ、エラー文に型と候補が出ます（抜粋）。

```text
• Found hole: _join :: [Maybe Int] -> Maybe [Int]
  Valid hole fits include
    sequence :: forall (t :: * -> *) (m :: * -> *) a.
                (Traversable t, Monad m) =>
                t (m a) -> m (t a)
      with sequence @[] @Maybe @Int

• Found hole: _step :: String -> Int -> [String] -> [String]
  Relevant bindings include
    times :: Map String Int
    limit :: Int
```

`_join` は候補の `sequence` に置き換えれば完成です。`_step` は「キー、値、ここまでの結果」の順に受け取ると分かるので、その形で書きます。

```haskell
slowPaths limit times = Map.foldrWithKey step [] times
  where step path ms slow = if ms > limit then path : slow else slow
-- 実行結果: (Just [1,2],Nothing) と ["/b"]
```

先に型だけを決め、残りを穴にして少しずつ埋めていけます。引数の順番を覚えていない関数でも、文書を開かずに書けます。

候補は型が合うだけで、正しいとは限りません。`_join` の候補には `mempty`（型ごとの空の値）も並びますが、選ぶと何を渡しても `Nothing` を返す関数になります。型が最初から分かっていて関数を探すだけなら、型で検索できる [Hoogle](https://hoogle.haskell.org/) で足ります。

## 一歩進んだ記法

### deriving で木の走査を作らせる

> 自作の木に、変換・合計・「1 つでも失敗なら全体が失敗」の処理を自動で付ける。

```haskell
{-# LANGUAGE DerivingVia #-}
import Data.Monoid (Sum (..))
import Text.Read (readMaybe)

data Tree a = File String a | Dir String [Tree a]
  deriving (Show, Functor, Foldable, Traversable)

newtype Bytes = Bytes Int
  deriving newtype (Show, Eq, Ord)            -- 中身の Int の実装をそのまま使う
  deriving (Semigroup, Monoid) via (Sum Int)  -- 足し算でまとまる Sum Int の実装を借りる

src :: Tree String
src = Dir "src" [File "main.hs" "120", Dir "lib" [File "a.hs" "300", File "b.hs" "80"]]

main :: IO ()
main = do
  case traverse readMaybe src of              -- Tree String から Maybe (Tree Int) へ
    Nothing -> putStrLn "数でないサイズがある"
    Just sizes -> do
      print (length sizes, sum sizes, maximum sizes)  -- (3,500,300)
      print (foldMap Bytes sizes)                     -- 500
      print (fmap (`div` 100) sizes)
      -- Dir "src" [File "main.hs" 1,Dir "lib" [File "a.hs" 3,File "b.hs" 0]]
  print (traverse (readMaybe @Int) (Dir "x" [File "y" "?"]))  -- Nothing
```

木をたどる再帰は 1 行も書いていません。`Tree a` の `a` がどこに出てくるかは型の宣言から決まるので、コンパイラが `fmap`、`foldMap`、`traverse` を組み立てます。`sum` や `maximum` や `length` は `Foldable` の関数なので、リストと同じように木にも使えます。

`deriving newtype` と `via` は、実行時の表現が同じ型の実装を借りる書き方です。`Bytes` と `Sum Int` はどちらも中身が `Int` 1 つなので、変換の負担なしに使い回せます。`via` には `DerivingVia` 拡張が要ります。

`Foldable` が数えるのは、型の最後の引数だけです。`length (3, "abc")` は 3 でも 2 でもなく `1` になります。組 `(a, b)` は「`b` を 1 つ持つ入れ物」とみなされるためです。

### 渡したキーで戻り値の型を変える GADT

> 設定のキーに型を持たせ、`Port` なら `Int`、`Tls` なら `Bool` を返す。

```haskell
{-# LANGUAGE GADTs #-}
import Data.Maybe (fromMaybe)
import Text.Read (readMaybe)

data Key a where                          -- 作るときに a が何になるかを、1 つずつ書く
  Host :: Key String
  Port :: Key Int
  Tls :: Key Bool

get :: Key a -> [(String, String)] -> a
get key env = case key of
  Host -> fromMaybe "localhost" (lookup "HOST" env)
  Port -> fromMaybe 80 (lookup "PORT" env >>= readMaybe)
  Tls -> lookup "TLS" env == Just "on"

data Rule where
  Rule :: Show a => String -> Key a -> (a -> Bool) -> Rule   -- a は外から見えなくなる

check :: [(String, String)] -> Rule -> String
check env (Rule label key ok) = label ++ "=" ++ show value ++ (if ok value then " OK" else " NG")
  where value = get key env

main :: IO ()
main = do
  let env = [("PORT", "443"), ("TLS", "off")]
  putStrLn (get Host env ++ ":" ++ show (get Port env + 1))   -- localhost:444
  mapM_ (putStrLn . check env)
    [Rule "host" Host (/= ""), Rule "port" Port (> 1024), Rule "tls" Tls id]
  -- host="localhost" OK → port=443 NG → tls=False NG
```

普通の `data` では、どのコンストラクタで作っても型引数は自由なままです。GADT（一般化代数的データ型）では、コンストラクタごとに `a` を決められます。`case` で `Port` の枝に入ると、その中では `a` が `Int` だと分かるので、枝ごとに違う型を返せます。`Port -> "80"` と書くと ``Couldn't match type ‘[Char]’ with ‘Int’`` で止まります。

`Rule` の右端の型には `a` が残っていません。種類の違うキーを 1 つのリストに並べられる代わりに、外から分かるのは「`Show` があり、`ok` に渡せる」ことだけです。`Rule "port" Port (/= "")` のような組み合わせの間違いは、並べる時点でエラーになります。

キーごとの型の違いが要らず、全部を文字列で扱えるなら、普通の `data` で足ります。

### 評価の時を決める ! と evaluate

> ためこまれた計算によるメモリ不足と、捕まえそこねる例外を防ぐ。

```haskell
import Control.Exception (ArithException, evaluate, try)
import Data.List (foldl')

average :: [Int] -> Int
average nums = total `div` count
  where
    (total, count) = foldl' step (0, 0) nums
    step (!s, !n) x = (s + x, n + 1)          -- ! は「先へ進む前に計算を終える」印

report :: Either ArithException Int -> String
report = either (\e -> "捕まえた: " ++ show e) (const "成功に見える")

main :: IO ()
main = do
  print (length [undefined, undefined :: Int])     -- 2（中身は見ないので、エラーにならない）
  print (average [1 .. 5000000])                   -- 2500000

  late <- try (pure (1 `div` 0))
  putStrLn (report late)                           -- 成功に見える
  now <- try (evaluate (1 `div` 0))
  putStrLn (report now)                            -- 捕まえた: divide by zero
```

計算は値が使われるまで先送りされます。`` pure (1 `div` 0) `` は「あとで割る」という約束を返すだけなので `try` の中では何も起きず、`late` の中身を表示しようとした場所で初めて例外が飛びます。`evaluate` は、その場で計算を済ませます。

`foldl'` が各段階で確かめるのは、いちばん外側の形だけです。組の中の `s + x` は約束のまま積み上がるので、`!` を付けます。`-O0` でコンパイルして `+RTS -s` で測ると、使用中のメモリの最大は次のとおりでした。

```text
! なし   375,632,408 bytes
! あり        44,408 bytes
```

`-O2` なら、この例は `!` がなくても GHC が見抜いて 44,408 bytes になります。ただし `modifyIORef` で 100 万回足す例は `-O2` でも約 38 MB を使い、`modifyIORef'` に替えると 44,328 bytes でした。数を足していく変数には `'` の付く関数か `!` を使い、`data` の数値の項目も `hits :: !Int` と書いておくのが安全です。

### 失敗と状態を型クラスで重ねる

> 「在庫を書き換え、足りなければ中断する」処理を、必要な機能だけ宣言して書く。

`mtl` パッケージの書き方です。GHC に付いてきますが、cabal では `build-depends` に `mtl` を足します。

```haskell
import Control.Monad (when)
import Control.Monad.Except (MonadError, runExceptT, throwError)
import Control.Monad.State (MonadState, gets, modify, runState, runStateT)
import Data.Map.Strict (Map)
import qualified Data.Map.Strict as Map

type Stock = Map String Int

ship :: (MonadState Stock m, MonadError String m) => String -> Int -> m Int
ship item n = do
  when (n <= 0) $ throwError "数は 1 以上"        -- 負の数は在庫を増やしてしまう
  left <- gets (Map.findWithDefault 0 item)
  when (left < n) $ throwError (item ++ ": 残り " ++ show left)
  modify (Map.insert item (left - n))
  pure (left - n)

order :: (MonadState Stock m, MonadError String m) => m [Int]
order = traverse (uncurry ship) [("pen", 2), ("ink", 5)]

main :: IO ()
main = do
  let stock = Map.fromList [("pen", 10), ("ink", 3)]
  putStrLn (either id show (runStateT order stock))   -- ink: 残り 3

  let (result, after) = runState (runExceptT order) stock
  putStrLn (either id show result)                    -- ink: 残り 3
  print after                                         -- fromList [("ink",3),("pen",8)]
```

`ship` の型は「`Stock` を読み書きでき、`String` で中断できる `m` なら何でもよい」と読みます。引数で在庫を受け渡す手間も、失敗を 1 段ずつ調べる `case` も消えます。型に `IO` がないので、この中でファイルや通信に触れないことも分かります。

どう実行するかは呼ぶ側が決めます。`runStateT order stock` は `Either` の上に状態を重ねたもので、失敗すると状態ごと捨てます。`runState (runExceptT order)` は逆に重ねたもので、失敗しても途中までの在庫が残ります。上の `pen` は 2 本減ったままです。注文を取り消すつもりなら、1 つ目の順に重ねます。

重ねるのは、同じ状態や設定を多くの関数が使うときに限ります。2、3 個の純粋な関数なら、引数と戻り値で渡すほうが読みやすくなります。

### STM でロックなしに残高を動かす

> 複数の変数の書き換えを 1 つにまとめ、足りなければ増えるまで待つ。

GHC に付いてくる `stm` パッケージの機能です。

```haskell
import Control.Concurrent (forkIO)
import Control.Concurrent.STM
import Control.Monad (forM_, replicateM_, when)

move :: Int -> TVar Int -> TVar Int -> STM ()
move yen from to = when (yen > 0) $ do  -- 負の額は逆向きの送金になる
  balance <- readTVar from
  check (balance >= yen)               -- 足りなければ、from が変わるまで待ってやり直す
  modifyTVar' from (subtract yen)
  modifyTVar' to (+ yen)

main :: IO ()
main = do
  cash <- newTVarIO 100
  bank <- newTVarIO 0
  shop <- newTVarIO 0
  done <- newTVarIO (0 :: Int)

  forM_ [1 .. 10 :: Int] $ \_ -> forkIO $ do
    replicateM_ 100 (atomically (move 5 cash bank))   -- 10 スレッドで計 5000 円を移す
    atomically (modifyTVar' done (+ 1))
  _ <- forkIO $ replicateM_ 49 (atomically (modifyTVar' cash (+ 100)))  -- 別のスレッドが入金

  atomically (readTVar done >>= check . (== 10))      -- 10 スレッドが終わるまで待つ
  total <- atomically ((,) <$> readTVar cash <*> readTVar bank)
  print total                                         -- (0,5000)

  atomically (move 300 cash shop `orElse` move 300 bank shop)  -- 現金がなければ銀行から
  readTVarIO bank >>= print                           -- 4700
```

`atomically` に渡した処理は、ほかのスレッドから見ると一瞬で終わります。途中の「現金は減ったが銀行は増えていない」状態は見えません。ほかのスレッドと書き換えがぶつかったら、処理全体が自動でやり直されます。どの変数をどの順にロックするかを決める必要がなく、デッドロックの原因が 1 つ減ります。

`check` が偽になると、読んだ `TVar` のどれかが変わるまでスレッドは眠ります。`orElse` は「左が待ちになるなら右を試す」です。`move` を直さずに外から組み合わせられるのは、`move` がまだ実行されていない `STM` の値だからです。

やり直しがあるので、`STM` の中で画面出力や通信をされると困ります。`putStrLn` を書くと ``Couldn't match type ‘IO’ with ‘STM’`` で止まります。値を 1 つ数えるだけなら `IORef` の `atomicModifyIORef'` で足ります。

## 小さな実装例

### 条件式でログを絞り込むコマンド

> `status >= 500 or (ms > 300 and …)` のような自作の検索式を、57 行で動かす。

`キー=値` が並ぶログから、式に合う行だけを出すコマンドです。`LogGrep.hs` として保存します。

```haskell
import Control.Applicative (many, some, (<|>))
import Control.Monad (guard)
import Control.Monad.State (StateT (..))
import Data.Char (isAlphaNum, isSpace)
import Data.Foldable (asum)
import Data.List (isInfixOf)
import Data.Maybe (fromMaybe)
import System.Environment (getArgs)
import System.Exit (die)
import Text.Read (readMaybe)

data Query = Cmp String String String | Not Query | And Query Query | Or Query Query

type Parser = StateT String Maybe      -- 「残りの文字列」を状態に持ち、失敗もできる

satisfy :: (Char -> Bool) -> Parser Char
satisfy ok = StateT $ \s -> case s of
  c : rest | ok c -> Just (c, rest)
  _ -> Nothing

token :: Parser a -> Parser a          -- 後ろの空白を読み飛ばす
token p = p <* many (satisfy isSpace)

symbol, keyword :: String -> Parser ()
symbol s = token (mapM_ (satisfy . (==)) s)
keyword k = word >>= guard . (== k)    -- "note" の先頭を "not" と読まない

word :: Parser String
word = token (quoted <|> some (satisfy (\c -> isAlphaNum c || c `elem` "/._-")))
  where quoted = satisfy (== '"') *> many (satisfy (/= '"')) <* satisfy (== '"')

query, conj, term :: Parser Query
query = foldr1 Or <$> ((:) <$> conj <*> many (keyword "or" *> conj))
conj = foldr1 And <$> ((:) <$> term <*> many (keyword "and" *> term))
term = Not <$> (keyword "not" *> term)
  <|> symbol "(" *> query <* symbol ")"
  <|> Cmp <$> word <*> asum [s <$ symbol s | s <- [">=", "<=", ">", "<", "=", "~"]] <*> word

match :: Query -> [(String, String)] -> Bool
match (Not q) row = not (match q row)
match (And a b) row = match a row && match b row
match (Or a b) row = match a row || match b row
match (Cmp key op want) row = maybe False test (lookup key row)
  where
    test got
      | op == "~" = want `isInfixOf` got
      | otherwise = sign (fromMaybe (compare got want) (numeric got)) `elem` op
    numeric got = compare <$> readMaybe @Double got <*> readMaybe want
    sign order = case order of LT -> '<'; EQ -> '='; GT -> '>'

main :: IO ()
main = do
  args <- getArgs
  case runStateT query (unwords args) of
    Just (q, "") -> interact (unlines . filter (match q . fields) . lines)
    _ -> die "式を読めません"
  where fields line = [(key, value) | (key, '=' : value) <- map (break (== '=')) (words line)]
```

次の `app.log` に使います。

```text
time=09:00 method=GET path=/api/users status=200 ms=12
time=09:01 method=POST path=/api/login status=500 ms=340
time=09:02 method=GET path=/index.html status=200 ms=410
time=09:03 method=GET path=/api/orders status=200 ms=620
```

```sh
runghc LogGrep.hs 'status >= 500 or (path ~ "/api" and ms > 300)' < app.log
# time=09:01 method=POST path=/api/login status=500 ms=340
# time=09:03 method=GET path=/api/orders status=200 ms=620
```

文法を読む部品は `StateT String Maybe` という既製の組み合わせだけで、`<|>` は「左が失敗したら、元の位置から右を試す」、`many` は「0 回以上」を表します。`query`、`conj`、`term` の 3 つの定義は、文法の説明書きとほぼ同じ形です。優先順位の `or` < `and` < `not` は、呼び出しの段で表しています。

`interact` に渡しているのは、入力全体の文字列から出力全体の文字列への純粋な関数です。遅延評価のおかげで、行は読まれた分から順に流れます。約 13 MB のログを流しても、使用中のメモリの最大は約 0.1 MB でした。

比較の記号は `>=` を `>` より先に並べます。逆にすると、`>=` の `>` だけを読んで `=` で失敗し、「式を読めません」になります。

### 普通の関数を微分して方程式を解く

> 数値用に書いた関数へ `x` という記号を渡し、式の表示と微分に使う。

関数を式に変換して微分し、ニュートン法（接線で答えに近づく方法）で方程式を解くプログラムです。`Diff.hs` として保存します。

```haskell
data Expr = X | Lit Integer | Expr :+ Expr | Expr :* Expr
  deriving (Eq)

infixl 6 :+
infixl 7 :*

instance Num Expr where                -- 数字と + * を、計算ではなく式の組み立てにする
  fromInteger = Lit
  Lit a + Lit b = Lit (a + b)
  a + b | a == 0 = b | b == 0 = a | otherwise = a :+ b
  Lit a * Lit b = Lit (a * b)
  a * b | a == 0 || b == 0 = 0 | a == 1 = b | b == 1 = a | otherwise = a :* b
  negate a = Lit (-1) * a
  abs = error "abs には対応していません"
  signum = error "signum には対応していません"

instance Show Expr where               -- 必要なところだけ括弧を付けて表示する
  showsPrec _ X = showString "x"
  showsPrec p (Lit n) = showsPrec p n
  showsPrec p (a :+ b) = showParen (p > 6) (showsPrec 6 a . showString " + " . showsPrec 7 b)
  showsPrec p (a :* b) = showParen (p > 7) (showsPrec 7 a . showString " * " . showsPrec 8 b)

diff :: Expr -> Expr                   -- 微分の公式を、式の形ごとに書き写す
diff X = 1
diff (Lit _) = 0
diff (a :+ b) = diff a + diff b
diff (a :* b) = diff a * b + a * diff b

eval :: Double -> Expr -> Double
eval x X = x
eval _ (Lit n) = fromInteger n
eval x (a :+ b) = eval x a + eval x b
eval x (a :* b) = eval x a * eval x b

-- 受け取った f を、Double の関数としても Expr の関数としても使う
solve :: (forall a. Num a => a -> a) -> Double -> Double
solve f start = iterate (\x -> x - f x / eval x slope) start !! 20
  where slope = diff (f X)

cubic :: Num a => a -> a               -- 微分のことは何も考えていない、普通の関数
cubic x = x * x * x - 2 * x - 5

main :: IO ()
main = do
  print (cubic 2 :: Int)               -- -1
  print (cubic X)                      -- x * x * x + (-1) * (2 * x) + (-5)
  print (diff (cubic X))               -- (x + x) * x + x * x + (-2)
  print (solve cubic 2)                -- 2.0945514815423265
  print (solve (\x -> x * x - 2) 1)    -- 1.414213562373095
```

```sh
runghc Diff.hs
```

`2` や `5` のような数字も、Haskell では `fromInteger 2` の略です。どの型の数になるかは使う側が決めるので、`Num Expr` を用意すると、同じ `cubic` が `Int` では計算、`Expr` では式の組み立てになります。`:+` は記号のコンストラクタで、`:` で始める決まりです。

`solve` の `forall a.` は「渡す関数は、どの数の型でも動くものに限る」という条件です。`solve` の中で `f` を 2 つの型で使えるのはこのためで、`Num a => (a -> a) -> …` と書くと、`a` は 1 つに決まった型とみなされ ``Couldn't match expected type ‘Double’ with actual type ‘a’`` になります。

`sin` や `/` も使いたいときは、同じ要領で `Floating` と `Fractional` の実装を足します。

### 条件を並べて勤務表を組む

> 「1 人選ぶ」と「守る条件」を書くだけで、合う組み合わせを全部探す。

4 人の休み希望を守って、7 日分の早番と遅番を割り当てるプログラムです。`Shift.hs` として保存します。

```haskell
import Control.Monad (foldM, guard)

data Slot = Slot {day :: Int, late :: Bool} deriving (Eq)
type Table = [(Slot, String)]           -- 新しい枠ほど前に入る

staff :: [(String, [Int])]              -- 名前と、休みたい日
staff = [("Ann", [1, 2]), ("Bob", [3]), ("Cid", [5, 6]), ("Dan", [])]

assign :: Table -> Slot -> [Table]      -- 1 枠を埋める方法を、すべて返す
assign table slot = do
  (name, off) <- staff                  -- だれか 1 人を選ぶ
  let mine = [s | (s, n) <- table, n == name]
  guard (day slot `notElem` off)        -- 条件に合わなければ、この選び方を捨てる
  guard (length mine < 4)               -- 週 4 枠まで
  guard (all ((/= day slot) . day) mine)                        -- 1 日 1 枠まで
  guard (late slot || Slot (day slot - 1) True `notElem` mine)  -- 遅番の翌日に早番は入れない
  pure ((slot, name) : table)

solutions :: Int -> [Table]
solutions days = foldM assign [] [Slot d l | d <- [1 .. days], l <- [False, True]]

main :: IO ()
main = do
  case solutions 7 of
    [] -> putStrLn "組めません"
    table : _ -> mapM_ (putStrLn . line table) [1 .. 7]
  print (length (solutions 7))
  where
    line table d = concat (show d : "日" : [mark s ++ n | (s, n) <- reverse table, day s == d])
    mark s = if late s then "  遅 " else "  早 "
```

```sh
runghc Shift.hs
```

```text
1日  早 Bob  遅 Cid
2日  早 Bob  遅 Cid
3日  早 Ann  遅 Cid
4日  早 Ann  遅 Bob
5日  早 Ann  遅 Bob
6日  早 Ann  遅 Dan
7日  早 Cid  遅 Dan
52674
```

リストの `do` では、`<-` が「候補のそれぞれについて続きを試す」、`guard` が「合わなければ候補なしに戻る」という意味になります。`IO` や `Maybe` と同じ記法のまま、入れ子のループと後戻りが消えます。`foldM` は、前の枠までの表を次の枠へ渡していく関数です。

`solutions 7` は全部で 52674 通りの表を表しますが、先頭だけを取り出す `table : _` の時点では、最初の 1 つが見つかるまでしか計算されません。探す側と、いくつほしいかを決める側を分けて書けます。

人数や日数が増えて終わらなくなったら、制約ソルバーを呼ぶ `sbv` のようなパッケージに移ります。

## ライブラリと組み合わせる

### aeson で型から JSON の変換を作る

> データ型を宣言するだけで、読み書きと、失敗した場所の分かるエラーが付く。

cabal は、先頭に依存を書いた 1 ファイルをそのまま実行できます。`Config.hs` に保存し、`cabal run Config.hs` で動かします。初回は aeson のビルドに時間がかかります。

```haskell
{- cabal:
build-depends: base, aeson, bytestring, text
default-language: GHC2021
-}
{-# LANGUAGE DeriveAnyClass, OverloadedRecordDot, OverloadedStrings #-}
import Data.Aeson
import qualified Data.ByteString.Lazy.Char8 as L
import Data.Text (Text)
import GHC.Generics (Generic)

data Server = Server {host :: Text, port :: Int, tags :: Maybe [Text]}
  deriving (Show, Generic, FromJSON, ToJSON)

data Mode = Dev | Prod
  deriving (Show, Generic, FromJSON, ToJSON)

data Config = Config {mode :: Mode, servers :: [Server]}
  deriving (Show, Generic, FromJSON, ToJSON)

load :: Text -> Either String Config
load = eitherDecodeStrictText

main :: IO ()
main = do
  -- 行末の \ と次の行頭の \ の間は、文字列に含まれない
  let good = "{\"mode\":\"Prod\",\"servers\":\
             \[{\"host\":\"web\",\"port\":80,\"tag\":[\"a\"]}]}"
      bad = "{\"mode\":\"Prod\",\"servers\":\
            \[{\"host\":\"web\",\"port\":80},{\"host\":\"db\",\"port\":\"x\"}]}"
  case load good of
    Left message -> putStrLn message
    Right config -> do
      print (map (.port) config.servers)      -- [80]
      L.putStrLn (encode config {mode = Dev})
      -- {"mode":"Dev","servers":[{"host":"web","port":80,"tags":null}]}
  either putStrLn print (load bad)
  -- Error in $.servers[1].port: parsing Int failed, expected Number, but encountered String
```

標準ライブラリに JSON はなく、aeson でも手で書くなら `Server <$> o .: "host" <*> o .: "port" <*> o .:? "tags"` と項目名を並べます。`Generic` を付けると、コンパイラが型の形を値として取り出せるようにし、aeson の既定の実装がそこから変換を組み立てます。`Mode` のような選択肢だけの型は文字列になります。`config.servers` は `OverloadedRecordDot` 拡張の書き方です。

上の `good` は `tags` を `tag` と間違えていますが、エラーにならず `null` になりました。`Maybe` の項目は、なければ `Nothing` と読まれるためです。知らない項目を断るには、設定を渡して `parseJSON` を作ります。`import` と先頭の依存の書き方は同じです。

```haskell
data Task = Task {taskType :: Text, taskDue :: Maybe Text}
  deriving (Show, Generic)

instance FromJSON Task where
  parseJSON = genericParseJSON defaultOptions
    { fieldLabelModifier = camelTo2 '_' . drop 4   -- taskType ⇔ type
    , rejectUnknownFields = True
    }
-- {"type":"bug","deu":"6/1"} を読むと
-- Error in $: parsing Main.Task(Task) failed, unknown fields: ["deu"]
```

`type` は Haskell の予約語でフィールド名に使えないので、`fieldLabelModifier` で JSON 側の名前を作っています。

### megaparsec で位置の分かるエラーを出す

> 自作の式や設定ファイルを読み、間違いの場所と期待していたものを示す。

`Query.hs` に保存し、`cabal run Query.hs -- '式'` で動かします。

```haskell
{- cabal:
build-depends: base, megaparsec, parser-combinators
default-language: GHC2021
-}
import Control.Monad.Combinators.Expr (Operator (..), makeExprParser)
import Data.Void (Void)
import System.Environment (getArgs)
import Text.Megaparsec
import Text.Megaparsec.Char (alphaNumChar, letterChar, space, string)
import qualified Text.Megaparsec.Char.Lexer as L

data Query = Cmp String String Int | Not Query | And Query Query | Or Query Query
  deriving (Show)

type Parser = Parsec Void String

lexeme :: Parser a -> Parser a          -- 後ろの空白を読み飛ばす
lexeme p = p <* space

keyword :: String -> Parser ()
keyword k = lexeme (try (string k *> notFollowedBy alphaNumChar))

query :: Parser Query
query = makeExprParser term             -- 上の行ほど強く結び付く
  [ [Prefix (Not <$ keyword "not")]
  , [InfixR (And <$ keyword "and")]
  , [InfixR (Or <$ keyword "or")]
  ]

term :: Parser Query
term = between (lexeme (single '(')) (lexeme (single ')')) query
  <|> Cmp <$> name <*> sign <*> number
  where
    name = lexeme (some letterChar) <?> "項目名"
    sign = lexeme (choice (map string [">=", "<=", ">", "<", "="])) <?> "比較の記号"
    number = lexeme L.decimal

main :: IO ()
main = do
  input <- unwords <$> getArgs
  either (putStr . errorBundlePretty) print (parse (space *> query <* eof) "条件" input)
```

```sh
cabal run Query.hs -- 'not status >= 500 and (ms > 300 or size = 0)'
# And (Not (Cmp "status" ">=" 500)) (Or (Cmp "ms" ">" 300) (Cmp "size" "=" 0))
cabal run Query.hs -- 'status >= 500 and ms ~ 300'
```

```text
条件:1:22:
  |
1 | status >= 500 and ms ~ 300
  |                      ^^
unexpected "~ "
expecting white space or 比較の記号
```

失敗を `Maybe` で返すだけの手作りのパーサーには、場所も理由も残りません。megaparsec は同じ `<|>` や `<$>` で組み立てながら、いちばん先まで読めた位置と、そこで試したものを覚えています。`<?>` を付けると、エラーに出る名前を自分の言葉にできます。演算子の優先順位は、`makeExprParser` に渡す表の行の順で決まります。

megaparsec の `<|>` は、左が 1 文字でも読み進めてから失敗すると、右を試しません。エラーの位置を正しく保つための決まりです。`try` で包むと、失敗したときに元の位置へ戻ります。`keyword` では、`note` を `not` まで読んで失敗したときに戻すために使っています。

正規表現 1 本で済む切り出しや、CSV、YAML のように専用のパッケージがある形式には使いません。

### QuickCheck で反例を探させる

> 例を並べる代わりに成り立つべき式を書き、破る入力を自動で見つける。

カンマ区切りの 1 行を作る関数と読む関数が、互いに逆になっているかを調べます。`Props.hs` に保存し、`cabal run Props.hs` で動かします。

```haskell
{- cabal:
build-depends: base, QuickCheck
default-language: GHC2021
-}
import Data.List (intercalate)
import Test.QuickCheck

render :: [String] -> String             -- カンマの前に \ を付けて、1 行につなぐ
render = intercalate "," . map (concatMap escape)
  where
    escape ',' = "\\,"
    escape c = [c]

parse :: String -> [String]
parse "" = [""]
parse ('\\' : c : rest) = push c (parse rest)
parse (',' : rest) = "" : parse rest
parse (c : rest) = push c (parse rest)

push :: Char -> [String] -> [String]
push c cells = (c : concat (take 1 cells)) : drop 1 cells

prop_roundTrip :: NonEmptyList String -> Property
prop_roundTrip (NonEmpty row) = parse (render row) === row

main :: IO ()
main = quickCheck prop_roundTrip
```

入力は毎回ランダムですが、何度実行しても次のような小さな反例にたどり着きました。

```text
*** Failed! Falsified (after 9 tests and 5 shrinks):
NonEmpty {getNonEmpty = ["\\a"]}
["a"] /= ["\\a"]
```

`\` 自身に `\` を付け忘れています。``escape c | c `elem` ",\\" = ['\\', c]`` に直すと `+++ OK, passed 100 tests.` になります。

どんな値を試すかは、性質の引数の型から決まります。`Arbitrary` という型クラスが型ごとの作り方と縮め方を持っていて、見つけた長い反例を、失敗したまま短くしていきます（shrinks）。手で書くテストでは、作った人が思い付いた入力しか試せません。

`NonEmptyList` は「空でないリスト」だけを作る型です。普通の `[String]` にすると、直したあとの関数でも `[""] /= []` で失敗します。空の行と、空文字が 1 つの行が、どちらも `""` になるためです。区別したいなら、空の行の書き方を別に決める必要があります。

自分の型には `instance Arbitrary` を書きます。期待する答えを別の式で書けない処理には、例を並べるテストのほうが向いています。

### servant で API の型を共有する

> URL、引数、JSON の形を型に書き、サーバーと呼び出し側の食い違いを止める。

`Notes.hs` に保存し、`cabal run Notes.hs` で動かします。`-threaded` を外すと、Web サーバーの warp が `requires linking against the threaded runtime` というエラーを出し、接続を切りました。

```haskell
{- cabal:
build-depends: base, aeson, servant-server, servant-client, warp, http-client
default-language: GHC2021
ghc-options: -threaded
-}
{-# LANGUAGE DataKinds, DeriveAnyClass, OverloadedStrings #-}
import Control.Concurrent (forkIO, threadDelay)
import Control.Monad.IO.Class (liftIO)
import Data.Aeson (FromJSON, ToJSON)
import Data.IORef
import GHC.Generics (Generic)
import Network.HTTP.Client (defaultManagerSettings, newManager)
import Network.Wai.Handler.Warp (run)
import Servant
import Servant.Client

data Note = Note {title :: String, stars :: Int}
  deriving (Show, Generic, FromJSON, ToJSON)

type Api = "notes" :> QueryParam "min" Int :> Get '[JSON] [Note]
      :<|> "notes" :> ReqBody '[JSON] Note :> Post '[JSON] Int

server :: IORef [Note] -> Server Api            -- API の型と同じ順に、処理を並べる
server ref = list :<|> add
  where
    list low = filter ((>= maybe 0 id low) . stars) <$> liftIO (readIORef ref)
    add note
      | null (title note) = throwError err400 {errBody = "title is empty"}
      | otherwise = liftIO (atomicModifyIORef' ref (\notes -> (note : notes, length notes + 1)))

listNotes :: Maybe Int -> ClientM [Note]        -- 呼び出す側の関数は、型から作られる
addNote :: Note -> ClientM Int
listNotes :<|> addNote = client (Proxy @Api)
```

続けて、サーバーを裏で動かし、作られた関数で呼び出します。

```haskell
main :: IO ()
main = do
  ref <- newIORef [Note "買い物" 1]
  _ <- forkIO (run 8080 (serve (Proxy @Api) (server ref)))
  threadDelay 200000                            -- 起動を少し待つ
  manager <- newManager defaultManagerSettings
  let call request = runClientM request (mkClientEnv manager (BaseUrl Http "localhost" 8080 ""))
  call (addNote (Note "cleaning" 5) >> listNotes (Just 3)) >>= print
  -- Right [Note {title = "cleaning", stars = 5}]
  threadDelay maxBound                          -- 動かしたままにする（Ctrl+C で終了）
```

別の端末から呼ぶと、不正な値は処理に届く前に断られます。

```sh
curl 'localhost:8080/notes?min=3'     # [{"stars":5,"title":"cleaning"}]
curl 'localhost:8080/notes?min=abc'
# Error parsing query parameter min failed: could not parse: `abc' (input does not start with a digit)
curl localhost:8080/notes -H 'Content-Type: application/json' \
  -d '{"title":"x"}'
# Error in $: parsing Main.Note(Note) failed, key "stars" not found
```

`Api` は値のない型の宣言です。`"notes"` や `'[JSON]` も、文字列やリストを型の位置に書いたものです（`DataKinds` 拡張）。`Server Api` はこの型から「`Maybe Int` を受け取る処理と、`Note` を受け取る処理の組」に展開されます。`QueryParam "max" Int :>` を足すと、`server` の処理の組も `listNotes` の型も API と合わなくなり、両方を直すまでコンパイルできません。

warp だけで書くと、リクエストの値を受け取る関数が 1 つあるだけで、パスの振り分け、数への変換、400 を返す処理を自分で書きます。[Express](/entries/express/) のように URL と処理をその場で対応させる書き方がよければ、同じ warp の上で動く scotty があります。

型の間違いのエラー文は長くなりがちです。処理を 1 つずつ別の関数に分け、`Maybe Int -> Handler [Note]` のように型を書いておくと、どの処理が合っていないかを追いやすくなります。
