---
can:
  - { text: 設定ファイルや画面の構造を、型の付いた専用の書式で Kotlin のコードのまま書ける, see: レシーバー付きラムダで専用の書式を作る }
  - { text: 複数の通信を同時に走らせ、要らなくなった分をまとめて止められる, see: いちばん速い配布元を選ぶスクリプト }
  - { text: ID の取り違えや null の見落としを、実行する前にコンパイラに見つけさせられる, see: value class で ID の取り違えを防ぐ }
  - { text: 同じコードを、JVM のライブラリとしても JavaScript のモジュールとしても配れる, see: 1 つの関数を JVM と JavaScript に配る }
  - { text: 状態を渡すだけで表示が決まる Android の画面を、XML なしで作れる, see: Jetpack Compose で画面を関数にする }
checked: Kotlin 2.5.0（JDK 27）で実行。kotlinx.coroutines 1.11.0、kotlinx.serialization 1.13.0、Ktor 3.6.3。Gradle 8.14（JDK 21）でビルドし、JavaScript は Node.js 24 で実行。Compose の例はデスクトップ版（Compose Multiplatform 1.5.12）で確かめ、Android では動かしていない
---

## この言語ならではの書き方

### レシーバー付きラムダで専用の書式を作る

> `job("test") { +"…" }` のような入れ子の書式を、ふつうの関数だけで用意する。

```kotlin
@DslMarker annotation class WorkflowDsl

@WorkflowDsl class Workflow(val name: String) {
    val jobs = mutableListOf<Job>()
    fun job(id: String, build: Job.() -> Unit) { jobs += Job(id).apply(build) }
}

@WorkflowDsl class Job(val id: String) {
    var runsOn = "ubuntu-latest"
    val steps = mutableListOf<String>()
    operator fun String.unaryPlus() { steps += this }      // +"…" で手順を足す
}

fun workflow(name: String, build: Workflow.() -> Unit) = Workflow(name).apply(build)

fun main() {
    val ci = workflow("CI") {
        for (jdk in listOf(21, 25)) {                      // 書式の中でもループが使える
            job("test-$jdk") {
                if (jdk == 25) runsOn = "ubuntu-24.04"
                +"setup-java $jdk"
                +"./gradlew test"
            }
        }
    }
    ci.jobs.forEach { println("${it.id} (${it.runsOn}) ${it.steps}") }
}
// test-21 (ubuntu-latest) [setup-java 21, ./gradlew test]
// test-25 (ubuntu-24.04) [setup-java 25, ./gradlew test]
```

`Job.() -> Unit` は、「`Job` を `this` として実行するラムダ」の型です。`{ }` の中では `this.` を省けるので、`runsOn = …` や `+"…"` が専用の構文のように見えます。Gradle の `build.gradle.kts`、[Ktor](/entries/ktor/) のルーティング、標準の `buildString` や `buildList` もこの形です。

`@DslMarker` は、内側のラムダから外側の `this` を黙って使うのを禁じる印です。これがないと、`job { job("inner") { … } }` と書き間違えても外側の `Workflow` に足されて、そのまま動きます。印があると次のエラーで止まります。

```text
error: 'fun job(id: String, build: Job.() -> Unit): Unit' cannot be called
in this context with an implicit receiver. Use an explicit receiver if necessary.
```

### by で中身を別のオブジェクトに任せる

> プロパティの読み書きや、インターフェースの 20 個を超えるメソッドを、書かずに借りる。

```kotlin
import kotlin.properties.Delegates
import kotlin.reflect.KProperty

class Env(private val source: Map<String, String>) {
    operator fun getValue(owner: Any?, property: KProperty<*>): String {
        val key = property.name.uppercase()              // 変数名 port → PORT
        return source[key] ?: error("$key がありません")
    }
}

class Settings(env: Map<String, String>) {
    val port by Env(env)
    val token by Env(env)
    val client by lazy { println("接続する"); "client:$port" }
    var theme by Delegates.observable("light") { _, old, new -> println("$old → $new") }
}

fun main() {
    val settings = Settings(mapOf("PORT" to "8080"))
    println(settings.port)                               // 8080
    println(settings.client + " " + settings.client)     // 接続する（1 回だけ） / client:8080 client:8080
    settings.theme = "dark"                              // light → dark
    println(runCatching { settings.token }.exceptionOrNull()?.message)  // TOKEN がありません
}
```

プロパティの `by` は、読み書きを右側のオブジェクトの `getValue` / `setValue` に回します。変数の名前も渡されるので、`Env` のように名前から探す仕組みを作れます。`lazy` は最初に読まれたときだけ計算し、`observable` は変わるたびに知らせます。

クラスの `by` は、インターフェースの実装をまるごと任せます。

```kotlin
class LoggedList<T>(private val inner: MutableList<T>) : MutableList<T> by inner {
    val log = mutableListOf<String>()
    override fun add(element: T): Boolean {
        log += "add $element"
        return inner.add(element)
    }
}

fun main() {
    val list = LoggedList(mutableListOf("a"))
    list.add("b")
    list.addAll(listOf("c", "d"))
    println(list.joinToString())    // a, b, c, d
    println(list.log)               // [add b]
}
```

`MutableList` の 20 以上のメソッドのうち、書いたのは `add` だけです。ただし `addAll` は `inner` の中で完結するので、上書きした `add` を通らず、記録にも残りません。継承と違い、親が子のメソッドを呼び返すことはありません。

### 演算子と infix を自分の型で使う

> `v in oldest..latest` や `cache["key"] = …` を、自作のクラスでも書けるようにする。

```kotlin
data class Version(val major: Int, val minor: Int) : Comparable<Version> {
    override fun compareTo(other: Version) =
        compareValuesBy(this, other, { it.major }, { it.minor })
    operator fun inc() = copy(minor = minor + 1)             // ++
    override fun toString() = "$major.$minor"
}
infix fun Int.dot(minor: Int) = Version(this, minor)         // 2 dot 5

class Registry {
    private val latest = mutableMapOf<String, Version>()
    operator fun get(name: String) = latest[name] ?: Version(0, 0)
    operator fun set(name: String, v: Version) { latest[name] = v }
    operator fun invoke(block: Registry.() -> Unit) = block()
}

fun main() {
    val registry = Registry()
    registry { this["kotlin"] = 2 dot 4 }                    // invoke
    registry["kotlin"]++                                     // get → inc → set
    val v = registry["kotlin"]
    println("$v ${v in (2 dot 0)..(2 dot 5)} ${v < (3 dot 0)}")  // 2.5 true true

    println(1 shl 2 + 3)                                     // 32（1 shl 5）
    println((1 shl 2) + 3)                                   // 7
}
```

Kotlin の演算子は、決まった名前の関数の別の書き方です。`a in b` は `b.contains(a)`、`a[i] = x` は `a.set(i, x)` に置き換わります。`operator` を付けた関数だけが対象で、`<=>` のような新しい記号は作れません。比較と `..` は、`Comparable` を実装すれば付いてきます。

新しい言葉を挟みたいときは `infix` を使います。`"a" to 1` の `to` や `shl` もただの関数です。`infix` は `+` や `..` より後に計算されるため、`1 shl 2 + 3` は 32 になります。算術と混ぜるときは、かっこで囲みます。

### ラムダの中の return が抜ける先

> `forEach` の途中で関数ごと抜ける、その 1 件だけ飛ばす、を書き分ける。

```kotlin
fun firstLong(words: List<String>): String? {
    words.forEach { if (it.length > 4) return it }           // firstLong から抜ける
    return null
}

inline fun <T> logged(label: String, block: () -> T): T {
    println("$label 開始")
    try { return block() } finally { println("$label 終了") }
}

fun load(cache: Map<String, Int>, key: String): Int = logged(key) {
    cache[key]?.let { return it }                            // load から抜ける
    -1                                                       // ラムダの値は最後の式
}

fun main() {
    println(firstLong(listOf("ktor", "exposed", "compose"))) // exposed
    println(listOf("a", "", "b").map {
        if (it.isEmpty()) return@map "-"                     // この 1 件だけ終える
        it.uppercase()
    })                                                       // [A, -, B]
    println(load(mapOf("x" to 1), "x"))                      // x 開始 / x 終了 / 1

    for (line in listOf("a=1", "broken", "b=2")) {
        val (key, value) = line.split("=").takeIf { it.size == 2 } ?: continue
        value.toInt().let { if (it > 1) break }              // let の中から for を抜ける
        println(key)                                         // a
    }
}
```

`forEach` や `let` は `inline` 関数で、コンパイル時に本体がその場へ展開されます。ラムダもただのブロックになるので、中の `return` は外側の `fun` から抜けます。ラムダだけを終えるときは `return@map` のように、渡した関数の名前を付けます。Kotlin 2.2 以降は `break` と `continue` も同じように使えます。

`inline` でない関数に渡すラムダは、あとで別のスレッドから呼ばれるかもしれず、抜ける先がありません。`Thread { return }` と書くと `'return' is prohibited here.` というエラーになります。

### object と companion object

> クラス名そのものを、共通の処理へ渡せる 1 つの値として使う。

```kotlin
interface Parser<T> { fun parse(text: String): T? }

class Color private constructor(val rgb: Int) {
    companion object : Parser<Color> {
        val BLACK = Color(0)
        override fun parse(text: String) =
            text.removePrefix("#").takeIf { it.length == 6 }?.toIntOrNull(16)?.let(::Color)
    }
    override fun toString() = "#%06x".format(rgb)
}

object PortParser : Parser<Int> {                            // インスタンスは 1 つだけ
    override fun parse(text: String) = text.toIntOrNull()?.takeIf { it in 1..65535 }
}

fun <T : Any> readAll(lines: List<String>, parser: Parser<T>) = lines.mapNotNull(parser::parse)

fun main() {
    println(readAll(listOf("#ff8800", "red"), Color))        // [#ff8800]
    println(readAll(listOf("8080", "99999"), PortParser))    // [8080]
    println(Color.BLACK)                                     // #000000

    val even = object : Parser<Int> {                        // その場で作る名前のないオブジェクト
        override fun parse(text: String) = text.toIntOrNull()?.takeIf { it % 2 == 0 }
    }
    println(readAll(listOf("1", "2"), even))                 // [2]
}
```

Kotlin に `static` はありません。代わりに、クラスに付き添うオブジェクトを `companion object` として 1 つ置きます。`Color.parse(…)` と書けるので static メソッドのように見えますが、実体のあるオブジェクトなので、インターフェースを実装でき、`Color` とだけ書いて引数に渡せます。コンストラクタを `private` にして、検査を通ったものだけを作らせる使い方もよくします。

Java から呼ぶと `Color.Companion.parse(…)` になります。`Color.parse(…)` と呼ばせたいメソッドには `@JvmStatic` を付けます。状態を持つ `object` はプログラム全体で共有される変数と同じで、テストの間でも値が残るので避けます。

### Java のクラスを呼ぶときの String!

> Java の資産をそのまま使いながら、null と変更の抜け穴をふさぐ。

```kotlin
import java.io.File
import java.util.Collections
import java.util.concurrent.Executors

fun main() {
    val file = File("src/build.gradle.kts")
    // Java の getName() と getParentFile() が、プロパティに見える
    println("${file.name} ${file.parentFile.path}")          // build.gradle.kts src

    val pool = Executors.newFixedThreadPool(2)
    println(pool.submit<Int> { 40 + 2 }.get())               // 42（ラムダが Callable になる）
    pool.shutdown()

    val typo: String? = System.getProperty("user.hoem")
    println(typo?.length)                                    // null
    try {
        val home: String = System.getProperty("user.hoem")   // ? なしでもコンパイルは通る
    } catch (e: NullPointerException) {
        println(e.message)                                   // getProperty(...) must not be null
    }

    val tags: List<String> = listOf("a", "b")                // 読み取り専用のはずが…
    Collections.reverse(tags)
    println(tags)                                            // [b, a]
}
```

Java の `getName()` は `name` というプロパティに見え、メソッドが 1 つのインターフェースにはラムダを渡せます。

ただし Java の型には「null かどうか」が書かれていません。IDE が `String!` と表示するこの型は、`String` としても `String?` としても受け取れ、検査はそこで止まります。Java から来た値は、受け取る変数に `String?` と型を書いておきます。Java 側に `@Nullable` などの注釈があれば、Kotlin はそれを読んで `String?` として扱います。

`List` も Kotlin の側で変更のメソッドを隠しているだけで、中身は Java の `List` です。Java に渡すと書き換えられることがあるので、渡す前に `toList()` で写しを作ります。

## 一歩進んだ記法

### inline と reified で型を引数にする

> `read<Int>("port")` のように、型そのものを渡して実行時の検査に使う。

```kotlin
inline fun <reified T> Map<String, Any?>.read(key: String): T {
    val value = this[key]
    return value as? T ?: error("$key は ${T::class.simpleName} ではなく $value")
}

@Suppress("UNCHECKED_CAST")
fun <T> Map<String, Any?>.readUnsafe(key: String): T = this[key] as T

fun main() {
    val config = mapOf("host" to "localhost", "port" to "8080", "ids" to listOf("a", "b"))

    val host: String = config.read("host")               // 受け取る側の型から T が決まる
    println(host)                                        // localhost
    println(runCatching { config.read<Int>("port") }.exceptionOrNull()?.message)
    // port は Int ではなく 8080

    val ports = listOf(config.readUnsafe<Int>("port"))   // ここでは失敗しない
    println(runCatching { ports.first() + 1 }.exceptionOrNull()!!::class.simpleName)
    // ClassCastException

    val ids = config.read<List<Int>>("ids")              // List であることしか確かめていない
    println(ids)                                         // [a, b]
}
```

JVM では、ジェネリクスの `T` は実行時に消えます。`inline` 関数は呼び出した場所へ展開されるので、そこで分かっている型を `T` の位置に書き込めます。その印が `reified` です。付けずに `value is T` と書くと、`cannot check for instance of erased type 'T (of fun <T> f)'.` のようなエラーになります。Java で `Class<T>` を引数に渡していた場所が、これで要らなくなります。

残るのは外側の型までです。最後の例のように、`List<Int>` を指定しても中の文字列は見逃されます。`inline` は呼び出すたびに本体が複製されるので、本体は短くし、長い処理は普通の関数へ渡します。`reified` の関数は Java からは呼べません。

### out と in で型の向きを宣言する

> `Source<Int>` を `Source<Number>` として渡せる、使い回しの利くインターフェースを作る。

```kotlin
interface Source<out T> { fun next(): T }                    // T を出すだけ
fun interface Sink<in T> { fun put(item: T) }                // T を受け取るだけ

class Counter : Source<Int> {
    private var n = 0
    override fun next() = ++n
}

fun pump(from: Source<Number>, to: Sink<Number>) = repeat(3) { to.put(from.next()) }

fun countItems(list: List<*>) = list.count { it != null }    // 中身の型を問わない

fun main() {
    val anything = Sink<Any> { print("[$it] ") }
    pump(Counter(), anything)                                // [1] [2] [3]
    println()
    println(countItems(listOf(1, null, "a")))                // 2

    val names: List<Any> = listOf("a", "b")                  // List は List<out E>
    println(names)                                           // [a, b]
}
```

`out T` と宣言すると、`T` を戻り値にだけ使う約束になり、代わりに `Source<Int>` を `Source<Number>` として渡せます。`in T` は逆で、何でも受け取れる `Sink<Any>` を `Sink<Number>` として渡せます。Java では使う側が毎回 `? extends` と書くところを、Kotlin では作る側が 1 回書きます。

約束に反した使い方は、宣言したところで止まります。`MutableList` は出し入れの両方をするので、どちらも付いておらず、`MutableList<Int>` を `MutableList<Number>` には渡せません。

```text
interface Box<out T> { fun put(item: T) }
error: type parameter 'T' is declared as 'out' but occurs in 'in' position
in type 'T (of interface Box<out T>)'.
```

### value class で ID の取り違えを防ぐ

> 実行時は `Long` のまま、`UserId` と `OrderId` をコンパイラに区別させる。

```kotlin
@JvmInline value class UserId(val raw: Long)
@JvmInline value class OrderId(val raw: Long) {
    init { require(raw > 0) { "注文番号は正の数" } }
}

fun cancel(user: UserId, order: OrderId) = "user ${user.raw} が order ${order.raw} を取り消し"

fun main() {
    println(cancel(UserId(7), OrderId(42)))      // user 7 が order 42 を取り消し
    println(UserId(7))                           // UserId(raw=7)
    println(runCatching { OrderId(-1) }.exceptionOrNull()?.message)  // 注文番号は正の数

    val methods = object {}.javaClass.enclosingClass.declaredMethods
    val method = methods.first { it.name.startsWith("cancel") }
    println(method.parameterTypes.toList())      // [long, long]
}
```

引数を逆にして `cancel(OrderId(42), UserId(7))` と書くと、次のエラーになります。

```text
error: argument type mismatch: actual type is 'OrderId', but 'UserId' was expected.
```

`value class` は、プロパティを 1 つだけ持つクラスです。型の検査はクラスとして受け、コンパイル後は中身の値だけになります。最後の行で、`cancel` が JVM の上では `long` を 2 つ受け取るメソッドになっていると分かります。`typealias UserId = Long` は `Long` の別名にすぎず、取り違えても止まりません。

`UserId?` や `List<UserId>` のように、null やジェネリクスが絡むとオブジェクトに包まれます。項目が 2 つ以上あるなら `data class` を使います。

### コンテキストパラメーターで暗黙に渡す

> トランザクションやロガーを、すべての関数の引数に書かずに奥まで届ける。

Kotlin 2.4 以降で、追加の設定なしに使えます。

```kotlin
class Tx {
    val sql = mutableListOf<String>()
    fun exec(statement: String) { sql += statement }
}

fun <T> transaction(block: context(Tx) () -> T): T {
    val tx = Tx()
    return try {
        block(tx).also { println("COMMIT ${tx.sql}") }
    } catch (e: Exception) {
        println("ROLLBACK ${tx.sql}")
        throw e
    }
}

context(tx: Tx) fun insertUser(name: String) = tx.exec("INSERT user $name")
context(tx: Tx) fun audit(action: String) = tx.exec("INSERT audit $action")

context(_: Tx) fun register(name: String) {
    insertUser(name)                             // tx は書かなくても渡る
    audit("register")
    require(name.isNotBlank()) { "名前が空" }
}

fun main() {
    transaction { register("ann") }              // COMMIT [INSERT user ann, INSERT audit register]
    println(runCatching { transaction { register("") } }.exceptionOrNull()?.message)
    // ROLLBACK [INSERT user , INSERT audit register]
    // 名前が空
}
```

`context(tx: Tx)` は、「呼ぶ場所のどこかに `Tx` があれば、それを受け取る」という引数です。型で探されるので、名前も値も書きません。`transaction { }` の外で `register("ann")` を呼ぶと、`no context argument for '_: Tx' found.` というエラーになり、トランザクションの外で SQL を流す間違いをコンパイル時に防げます。

拡張関数の `this` でも似たことはできますが、受け取れるのは 1 つだけで、`tx.insertUser(…)` のように主語が入れ替わって見えます。何が渡っているかがコードに現れないので、利用者の名前のような普通の値は引数で渡します。

### コルーチンの取り消しと runCatching

> 画面を閉じた、時間切れになった、というときに、動いている処理をまとめて止める。

```kotlin
import kotlinx.coroutines.*

suspend fun bad() = repeat(3) { i ->
    runCatching { delay(40); println("bad $i") }
        .onFailure { println("bad $i 失敗: ${it::class.simpleName}") }
}

suspend fun good() = repeat(3) { i ->
    try { delay(40); println("good $i") } catch (e: java.io.IOException) { println("失敗") }
}

suspend fun step(name: String, ms: Long, fail: Boolean = false) = try {
    delay(ms)
    if (fail) error("$name が失敗")
    name
} finally { println("$name の後始末") }

fun main() = runBlocking<Unit> {
    println(withTimeoutOrNull(60) { good() })    // good 0 / null
    println(withTimeoutOrNull(60) { bad() })
    // bad 0 / bad 1 失敗: TimeoutCancellationException
    // bad 2 失敗: TimeoutCancellationException / null

    try {
        coroutineScope {                         // 中の 1 つが失敗したら、残りも止める
            async { step("在庫", 1000) }
            async { step("決済", 20, fail = true) }
        }
    } catch (e: IllegalStateException) {
        println(e.message)                       // 決済 の後始末 / 在庫 の後始末 / 決済 が失敗
    }
}
```

コルーチンは親子の関係を持ちます。`coroutineScope` は中で始めたすべてが終わるまで抜けず、1 つが失敗すると残りを取り消します。処理だけが裏に取り残されることはなく、取り消された側の `finally` も動きます。1 つの失敗で全部を止めたくないときは `supervisorScope` を使います。

取り消しは、`delay` などの中断する場所で `CancellationException` が投げられる、という形で伝わります。`runCatching` や `catch (e: Exception)` はこれも捕まえてしまうので、`bad` は時間切れのあとも次の周へ進みます。`while (true)` の中なら止まりません。捕まえる例外を絞るか、捕まえた直後に `currentCoroutineContext().ensureActive()` を呼んで投げ直します。

## 小さな実装例

### いちばん速い配布元を選ぶスクリプト

> 候補の全部に同時に問い合わせ、最初の応答が来た時点で残りを取り消す。

同じファイルを置いている複数の配布元から、いちばん早く応答したものを選ぶコマンドです。`mirror.main.kts` として保存します。`.main.kts` は、使うライブラリもファイルの中に書ける形式です。

```kotlin
@file:DependsOn("org.jetbrains.kotlinx:kotlinx-coroutines-core-jvm:1.11.0")

import java.io.IOException
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse.BodyHandlers
import kotlin.time.Duration.Companion.seconds
import kotlin.time.measureTimedValue
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.future.await

val client: HttpClient = HttpClient.newBuilder()
    .followRedirects(HttpClient.Redirect.NORMAL)           // 転送先まで追う
    .build()

suspend fun isUp(url: String): Boolean = try {
    val request = HttpRequest.newBuilder(URI(url)).build()
    val status = client.sendAsync(request, BodyHandlers.discarding()).await().statusCode()
    if (status != 200) println("$status $url")
    status == 200
} catch (e: IOException) {
    println("${e::class.simpleName} $url")
    false
} catch (e: CancellationException) {
    println("取り消し $url")
    throw e
}

suspend fun fastest(urls: List<String>): String? = withTimeoutOrNull(5.seconds) {
    channelFlow {
        for (url in urls) launch { if (isUp(url)) send(url) }
    }.firstOrNull()                              // 1 件届いたら、残りの launch を取り消す
}

runBlocking {
    val (url, time) = measureTimedValue { fastest(args.toList()) }
    println("${url ?: "応答なし"}（$time）")
}
```

```sh
P=org/junit/jupiter/junit-jupiter/maven-metadata.xml
kotlinr mirror.main.kts https://repo1.maven.org/maven2/$P \
  https://maven-central.storage-download.googleapis.com/maven2/$P https://plugins.gradle.org/m2/$P
```

結果は、実行のたびに変わります。

```text
取り消し https://maven-central.storage-download.googleapis.com/maven2/org/junit/jupiter/junit-jupiter/maven-metadata.xml
取り消し https://plugins.gradle.org/m2/org/junit/jupiter/junit-jupiter/maven-metadata.xml
https://repo1.maven.org/maven2/org/junit/jupiter/junit-jupiter/maven-metadata.xml（637.676961ms）
```

Java の `HttpClient` が返す `CompletableFuture` を、`await()` で中断できる形に変えています。取り消しは `await()` を通って通信そのものにも届きます。スレッドは待ちの間ほかの処理に使われるので、候補が 100 件でもスレッドは増えません。`firstOrNull()` を `toList()` に替えると、「生きている配布元を全部、速い順に」になります。

`kotlinr` は以前の版では `kotlin` という名前でした。初回はライブラリの取得とコンパイルで時間がかかり、2 回目からはどちらも保存されたものを使います。

### アクセスログを訪問ごとに区切る

> 時刻つきのログから、30 分以上空いたら別の訪問とみなして滞在時間を出す。

サーバーのログを読み、利用者ごとに「何回来て、どれくらい居たか」を表にするプログラムです。`Visits.kt` として保存します。

```kotlin
import kotlin.time.Duration
import kotlin.time.Duration.Companion.minutes
import kotlin.time.Instant

data class Hit(val at: Instant, val user: String, val path: String)

private val line = Regex("""(\S+) (\w+) GET (\S+)""")

fun parse(text: String): Hit? {
    val (at, user, path) = line.matchEntire(text)?.destructured ?: return null
    return Hit(Instant.parse(at), user, path)
}

fun <T> Iterable<T>.splitWhen(isGap: (T, T) -> Boolean): List<List<T>> = buildList<MutableList<T>> {
    for (item in this@splitWhen) {
        val current = lastOrNull()
        if (current == null || isGap(current.last(), item)) add(mutableListOf(item))
        else current += item
    }
}

val List<Hit>.duration: Duration get() = last().at - first().at

fun main() {
    generateSequence(::readlnOrNull)
        .mapNotNull(::parse)
        .groupBy { it.user }
        .mapValues { (_, hits) ->
            hits.sortedBy { it.at }.splitWhen { a, b -> b.at - a.at >= 30.minutes }
        }
        .forEach { (user, visits) ->
            println("$user: ${visits.size} 回")
            for (visit in visits) {
                val paths = visit.joinToString(" → ") { it.path }
                println("  ${visit.duration.toString().padStart(7)}  $paths")
            }
        }
}
```

```text
2026-12-24T09:00:00Z ann GET /
2026-12-24T09:02:30Z ann GET /tools
2026-12-24T09:03:00Z bob GET /tools
壊れた行
2026-12-24T09:20:00Z ann GET /tools/ktor
2026-12-24T13:00:00Z ann GET /
2026-12-24T13:01:05Z ann GET /compare
```

```sh
kotlinc Visits.kt -include-runtime -d visits.jar
java -jar visits.jar < access.log
```

```text
ann: 2 回
      20m  / → /tools → /tools/ktor
    1m 5s  / → /compare
bob: 1 回
       0s  /tools
```

標準ライブラリにない「間が空いたら区切る」処理を、`splitWhen` という拡張関数で足しています。ログ専用ではなく `Iterable<T>` に付けたので、数値の列にもそのまま使えます。`kotlin.time.Instant`（Kotlin 2.3 以降で正式な機能）どうしの引き算は `Duration` になり、`30.minutes` と比べられます。単位を間違えたミリ秒の整数が紛れ込むことはありません。

`?: return null` は、`?:` の右に値の代わりに `return` を置いた形です。形に合わない行はここで抜け、`mapNotNull` が捨てます。

### 1 つの関数を JVM と JavaScript に配る

> タイトルから URL を作る規則を、サーバーと画面で 1 つのコードから使う。

Kotlin のコードを、JVM のライブラリと、型定義つきの JavaScript モジュールの両方に変えるプロジェクトです（Kotlin Multiplatform）。

```kotlin
// build.gradle.kts
plugins { kotlin("multiplatform") version "2.5.0" }

repositories { mavenCentral() }

kotlin {
    jvm()
    js {
        nodejs()
        useEsModules()
        binaries.library()
        generateTypeScriptDefinitions()
    }
    sourceSets { commonTest.dependencies { implementation(kotlin("test")) } }
}
```

```kotlin
// src/commonMain/kotlin/Slug.kt
import kotlin.js.*

@OptIn(ExperimentalJsExport::class) @JsExport
fun slugify(title: String): String =
    title.lowercase().split(Regex("[^\\p{L}\\p{N}]+")).filter { it.isNotEmpty() }.joinToString("-")

expect fun platform(): String                    // 実装は環境ごとに書く

// src/jvmMain/kotlin/Platform.kt
actual fun platform() = "JVM ${Runtime.version().feature()}"

// src/jsMain/kotlin/Platform.kt
actual fun platform() = "Node.js ${js("process.version")}"

// src/commonTest/kotlin/SlugTest.kt
import kotlin.test.*

class SlugTest {
    @Test fun japanese() {
        println(platform())
        assertEquals("kotlin-2-5-を試す", slugify("Kotlin 2.5 を試す!"))
    }
}
```

同じテストが、それぞれの環境で 1 回ずつ走ります。`settings.gradle.kts` には `rootProject.name = "slug"` と書いておきます。

```sh
gradle jvmTest jsNodeTest                      # JVM 21 と Node.js v24.22.1 で成功
gradle jsNodeProductionLibraryDistribution     # build/dist/js/productionLibrary/ に出力
```

```js
import { slugify } from "./build/dist/js/productionLibrary/slug.mjs";
console.log(slugify("Kotlin 2.5 を試す!"));      // kotlin-2-5-を試す
```

`expect` は「どの環境にもこの関数がある」という宣言で、`actual` がその中身です。`actual` を 1 つでも書き忘れると、その環境のコンパイルが失敗します。`commonMain` では `java.io.File` のような片方にしかないものは使えないので、日付や通信には [Ktor](/entries/ktor/) のクライアントなど、対応したライブラリを選びます。

同じ形で `iosArm64()` や Android 向けの設定を足すと、スマートフォンのアプリの間で処理を共有できます（iOS 用のビルドには macOS が要ります）。画面まで全部を 1 つにする必要はなく、入力の検査や料金の計算だけを移す使い方から始められます。

## ライブラリと組み合わせる

### Ktor 3 で JSON の API を作る

> サーバーの組み立ても、待ち時間のある処理も、Kotlin の構文のまま書く。

```kotlin
// build.gradle.kts
plugins {
    kotlin("jvm") version "2.5.0"
    kotlin("plugin.serialization") version "2.5.0"
    application
}
repositories { mavenCentral() }
dependencies {
    implementation(platform("io.ktor:ktor-bom:3.6.3"))
    implementation("io.ktor:ktor-server-netty")
    implementation("io.ktor:ktor-server-content-negotiation")
    implementation("io.ktor:ktor-server-status-pages")
    implementation("io.ktor:ktor-serialization-kotlinx-json")
}
application { mainClass = "AppKt" }
```

```kotlin
// src/main/kotlin/App.kt
import io.ktor.http.*
import io.ktor.serialization.kotlinx.json.*
import io.ktor.server.application.*
import io.ktor.server.engine.*
import io.ktor.server.netty.*
import io.ktor.server.plugins.*
import io.ktor.server.plugins.contentnegotiation.*
import io.ktor.server.plugins.statuspages.*
import io.ktor.server.request.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import io.ktor.server.util.*
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.atomic.AtomicInteger
import kotlinx.coroutines.delay
import kotlinx.serialization.Serializable

@Serializable data class Note(val title: String, val views: Int = 0)
val notes = ConcurrentHashMap(mapOf(1 to Note("買い物")))
val nextId = AtomicInteger(2)

suspend fun views(id: Int): Int { delay(100); return id * 10 }          // 別の API を待つ代わり

fun Application.module() {
    install(ContentNegotiation) { json() }
    install(StatusPages) {
        exception<NotFoundException> { call, e ->
            call.respond(HttpStatusCode.NotFound, mapOf("error" to e.message))
        }
    }
    routing {
        route("/notes") {
            get("/{id}") {
                val id: Int by call.parameters                          // {id} を Int として読む
                val note = notes[id] ?: throw NotFoundException("ノートがありません")
                call.respond(note.copy(views = views(id)))
            }
            post {
                val note = call.receive<Note>()
                notes[nextId.getAndIncrement()] = note
                call.respond(HttpStatusCode.Created, note)
            }
        }
    }
}

fun main() { embeddedServer(Netty, port = 8080, module = Application::module).start(wait = true) }
```

```sh
gradle run
curl localhost:8080/notes/1    # {"title":"買い物","views":10}
curl localhost:8080/notes/9    # {"error":"ノートがありません"}
curl localhost:8080/notes -H 'Content-Type: application/json' -d '{"title":"掃除"}'
# {"title":"掃除","views":0}
```

[Ktor](/entries/ktor/) には、クラスに付けるアノテーションも、起動時にクラスを探す仕組みもありません。`routing { }` や `get { }` は、`this` を持つラムダを受け取るただの関数です。ルートが増えたら `fun Route.noteRoutes() { … }` という拡張関数に切り出して、`routing { noteRoutes() }` と呼びます。`get { }` の中では `views` のような中断する関数をそのまま呼べ、待っている間はスレッドを塞ぎません。`by call.parameters` は、プロパティの委譲で URL の値を取り出しています。

使う機能は `install` したものだけです。`install(ContentNegotiation)` を忘れてもコンパイルは通り、`/notes/1` は `406 Not Acceptable` を返します。

### kotlinx.serialization で JSON

> 既定値や null 許容という Kotlin の約束を、JSON の読み込みでも守らせる。

```kotlin
// build.gradle.kts
plugins {
    kotlin("jvm") version "2.5.0"
    kotlin("plugin.serialization") version "2.5.0"
}
dependencies { implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.13.0") }
```

```kotlin
import kotlinx.serialization.*
import kotlinx.serialization.json.*

@Serializable
sealed interface Event {
    @Serializable @SerialName("paid")
    data class Paid(val orderId: String, val yen: Int, val coupon: String? = null) : Event

    @Serializable @SerialName("shipped")
    data class Shipped(
        val orderId: String,
        @SerialName("tracking_no") val trackingNo: String,
    ) : Event
}

fun main() {
    val json = Json { ignoreUnknownKeys = true }
    val events = json.decodeFromString<List<Event>>("""
        [ {"type":"paid","orderId":"A1","yen":1200,"shop":"東京"},
          {"type":"shipped","orderId":"A1","tracking_no":"JP-9"} ]""")
    events.forEach(::println)
    // Paid(orderId=A1, yen=1200, coupon=null)
    // Shipped(orderId=A1, trackingNo=JP-9)

    println(json.encodeToString(events))
    // [{"type":"paid","orderId":"A1","yen":1200},
    //  {"type":"shipped","orderId":"A1","tracking_no":"JP-9"}]
    println(runCatching { json.decodeFromString<Event>("""{"type":"paid","orderId":"A1"}""") }
        .exceptionOrNull()?.message?.lines()?.first())
    // Field 'yen' is required for type with serial name 'paid', but it was missing at path: $

    val root = json.parseToJsonElement("""{"a":{"yen":5}}""").jsonObject
    val yen = root["a"]!!.jsonObject["yen"]!!.jsonPrimitive.int
    println(yen)                                     // 5（型を決めずに読むとき）
}
```

`@Serializable` を付けると、コンパイラのプラグインがクラスごとに変換のコードを作ります。実行時に型を調べるリフレクションを使わないので、JavaScript や iOS に向けたコードでも動きます。リフレクションで組み立てる Java の Gson に `{}` を渡すと、`Paid(orderId=null, yen=0)` ができあがり、null 安全が破れます。こちらは、既定値のない項目が欠けていれば例外になります。

書き出した JSON に `coupon` がないのは、既定値と同じ値は省く決まりだからです。相手が全項目を必要とするなら `encodeDefaults = true` にします（Ktor の `json()` は、初めからこの設定です）。知らない項目が来ると、標準の設定では例外になります。外部の API を読むときは `ignoreUnknownKeys = true` を付けます。

### 入力の変化を Flow で流す

> 入力のたびに検索し、打ち終わる前の問い合わせは自動で捨てる。

```kotlin
// build.gradle.kts
dependencies { implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.11.0") }
```

```kotlin
import kotlin.time.Duration.Companion.milliseconds
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

suspend fun search(query: String): List<String> {
    println("検索 $query")
    delay(100)
    return listOf("ktor", "koin", "kotest").filter { it.startsWith(query) }
}

@OptIn(FlowPreview::class, ExperimentalCoroutinesApi::class)
fun main() = runBlocking<Unit> {
    val query = MutableStateFlow("")                 // いつも最新の値を 1 つ持つ
    val job = launch {
        query
            .debounce(50.milliseconds)               // 50 ms 入力が止まるまで待つ
            .filter { it.isNotEmpty() }
            .mapLatest { search(it) }                // 次が来たら、途中の検索を取り消す
            .collect { println("表示 $it") }
    }
    for (text in listOf("k", "ko")) { query.value = text; delay(20) }
    delay(80)                                        // "ko" の検索が始まったころに
    query.value = "kot"                              // 続きを入力
    delay(300)
    job.cancel()                                     // StateFlow は終わらないので、止める側が要る

    val cold = flow { println("計算"); emit(1); emit(2) }
    println(cold.toList() + cold.toList())
}
// 検索 ko
// 検索 kot
// 表示 [kotest]
// 計算
// 計算
// [1, 2, 1, 2]
```

`Flow` は、あとから少しずつ届く値の列です。`map` や `filter` はコレクションの関数と同じ名前ですが、ラムダの中で `delay` のような中断ができます。標準の `Sequence` も 1 件ずつ流れますが、待つ間はスレッドを塞ぎます。`"ko"` の検索は始まっていましたが、`"kot"` が来たので結果は表示されません。コールバックで書くなら、タイマーの管理と「この応答は古いか」の判定を自分で持つところです。

`flow { }` は、`collect` や `toList` のたびに最初から動きます。通信を `flow` に入れて 2 か所で読むと、2 回走ります。結果を分け合うときは `stateIn` や `shareIn` で共有します。`StateFlow` は同じ値を続けて入れても流さず、途中の値を飛ばすこともあるので、「ボタンが押された」のような 1 回ずつ数えたい出来事には `Channel` を使います。

### Jetpack Compose で画面を関数にする

> 画面の部品を関数として書き、状態が変わった場所だけを描き直させる。

[Android Studio](/entries/android-studio/) の Empty Activity で作ったプロジェクトなら、設定は済んでいます。`setContent { ToolPicker() }` と呼びます。

```kotlin
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

val tools = listOf("ktor", "koin", "exposed")

@Composable
fun ToolPicker() {
    var query by remember { mutableStateOf("") }
    var picked by remember { mutableStateOf(emptySet<String>()) }

    Column(Modifier.padding(16.dp)) {
        TextField(query, onValueChange = { query = it }, label = { Text("検索") })
        for (name in tools.filter { query in it }) {
            ToolRow(name, name in picked) {
                picked = if (name in picked) picked - name else picked + name
            }
        }
        if (picked.isNotEmpty()) Text("${picked.size} 件を選択中")
    }
}

@Composable
fun ToolRow(name: String, selected: Boolean, onToggle: () -> Unit) {
    TextButton(onClick = onToggle) { Text(if (selected) "★ $name" else "☆ $name") }
}
// "ko" と入力して koin を押す → ★ koin / 1 件を選択中
```

`Column { }` や `TextButton { }` は、最後の引数のラムダを外に出した普通の関数呼び出しです。繰り返しは `for`、出し分けは `if` で書けるので、XML のレイアウトも `findViewById` も要りません。`@Composable` はコンパイラのプラグインへの印で、どの関数がどの状態を読んだかを記録するコードが加わります。`picked` を入れ替えると、それを読んだ部分だけがもう一度呼ばれます。`by` はここでもプロパティの委譲で、`query` の読み書きを `mutableStateOf` の値へ回しています。

[Jetpack Compose](/entries/jetpack-compose/) が気づくのは、状態として作った値の入れ替えだけです。次の 2 つは、押しても表示が `0` のまま変わりません。

```kotlin
var count = 0                                                       // ただの変数
TextButton(onClick = { count++ }) { Text("$count") }

val items by remember { mutableStateOf(mutableListOf<String>()) }   // 中身だけが変わる
TextButton(onClick = { items.add("a") }) { Text("${items.size}") }
```

リストは `items = items + "a"` のように新しいものへ入れ替えるか、`mutableStateListOf()` を使います。`remember` の値は画面の回転で消えるので、入力中の文字などは `rememberSaveable` にします。件数の多い一覧は、`for` ではなく、見えている行だけを作る `LazyColumn` で書きます。
