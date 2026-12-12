---
intro: Scala 3 の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは 1 ファイルで完結するので、hello.scala などに保存して scala run hello.scala で実行できます。Scala 3 の推奨スタイルである、インデントでブロックを表す書き方（波かっこなし）を使います。
requires: Scala 3.3 以降（推奨は LTS の 3.9。scala コマンドは Scala CLI を使う 3.5 以降の形）。JDK 17 以降
playground: https://scastie.scala-lang.org/
resources:
  - { label: Scala 3 Book（公式ガイド）, url: https://docs.scala-lang.org/scala3/book/introduction.html }
  - { label: Tour of Scala（日本語あり）, url: https://docs.scala-lang.org/ja/tour/tour-of-scala.html }
  - { label: Scala 標準ライブラリ API, url: https://www.scala-lang.org/api/current/ }
  - { label: Scala CLI ドキュメント, url: https://scala-cli.virtuslab.org/ }
---

### はじめの一歩

`hello.scala` を作って実行します。`@main` を付けたメソッドがプログラムの入口になります。

```scala
@main def hello(): Unit =
  println("Hello, World!")
  val name = "Scala"
  println(s"こんにちは、$name さん")
```

```sh
scala run hello.scala     # コンパイルして実行（Scala CLI）
scala                     # 対話モード（REPL）
scala compile .           # カレントディレクトリをコンパイル
```

Scala 3 では、`if` や関数の本体を `{}` で囲む代わりにインデントでブロックを表せます（従来の波かっこも使えます）。文末の `;` は不要です。

### 変数と基本の型

`val` は再代入できない変数、`var` は再代入できる変数です。基本は `val` を使います。型は右辺から推論されるので、書くのは必要なときだけです。

```scala
@main def types(): Unit =
  val count = 3              // Int
  val big = 10_000_000_000L  // Long
  val price = 1.5            // Double
  val ok = true              // Boolean
  val initial = 'S'          // Char
  val title: String = "Stacklas" // 型を明示する書き方
  var total = 0              // 再代入できる
  total += count

  println(s"${7 / 2} ${7.0 / 2} ${7 % 2}")   // 3 3.5 1
  println(count * price)                     // 4.5
  println(3.99.toInt)                        // 3
  println("42".toInt + 1)                    // 43
  println("abc".toIntOption)                 // None（変換できないと None）
  println(BigInt(2).pow(100))                // 1267650600228229401496703205376
  println(s"$big $ok $initial $title $total") // 10000000000 true S Stacklas 3
```

Scala ではすべての値がオブジェクトで、`1 + 2` も `1.+(2)` というメソッド呼び出しです。`Int` などは実行時に JVM のプリミティブ型に最適化されます。

### 文字列と補間

`s"..."` で変数や式（`${式}`）を埋め込み、`f"..."` で書式を指定できます。`"""` で囲むと複数行の文字列になります。

```scala
@main def strings(): Unit =
  val lang = "scala"
  println(s"${lang.toUpperCase} は ${lang.length} 文字")  // SCALA は 5 文字
  println(f"${3.14159}%.2f|${42}%5d|${"ab"}%-4s|")       // 3.14|   42|ab  |

  println("a,b,c".split(",").toList)             // List(a, b, c)
  println(List("x", "y", "z").mkString("-"))     // x-y-z
  println("  hi  ".trim + "!")                   // hi!
  println(s"${lang.contains("al")} ${lang.take(2)} ${lang.reverse}") // true sc alacs
  println(lang.capitalize * 2)                   // ScalaScala
  println("abc" == "ABC".toLowerCase)            // true（== で中身を比較）
  println(raw"C:\tools\new")                     // C:\tools\new（エスケープしない）

  val json = """{
    |  "name": "Ann",
    |  "age": 20
    |}""".stripMargin                            // | より左の空白を取り除く
  println(json)
```

### 条件分岐とループ

`if` や `match` は値を返す「式」です。`match` は値の形で分岐するパターンマッチで、Scala で最もよく使う構文の 1 つです。

```scala
@main def control(): Unit =
  val score = 72
  val grade =
    if score >= 80 then "A"
    else if score >= 60 then "B"
    else "C"
  println(grade)                         // B

  val day = "sat"
  val kind = day match
    case "sat" | "sun" => "週末"
    case _             => "平日"         // _ はそれ以外すべて
  println(kind)                          // 週末

  val size = score match
    case n if n >= 90 => "大"            // ガード条件
    case n if n >= 50 => "中"
    case _            => "小"
  println(size)                          // 中

  for i <- 0 until 3 do print(s"$i ")    // 0 1 2（until は終端を含まない）
  println()
  for i <- 1 to 3 do print(s"$i ")       // 1 2 3（to は終端を含む）
  println()

  for
    i <- 1 to 2
    j <- 1 to 2
    if i != j                            // 条件で絞り込む
  do println(s"$i-$j")                   // 1-2 / 2-1

  var n = 0
  while n < 3 do n += 1
  println(n)                             // 3
```

`break` や `continue` はありません。途中で抜けたい処理は、コレクションの `find` や `takeWhile` などで書くのが Scala 流です。

### メソッドと関数

`def` でメソッドを定義します。最後の式の値が戻り値になり、`return` は書きません。関数は値として変数に入れたり、引数に渡したりできます。

```scala
def add(a: Int, b: Int): Int = a + b

def greet(name: String, greeting: String = "こんにちは"): String = // 既定値付き引数
  s"$greeting、$name さん"

def sum(nums: Int*): Int = nums.sum      // 可変長引数

def applyTwice(f: Int => Int, x: Int): Int = f(f(x)) // 関数を受け取る（高階関数）

def counter(): () => Int =               // 関数を返す（クロージャ）
  var c = 0
  () =>
    c += 1
    c

@main def functions(): Unit =
  println(add(1, 2))                         // 3
  println(greet("Ann"))                      // こんにちは、Ann さん
  println(greet("Bob", greeting = "やあ"))   // やあ、Bob さん（名前付き引数）
  println(sum(4, 5, 6))                      // 15

  val double = (x: Int) => x * 2             // 無名関数（ラムダ）
  println(applyTwice(double, 3))             // 12
  println(applyTwice(_ + 10, 1))             // 21（_ は引数の省略記法）

  val next = counter()
  next()
  println(next())                            // 2

  val (q, r) = (17 / 5, 17 % 5)              // タプルで複数の値をまとめる
  println(s"$q $r")                          // 3 2
```

### コレクション

`List`・`Vector`・`Map`・`Set` は標準で不変（イミュータブル）です。要素を足すと新しいコレクションが返り、元は変わりません。`map` / `filter` / `foldLeft` などのメソッドで変換します。

```scala
@main def collections(): Unit =
  val nums = List(3, 1, 2)
  val more = nums :+ 5                       // 末尾に追加した新しい List
  println(s"$nums $more")                    // List(3, 1, 2) List(3, 1, 2, 5)
  println(more.sorted)                       // List(1, 2, 3, 5)
  println(0 :: nums)                         // List(0, 3, 1, 2)（先頭に追加）
  println(s"${nums.head} ${nums.last} ${nums.size}") // 3 2 3

  println(nums.map(_ * 2))                   // List(6, 2, 4)
  println(nums.filter(_ % 2 == 1))           // List(3, 1)
  println(nums.foldLeft(0)(_ + _))           // 6
  println(nums.sum + nums.max)               // 9
  println(List(1, 2, 3, 4, 5).grouped(2).toList) // List(List(1, 2), List(3, 4), List(5))
  println(List("a", "b").zip(List(1, 2)))    // List((a,1), (b,2))
  println(nums.find(_ > 1))                  // Some(3)

  val ages = Map("Ann" -> 20, "Bob" -> 30)
  val updated = ages + ("Cid" -> 40) - "Bob"
  println(updated)                           // Map(Ann -> 20, Cid -> 40)
  println(ages.getOrElse("Dan", 0))          // 0
  for (name, age) <- ages do println(s"$name: $age") // Ann: 20 / Bob: 30

  val words = List("scala", "java", "scala", "kotlin")
  println(words.toSet.size)                  // 3
  println(words.groupBy(identity).view.mapValues(_.size).toMap) // Map(java -> 1, scala -> 2, kotlin -> 1)

  val buf = scala.collection.mutable.ArrayBuffer(1, 2) // 変更可能なコレクションは mutable パッケージ
  buf += 3
  println(buf)                               // ArrayBuffer(1, 2, 3)
```

`List` は先頭への追加が速い連結リスト、`Vector` はどこへのアクセスも速いので、添字アクセスが多いときは `Vector` を選びます。

### for 式（for 内包表記）

`for ... yield` は、`map` / `flatMap` / `filter` の組み合わせを読みやすく書く構文です。コレクションだけでなく、`Option` や `Either`、`Future` にも同じ書き方が使えます。

```scala
@main def forExpr(): Unit =
  val pairs = for
    x <- List(1, 2, 3)
    y <- List("a", "b")
    if x != 2
  yield s"$x$y"
  println(pairs)                     // List(1a, 1b, 3a, 3b)

  def parse(s: String): Option[Int] = s.toIntOption

  val sum = for
    a <- parse("10")
    b <- parse("20")
  yield a + b
  println(sum)                       // Some(30)

  val failed = for
    a <- parse("10")
    b <- parse("x")                  // ここで None になると以降は実行されない
  yield a + b
  println(failed)                    // None
```

### クラス・ケースクラス・オブジェクト

`case class` はデータを表すクラスで、`equals`・`toString`・`copy`・パターンマッチ用の分解が自動で付きます。`object` はインスタンスが 1 つだけのシングルトンです。

```scala
class Account(val owner: String):           // val を付けた引数はフィールドになる
  private var balance = 0

  def deposit(amount: Int): Unit =
    require(amount > 0, "金額は正の数")     // 条件を満たさないと例外
    balance += amount

  def current: Int = balance
  override def toString = s"$owner: $balance 円"

case class Point(x: Int, y: Int):
  def distance: Double = math.sqrt(x * x + y * y)

object Point:                               // コンパニオンオブジェクト（static の代わり）
  val origin = Point(0, 0)
  def parse(s: String): Point =
    val Array(x, y) = s.split(",").map(_.trim.toInt): @unchecked
    Point(x, y)

@main def classes(): Unit =
  val acc = Account("Ann")                  // new は省略できる
  acc.deposit(500)
  println(acc)                              // Ann: 500 円

  val p = Point(3, 4)
  println(p)                                // Point(3,4)
  println(p.distance)                       // 5.0
  println(p == Point(3, 4))                 // true（値で比較）
  println(p.copy(y = 10))                   // Point(3,10)
  println(Point.parse("1, 2"))              // Point(1,2)
  println(Point.origin)                     // Point(0,0)

  val Point(px, py) = p                     // 分解して取り出す
  println(px + py)                          // 7
```

### トレイトと enum

トレイトは、メソッドの約束と実装をまとめて複数のクラスに混ぜ込める仕組みです。`enum` は取りうる値を列挙した型で、データを持つケースも書けます。`match` で全ケースを扱っていないとコンパイラが警告します。

```scala
trait Greeter:
  def name: String
  def greet: String = s"こんにちは、$name"   // 実装を持てる

trait Loud:
  def shout(s: String): String = s.toUpperCase + "!"

class Bot(val name: String) extends Greeter, Loud // 複数のトレイトを混ぜる

enum Color:
  case Red, Green, Blue

enum Shape:
  case Circle(r: Double)
  case Rect(w: Double, h: Double)

  def area: Double = this match
    case Circle(r)  => math.Pi * r * r
    case Rect(w, h) => w * h

@main def traits(): Unit =
  val bot = Bot("Scala")
  println(bot.greet)                          // こんにちは、Scala
  println(bot.shout("hi"))                    // HI!

  println(Color.values.toList)                // List(Red, Green, Blue)
  println(Color.valueOf("Green").ordinal)     // 1

  val shapes = List(Shape.Circle(1), Shape.Rect(3, 4))
  shapes.foreach(s => println(f"${s.area}%.2f")) // 3.14 / 12.00

  def describe(x: Any): String = x match
    case i: Int if i > 100 => s"大きい整数 $i"
    case i: Int            => s"整数 $i"
    case s: String         => s"文字列 ${s.length} 文字"
    case Shape.Rect(w, _)  => s"幅 $w の長方形"
    case _                 => "その他"
  println(List(500, 7, "hi", Shape.Rect(2, 3)).map(describe))
  // List(大きい整数 500, 整数 7, 文字列 2 文字, 幅 2.0 の長方形)
```

### Option と Either で失敗を扱う

値がないかもしれないときは `null` ではなく `Option`（`Some` / `None`）を、失敗の理由を返したいときは `Either`（`Right` が成功、`Left` が失敗）を使います。Java のライブラリが投げる例外は `Try` や `try` / `catch` で受け止めます。

```scala
import scala.util.{Try, Success, Failure}

def parsePort(text: String): Either[String, Int] =
  text.toIntOption match
    case None                             => Left(s"数値ではありません: $text")
    case Some(p) if p <= 0 || p >= 65536  => Left(s"範囲外: $p")
    case Some(p)                          => Right(p)

@main def errors(): Unit =
  println(List("8080", "http", "70000").map(parsePort))
  // List(Right(8080), Left(数値ではありません: http), Left(範囲外: 70000))

  parsePort("443") match
    case Right(port) => println(s"ポート $port")   // ポート 443
    case Left(msg)   => println(s"エラー: $msg")

  val email: Option[String] = None
  println(email.map(_.toUpperCase).getOrElse("未登録")) // 未登録

  val result = Try("abc".toInt)                   // 例外を値に変換
  result match
    case Success(n) => println(n)
    case Failure(e) => println(s"失敗: ${e.getClass.getSimpleName}") // 失敗: NumberFormatException

  try
    throw IllegalStateException("想定外")
  catch
    case e: IllegalStateException => println(s"捕捉: ${e.getMessage}") // 捕捉: 想定外
  finally
    println("後片付け")
```

### given と拡張メソッド

`extension` で既存の型にメソッドを追加できます。`given` と `using` は、型ごとの振る舞い（型クラス）を暗黙に渡す Scala 3 の仕組みで、ライブラリの JSON 変換や並び順の指定などに使われています。

```scala
extension (s: String)
  def shout: String = s.toUpperCase + "!"
  def words: List[String] = s.split("\\s+").toList

trait Show[A]:                              // 型クラス: 「A を文字列にできる」
  def show(a: A): String

case class User(name: String, age: Int)

given Show[User] with
  def show(u: User) = s"${u.name}（${u.age} 歳）"

given Show[Int] with
  def show(n: Int) = s"#$n"

def printAll[A](items: List[A])(using s: Show[A]): Unit = // 対応する given が自動で渡される
  items.foreach(a => println(s.show(a)))

@main def contextual(): Unit =
  println("hello".shout)                    // HELLO!
  println("a b  c".words)                   // List(a, b, c)
  printAll(List(User("Ann", 20), User("Bob", 30))) // Ann（20 歳） / Bob（30 歳）
  printAll(List(1, 2))                      // #1 / #2

  given Ordering[User] = Ordering.by(_.age) // 並び順を given で渡す
  println(List(User("Bob", 30), User("Ann", 20)).sorted.map(_.name)) // List(Ann, Bob)
```

### ジェネリクスと型

`[A]` で型をパラメータにできます。Scala 3 では「A または B」を表すユニオン型（`A | B`）や、実行時のコストなしに別の型として区別できる `opaque type` も使えます。

```scala
class Stack[A]:
  private var items = List.empty[A]
  def push(a: A): Unit = items = a :: items
  def pop(): Option[A] = items match
    case head :: tail =>
      items = tail
      Some(head)
    case Nil => None

def maxOf[A](xs: List[A])(using ord: Ordering[A]): A = xs.reduce(ord.max)

def describe(x: Int | String): String = x match // ユニオン型
  case i: Int    => s"数値 $i"
  case s: String => s"文字列 $s"

object Ids:
  opaque type UserId = Long                  // 外からは Long と区別される
  object UserId:
    def apply(n: Long): UserId = n
  extension (id: UserId) def value: Long = id

import Ids.UserId

@main def generics(): Unit =
  val s = Stack[String]()
  s.push("a")
  s.push("b")
  println(s"${s.pop()} ${s.pop()} ${s.pop()}")    // Some(b) Some(a) None

  println(maxOf(List(3, 9, 4)))                   // 9
  println(maxOf(List("go", "java", "c")))         // java
  println(describe(42) + " / " + describe("hi"))  // 数値 42 / 文字列 hi

  val id = UserId(42L)
  println(id.value)                               // 42
```

### パッケージとビルド

ファイルの先頭に `package` を書いてコードを分けます。依存ライブラリは、小さなプログラムなら Scala CLI の `//> using` ディレクティブで、本格的なプロジェクトなら sbt（または Mill）で管理します。

```scala
//> using scala 3.9
//> using dep com.lihaoyi::os-lib:0.11.10

package example.app

import example.app.util.slug     // 同じプロジェクトのパッケージ
import scala.math.{max, min}     // 複数をまとめて import

@main def run(): Unit =
  println(slug("Hello Scala World"))  // hello-scala-world
  println(max(3, min(10, 7)))         // 7
  val tmp = os.temp("os-lib で書いた")  // 外部ライブラリ os-lib を使う
  println(os.read(tmp))               // os-lib で書いた
```

```scala
package example.app.util

def slug(s: String): String = s.toLowerCase.split("\\s+").mkString("-")
```

```sh
scala run .                       # ディレクトリ内の .scala をまとめて実行
sbt new scala/scala3.g8           # sbt プロジェクトのひな形を作る
sbt run                           # sbt でコンパイルして実行
sbt test
sbt ~compile                      # ファイル変更を監視して再コンパイル
```

sbt では `build.sbt` に `libraryDependencies += "com.lihaoyi" %% "os-lib" % "0.11.10"` のように依存を書きます。`%%` は Scala のバージョンに合ったライブラリを選ぶ記法です。

### よく使う標準ライブラリ

Java の標準ライブラリもそのまま呼び出せます。非同期処理は `Future`、ファイルの読み込みは `scala.io.Source` や `java.nio.file.Files` を使います。

```scala
import scala.concurrent.{Await, Future}
import scala.concurrent.ExecutionContext.Implicits.global
import scala.concurrent.duration.*
import scala.io.Source
import scala.util.Using
import java.nio.file.Files
import java.time.LocalDate

@main def stdlib(): Unit =
  val date = LocalDate.of(2026, 4, 1)          // Java の日時 API
  println(s"${date.plusWeeks(1)} ${date.getDayOfWeek}") // 2026-04-08 WEDNESDAY

  val path = Files.createTempFile("note", ".txt")
  Files.writeString(path, "1 行目\n2 行目\n")
  Using(Source.fromFile(path.toFile)) { src =>  // Using で自動的に閉じる
    src.getLines().foreach(println)            // 1 行目 / 2 行目
  }

  val f1 = Future { Thread.sleep(100); 1 }      // 別スレッドで実行
  val f2 = Future { Thread.sleep(100); 2 }
  val total = for a <- f1; b <- f2 yield a + b  // 両方の結果を待って合計
  println(Await.result(total, 2.seconds))      // 3

  val rnd = scala.util.Random(42)              // シードを固定した乱数
  println(rnd.shuffle(List(1, 2, 3)).sorted)   // List(1, 2, 3)
  println(math.max(3, 7) + math.abs(-4))       // 11
  println((1 to 10).sliding(3).map(_.sum).toList.take(3)) // List(6, 9, 12)
```

`Await` で結果を待つのはサンプル用です。実際のアプリケーションでは `map` / `flatMap` でつなげたまま返すか、Cats Effect や ZIO といった効果系ライブラリを使います。

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を返す関数 `topWords(text: String, n: Int): List[(String, Int)]` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```scala
def topWords(text: String, n: Int): List[(String, Int)] =
  "[a-z']+".r
    .findAllIn(text.toLowerCase)
    .toList
    .groupMapReduce(identity)(_ => 1)(_ + _)    // 単語ごとの回数
    .toList
    .sortBy((word, count) => (-count, word))    // 回数の多い順、同数なら辞書順
    .take(n)

@main def practice(): Unit =
  println(topWords("The cat and the hat. The END and the start", 3))
  // List((the,4), (and,2), (cat,1))
```

</details>
