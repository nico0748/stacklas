---
can:
  - { text: 何百ものファイルに分かれたログを、手元の List と似た書き方で集計できる, see: Spark 4 で大きなログを集計する }
  - { text: 通信のやり直し、時間切れ、後片付けを、部品としてつなげられる, see: Cats Effect 3 で通信を組み立てる }
  - { text: 範囲外のポート番号のような書き間違いを、動かす前に止められる, see: inline で実行前に値を確かめる }
  - { text: 記録した出来事を順に当てはめ、過去の好きな日の状態を求められる, see: 出来事から過去の在庫を計算し直す }
  - { text: API の形を 1 つの値に書き、入力の検査と説明ページまで作れる, see: tapir で API の型から文書まで作る }
note: 例は 1 つずつ別のファイルに保存し、scala run ファイル名 で実行できます。Spark の例だけは Scala 2.13 の波かっこの書き方です。
checked: Scala 3.9.0（JDK 21 と 25）で実行。Cats Effect 3.7.1、tapir 1.14.5、munit 1.3.7、munit-scalacheck 1.3.1。Spark の例は Scala 2.13.18 と、PySpark 4.3.0 に入っている Spark の jar で実行し、using dep での取得は試していない
---

## この言語ならではの書き方

### ブロックを受け取る引数で構文を作る

> やり直しや計測のような「囲む処理」を、`if` や `while` と同じ見た目で呼べるようにする。

```scala
import scala.util.{Failure, Success, Try}

def retry[A](times: Int)(body: => A): A =      // => A は「まだ計算していない A」
  Try(body) match
    case Success(value) => value
    case Failure(e) if times > 1 =>
      println(s"${e.getMessage}（残り ${times - 1} 回）")
      retry(times - 1)(body)
    case Failure(e) => throw e

@main def fetch(): Unit =
  var calls = 0
  val body = retry(3):                         // コロンの下が、丸ごと 1 つの引数になる
    calls += 1
    if calls < 3 then sys.error(s"$calls 回目: 応答なし")
    s"$calls 回目: 200 OK"
  println(body)
  // 1 回目: 応答なし（残り 2 回）
  // 2 回目: 応答なし（残り 1 回）
  // 3 回目: 200 OK
```

型の前に `=>` を付けた引数は「名前渡し」になり、呼ぶ前には計算されません。関数の中で `body` と書いた場所で、その都度計算されます。引数リストを 2 つに分けてあるので、最後の引数だけを `:` と字下げで渡せます。`getOrElse` の既定値や `Try(…)`、`Future { … }` も、この仕組みで作られた普通のメソッドです。

`body` を 2 回書くと、処理も 2 回動きます。

```scala
def report(): String = { print("[集計] "); "合計 42" }

def log(enabled: Boolean, message: => String): Unit = if enabled then println(message)
def twice(message: => String): Unit = { println(message); println(message) }

@main def logs(): Unit =
  log(false, report())        // 何も出ない（report は呼ばれない）
  twice(report())             // 「[集計] 合計 42」が 2 行出る
```

1 回だけ計算したいときは、関数の中で `lazy val text = message` と受けます。使われるまで計算せず、2 回目からは覚えた値を返します。

### case だけで書く部分関数

> 扱える入力だけを書いた関数をつなぎ、当てはまるものだけを選んで変換する。

```scala
type Command = PartialFunction[String, String]

val help: Command = { case "/help" => "/add 本文 | /del 番号" }
val add: Command  = { case s"/add $text" => s"追加: $text" }
val del: Command  = { case s"/del $n" if n.toIntOption.isDefined => s"削除: $n 番" }

@main def bot(): Unit =
  val run = help.orElse(add).orElse(del)
  println(run("/add 牛乳を買う"))               // 追加: 牛乳を買う
  println(run.isDefinedAt("/del 三"))           // false
  println(run.lift("/del 三"))                  // None
  println(List("/del 2", "やあ", "/help").collect(run))
  // List(削除: 2 番, /add 本文 | /del 番号)

  val log = List("GET / 200", "GET /x 404", "起動しました", "POST /x 500")
  println(log.collect { case s"$method $path $code" if code >= "400" => path -> code })
  // List((/x,404), (/x,500))
```

`{ case … }` は `match` を省いた関数で、`PartialFunction` として受け取ると「この入力を扱えるか」を先に聞けます。`collect` は扱えるものだけを変換するので、`filter` と `map` に分けて同じ条件を 2 度書かずに済みます。`case s"/add $text"` は、文字列の補間を逆向きに使って中身を取り出すパターンです。

扱えない入力をそのまま渡すと、`scala.MatchError: /del 三` で止まります。来るものを選べない場所では、`Option` で返す `lift` を通します。`catch` の後ろに並べる `case` も部分関数で、`List` や `Map` も「あるキーだけ扱える」部分関数です（`List("a", "b").lift(5)` は `None`）。

### match に自分の形を足す unapply

> URL や番号の読み取りに名前を付け、`case` の中で入れ子にして使う。

```scala
object Url:
  def unapply(s: String): Option[(String, List[String])] = s match
    case s"https://$rest" => rest.split("/").toList match
      case host :: path => Some((host, path))
      case Nil          => None
    case _ => None

object Num:
  def unapply(s: String): Option[Int] = s.toIntOption

val Sha = "([0-9a-f]{7,40})".r                  // 正規表現も、そのまま形として使える

def describe(s: String): String = s match
  case Url("github.com", List(owner, repo, "pull", Num(id))) => s"$owner/$repo の PR #$id"
  case Url(host, _ :+ last) => s"$host の $last"
  case Url(host, _)         => s"$host のトップ"
  case Sha(id)              => s"コミット ${id.take(7)}"
  case _                    => "不明"

@main def links(): Unit =
  List(
    "https://github.com/scala/scala3/pull/24000",   // scala/scala3 の PR #24000
    "https://docs.scala-lang.org/scala3/book",      // docs.scala-lang.org の book
    "https://scala-lang.org",                       // scala-lang.org のトップ
    "8f3c2a19bd",                                   // コミット 8f3c2a1
  ).foreach(link => println(describe(link)))
```

`case Url(…)` と書くと、`Url.unapply` が呼ばれます。`Some` で返した値が括弧の中へ順に渡り、`None` なら次の `case` に進みます。ケースクラスを分解できるのは、`unapply` が自動で付くからです。返した値の側にも形を書けるので、「GitHub の、4 つ目が数字の URL」が 1 行になります。`_ :+ last` は「最後の 1 つとそれより前」という、標準ライブラリの形です。

小文字で始まる名前だけの `case` は、外の変数との比較になりません。

```scala
@main def shadow(): Unit =
  val limit = 100
  def wrong(n: Int) = n match
    case limit => "上限ちょうど"      // 新しい変数 limit。何にでも一致する
    case _     => "それ以外"
  def right(n: Int) = n match
    case `limit` => "上限ちょうど"    // バッククォートで囲むと、外の limit と比べる
    case _       => "それ以外"
  println(wrong(5))      // 上限ちょうど
  println(right(5))      // それ以外
```

この間違いには、2 つ目の `case` に `Unreachable case` という警告が出ます。

### 重ねる順で動きが変わるトレイト

> 伏せ字や番号付けを 1 つずつ部品にし、使う場所で必要なものだけ重ねる。

```scala
trait Sink:
  def write(line: String): Unit

class Console extends Sink:
  def write(line: String): Unit = println(line)

trait Masked extends Sink:                    // 4 桁以上の数字を隠す
  abstract override def write(line: String): Unit =
    super.write(line.replaceAll("\\d{4,}", "****"))

trait Tagged(id: Int) extends Sink:           // 先頭に処理の番号を付ける
  abstract override def write(line: String): Unit =
    super.write(s"[$id] $line")

@main def sinks(): Unit =
  val a = new Console with Tagged(12345) with Masked
  val b = new Console with Masked with Tagged(12345)
  a.write("card=4111111111111111 ok")          // [12345] card=**** ok
  b.write("card=4111111111111111 ok")          // [****] card=**** ok
```

トレイトの中の `super` は、書いた時点では誰を指すか決まっていません。`new` で並べたときに、右端から左へ順につながります。`a` では伏せ字が先、`b` では番号付けが先に動くので、番号まで隠れるかどうかが変わります。まだ実装のない `super.write` を呼ぶため、`abstract override` と書きます。

組み合わせの数だけクラスを作らずに済みますが、重ねる順を読み違えやすくなります。3 つ、4 つと増えるなら、`Sink` を受け取って `Sink` を返す関数にするほうが追いやすくなります。

トレイトの `val` は、クラスの `val` より先に計算されます。

```scala
trait Named:
  val name: String
  val label = s"<$name>"           // name はまだ入っていない
class Tool extends Named:
  val name = "sbt"

@main def order(): Unit =
  println(Tool().label)            // <null>
```

`lazy val label` にするか、`trait Named(name: String)` のように引数で受け取ると防げます。

### 自分用の文字列補間子

> 埋め込める値の型を決めた `sql"…"` を作り、渡し間違いをコンパイルの時点で止める。

```scala
import java.time.LocalDate

type Param = Int | String | LocalDate          // 埋め込んでよい型
case class Sql(text: String, params: Seq[Param])

extension (sc: StringContext)
  def sql(args: Param*): Sql = Sql(sc.parts.mkString("?"), args)

@main def query(): Unit =
  val name = "' OR 1=1 --"
  val since = LocalDate.of(2026, 4, 1)
  val q = sql"SELECT * FROM users WHERE name = $name AND created >= $since"
  println(q.text)     // SELECT * FROM users WHERE name = ? AND created >= ?
  println(q.params)   // ArraySeq(' OR 1=1 --, 2026-04-01)
```

`sql"a $x b"` は `StringContext("a ", " b").sql(x)` という呼び出しに置き換わります。`s` や `f` も `StringContext` のメソッドなので、拡張メソッドを足せば自分の接頭辞になります。文字列と値が別々に届き、値は `?` の側へ回るため、入力が SQL の一部として読まれることはありません。

引数に型があるので、渡せないものは実行前に分かります。`Option` の値を外し忘れた例です。

```scala
  val id: Option[Int] = Some(1)
  sql"SELECT * FROM users WHERE id = $id"
  // Found:    (id : Option[Int])
  // Required: Param
```

データベースのライブラリ doobie の `sql"…"` も、この仕組みを使っています。

### 記号や代入の裏にあるメソッド

> `xs(0) = 1` や `0 +: xs` を読み解き、自作の型でも同じ書き方を使えるようにする。

```scala
import scala.collection.mutable

class Sheet:
  private val cells = mutable.Map.empty[String, Int]
  private var name = ""
  def apply(cell: String): Int = cells.getOrElse(cell, 0)
  def update(cell: String, value: Int): Unit = cells(cell) = value
  def title: String = name
  def title_=(s: String): Unit = name = s.trim

@main def sugar(): Unit =
  val sheet = Sheet()
  sheet("A1") = 3                  // sheet.update("A1", 3)
  sheet("A1") += 4                 // sheet.update("A1", sheet.apply("A1") + 4)
  sheet.title = " 売上 "           // sheet.title_=(" 売上 ")
  println(s"${sheet.title} ${sheet("A1")} ${sheet("B9")}")     // 売上 7 0

  println(0 +: List(1, 2) :+ 3)    // List(0, 1, 2, 3)
  println(List(1, 2).+:(0))        // List(0, 1, 2)（0 +: List(1, 2) と同じ）
  println(1 + 2 :: 3 * 4 :: Nil)   // List(3, 12)
```

Scala には、演算子という特別な仕組みがほとんどありません。`+` も `::` も、記号の名前を付けたメソッドです。名前が `:` で終わるものだけは、右側の値のメソッドとして呼ばれます。`0 +: xs` と `xs :+ 0` は、`:` のある側がコレクション、と読めます。優先順位は最初の 1 文字で決まるので、`*` は `+` より、`+` は `:` より先に計算されます。

`+=` は、左側の値によって意味が 2 つに分かれます。

```scala
import scala.collection.mutable.ArrayBuffer

@main def plusEq(): Unit =
  val buffer = ArrayBuffer("a")
  var stock = Map("apple" -> 3)
  buffer += "b"                    // buffer.+=("b")。同じ入れ物に足す
  stock += "pear" -> 5             // stock = stock + ("pear" -> 5)
  println(s"$buffer $stock")       // ArrayBuffer(a, b) Map(apple -> 3, pear -> 5)
```

`+=` というメソッドがなければ、`+` してから代入し直す形に置き換わります。`val` に入れた不変のコレクションではどちらも使えず、`value += is not a member of …` というエラーになります。

## 一歩進んだ記法

### boundary で途中から抜ける

> ループや `map` の奥から、最初の失敗を持ってまとめて外へ出る。

```scala
import scala.util.boundary
import scala.util.boundary.{break, Label}

type Fail = Left[String, Nothing]
def attempt[A](body: Label[Fail] ?=> A): Either[String, A] = boundary(Right(body))

extension [A](r: Either[String, A])
  def ok(using Label[Fail]): A = r.fold(e => break(Left(e)), identity)

def port(s: String): Either[String, Int] =
  s.toIntOption.filter(p => p > 0 && p < 65536).toRight(s"ポートが不正: $s")

def parse(lines: List[String]): Either[String, Map[String, Int]] = attempt:
  val ports = for line <- lines yield
    line.split("=") match
      case Array(name, value) => name -> port(value).ok      // 失敗なら attempt の外へ
      case _                  => break(Left(s"= がない: $line"))
  if ports.isEmpty then break(Left("設定が空"))
  ports.toMap

@main def config(): Unit =
  println(parse(List("web=8080", "db=5432")))   // Right(Map(web -> 8080, db -> 5432))
  println(parse(List("web=8080", "db=x")))      // Left(ポートが不正: x)
  println(parse(List("web")))                   // Left(= がない: web)
```

`break(値)` は、値の型に合ういちばん内側の `boundary` を、その値で終わらせます。どこへ抜けるかは `Label` という値で表され、`?=>` と `using` を通って奥の関数まで自動で届きます。`for … yield` で `Either` をつなぐ書き方は、リストの繰り返しと混ざると型が合いません。`.ok` のように抜ける形なら、繰り返しの中でも同じ書き方で済みます。

`break` は、関数をまたぐときは例外として飛びます。間に `Try` があると、そこで止まります。

```scala
import scala.util.{boundary, Try}
import scala.util.boundary.break

@main def swallowed(): Unit =
  val sizes = List(3, 8, 12)
  println(boundary { sizes.foreach(n => if n > 5 then break(n)); 0 })          // 8
  println(boundary { sizes.foreach(n => Try(if n > 5 then break(n))); 0 })     // 0
```

`catch case e: Exception` でも同じことが起きます。条件に合う 1 件を探すだけなら、`find` や `collectFirst` で足ります。

### ?=> で「この中だけ」の操作を作る

> トランザクションの外で保存を呼ぶコードを、コンパイルの時点で止める。

```scala
import scala.annotation.implicitNotFound
import scala.collection.mutable.ArrayBuffer

@implicitNotFound("transaction の中で呼んでください")
class Tx:
  val log = ArrayBuffer.empty[String]

def transaction[A](body: Tx ?=> A): Either[String, A] =
  given tx: Tx = Tx()
  try
    val result = body                         // ここで tx が body の中へ渡る
    println(s"COMMIT ${tx.log.mkString(", ")}")
    Right(result)
  catch case e: Exception =>
    println(s"ROLLBACK ${tx.log.size} 件")
    Left(e.getMessage)

def save(row: String)(using tx: Tx): Unit = tx.log += row

def order(item: String, qty: Int)(using Tx): Int =
  save(s"注文 $item")
  require(qty > 0, s"$item の数量が $qty")
  save(s"在庫 -$qty")
  qty * 100

@main def orders(): Unit =
  println(transaction { order("本", 2) + order("ペン", 1) })
  // COMMIT 注文 本, 在庫 -2, 注文 ペン, 在庫 -1
  // Right(300)
  println(transaction { order("本", 2) + order("ペン", 0) })
  // ROLLBACK 3 件
  // Left(requirement failed: ペン の数量が 0)
```

`Tx ?=> A` は「`Tx` が用意された場所で計算される `A`」という型です。`Tx => A` なら呼ぶ側が `{ tx => … }` と名前を付けて配りますが、`?=>` ではブロックの中の `using` へ自動で渡ります。`transaction` の外に `save("本")` と書くと、`@implicitNotFound` に書いた文がそのままエラーになります。

```text
2 |@main def outside(): Unit = save("本")
  |                                     ^
  |                                     transaction の中で呼んでください
```

止められるのは「呼べる場所」だけです。ブロックの中で `Tx` を外の変数に入れれば持ち出せるので、終わったあとに使われて困るものは実行時にも確かめます。

### F[_] で入れ物の型を後から決める

> 「全部そろったら 1 つにまとめる」処理を 1 度だけ書き、Option にも Future にも使う。

```scala
import scala.concurrent.{Await, Future}
import scala.concurrent.ExecutionContext.Implicits.global
import scala.concurrent.duration.*

trait Combine[F[_]]:                // F は Option や Future のような「型を 1 つ受け取る型」
  def pure[A](a: A): F[A]
  def both[A, B, C](fa: F[A], fb: F[B])(f: (A, B) => C): F[C]

given Combine[Option]:
  def pure[A](a: A) = Some(a)
  def both[A, B, C](fa: Option[A], fb: Option[B])(f: (A, B) => C) =
    fa.zip(fb).map(f(_, _))

given Combine[Future]:
  def pure[A](a: A) = Future.successful(a)
  def both[A, B, C](fa: Future[A], fb: Future[B])(f: (A, B) => C) =
    fa.zipWith(fb)(f)

given [E] => Combine[[X] =>> Either[List[E], X]]:       // Either は型が 2 つ。左を埋めて使う
  def pure[A](a: A) = Right(a)
  def both[A, B, C](fa: Either[List[E], A], fb: Either[List[E], B])(f: (A, B) => C) =
    (fa, fb) match
      case (Right(a), Right(b)) => Right(f(a, b))
      case (a, b) => Left(a.left.getOrElse(Nil) ++ b.left.getOrElse(Nil))

def traverse[F[_]: Combine as F, A, B](xs: List[A])(f: A => F[B]): F[List[B]] =
  xs.foldRight(F.pure(List.empty[B]))((a, rest) => F.both(f(a), rest)(_ :: _))

@main def traversing(): Unit =
  println(traverse(List("1", "2"))(_.toIntOption))        // Some(List(1, 2))
  println(traverse(List("1", "x"))(_.toIntOption))        // None
  val sizes = traverse(List("/a", "/bb"))(path => Future(path.length))
  println(Await.result(sizes, 1.second))                  // List(2, 3)
  def port(s: String) = s.toIntOption.toRight(List(s"$s は数値ではない"))
  println(traverse(List("80", "x", "y"))(port))
  // Left(List(x は数値ではない, y は数値ではない))
```

`List[A]` の `A` を後から決めるのがジェネリクスです。Scala では、外側の `List` のほうも `F[_]` として後から決められます。`traverse` は 1 つで、「まとめる」の意味は `F` ごとの `given` が決めます。`Option` なら 1 つでもなければ `None`、`Future` なら全部を待ち、`Either` では失敗を全部集めました。

`[X] =>> Either[List[E], X]` は、型を受け取って型を返す、型の世界のラムダです。`F[_]: Combine as F` は「`F` に `Combine` の実装があること」という条件で、その実装を `F` という名前で使えます。この `as` と、`with` を書かない `given` は、Scala 3.6 以降の書き方です。

この抽象は Cats というライブラリに `Traverse` や `Applicative` として揃っているので、自分で作る場面は多くありません。1 種類の入れ物しか使わない関数では、`F[_]` にせず `Future` と書きます。

### derives で型から変換を作る

> ケースクラスの項目名と型をコンパイル時に読み、CSV への変換を自動で付ける。

```scala
import scala.compiletime.{constValueTuple, summonAll}
import scala.deriving.Mirror

trait Cell[A]:
  def show(a: A): String
given Cell[Int] = _.toString
given Cell[Boolean] = if _ then "yes" else "no"
given Cell[String] = s =>                              // , " 改行があれば " で囲む
  if s.exists(",\"\n".contains(_)) then "\"" + s.replace("\"", "\"\"") + "\"" else s
given [A: Cell as cell] => Cell[Option[A]] = _.fold("")(cell.show)

class Csv[A](val header: String, val row: A => String)

object Csv:
  inline def derived[A <: Product](using m: Mirror.ProductOf[A]): Csv[A] =
    val names = constValueTuple[m.MirroredElemLabels].toList          // 項目名
    val cells = summonAll[Tuple.Map[m.MirroredElemTypes, Cell]]       // 項目の型ごとの Cell
      .toList.asInstanceOf[List[Cell[Any]]]
    Csv(names.mkString(","),
      _.productIterator.zip(cells).map((v, c) => c.show(v)).mkString(","))

def toCsv[A](rows: List[A])(using csv: Csv[A]): String =
  (csv.header :: rows.map(csv.row)).mkString("\n")

case class Book(title: String, yen: Int, stock: Option[Int], sold: Boolean) derives Csv

@main def exportBooks(): Unit =
  println(toCsv(List(Book("猫, 犬", 1200, Some(3), false), Book("地図", 900, None, true))))
  // title,yen,stock,sold
  // "猫, 犬",1200,3,no
  // 地図,900,,yes
```

`given [A: Cell as cell] => …` は Scala 3.6 以降の書き方です。`derives Csv` と書くと、コンパイラが `Csv.derived` を呼び、結果をその型の `given` にします。`Mirror` には、項目の名前と型がコンパイル時の情報として入っています。Java では、実行時にリフレクションでクラスの中身を調べる方法がよく使われます。こちらはコンパイル時に決まるので、変換の方法がない型を混ぜるとコンパイルが止まります。

```scala
case class Visit(name: String, at: java.time.Instant) derives Csv
// No given instance of type Cell[java.time.Instant] was found
```

JSON ライブラリの `derives ReadWriter`（uPickle）や `derives Codec.AsObject`（circe）も同じ仕組みです。変換を自分で作るのは、社内の形式のように、合うライブラリがないときです。

### inline で実行前に値を確かめる

> 範囲外のポート番号を、プログラムを動かす前にエラーにする。

```scala
import scala.compiletime.{codeOf, error}

object Net:
  opaque type Port = Int
  object Port:
    inline def apply(inline n: Int): Port =
      inline if n > 0 && n < 65536 then n
      else error("ポート番号の範囲外: " + codeOf(n))
    def from(n: Int): Option[Port] = Option.when(n > 0 && n < 65536)(n)
  extension (p: Port) def value: Int = p

import Net.Port

inline def debug[A](inline expr: A): A =
  val result = expr
  println(codeOf(expr) + " = " + result)         // 式を、書いたとおりの文字で出す
  result

@main def ports(): Unit =
  val web = Port(8080)
  println(web.value)                             // 8080
  println(Port.from(70000))                      // None
  val stock = Map("apple" -> 3)
  debug(stock.getOrElse("pear", 0) * 2)
  // stock.getOrElse[Int]("pear", 0) * 2 = 0
```

`inline def` は、呼び出した場所に本体を埋め込みます。`inline if` は埋め込んだ時点で条件を計算し、`error` に進んだら、その文をコンパイルエラーにします。`codeOf` は、渡された式をソースコードの文字列に変えます。推論された `[Int]` まで補われるので、書いた文字と完全に同じではありません。

```text
val p1 = Port(70000)
         ^^^^^^^^^^^
         ポート番号の範囲外: 70000

def read(n: Int) = Port(n)
                   ^^^^^^^
Cannot reduce `inline if` because its condition is not a constant value: n > 0 && n < 65536
```

2 つ目のように、実行するまで分からない値には使えません。コードに直接書く定数は `Port(…)`、設定ファイルや入力から来る値は `Port.from(…)` と、入り口を 2 つ用意します。

## 小さな実装例

### 応答時間の記録から異常な区間を探す

> 「条件が続く間」を切り出す操作を自分で足し、遅くなった時間帯だけを報告する。

サーバーごとに普段の応答時間（中央値）を求め、その何倍かを超えた区間を表示するコマンドです。`spikes.scala` として保存します。

```scala
import scala.io.Source
import scala.util.Using

case class Sample(host: String, time: String, ms: Int)

def parse(line: String): Option[Sample] = line match
  case s"$host,$time,$ms" => ms.toIntOption.map(Sample(host, time, _))
  case _                  => None

def median(xs: Seq[Int]): Int =                    // 偶数個なら中央の 2 つの平均（端数は捨てる）
  val s = xs.sorted
  (s((s.size - 1) / 2) + s(s.size / 2)) / 2

/** 条件が続く間を 1 つの塊にして、塊の列を返す */
def runs[A](xs: List[A])(p: A => Boolean): List[List[A]] =
  List.unfold(xs.dropWhile(!p(_))): rest =>
    Option.when(rest.nonEmpty):
      val (run, next) = rest.span(p)
      (run, next.dropWhile(!p(_)))

@main def spikes(file: String, times: Double): Unit =
  val samples = Using.resource(Source.fromFile(file))(_.getLines().flatMap(parse).toList)
  for
    (host, all) <- samples.groupBy(_.host).toList.sortBy(_._1)
    usual = median(all.map(_.ms))
    run <- runs(all)(_.ms > usual * times)
  do
    val peak = run.maxBy(_.ms)
    println(s"$host ${run.head.time}-${run.last.time} 最大 ${peak.ms}ms（普段 ${usual}ms）")
```

`metrics.csv` を次の内容で用意し、普段の 3 倍を超えた区間を調べます。

```text
host,time,ms
web1,10:00,120
web2,10:00,80
web1,10:01,115
web2,10:01,-
web1,10:02,900
web2,10:02,82
web1,10:03,1450
web2,10:03,85
web1,10:04,125
web1,10:05,130
web1,10:06,640
```

```sh
scala run spikes.scala -- metrics.csv 3
```

```text
web1 10:02-10:03 最大 1450ms（普段 130ms）
web1 10:06-10:06 最大 640ms（普段 130ms）
```

見出し行と `-` の行は `parse` が `None` を返し、`flatMap` で消えます。`List.unfold` は列を 1 つの値へまとめる `fold` の逆で、残りの状態から「次の要素と、その次の状態」を作り、`None` になるまで続けます。`for` の中の `usual = …` は、途中の値に名前を付ける書き方です。

`@main` の引数は型に合わせて変換されます。`3` の代わりに `three` と渡すと、本体に入る前に `Illegal command line` と出て終わります。

### 出来事から過去の在庫を計算し直す

> 現在の個数を上書きせず、出来事の列だけを残して、好きな日の状態を求める。

入荷、出荷、棚卸しの記録から、在庫を計算するプログラムです。`stock.scala` として保存します。

```scala
import java.time.LocalDate

enum Event:
  case Received(sku: String, qty: Int)
  case Shipped(sku: String, qty: Int, to: String)
  case Counted(sku: String, actual: Int)              // 棚卸しで数え直した

case class Entry(on: LocalDate, event: Event)
type Stock = Map[String, Int]

def evolve(stock: Stock, event: Event): Stock = event match
  case Event.Received(sku, qty)   => stock + (sku -> (stock.getOrElse(sku, 0) + qty))
  case Event.Shipped(sku, qty, _) => stock + (sku -> (stock.getOrElse(sku, 0) - qty))
  case Event.Counted(sku, actual) => stock + (sku -> actual)

def ship(stock: Stock, sku: String, qty: Int, to: String): Either[String, Event] =
  val left = stock.getOrElse(sku, 0)
  Either.cond(qty > 0 && qty <= left, Event.Shipped(sku, qty, to), s"$sku は残り $left（注文 $qty）")

@main def ledger(): Unit =
  import Event.*
  def day(d: Int) = LocalDate.of(2026, 4, d)
  val log = Vector(
    Entry(day(1), Received("本", 10)),
    Entry(day(3), Shipped("本", 4, "東京")),
    Entry(day(8), Counted("本", 5)),                  // 帳簿では 6、実物は 5 だった
    Entry(day(9), Received("ペン", 20)))

  def stockOn(date: LocalDate): Stock =
    log.takeWhile(!_.on.isAfter(date)).map(_.event).foldLeft(Map.empty)(evolve)

  println(stockOn(day(5)))                            // Map(本 -> 6)
  println(stockOn(day(30)))                           // Map(本 -> 5, ペン -> 20)
  println(ship(stockOn(day(30)), "本", 2, "大阪"))    // Right(Shipped(本,2,大阪))
  println(ship(stockOn(day(30)), "本", 9, "大阪"))    // Left(本 は残り 5（注文 9）)

  val history = log.map(_.event).scanLeft(Map.empty: Stock)(evolve)
  println(history.map(_.getOrElse("本", 0)))          // Vector(0, 10, 6, 5, 5)
```

`evolve` は状態と出来事から次の状態を返すだけなので、`foldLeft` に渡せば最後の状態が、`scanLeft` に渡せば途中の状態がすべて得られます。`Map` は不変で、履歴の 1 つ 1 つが後の変更で書き換わることもありません。

出来事の種類を増やすと、書き足す場所をコンパイラが教えます。`Event` に `case Returned(sku: String, qty: Int)` を足した直後の警告です。

```text
match may not be exhaustive.
It would fail on pattern case: Event.Returned(_, _)
```

`//> using option -Werror` をファイルの先頭に書くと、警告が残っている間はコンパイルが通りません。`case _ =>` で残りをまとめてしまうと、この知らせは出なくなります。

### 依存関係どおりに並べて実行する

> 前の処理が終わったものから外部コマンドを同時に動かし、失敗したら後ろだけを止める。

タスクの一覧から、並べられるものを並べて実行するビルド係です。仮想スレッドを使うので JDK 21 以降で動かします。`build.scala` として保存します。

```scala
import java.util.concurrent.Executors
import scala.concurrent.duration.*
import scala.concurrent.{Await, ExecutionContext, Future}
import scala.sys.process.*
import scala.util.Try

case class Task(name: String, command: String, deps: String*)

val tasks = List(                                  // 依存先は、自分より上に書く
  Task("deps", "sleep 0.5"),
  Task("lint", "sleep 0.3"),
  Task("compile", "sleep 1", "deps"),
  Task("docs", "ls /no-such-dir", "deps"),
  Task("test", "sleep 0.8", "compile"),
  Task("package", "sleep 0.3", "test", "docs"),
)

given ExecutionContext =                           // タスク 1 つに仮想スレッドを 1 本使う
  ExecutionContext.fromExecutorService(Executors.newVirtualThreadPerTaskExecutor())

@main def build(): Unit =
  val begin = System.nanoTime
  def now = f"${(System.nanoTime - begin) / 1e9}%.1f 秒"

  def run(task: Task): Unit =
    println(s"$now 開始 ${task.name}")
    val code = task.command.!                      // 外部コマンドを動かし、終了コードを得る
    if code != 0 then sys.error(s"${task.name} が終了コード $code で失敗")
    println(s"$now 完了 ${task.name}")

  val started = tasks.foldLeft(Map.empty[String, Future[Unit]]): (done, task) =>
    val ready = Future.traverse(task.deps)(done)   // Map は「名前 => Future」の関数でもある
    done + (task.name -> ready.flatMap(_ => Future(run(task))))

  val results = for task <- tasks yield
    Try(Await.result(started(task.name), 1.minute)).fold(_.getMessage, _ => "OK")
  for (task, result) <- tasks.zip(results) do println(s"${task.name}: $result")
```

```sh
scala run build.scala
```

時刻は実行のたびに変わります。

```text
0.1 秒 開始 lint
0.1 秒 開始 deps
0.4 秒 完了 lint
0.6 秒 完了 deps
0.6 秒 開始 compile
0.6 秒 開始 docs
ls: cannot access '/no-such-dir': No such file or directory
1.6 秒 完了 compile
1.6 秒 開始 test
2.5 秒 完了 test
deps: OK
lint: OK
compile: OK
docs: docs が終了コード 2 で失敗
test: OK
package: docs が終了コード 2 で失敗
```

`Future` は作った時点で動き始めるので、`foldLeft` が終わったときには全タスクの予約が済んでいます。`compile` と `docs` は同じ `deps` の終わりを待ち、そろって始まります。順番を決めるコードはなく、「依存先の `Future` の続きとして自分を作る」だけです。

`docs` が失敗すると、それを待つ `package` には同じ例外が届き、`run` は呼ばれません。関係のない `test` は最後まで動きます。依存先を下に書くと、`Map` にまだ名前がないため、`foldLeft` の途中で `key not found: deps` となって止まります。文字列の後ろの `.!` は `scala.sys.process` が足すメソッドで、`"ls" #| "wc -l"` のようにコマンドをつなぐこともできます。

## ライブラリと組み合わせる

### Spark 4 で大きなログを集計する

> List と同じ `filter` や `map` で書いた処理を、たくさんのファイルに分けて実行させる。

Spark 4 は Scala 2.13 向けに配布されています。次の `visits.scala` では、ファイルの先頭で Scala の版も指定します。

```scala
//> using scala 2.13
//> using dep org.apache.spark::spark-sql:4.3.0
import org.apache.spark.sql.SparkSession
import org.apache.spark.sql.functions._

case class Visit(user: String, path: String, ms: Long)

object Visits {
  def main(args: Array[String]): Unit = {
    val spark = SparkSession.builder().master("local[*]").getOrCreate()
    import spark.implicits._

    val visits = spark.read.option("header", true)
      .schema("user STRING, path STRING, ms LONG")
      .csv(args(0)).as[Visit]              // フォルダーの中の全ファイルで 1 つの Dataset

    visits.filter(_.ms > 200).map(v => (v.user, v.path)).distinct().orderBy("_1").show()

    visits.groupBy($"path")                // 列を指定して書く集計
      .agg(count("*").as("n"), round(avg($"ms"), 1).as("avg_ms"),
        max($"ms").as("max_ms"))
      .orderBy($"avg_ms".desc)
      .show()

    spark.stop()
  }
}
```

`logs/0401.csv` と `logs/0402.csv` を用意します。

```text
user,path,ms
ann,/search,340
bob,/top,40
ann,/item,90
```

```text
user,path,ms
ann,/search,900
cid,/top,35
bob,/search,210
```

動作のログは標準エラーに出るので、ファイルへ分けます。

```sh
scala run visits.scala -- logs 2> spark.log
```

```text
+---+-------+
| _1|     _2|
+---+-------+
|ann|/search|
|bob|/search|
+---+-------+

+-------+---+------+------+
|   path|  n|avg_ms|max_ms|
+-------+---+------+------+
|/search|  3| 483.3|   900|
|  /item|  1|  90.0|    90|
|   /top|  2|  37.5|    40|
+-------+---+------+------+
```

`Dataset[Visit]` には `List` と同じ `filter` や `map` があり、`_.ms` は `Visit` の項目として型が調べられます。違うのは動き方です。`show` のような結果を求める呼び出しまでは計画を立てるだけで、実行するときはデータを小分けにして、並べて処理します。`master("local[*]")` は手元の全コアを使う指定で、クラスタで動かすときは、この指定を外してから `spark-submit` に渡します。コードに書いた `master` は、コマンドの指定より優先されるためです。

型の付くラムダと、`$"ms"` のような列の式では、Spark に見えるものが違います。

```scala
    visits.filter(_.ms > 200).explain()       // PushedFilters: []
    visits.filter($"ms" > 200).explain()
    // PushedFilters: [IsNotNull(ms), GreaterThan(ms,200)]
```

ラムダの中身は Spark から読めないので、全部の行を `Visit` に組み立ててから呼びます。列の式なら、条件がファイルを読む段階まで届き、使う列だけを読みます。一方、`$"mss"` のような列名の間違いは実行するまで分かりません（ラムダの `_.mss` はコンパイルエラーです）。絞り込みと集計は列の式で書き、式にしにくい変換だけをラムダにします。

### Cats Effect 3 で通信を組み立てる

> やり直し、時間切れ、同時実行数の上限、接続の片付けを、値としてつないでから動かす。

```scala
//> using dep org.typelevel::cats-effect:3.7.1
import cats.effect.syntax.all.*
import cats.effect.{IO, IOApp, Resource}
import cats.syntax.all.*
import scala.concurrent.duration.*

extension [A](io: IO[A])
  def retry(times: Int, wait: FiniteDuration): IO[A] = io.handleErrorWith: e =>
    if times <= 1 then IO.raiseError(e)
    else IO.println(e.getMessage) *> IO.sleep(wait) *> io.retry(times - 1, wait * 2)

val connection = Resource.make(IO.println("接続").as("db"))(_ => IO.println("切断"))

def price(db: String, item: String): IO[Int] = item match     // 通信の代わり
  case "本"   => IO.sleep(100.millis).as(1200)
  case "地図" => IO.raiseError(RuntimeException("地図: 応答なし"))
  case _      => IO.sleep(5.seconds).as(300).onCancel(IO.println(s"$item: 取り消し"))

object Prices extends IOApp.Simple:
  def run: IO[Unit] = connection.use: db =>
    for
      results <- List("本", "地図", "ペン").parTraverseN(2): item =>     // 同時に 2 件まで
                   price(db, item).retry(3, 50.millis).timeout(1.second).attempt
      _       <- results.traverse_(result => IO.println(result))
    yield ()
```

```text
接続
地図: 応答なし
地図: 応答なし
ペン: 取り消し
Right(1200)
Left(java.lang.RuntimeException: 地図: 応答なし)
Left(java.util.concurrent.TimeoutException: 1 second)
切断
```

標準の `Future` は、作った瞬間に動き始め、結果は 1 つに決まります。やり直すには `Future` を作る処理ごと渡し直すしかなく、途中で止める方法もありません。`IO` は「実行すると何が起きるか」を表す値で、`run` から返して初めて動きます。だから `io.retry(…)` のように、同じ `io` を何度でも使う部品を後から足せます。`*>` は「左が終わったら右」です。

時間切れになった `ペン` は、5 秒待たずに取り消されます。`Resource` は開く処理と閉じる処理の組で、途中で失敗しても取り消されても「切断」が最後に動きます。

つなぎ忘れた `IO` は、何も起こさずに消えます。

```scala
//> using dep org.typelevel::cats-effect:3.7.1
import cats.effect.{IO, IOApp}

object Lost extends IOApp.Simple:
  def run: IO[Unit] =
    IO.println("保存しました")          // どこにもつながっていない
    IO.println("終わり")
// 終わり
```

`//> using option -Wnonunit-statement` を足すと、`unused value of type cats.effect.IO[Unit]` と警告されます。

### tapir で API の型から文書まで作る

> URL、引数、戻り値の形を 1 つの値に書き、サーバーと OpenAPI の説明ページの両方に使う。

このサーバーは JDK 21 以降で動きます。`api.scala` として保存し、`scala run api.scala` で起動します。

```scala
//> using dep com.softwaremill.sttp.tapir::tapir-netty-server-sync:1.14.5
//> using dep com.softwaremill.sttp.tapir::tapir-json-upickle:1.14.5
//> using dep com.softwaremill.sttp.tapir::tapir-swagger-ui-bundle:1.14.5
import sttp.shared.Identity
import sttp.tapir.*
import sttp.tapir.generic.auto.*
import sttp.tapir.json.upickle.*
import sttp.tapir.server.netty.sync.NettySyncServer
import sttp.tapir.swagger.bundle.SwaggerInterpreter
import upickle.default.ReadWriter

case class Book(id: Int, title: String) derives ReadWriter
val books = List(Book(1, "猫と犬"), Book(2, "世界地図"))

val search: PublicEndpoint[(String, Int), String, List[Book], Any] =
  endpoint.get
    .in("books" / query[String]("q") / query[Int]("limit").default(10))
    .errorOut(stringBody)
    .out(jsonBody[List[Book]])

@main def serve(): Unit =
  val api = search.handle: (q, limit) =>
    if limit > 100 then Left("limit は 100 まで")
    else Right(books.filter(_.title.contains(q)).take(limit))
  val docs = SwaggerInterpreter()
    .fromServerEndpoints[Identity](List(api), "本の API", "1.0")
  NettySyncServer().port(8080).addEndpoints(api :: docs).startAndWait()
```

```sh
curl 'localhost:8080/books?q=%E7%8C%AB'     # [{"id":1,"title":"猫と犬"}]
curl 'localhost:8080/books?q=a&limit=500'   # limit は 100 まで
curl 'localhost:8080/books?q=a&limit=ten'   # Invalid value for: query parameter limit
curl 'localhost:8080/books'                 # Invalid value for: query parameter q (missing)
```

`search` は、まだ何もしない「API の形」です。`PublicEndpoint[(String, Int), String, List[Book], Any]` は、入力、エラー、成功の型を表します。`handle` に渡す関数の引数は、この入力の型に合わせて `(q, limit)` になり、`Right` で違う型を返すとコンパイルが止まります。引数がない、数字でない、という検査は関数に届く前に済みます。

URL を自分で読み取るサーバーでは、引数の取り出し、検査、説明の文書を別々に書くので、どれかだけ直すとずれます。tapir では `search` から文書も作るので、`http://localhost:8080/docs` の説明ページに `limit` の既定値 `10` まで出ます。同じ値から、呼び出す側のクライアントを作るライブラリもあります。

`/` は、パスだけでなく引数の区切りにも使います。上の URL は `/books/q/limit` ではなく、`/books?q=…&limit=…` です。

### munit と ScalaCheck でテストする

> 例を 1 つずつ書く代わりに、いつも成り立つ式を書いて、破る入力を探させる。

`split.test.scala` として保存し、`scala test .` で実行します。

```scala
//> using test.dep org.scalameta::munit:1.3.7
//> using test.dep org.scalameta::munit-scalacheck:1.3.1
import org.scalacheck.Gen
import org.scalacheck.Prop.forAll

def splitBill(total: Int, people: Int): List[Int] =
  List.fill(people)(total / people)                     // 端数を忘れている

class SplitBillTest extends munit.ScalaCheckSuite:
  val totals = Gen.choose(0, 100_000)
  val people = Gen.choose(1, 20)

  property("合計は元の金額になる"):
    forAll(totals, people): (total, n) =>
      assertEquals(splitBill(total, n).sum, total)

  test("人数に文字列は渡せない"):
    val errors = compileErrors("""splitBill(1000, "3")""")
    assert(errors.contains("Required: Int"), errors)
```

`property` は、`Gen` が作る値で同じ検査を 100 回くり返します。失敗すると、使った値が表示されます（値は実行のたびに変わります）。

```text
Falsified after 0 passed tests.
> ARG_0: 1
> ARG_1: 0
> ARG_0_ORIGINAL: 47202
> ARG_1_ORIGINAL: 17
```

`ORIGINAL` が最初に見つかった値です。ScalaCheck は、原因を読みやすくするために値を小さくしながら失敗を探し直します。このとき `Gen.choose(1, 20)` の範囲は守られず、起きないはずの「0 人」が報告されました。`forAll` を `forAllNoShrink` に替えると、`ARG_0: 70122`、`ARG_1: 14` のように、範囲の中の値がそのまま出ます。

端数を先頭の人から 1 円ずつ配るように直すと、テストは通ります。

```scala
def splitBill(total: Int, people: Int): List[Int] =
  val (each, rest) = (total / people, total % people)
  List.tabulate(people)(i => if i < rest then each + 1 else each)
```

`compileErrors` は、文字列に書いたコードをコンパイルしてみて、エラー文を返します。「この使い方は書けないはず」という型の約束も、テストに残せます。
