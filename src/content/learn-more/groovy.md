---
can:
  - { text: ビルドや設定のための専用の書式を作り、別のファイルに書かれた内容を実行できる, see: タスクの書式を自作したビルドツール }
  - { text: たくさんのフォルダーに散らばった XML や JSON を横断して調べるコマンドを書ける, see: pom.xml の版の食い違いを見つける }
  - { text: 手元のリストを、データベースに入れずに SQL の形で結合して集計できる, see: SQL の形でコレクションを集計する }
  - { text: Java のコードに、条件の表と呼び出し回数の確認が入ったテストを書ける, see: Spock 2.5 で表とモックのテスト }
  - { text: Java プロジェクトのビルドに、変更がなければ飛ばされる手順を足せる, see: Gradle 9 に自作のタスクを足す }
checked: Groovy 6.0.2（JDK 27 と 25）で実行。Spock 2.5（Groovy 6 用）、Gradle 9.9.4（内蔵の Groovy は 4.0.33）、H2 2.6。@Grab は、Maven Central の写しを手元に置いて確かめた
---

## この言語ならではの書き方

### かっことドットを省いた連鎖呼び出し

> `deploy "web" to "prod" replicas 3` のように、文に見えるメソッド呼び出しを作る。

```groovy
class Plan {
    String app, env = "staging"
    int count = 1

    Plan to(String env) { this.env = env; this }
    Plan replicas(int n) { count = n; this }
    String getNow() { "$app を $env に $count 台" }
}

def deploy(String app) { new Plan(app: app) }

println deploy("web").to("prod").replicas(3).now   // web を prod に 3 台

def result = deploy "web" to "prod" replicas 3 now
println result                                     // web を prod に 3 台
```

かっこを省いた呼び出しを続けて書くと、`メソッド 引数 メソッド 引数 …` の並びとして読まれます。`a b c d` は `a(b).c(d)` です。語が 1 つ余ったら、最後はプロパティの参照になるので、`now` は `getNow()` を呼びます。各メソッドが次に続けられるオブジェクトを返していれば、この形で書けます。

`build.gradle` の `id 'com.example.lint' version '1.0' apply false`（ID は架空）も、中身は `id('com.example.lint').version('1.0').apply(false)` という呼び出しです。

省ける場所を間違えると、違う意味で解釈されます。

```groovy
def deploy(String app) { [to: { String env -> "$app → $env" }] }

try { println (1 + 2) * 3 } catch (e) { println e.message }
// 3
// Cannot invoke method multiply() on null object

try { println deploy "web" to "prod" } catch (e) { println e.message }
// No such property: deploy …
```

1 つ目は `println(1 + 2)` が先に済み、その戻り値の `null` に 3 を掛けています。2 つ目は `println(deploy).web(to)…` の順に読まれました。値を渡す側のメソッドには `println((1 + 2) * 3)` とかっこを付けます。

### switch・in・grep の判定を自作する

> 「この IP は社内のものか」を、自作のクラスを `case` に置くだけで調べる。

```groovy
class Cidr {
    final int shift
    final long network

    Cidr(String text) {
        def (ip, bits) = text.split("/")
        shift = 32 - bits.toInteger()
        network = toNumber(ip) >> shift
    }

    static long toNumber(String ip) {
        ip.tokenize(".").inject(0L) { n, part -> (n << 8) + part.toInteger() }
    }

    boolean isCase(String ip) { toNumber(ip) >> shift == network }
}

def office = new Cidr("10.1.0.0/16")
def vpn = new Cidr("172.16.0.0/12")
def ips = ["10.1.4.2", "172.20.0.9", "192.168.0.1", "8.8.8.8"]

println ips.collect { ip ->
    switch (ip) {
        case office -> "社内"
        case vpn -> "VPN"
        case { it.endsWith(".1") } -> "ルーター"
        default -> "外部"
    }
}                                             // [社内, VPN, ルーター, 外部]
println "10.1.4.2" in office                  // true
println ips.grep(office)                      // [10.1.4.2]
println([1, "a", null, 2.5].grep(Number))     // [1, 2.5]
```

`case X`、`値 in X`、`grep(X)` は、どれも `X.isCase(値)` を呼びます。範囲、型、正規表現、クロージャを同じ `case` に並べられるのは、それぞれのクラスに `isCase` があるからです。左右が逆で、調べられる値ではなく、判定する側にメソッドを書きます。

ほかの演算子も、決まった名前のメソッド呼び出しです。

| 書き方 | 呼ばれるメソッド |
| --- | --- |
| `a + b` / `a << b` | `a.plus(b)` / `a.leftShift(b)` |
| `a[i]` / `a[i] = x` | `a.getAt(i)` / `a.putAt(i, x)` |
| `a()` | `a.call()` |
| `a == b` / `a < b` | `a.equals(b)`（`Comparable` なら `compareTo`）/ `a.compareTo(b)` |

### 入れ子のデータをドットでたどる

> API の応答から、何段も奥にある値だけを、ループも null の検査も書かずに集める。

```groovy
import groovy.json.JsonSlurper

def data = new JsonSlurper().parseText('''
{"repos": [
  {"name": "web", "issues": [
    {"title": "表示が遅い", "labels": [{"name": "perf"}, {"name": "bug"}]},
    {"title": "色を直す", "labels": []}]},
  {"name": "api", "issues": [
    {"title": "500 が出る", "labels": [{"name": "bug"}], "assignee": {"login": "ann"}}]}
]}''')

println data.repos.name                           // [web, api]
println data.repos.issues.title                   // [[表示が遅い, 色を直す], [500 が出る]]

def issues = data.repos.issues.flatten()
println issues.title                              // [表示が遅い, 色を直す, 500 が出る]
println issues.labels.name.flatten().countBy { it }  // [perf:1, bug:2]
println issues.findAll { "bug" in it.labels.name }.title  // [表示が遅い, 500 が出る]
```

リストに `.name` と書くと、リスト自身のプロパティではなく、各要素の `name` を集めたリストになります。リストの中のリストに続けて書けば、その形のまま奥へ進みます。途中が入れ子になったら `flatten()` で平らにします。`XmlSlurper` で読んだ XML でも、同じようにたどれます。

`null` の要素は黙って抜けるので、名前を間違えても、値がない要素があってもエラーになりません。

```groovy
println issues.assignee.login      // [ann]（3 件中 1 件にしかない）
println issues*.assignee*.login    // [null, null, ann]
println data.repos.isues.title     // []（issues の打ち間違い）
```

件数や順番を元のリストと合わせたいときは、`null` を残す `*.` を使います。形の決まったデータを何度も使うなら、読み込んだところでクラスに詰め替えます。

### 値を分けたまま持つ GString

> `"… $name"` と書いた SQL で、値を連結せずにデータベースへ渡す。

```groovy
@Grab('com.h2database:h2:2.6.260')
@GrabConfig(systemClassLoader = true)        // JDBC ドライバーとして見つけてもらうため
import groovy.sql.Sql

def name = "' OR 1=1 --"
def query = "SELECT * FROM users WHERE name = $name AND age > ${20}"
println query.strings    // [SELECT * FROM users WHERE name = ,  AND age > , ]
println query.values     // [' OR 1=1 --, 20]

Sql.withInstance("jdbc:h2:mem:") { sql ->
    sql.execute "CREATE TABLE users (name VARCHAR(50), age INT)"
    [[name: "O'Brien", age: 41], [name: "Ann", age: 20]].each {
        sql.execute "INSERT INTO users VALUES ($it.name, $it.age)"
    }
    println sql.rows("SELECT * FROM users WHERE name = $name")
    // []
    println sql.rows("SELECT * FROM users WHERE name = '$name'".toString())
    // [[NAME:O'Brien, AGE:41], [NAME:Ann, AGE:20]]
}
```

`"$…"` は `String` ではなく `GString` で、決まった部分と埋め込んだ値を別々に持っています。`groovy.sql.Sql` はそれを見て、値の場所を `?` に置き換えて送ります。`toString()` で文字列にすると値がつながり、2 つ目のように全員分が返ります。Groovy 6 では、`'$name'` と引用符で囲んだ GString をそのまま渡すと `SQLException` で止まります。

`String` ではないことは、マップのキーで問題になります。見た目が同じでも別のキーです。

```groovy
def user = "u2"
println "page-u2" == "page-$user"                         // true
println(["page-$user": "HTML"]["page-u2"])                // null
println(["page-$user", "page-u2"].countBy { it })         // [page-u2:1, page-u2:1]
println([("page-$user" as String): "HTML"]["page-u2"])    // HTML
```

## 一歩進んだ記法

### SQL の形でコレクションを集計する

> アクセスの記録と利用者の一覧を、手元のリストのまま結合してチームごとに集計する。

GINQ（Groovy 4 以降に同梱）の書き方です。

```groovy
def users = [[id: 1, team: "web"], [id: 2, team: "api"], [id: 3, team: "api"]]
def requests = [
    [user: 1, path: "/top", ms: 40], [user: 1, path: "/buy", ms: 320],
    [user: 2, path: "/buy", ms: 180], [user: 3, path: "/api", ms: 900],
    [user: 3, path: "/top", ms: 60],
]

println GQ {
    from r in requests
    join u in users on u.id == r.user
    where r.ms >= 50
    groupby u.team
    having count(r) > 1
    select u.team as team, count(r) as n, max(r.ms) as slowest
}
// +------+---+---------+
// | team | n | slowest |
// +------+---+---------+
// | api  | 3 | 900     |
// +------+---+---------+

def slowest = GQL {
    from r in requests
    orderby r.ms in desc
    limit 2
    select r.path, r.ms
}
println slowest*.path        // [/api, /buy]
```

`GQ { }` の中は、文法としてはふつうの Groovy の式です。`from r in requests` は、かっこを省いた `from(r in requests)` と同じ形をしています。それをコンパイル時に読み替えて、絞り込みや結合の処理に変えます。文字列の SQL と違い、`r.ms` には Groovy の式がそのまま書け、メソッドも呼べます。

`GQ` は表として表示できる結果を、`GQL` はリストを返します。`rank() over(partitionby r.user orderby r.ms in desc)` のようなウィンドウ関数も使えます。条件が 1 つだけの絞り込みは `findAll` で書き、結合や集計が 2 つ以上重なるときに使います。

### タグ名をメソッドとして呼ぶビルダー

> HTML の入れ子をクロージャの入れ子で書き、途中にループや条件を混ぜる。

```groovy
import groovy.xml.MarkupBuilder

def tools = [[name: "Vite", stars: 81000, tags: ["build"]],
             [name: "Spock", stars: 3600, tags: []]]

new MarkupBuilder().table(class: "tools") {
    for (tool in tools) {
        tr {
            td tool.name
            td(align: "right", tool.stars)
            if (tool.tags) td { tool.tags.each { b it } }
        }
    }
}
// <table class='tools'>
//   <tr>
//     <td>Vite</td>
//     <td align='right'>81000</td>
//     <td>
//       <b>build</b>
//     </td>
//   </tr>
//   <tr>
//     <td>Spock</td>
//     <td align='right'>3600</td>
//   </tr>
// </table>
```

`MarkupBuilder` に `table` や `td` というメソッドはありません。知らない名前で呼ばれたら、名前をタグに、マップを属性に、残りの引数を中身にします。`{ }` の中の呼び出しがビルダーに届くのは、クロージャの `delegate`（代わりに呼び出しを受ける相手）がビルダーになっているからです。JSON 用の `groovy.json.JsonBuilder` も同じ作りです。

名前は、まずクロージャの外側から探されます。外側に同じ名前があると、タグになりません。

```groovy
import groovy.xml.MarkupBuilder

def p(text) { "script の p: $text" }
def title = "一覧"

new MarkupBuilder().html {
    p "消える段落"               // 外側のメソッド p が呼ばれる
    delegate.p "残る段落"
    delegate.title title         // ただの title title は「String に call() がない」と止まる
}
// <html>
//   <p>残る段落</p>
//   <title>一覧</title>
// </html>
```

自分で DSL を作るときは、`resolveStrategy` を `Closure.DELEGATE_FIRST` にすると、中の名前を優先できます。

### 注釈でメソッドの本体を書き換える

> `@Timed` を付けたメソッドだけに、時間を測るコードをコンパイル時に差し込む。

`@Immutable` のような注釈は自分でも作れます。注釈を付けたメソッドの構文木（AST）を受け取り、別の木に置き換えるクラスを書きます。

```groovy
// Timed.groovy
import org.codehaus.groovy.ast.ASTNode
import org.codehaus.groovy.ast.MethodNode
import org.codehaus.groovy.classgen.VariableScopeVisitor
import org.codehaus.groovy.control.CompilePhase
import org.codehaus.groovy.control.SourceUnit
import org.codehaus.groovy.transform.*

import static org.codehaus.groovy.ast.tools.GeneralUtils.*

class Stopwatch {
    static measure(String name, Closure body) {
        long start = System.nanoTime()
        def result = body()
        println "$name: ${(System.nanoTime() - start).intdiv(1_000_000)} ms"
        result
    }
}

@GroovyASTTransformationClass("TimedTransform")
@interface Timed {}

@GroovyASTTransformation(phase = CompilePhase.SEMANTIC_ANALYSIS)
class TimedTransform extends AbstractASTTransformation {
    void visit(ASTNode[] nodes, SourceUnit source) {
        def method = nodes[1] as MethodNode          // [0] は注釈、[1] は付いた相手
        def body = closureX(method.code)             // 元の本体を { … } で包む
        def call = callX(classX(Stopwatch), "measure", args(constX(method.name), body))
        method.code = returnS(call)
        new VariableScopeVisitor(source).visitClass(method.declaringClass)
    }
}
```

```groovy
// report.groovy
@Timed
def load(int n) {
    if (n > 2) return "多すぎ"
    sleep 50
    "$n 件"
}

println load(2)
println load(3)
```

```sh
groovyc -d classes Timed.groovy       # 使う側より先にコンパイルしておく
groovy -cp classes report.groovy
```

時間は実行のたびに変わります。

```text
load: 88 ms
2 件
load: 0 ms
多すぎ
```

`load` の中身は、コンパイル時に `return Stopwatch.measure("load") { 元の本体 }` へ変わっています。元の本体の `return` はクロージャから抜けるだけになるので、結果は `measure` を通って返ります。最後の `VariableScopeVisitor` は、包んだことで変わった変数の届く範囲を計算し直すものです。

結果を覚えておく `@Memoized`、処理を別のオブジェクトに任せる `@Delegate`、ログ用の変数を足す `@Log` は同梱されています。実行時に差し込む `metaClass` と違い、`@CompileStatic` のコードにも効きます。

## 小さな実装例

### タスクの書式を自作したビルドツール

> 別のファイルに書いたタスクを読み込み、入力が新しくなったものだけを実行する。

Gradle に似た書式のファイルを読み、頼まれたタスクと、その前に要るタスクを動かすプログラムです。使う人は `tasks.groovy` だけを書きます。

```groovy
version = "1.2.0"
jarFile = "build/hello-${version}.jar"

task "compile", from: "src", into: "build/classes", {
    sh "javac -d build/classes src/Hello.java"
}

task "jar", needs: ["compile"], from: "build/classes", into: jarFile, {
    sh "jar --create --file $jarFile --main-class Hello -C build/classes ."
}
```

それを読み込む側の `build.groovy` です。

```groovy
import org.codehaus.groovy.control.CompilerConfiguration

class Project {
    private tasks = [:], props = [:]

    void propertyMissing(String name, value) { props[name] = value }  // version = …
    def propertyMissing(String name) { props[name] }

    void task(Map options, String name, Closure action) {
        tasks[name] = options + [action: action]
    }

    void sh(String command) {
        def process = command.execute()
        process.waitForProcessOutput(System.out, System.err)
        if (process.exitValue() != 0) throw new RuntimeException("失敗: $command")
    }

    void run(String name) {
        def task = tasks[name]
        task.needs.each { run(it) }
        def stale = newest(task.from) > newest(task.into)
        println "$name: ${stale ? '実行' : '変更なし'}"
        if (stale) task.action()
    }

    private long newest(String path) {
        def files = [new File(path)]
        if (files[0].directory) files[0].eachFileRecurse { files << it }
        files*.lastModified().max() ?: 0
    }
}
```

```groovy
def config = new CompilerConfiguration(scriptBaseClass: DelegatingScript.name)
def script = new GroovyShell(config).parse(new File("tasks.groovy"))
def project = new Project()
script.setDelegate(project)
script.run()                          // タスクが登録されるだけで、まだ動かない
args.each { project.run(it) }
```

```sh
mkdir -p src            # 空のフォルダーで試すときは、コンパイルするファイルを先に作る
echo 'public class Hello { public static void main(String[] args) {} }' > src/Hello.java
groovy build.groovy jar
# compile: 実行
# jar: 実行
groovy build.groovy jar
# compile: 変更なし
# jar: 変更なし
```

`tasks.groovy` は設定ファイルに見えますが、実行されるスクリプトです。`DelegatingScript` を土台にすると、その中の知らない名前がすべて `project` に届きます。`task "jar", needs: […], { }` は `task([needs: …], "jar", { })` という呼び出しで、名前付き引数がまとめて先頭のマップになります。`version = …` の代入も、`propertyMissing` が受け取ります。

`script.setDelegate(project)` を `script.delegate = project` と書くと、代入まで委譲の対象になり、まだ相手がいないため `NullPointerException` で止まります。読み込んだファイルは何でも実行できるので、信頼できない人の書いたものには使いません。

### pom.xml の版の食い違いを見つける

> フォルダーの下にあるすべての XML を読み、同じ部品の版がずれていたら知らせる。

[Maven](/entries/maven/) の複数のモジュールを調べ、同じライブラリを違う版で使っている場所を表示するコマンドです。`versions.groovy` として保存します。

```groovy
import groovy.xml.XmlSlurper

def root = new File(args[0])
def found = []

root.eachFileRecurse { file ->
    if (file.name != "pom.xml") return             // このファイルを飛ばす
    def pom = new XmlSlurper().parse(file)
    def props = pom.properties.'*'.collectEntries { [it.name(), it.text()] }

    pom.'**'.findAll { it.name() == "dependency" }.each { dep ->
        def version = dep.version.text().replaceAll(/\$\{(.+?)}/) { all, key ->
            props[key] ?: all                      // ${…} を properties の値にする
        }
        if (version) found << [
            name: "$dep.groupId:$dep.artifactId".toString(),
            version: version,
            module: root.relativePath(file.parentFile),
        ]
    }
}

def conflicts = found.groupBy { it.name }
    .findAll { name, uses -> uses*.version.unique().size() > 1 }

conflicts.each { name, uses ->
    println name
    uses.groupBy { it.version }.each { version, list ->
        println "  $version: ${list*.module.sort().join(', ')}"
    }
}
println "${found.size()} 件の指定のうち、版が食い違うもの: ${conflicts.size()} 件"
System.exit(conflicts ? 1 : 0)
```

`shop/api/pom.xml` は版を `properties` に、`shop/batch/pom.xml` は直接書いている例です。

```sh
groovy versions.groovy shop
```

```text
com.fasterxml.jackson.core:jackson-databind
  2.19.0: api
  2.17.1: batch
4 件の指定のうち、版が食い違うもの: 1 件
```

`'*'` はすぐ下の要素すべて、`'**'` は深さを問わず下にある要素すべてを表します。演算子に見える名前でも、引用符で囲めばプロパティとして書けます。`dependencies` と `dependencyManagement` のどちらにあるかを気にせず集められるのは `'**'` のおかげです。食い違いがあると終了コードが 1 になるので、CI でそのまま検査に使えます。

1 つの `pom.xml` しか読まないので、版を親に任せた（`<version>` がない）依存は数に入りません。親で定義した `${…}` は、置き換えずにそのまま比べます。推移的な依存（部品が使っている部品）まで調べるときは、`mvn dependency:tree` を使います。

## ライブラリと組み合わせる

### Spock 2.5 で表とモックのテスト

> 条件と期待する結果を表に並べ、「3 回だけ呼ばれたか」も 1 行で確かめる。

Spock は、`build.gradle` に次のように書いて入れます。末尾の `groovy-6.0` は、使う Groovy に合わせます。

```groovy
plugins { id 'groovy' }

repositories { mavenCentral() }

dependencies {
    testImplementation 'org.apache.groovy:groovy:6.0.2'
    testImplementation 'org.spockframework:spock-core:2.5-groovy-6.0'
    testRuntimeOnly 'org.junit.platform:junit-platform-launcher'
}

tasks.named('test') { useJUnitPlatform() }
```

テストする相手は Java のクラスです（`src/main/java/Notifier.java`）。

```java
import java.io.IOException;

interface Mailer {
    boolean deliver(String to, String body) throws IOException;
}

public class Notifier {
    private final Mailer mailer;
    public Notifier(Mailer mailer) { this.mailer = mailer; }

    static boolean retryable(int status, int attempt) {
        return status >= 500 && attempt < 3;
    }

    int send(String to, String body) throws IOException {
        for (int attempt = 1; ; attempt++) {
            try {
                mailer.deliver(to, body);
                return attempt;
            } catch (IOException e) {
                if (attempt == 3) throw e;
            }
        }
    }
}
```

`src/test/groovy/NotifierSpec.groovy` に、文章に近い形で書きます。

```groovy
import spock.lang.Specification

class NotifierSpec extends Specification {
    def "状態 #status、#attempt 回目なら、再試行は #expected"() {
        expect:
        Notifier.retryable(status, attempt) == expected

        where:
        status | attempt || expected
        404    | 1       || false
        503    | 1       || true
        503    | 3       || false
    }

    def "2 回失敗しても、3 回目で届けば成功する"() {
        given:
        def mailer = Mock(Mailer)

        when:
        def attempts = new Notifier(mailer).send("ann@example.com", "完了")

        then:
        3 * mailer.deliver("ann@example.com", _) >>
            { throw new IOException() } >> { throw new IOException() } >> true
        attempts == 3
    }
}
```

`expect:` は Java にもある「ラベル」の構文、表は `|` 演算子の並び、`3 * mailer.deliver(…) >> …` は掛け算とシフトです。Spock は、文法としては正しい Groovy をコンパイル時に読み替え、表は 1 行ずつのテストに、`3 *` は「3 回呼ばれる」、`>>` は「こう返す」に変えます。

`expect:` と `then:` の式には `assertEquals` が要りません。`attempt < 3` を `attempt <= 3` に壊すと、途中の値がすべて並びます。

```text
Condition not satisfied:

Notifier.retryable(status, attempt) == expected
|        |         |       |        |  |
|        true      503     3        |  false
class Notifier                      false
```

JUnit でも `@ParameterizedTest` と `@CsvSource` で表に近い形にできますが、値は注釈の中の文字列です。Spock の表は、各マスに式をそのまま書けるコードです。

### Gradle 9 に自作のタスクを足す

> 版の情報を JSON にして jar へ入れる手順を、変更がなければ飛ばされる形で書く。

[Gradle](/entries/gradle/) の `build.gradle` は、最後まで Groovy のスクリプトです。クラスも、その場で定義できます。

```groovy
import groovy.json.JsonOutput

plugins {
    id 'java'
}

abstract class BuildInfo extends DefaultTask {
    @Input
    abstract Property<String> getAppVersion()

    @Input
    abstract MapProperty<String, String> getLinks()

    @OutputFile
    abstract RegularFileProperty getOutput()

    @TaskAction
    void write() {
        def info = [version: appVersion.get(), links: links.get()]
        output.get().asFile.text = JsonOutput.toJson(info)
        println "書き出し: ${output.get().asFile.name}"
    }
}

version = '1.2.0'

tasks.register('buildInfo', BuildInfo) {
    println '設定: buildInfo'
    appVersion = project.version
    links = [docs: 'https://example.com/docs']
    output = layout.buildDirectory.file('info.json')
}

tasks.named('processResources') {
    from tasks.named('buildInfo')          // これだけで、先に buildInfo が動く
}
```

`gradle jar` を 2 回続けて動かした出力です（関係する行だけ）。

```text
設定: buildInfo
> Task :buildInfo
書き出し: info.json
> Task :processResources
> Task :jar
```

```text
設定: buildInfo
> Task :buildInfo UP-TO-DATE
> Task :processResources UP-TO-DATE
> Task :jar UP-TO-DATE
```

中身を持たない `abstract` のプロパティは、Gradle が実装します。`@Input` と `@OutputFile` を付けた値が前回と同じなら、`@TaskAction` のメソッドは呼ばれません。素の Groovy で書くと、この比較も、`info.json` を先に作る順番の管理も自分の仕事です。

2 回目にも `設定: buildInfo` が出ています。`register` の `{ }` は、タスクを実行する処理ではなく、設定する処理だからです。ここにファイルの削除や通信を書くと、`UP-TO-DATE` で飛ばされるはずのときにも動きます。クラスを作らずに済ませるなら、実行する処理は `doLast { }` の中に書きます。

`build.gradle` を動かすのは Gradle に入っている Groovy 4 です。手元の `groovy` コマンドが 6 でも、Groovy 5 以降で増えた書き方は使えません。
