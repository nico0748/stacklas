---
intro: Kotlin の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは main 関数を含む 1 ファイルとして完結しているので、そのまま Kotlin Playground に貼って実行できます。
requires: Kotlin 2.0 以降（JDK 17 以降。コルーチンの例は kotlinx.coroutines ライブラリが必要）
playground: https://play.kotlinlang.org/
resources:
  - { label: Kotlin 公式ドキュメント, url: https://kotlinlang.org/docs/home.html }
  - { label: 基本構文（Basic syntax）, url: https://kotlinlang.org/docs/basic-syntax.html }
  - { label: コルーチン入門, url: https://kotlinlang.org/docs/coroutines-basics.html }
---

### はじめの一歩

`hello.kt` を作ります。プログラムは `main` 関数から始まります。行末のセミコロンは不要です。

```kotlin
fun main() {
    println("Hello, World!")
    print("名前は? ")
    val name = readln()
    println("こんにちは、$name さん")
}
```

コマンドラインのコンパイラ `kotlinc` で JAR にして、`java` で実行します。普段の開発では IntelliJ IDEA や Gradle を使うのが一般的です。

```sh
kotlinc hello.kt -include-runtime -d hello.jar
java -jar hello.jar
```

ブロックは `{}` で囲みます。インデントに意味はありませんが、スペース 4 つで揃えるのが慣例です。

### val と var、基本の型

`val` は再代入できない変数、`var` は再代入できる変数です。迷ったらまず `val` を使います。型は代入した値から推論されますが、`: 型` で明示もできます。

```kotlin
fun main() {
    val count = 3              // Int（32 ビット整数）
    val big = 10_000_000_000L  // Long（64 ビット整数）
    val price = 1.5            // Double（浮動小数点数）
    val title: String = "Stacklas"
    val isOk = true            // Boolean
    val initial = 'K'          // Char（1 文字）

    var total = 0
    total += count             // var なので再代入できる
    // count = 4               // val なのでコンパイルエラー

    println(7 / 2)             // 3（整数どうしの割り算は切り捨て）
    println(7 % 2)             // 1
    println(7 / 2.0)           // 3.5
    println("42".toInt() + 1)  // 43
    println(price.toInt())     // 1（明示的な変換が必要）
    println("$title $isOk $initial $big $total")
}
```

Kotlin では `Int` から `Long` のような暗黙の型変換は行われません。`toLong()` や `toDouble()` で明示的に変換します。

### 文字列テンプレート

`$変数` や `${式}` で値を文字列に埋め込めます。三重引用符 `"""` は改行やバックスラッシュをそのまま書ける生文字列です。

```kotlin
fun main() {
    val lang = "kotlin"
    println("${lang.uppercase()} は ${lang.length} 文字")  // KOTLIN は 6 文字
    println("%.2f".format(3.14159))                       // 3.14

    val s = "  a,b,c  "
    println(s.trim().split(","))          // [a, b, c]
    println(listOf("x", "y", "z").joinToString("-"))  // x-y-z
    println("ko" in lang)                 // true
    println(lang.startsWith("ko"))        // true
    println(lang.replace("k", "K"))       // Kotlin
    println(lang[0])                      // k
    println(lang.substring(1, 4))         // otl
    println(lang.first() + "/" + lang.last())  // k/n

    val json = """
        {"name": "$lang"}
    """.trimIndent()                      // 共通の字下げを取り除く
    println(json)
}
```

### if と when

`if` と `when` は値を返す「式」として使えます。そのため三項演算子はありません。`when` は他の言語の switch に相当し、範囲や型でも分岐できます。

```kotlin
fun grade(score: Int): String = when {
    score >= 80 -> "A"
    score >= 60 -> "B"
    else -> "C"
}

fun describe(x: Any): String = when (x) {
    0 -> "ゼロ"
    in 1..9 -> "1 桁の数"           // 範囲に含まれるか
    is String -> "文字列（${x.length} 文字）"  // 型チェック（自動でキャストされる）
    else -> "その他"
}

fun main() {
    val score = 72
    val label = if (score >= 60) "合格" else "不合格"
    println("${grade(score)} $label")   // B 合格
    println(describe(5))                // 1 桁の数
    println(describe("hi"))             // 文字列（2 文字）
}
```

### ループと範囲

`1..5` は 5 を含む範囲、`0 until 5`（または `0..<5`）は 5 を含まない範囲です。`step` や `downTo` で刻み幅や向きを変えられます。

```kotlin
fun main() {
    for (i in 0..<3) println(i)               // 0, 1, 2
    for (i in 10 downTo 0 step 5) println(i)  // 10, 5, 0

    val fruits = listOf("apple", "banana")
    for ((i, fruit) in fruits.withIndex()) {
        println("$i $fruit")
    }

    repeat(2) { println("2 回実行") }

    var n = 0
    while (n < 3) {
        n++
    }

    outer@ for (x in 1..3) {                  // ラベル付きで外側のループを抜ける
        for (y in 1..3) {
            if (x * y == 4) break@outer
        }
    }
}
```

### 関数と名前付き引数

`fun 名前(引数: 型): 戻り値の型` で定義します。式 1 つで済む関数は `=` で書けます。引数にはデフォルト値を付けられ、呼び出し側では名前を指定して渡せます。

```kotlin
fun greet(name: String, greeting: String = "こんにちは"): String {
    return "$greeting、$name"
}

fun square(x: Int) = x * x           // 単一式関数（戻り値の型は推論）

fun total(vararg nums: Int): Int = nums.sum()   // 可変長引数

fun main() {
    println(greet("Nico"))                       // こんにちは、Nico
    println(greet("Nico", greeting = "やあ"))     // やあ、Nico
    println(greet(greeting = "おはよう", name = "Ann"))  // 順番を入れ替えてもよい
    println(square(7))                           // 49
    println(total(1, 2, 3))                      // 6
}
```

戻り値がない関数の戻り値の型は `Unit` で、省略できます。

### ラムダと高階関数

ラムダ式は `{ 引数 -> 本体 }` と書きます。引数が 1 つなら `it` で参照できます。関数の最後の引数がラムダのときは、括弧の外に出して書けます（末尾ラムダ）。

```kotlin
fun applyTwice(x: Int, f: (Int) -> Int): Int = f(f(x))

fun main() {
    val double: (Int) -> Int = { n -> n * 2 }
    println(double(5))                         // 10

    println(applyTwice(3) { it + 10 })         // 23（末尾ラムダ）
    println(applyTwice(3, ::addOne))           // 5（関数参照）

    val words = listOf("bb", "a", "ccc")
    println(words.sortedBy { it.length })      // [a, bb, ccc]
    println(words.map { it.uppercase() })      // [BB, A, CCC]
}

fun addOne(n: Int) = n + 1
```

### コレクション

`listOf` / `setOf` / `mapOf` は読み取り専用、`mutableListOf` などは変更可能なコレクションを作ります。`map` や `filter` などの操作は新しいコレクションを返します。

```kotlin
fun main() {
    val nums = mutableListOf(3, 1, 2)
    nums.add(5)
    nums.sort()                               // その場で並べ替え → [1, 2, 3, 5]
    println("${nums.last()} ${nums.size} ${nums.sum()}")

    val user = mutableMapOf("name" to "Ann", "age" to "20")
    user["email"] = "ann@example.com"
    println(user.getOrDefault("phone", "未登録"))
    for ((key, value) in user) println("$key $value")

    val tags = setOf("web", "cli", "web")     // 重複なし → [web, cli]
    println(tags intersect setOf("cli", "ai")) // [cli]

    val squares = (0..9).filter { it % 2 == 0 }.map { it * it }
    println(squares)                          // [0, 4, 16, 36, 64]

    val (first, second) = listOf(1, 2, 3)     // 分割代入
    println("$first $second")                 // 1 2
}
```

### null 安全

Kotlin の型は標準で null を受け付けません。null になりうる変数は `String?` のように `?` を付けて宣言し、使うときに null の扱いをコンパイラに強制されます。

```kotlin
fun findUser(id: Int): String? = if (id == 1) "Ann" else null

fun main() {
    val name: String? = findUser(2)

    // println(name.length)            // コンパイルエラー（null かもしれない）
    println(name?.length)              // null（安全呼び出し）
    println(name ?: "ゲスト")           // ゲスト（エルビス演算子で既定値）

    if (name != null) {
        println(name.length)           // チェック後は String として扱える（スマートキャスト）
    }

    val len = findUser(1)?.length ?: 0
    println(len)                       // 3

    val port = "8080x".toIntOrNull() ?: 80   // 変換に失敗すると null
    println(port)                      // 80
}
```

`!!` を付けると「null ではない」と断言できますが、null だった場合は例外になります。できるだけ `?.` と `?:` で書きましょう。

### クラスとデータクラス

コンストラクタの引数に `val` / `var` を付けると、そのままプロパティになります。値をまとめるだけのクラスは `data class` にすると、`toString` や `equals`、`copy` が自動で作られます。

```kotlin
class Counter(start: Int = 0) {
    var value = start
        private set                   // 外からは読み取り専用

    fun increment(step: Int = 1): Counter {
        value += step
        return this
    }

    override fun toString() = "Counter($value)"
}

data class Tool(val name: String, val stars: Int = 0, val tags: List<String> = emptyList()) {
    val popular: Boolean
        get() = stars >= 10_000       // 計算プロパティ
}

fun main() {
    println(Counter().increment().increment(5))   // Counter(6)

    val t = Tool("ktor", 14_000, listOf("kotlin", "web"))
    println(t)            // Tool(name=ktor, stars=14000, tags=[kotlin, web])
    println(t.popular)    // true
    println(t == Tool("ktor", 14_000, listOf("kotlin", "web")))  // true（中身で比較）
    println(t.copy(stars = 0))                    // 一部だけ変えた複製
}
```

クラスは標準で継承できません。継承させたいクラスには `open` を付け、子クラスは `class Child : Parent()` と書きます。

### インターフェースと拡張関数

インターフェースには実装付きのメソッドも書けます。拡張関数を使うと、既存のクラス（`String` など）に後からメソッドを追加したように書けます。

```kotlin
interface Shape {
    val name: String
    fun area(): Double
    fun describe() = "$name の面積は ${"%.1f".format(area())}"  // デフォルト実装
}

class Circle(val r: Double) : Shape {
    override val name = "円"
    override fun area() = Math.PI * r * r
}

class Rect(val w: Double, val h: Double) : Shape {
    override val name = "長方形"
    override fun area() = w * h
}

fun String.slugify(): String = lowercase().split(" ").joinToString("-")  // 拡張関数

val List<Shape>.totalArea: Double
    get() = sumOf { it.area() }        // 拡張プロパティ

fun main() {
    val shapes = listOf(Circle(1.0), Rect(2.0, 3.0))
    shapes.forEach { println(it.describe()) }
    println("%.2f".format(shapes.totalArea))   // 9.14
    println("Hello Stacklas".slugify())        // hello-stacklas
}
```

### sealed クラスと enum

`enum class` は決まった値の集合を表します。`sealed interface`（または `sealed class`）は「この型の種類はこれで全部」と宣言でき、`when` で全パターンを網羅すると `else` が不要になります。種類ごとに違うデータを持たせたいときに使います。

```kotlin
enum class Level(val label: String) {
    LOW("低"), MID("中"), HIGH("高");

    fun next(): Level = entries[(ordinal + 1) % entries.size]
}

sealed interface Result {
    data class Success(val data: String) : Result
    data class Failure(val code: Int, val message: String) : Result
    data object Loading : Result
}

fun render(r: Result): String = when (r) {      // 全パターン網羅なので else 不要
    is Result.Success -> "成功: ${r.data}"
    is Result.Failure -> "失敗(${r.code}): ${r.message}"
    Result.Loading -> "読み込み中..."
}

fun main() {
    println(Level.MID.label)                   // 中
    println(Level.HIGH.next())                 // LOW
    println(Level.valueOf("LOW"))              // 文字列から enum へ
    println(render(Result.Success("OK")))
    println(render(Result.Failure(404, "Not Found")))
    println(render(Result.Loading))
}
```

### 例外処理

`try` も式なので、値を返せます。Kotlin には Java のような検査例外（throws 宣言の強制）はありません。`require` や `check` を使うと前提条件のチェックを短く書けます。

```kotlin
class ConfigError(message: String) : Exception(message)   // 独自の例外

fun parsePort(text: String): Int {
    val port = text.toIntOrNull() ?: throw ConfigError("数値ではありません: $text")
    require(port in 1..65535) { "範囲外のポート番号: $port" }  // IllegalArgumentException
    return port
}

fun main() {
    try {
        parsePort("http")
    } catch (e: ConfigError) {
        println("エラー: ${e.message}")
    } finally {
        println("必ず実行")
    }

    val port = try { parsePort("99999") } catch (e: IllegalArgumentException) { 80 }
    println(port)                                         // 80

    val result = runCatching { parsePort("8080") }        // 例外を Result で包む
    println(result.getOrElse { 80 })                      // 8080
}
```

### スコープ関数（let / apply / also / run）

オブジェクトに対して一時的なブロックを実行する関数群です。ブロック内での参照方法（`it` か `this`）と、戻り値（ブロックの結果かオブジェクト自身か）が違います。

```kotlin
data class Server(var host: String = "localhost", var port: Int = 80)

fun main() {
    // apply: this で設定して、オブジェクト自身を返す（初期化に便利）
    val server = Server().apply {
        host = "example.com"
        port = 8080
    }

    // also: it で受け取り、オブジェクト自身を返す（ログなどの副作用に）
    val list = mutableListOf(1, 2).also { println("作成: $it") }

    // let: it で受け取り、ブロックの結果を返す（null チェックと組み合わせることが多い）
    val env: String? = System.getenv("HOME")
    val length = env?.let { it.length } ?: 0

    // run: this で受け取り、ブロックの結果を返す
    val url = server.run { "http://$host:$port" }

    println("$url $length $list")
}
```

| 関数 | 参照 | 戻り値 |
| --- | --- | --- |
| `let` | `it` | ブロックの結果 |
| `run` | `this` | ブロックの結果 |
| `apply` | `this` | オブジェクト自身 |
| `also` | `it` | オブジェクト自身 |

### コルーチンの基本

コルーチンは、I/O 待ちのような時間のかかる処理を並行に進める仕組みです。`suspend` 関数の中では `delay` などで処理を中断でき、その間スレッドは別の処理に使われます。`kotlinx-coroutines-core` ライブラリが必要です（Kotlin Playground では最初から使えます）。

```kotlin
import kotlinx.coroutines.*

suspend fun fetch(name: String, ms: Long): String {
    delay(ms)                       // ここで中断し、他のコルーチンに処理を譲る
    return "$name 完了"
}

fun main() = runBlocking {          // コルーチンが終わるまで待つ入口
    val a = async { fetch("A", 1000) }
    val b = async { fetch("B", 1000) }
    println(listOf(a.await(), b.await()))   // 約 1 秒で 2 つとも終わる

    val job = launch {              // 結果を返さないコルーチン
        repeat(3) { i ->
            println("作業中 $i")
            delay(100)
        }
    }
    job.join()                      // 終わるまで待つ
}
```

Gradle プロジェクトでは `build.gradle.kts` の `dependencies` に `implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:<バージョン>")` を追加します。

### よく使う標準ライブラリ

コレクション操作の関数が豊富で、多くの処理をループなしで書けます。

```kotlin
import kotlin.random.Random

fun main() {
    val words = "a b a c b a".split(" ")
    println(words.groupingBy { it }.eachCount())        // {a=3, b=2, c=1}
    println(words.distinct())                           // [a, b, c]
    println(listOf("apple", "avocado", "banana").groupBy { it.first() })
    // {a=[apple, avocado], b=[banana]}

    val nums = listOf(5, 3, 8, 1)
    println(nums.maxOrNull())                           // 8
    println(nums.sortedDescending().take(2))            // [8, 5]
    println(nums.partition { it > 3 })                  // ([5, 8], [3, 1])
    println(nums.chunked(2))                            // [[5, 3], [8, 1]]
    println(listOf(1, 2).zip(listOf("a", "b")))         // [(1, a), (2, b)]
    println(nums.fold(0) { acc, n -> acc + n })         // 17

    println(Regex("""\d+""").findAll("v1.2.30").map { it.value }.toList())  // [1, 2, 30]
    println(Random.nextInt(1, 7))                       // 1〜6 のサイコロ
    println(buildString { append("a"); append(1) })    // a1
}
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を返す関数 `topWords(text)` を書いてみましょう。大文字・小文字は区別しません。

<details>
<summary>解答例</summary>

```kotlin
fun topWords(text: String, n: Int = 3): List<Pair<String, Int>> =
    Regex("[a-z']+")
        .findAll(text.lowercase())
        .map { it.value }
        .groupingBy { it }
        .eachCount()
        .entries
        .sortedByDescending { it.value }   // 安定ソートなので同数は出現順のまま
        .take(n)
        .map { it.key to it.value }

fun main() {
    println(topWords("The cat and the hat. The END and the start"))
    // [(the, 4), (and, 2), (cat, 1)]
}
```

</details>
