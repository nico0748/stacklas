---
intro: Groovy の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードはそのまま .groovy ファイルに保存して groovy コマンドで実行できるスクリプトです。Java の文法はほぼそのまま通るので、Java を知っていれば「書かなくてよくなる部分」を中心に読めます。
requires: Groovy 5 以降（JDK 17 以降。最新は Groovy 6 系）
playground: https://onecompiler.com/groovy
resources:
  - { label: Groovy ドキュメント（公式）, url: https://groovy-lang.org/documentation.html }
  - { label: Groovy 言語仕様, url: https://docs.groovy-lang.org/latest/html/documentation/ }
  - { label: GDK（Groovy が Java に追加するメソッド）, url: https://docs.groovy-lang.org/latest/html/groovy-jdk/ }
  - { label: Gradle の Groovy DSL リファレンス, url: https://docs.gradle.org/current/dsl/ }
---

### はじめの一歩

`hello.groovy` を作って実行します。クラスや `main` メソッドを書かずに、上から順に処理を並べるだけで動きます（スクリプト）。

```groovy
println "Hello, World!"
def name = "Groovy"
println "こんにちは、${name} さん"
println([1, 2, 3].sum())   // 6
```

```sh
groovy hello.groovy         # スクリプトを実行
groovy -e 'println 1 + 2'   # 1 行だけ実行
groovysh                    # 対話モード（REPL）
groovyc Hello.groovy        # クラスファイルにコンパイル
```

文末の `;` と、引数のあるメソッド呼び出しのかっこ（`println("x")` → `println "x"`）は省略できます。`java.util.*`・`java.io.*` などよく使うパッケージは自動で import されています。

### 変数と型

`def` で型を書かずに変数を宣言できます（動的型付け）。型を書けば Java と同じように宣言でき、小数のリテラルは誤差の出ない `BigDecimal` になるのが特徴です。

```groovy
def count = 3              // Integer
int typed = 5              // 型を書いてもよい
var title = "Stacklas"     // var も使える
def price = 0.1 + 0.2      // BigDecimal（誤差が出ない）
def ratio = 1.5d           // d を付けると double
def big = 2 ** 100         // 大きくなると自動で BigInteger
final MAX = 100

println price                       // 0.3
println 0.1d + 0.2d                 // 0.30000000000000004
println 7 / 2                       // 3.5（整数同士の / でも小数になる）
println 7.intdiv(2)                 // 3（整数の割り算）
println 7 % 2                       // 1
println big                         // 1267650600228229401496703205376
println "42".toInteger() + 1        // 43
println count.getClass().simpleName // Integer
println "$typed $title $ratio $MAX" // 5 Stacklas 1.5 100
```

### 文字列と GString

ダブルクォートの文字列は `${式}` を埋め込める GString、シングルクォートは埋め込みなしの普通の文字列です。`/.../` で囲むと、バックスラッシュをエスケープせずに正規表現を書けます。

```groovy
def lang = "groovy"
println "${lang.toUpperCase()} は ${lang.size()} 文字"  // GROOVY は 6 文字
println 'シングルクォートは ${埋め込まない}'
println String.format("%.2f|%5d|", 3.14159, 42)        // 3.14|   42|

println "a,b,c".split(",") as List      // [a, b, c]
println(["x", "y", "z"].join("-"))     // x-y-z（[ で始まる引数はかっこが必要）
println "  hi  ".trim() + "!"           // hi!
println lang[0] + lang[-1] + lang[1..3] // gyroo（添字と範囲で取り出す）
println lang.capitalize() * 2           // GroovyGroovy
println "abc" == "ABC".toLowerCase()    // true（== で中身を比較）

def text = """\
    名前: ${lang}
    行数: 2
""".stripIndent()                       // 複数行。共通のインデントを取り除く
print text

def m = "2026-04-01" =~ /(\d+)-(\d+)-(\d+)/  // =~ で正規表現マッチ
println m[0][1]                         // 2026
println "abc123" ==~ /[a-z]+\d+/        // true（==~ は全体一致）
println "a1b22c333".findAll(/\d+/)      // [1, 22, 333]
```

### 条件分岐とループ

`if` の条件には真偽値以外も書けます。空の文字列・空のコレクション・`0`・`null` は偽として扱われます（Groovy truth）。`switch` は値だけでなく、範囲・型・リスト・正規表現でも分岐できます。

```groovy
def score = 72
if (score >= 80) {
    println "A"
} else if (score >= 60) {
    println "B"
} else {
    println "C"
}

def name = ""
println(name ? "名前あり" : "名前なし")  // 名前なし（空文字は偽）
println([] ? "要素あり" : "空")          // 空

def classify(x) {
    switch (x) {
        case 0..59 -> "不合格"           // 範囲
        case Integer -> "合格"           // 型
        case ~/\d+/ -> "数字の文字列"    // 正規表現
        case ["sat", "sun"] -> "週末"    // リストに含まれるか
        default -> "その他"
    }
}
println([classify(40), classify(72), classify("123"), classify("sun"), classify(1.5)])
// [不合格, 合格, 数字の文字列, 週末, その他]

for (i in 0..<3) {                       // 0..<3 は 3 を含まない範囲
    print "$i "                          // 0 1 2
}
println()
3.times { print "${it * 10} " }          // 0 10 20
println()
["apple", "banana"].eachWithIndex { fruit, i -> println "$i: $fruit" }

def n = 0
while (n < 3) n++
println n                                // 3
```

### クロージャ

`{ 引数 -> 処理 }` の形のクロージャは、変数に入れたり引数として渡したりできるコードの塊です。引数が 1 つなら `it` で参照できます。Groovy の書きやすさの大部分はクロージャから来ています。

```groovy
def doubler = { x -> x * 2 }
def greet = { name, greeting = "こんにちは" -> "$greeting、$name さん" } // 既定値付き
println doubler(21)             // 42
println greet("Ann")            // こんにちは、Ann さん
println greet("Bob", "やあ")    // やあ、Bob さん

def square = { it * it }        // 引数 1 つなら it で参照
println square(5)               // 25

def twice(Closure c, x) { c(c(x)) }
println twice(doubler, 3)       // 12
println twice({ it + 10 }, 1)   // 21

def counter() {
    def c = 0
    return { -> ++c }           // 外側の変数を覚えている
}
def next = counter()
next()
println next()                  // 2

def add = { a, b -> a + b }
def add10 = add.curry(10)       // 一部の引数を固定
println add10(5)                // 15

def inc = { it + 1 }
println((doubler >> inc)(5))    // 11（関数の合成: doubler してから inc）

[1, 2].each { println "要素 $it" }  // 要素 1 / 要素 2（最後の引数のクロージャはかっこの外に書ける）
```

### リストとマップ

`[1, 2, 3]` でリスト（`ArrayList`）、`[key: value]` でマップ（`LinkedHashMap`）を作れます。`collect`（変換）・`findAll`（絞り込み）・`inject`（畳み込み）などのメソッドで操作します。

```groovy
def nums = [3, 1, 2]
nums << 5                                  // 末尾に追加
println nums.sort()                        // [1, 2, 3, 5]（元のリストも並び替わる）
println "${nums.size()} ${nums.first()} ${nums.last()} ${nums[-1]}" // 4 1 5 5
println nums.collect { it * 2 }            // [2, 4, 6, 10]
println nums.findAll { it % 2 == 1 }       // [1, 3, 5]
println nums.find { it > 1 }               // 2
println nums.inject(0) { acc, n -> acc + n } // 11
println "${nums.sum()} ${nums.max()} ${nums.contains(3)}" // 11 5 true
println nums.any { it > 4 }                // true
println([1, 2, 3, 4, 5].collate(2))        // [[1, 2], [3, 4], [5]]
println([[1, 2], [3]].flatten())           // [1, 2, 3]
println(["a", "b"] + ["c"] - ["a"])        // [b, c]

def ages = [Ann: 20, Bob: 30]              // キーは文字列（クォート不要）
ages.Cid = 40                              // プロパティのように追加
ages["Dan"] = 50
ages.remove("Bob")
println ages                               // [Ann:20, Cid:40, Dan:50]
println ages.getOrDefault("Eve", 0)        // 0
ages.each { k, v -> println "$k: $v" }
println ages.findAll { k, v -> v >= 40 }.keySet() // [Cid, Dan]

def users = [[name: "Ann", lang: "groovy"], [name: "Bob", lang: "java"], [name: "Cid", lang: "groovy"]]
println users*.name                        // [Ann, Bob, Cid]（*. で全要素のプロパティを集める）
println users.groupBy { it.lang }.collectEntries { k, v -> [k, v.size()] } // [groovy:2, java:1]
println users.countBy { it.lang }          // [groovy:2, java:1]
```

### メソッドと引数

`def` や戻り値の型でメソッドを定義します。最後に評価した式が戻り値になるので、`return` は省略できます。引数に既定値を付けられ、マップを最初の引数に取ると名前付き引数のように呼び出せます。

```groovy
int add(int a, int b) { a + b }            // return を省略

def greet(String name, String greeting = "こんにちは") {
    "$greeting、$name さん"
}

def sum(int... nums) { nums.sum() }        // 可変長引数

def createUser(Map opts) {                 // 名前付き引数はマップで受け取る
    "${opts.name}（${opts.age ?: '年齢不明'}）"
}

def divmod(int a, int b) { [a.intdiv(b), a % b] }

println add(1, 2)                          // 3
println greet("Ann")                       // こんにちは、Ann さん
println sum(4, 5, 6)                       // 15
println createUser(name: "Ann", age: 20)   // Ann（20）
println createUser(name: "Bob")            // Bob（年齢不明）

def (q, r) = divmod(17, 5)                 // 多重代入で受け取る
println "$q $r"                            // 3 2
```

### クラスとトレイト

フィールドを書くだけで getter / setter が自動で作られ、`obj.name` のようにプロパティとして読み書きできます。`@ToString` や `@Immutable` などの AST 変換アノテーションで、定型コードをコンパイル時に生成させます。

```groovy
import groovy.transform.*

class Account {
    String owner                       // getOwner / setOwner が自動生成される
    private int balance = 0

    void deposit(int amount) {
        if (amount <= 0) throw new IllegalArgumentException("金額は正の数")
        balance += amount
    }

    int getBalance() { balance }       // 読み取り専用プロパティ
    String toString() { "$owner: $balance 円" }
}

def acc = new Account(owner: "Ann")    // 名前付き引数でプロパティを設定
acc.deposit(500)
println acc                            // Ann: 500 円
println acc.balance                    // 500（getBalance() が呼ばれる）

@Immutable(copyWith = true)            // 不変・equals・hashCode・toString を生成
class Point {
    int x, y
    double distance() { Math.sqrt(x * x + y * y) }
}

def p = new Point(3, 4)
println "$p ${p.distance()} ${p == new Point(3, 4)}" // Point(3, 4) 5.0 true
println p.copyWith(y: 10)              // Point(3, 10)

record Range2(int from, int to) {}     // Java と同じ record も使える
println new Range2(1, 5)               // Range2[from=1, to=5]

trait Greeter {                        // 実装を持てるインターフェース
    abstract String getName()
    String greet() { "こんにちは、${name}" }
}

class Bot implements Greeter {
    String name
}
println new Bot(name: "Groovy").greet() // こんにちは、Groovy
```

### 安全な参照とエルビス演算子

`?.` は左側が `null` ならメソッドを呼ばずに `null` を返します。`?:`（エルビス演算子）は左側が偽（`null` や空文字など）のときに右側の値を使います。

```groovy
class User { Profile profile }
class Profile { String email }

def u1 = new User(profile: new Profile(email: "ann@example.com"))
def u2 = new User()

println u1.profile?.email               // ann@example.com
println u2.profile?.email               // null
println u2.profile?.email ?: "未登録"   // 未登録

def name = ""
name = name ?: "名無し"                 // 空文字は偽なので置き換わる
println name                            // 名無し

def port = System.getenv("PORT") ?: "8080"
println port.toInteger() + 1            // 8081（環境変数 PORT が無いとき）

def list = null
println list?.size() ?: 0               // 0
println([a: 1].getOrDefault("b", -1))   // -1
```

### 例外処理

`try` / `catch` / `finally` は Java と同じです。Groovy では検査例外の宣言（`throws`）が不要で、`catch` の型も省略できます。

```groovy
def parsePort(String text) {
    def port = text.toInteger()          // 数値でなければ NumberFormatException
    if (!(port in 1..65535)) throw new IllegalArgumentException("範囲外: $port")
    port
}

["8080", "http", "70000"].each { s ->
    try {
        println "ポート ${parsePort(s)}"
    } catch (NumberFormatException e) {
        println "数値ではありません: $s"
    } catch (IllegalArgumentException | IllegalStateException e) {
        println "不正な値: ${e.message}"
    } finally {
        println "-- $s を処理"
    }
}

def file = File.createTempFile("note", ".txt")
file.withWriter("UTF-8") { w ->          // with〇〇 はブロックを抜けると自動で閉じる
    w << "後片付けは自動\n"
}
println file.text.trim()                 // 後片付けは自動

assert [1, 2].sum() == 3                 // assert は失敗すると式の値を詳しく表示する
```

### メタプログラミングと DSL

Groovy は実行時にクラスへメソッドを足したり、存在しないメソッドの呼び出しを横取りしたりできます。クロージャの `delegate` を差し替える仕組みと組み合わせると、Gradle や Jenkins のような読みやすい DSL を作れます。

```groovy
String.metaClass.shout = { -> delegate.toUpperCase() + "!" } // 既存クラスにメソッドを追加
println "hello".shout()                  // HELLO!

class Recorder {
    def calls = []
    def methodMissing(String name, args) { // 存在しないメソッドを受け止める
        calls << "$name(${args.join(', ')})"
        this
    }
}
def r = new Recorder()
r.open("db").select("users").close()
println r.calls                           // [open(db), select(users), close()]

class ServerConfig {                      // 小さな DSL
    String host = "localhost"
    int port = 80
    List<String> routes = []
    void host(String h) { host = h }
    void port(int p) { port = p }
    void route(String path) { routes << path }
}

def server(@DelegatesTo(ServerConfig) Closure body) {
    def config = new ServerConfig()
    body.delegate = config                 // クロージャ内の呼び出し先を config にする
    body.resolveStrategy = Closure.DELEGATE_FIRST
    body()
    config
}

def conf = server {
    host "example.com"
    port 8080
    route "/api"
    route "/health"
}
println "${conf.host}:${conf.port} ${conf.routes}" // example.com:8080 [/api, /health]
```

### 静的型チェック

標準では動的に呼び出し先を決めるため、メソッド名の打ち間違いは実行するまで分かりません。`@TypeChecked` を付けるとコンパイル時に型を検査し、`@CompileStatic` を付けると Java と同等の速さの静的なバイトコードになります。

```groovy
import groovy.transform.CompileStatic
import groovy.transform.TypeChecked

@CompileStatic
int sumOfSquares(List<Integer> nums) {
    int total = 0
    for (int n : nums) total += n * n
    total
}

@TypeChecked
String label(String s) {
    s.toUpperCase()          // s.toUperCase() と打ち間違えるとコンパイルエラー
}

println sumOfSquares([1, 2, 3])  // 14
println label("ok")              // OK
```

Gradle のビルドスクリプトや Jenkins Pipeline のような DSL は動的なまま、ライブラリやアプリの本体は `@CompileStatic` で書く、という使い分けがよく行われます。

### Gradle と Jenkins での Groovy

Groovy を書く機会が多いのは、Gradle の `build.gradle` と Jenkins の `Jenkinsfile` です。どちらもクロージャとかっこの省略を使った Groovy の DSL です。

```groovy
// build.gradle（Gradle の Groovy DSL）
plugins {
    id 'java'
    id 'application'
}

repositories {
    mavenCentral()
}

dependencies {
    implementation 'com.google.guava:guava:33.5.0-jre'
    testImplementation 'org.junit.jupiter:junit-jupiter:5.13.4'
}

application {
    mainClass = 'com.example.App'
}

tasks.register('hello') {
    doLast { println "Hello from ${project.name}" }
}
```

```groovy
// Jenkinsfile（宣言的パイプライン）
pipeline {
    agent any
    stages {
        stage('Build') {
            steps { sh './gradlew build' }
        }
        stage('Deploy') {
            when { branch 'main' }
            steps { echo "デプロイ: ${env.BUILD_NUMBER}" }
        }
    }
}
```

新しく作る Gradle プロジェクトでは Kotlin DSL（`build.gradle.kts`）が既定になっていますが、既存のプロジェクトでは Groovy DSL もまだ多く使われています。

### よく使う標準ライブラリ

JSON・XML・ファイル・プロセス実行などは、Groovy に付属のモジュールで手軽に扱えます。

```groovy
import groovy.json.JsonOutput
import groovy.json.JsonSlurper
import groovy.xml.XmlSlurper
import java.time.LocalDate

def json = JsonOutput.toJson([name: "Ann", age: 20, tags: ["groovy"]])
println json                                 // {"name":"Ann","age":20,"tags":["groovy"]}
def data = new JsonSlurper().parseText('{"name":"Bob","langs":["groovy","java"]}')
println "${data.name} ${data.langs[1]}"      // Bob java

def xml = new XmlSlurper().parseText("<tools><tool name='gradle'/><tool name='spock'/></tools>")
println xml.tool*.@name*.text()              // [gradle, spock]

def file = File.createTempFile("note", ".txt")
file.text = "1 行目\n2 行目\n"               // ファイル全体を書き込み
file.eachLine { line, no -> println "$no: $line" } // 1: 1 行目 / 2: 2 行目
println file.readLines().size()              // 2

def date = LocalDate.of(2026, 4, 1)
println "${date.plusWeeks(1)} ${date.dayOfWeek}" // 2026-04-08 WEDNESDAY

def out = ["echo", "hello"].execute().text   // プロセスを実行して出力を受け取る
println out.trim()                           // hello
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を `[単語: 回数]` のマップで返すメソッド `topWords(text, n)` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```groovy
def topWords(String text, int n = 3) {
    text.toLowerCase()
        .findAll(/[a-z']+/)
        .countBy { it }                                   // [the:4, cat:1, ...]
        .sort { a, b -> b.value <=> a.value ?: a.key <=> b.key } // 回数の多い順、同数なら辞書順
        .take(n)
}

println topWords("The cat and the hat. The END and the start")
// [the:4, and:2, cat:1]
```

</details>
