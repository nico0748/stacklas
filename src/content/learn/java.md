---
intro: Java の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは 1 ファイルで完結する「コンパクトソースファイル」なので、そのまま Main.java などに保存して java Main.java で実行できます。
requires: Java 25 以降（コンパクトソースファイルと IO クラス、switch のパターンマッチを使うため。Java 25 は LTS）
playground: https://dev.java/playground/
resources:
  - { label: Learn Java（dev.java 公式チュートリアル）, url: https://dev.java/learn/ }
  - { label: Java SE API リファレンス, url: https://docs.oracle.com/en/java/javase/25/docs/api/ }
  - { label: Java 言語仕様（JLS）, url: https://docs.oracle.com/javase/specs/ }
  - { label: Maven Central（ライブラリ検索）, url: https://central.sonatype.com/ }
---

### はじめの一歩

`Hello.java` を作って実行します。Java 25 からは、クラス宣言を書かずに `main` メソッドだけのファイル（コンパクトソースファイル）を実行できます。`IO.println` は表示して改行します。

```java
void main() {
    IO.println("Hello, World!");
    String name = "Duke";
    IO.println("こんにちは、" + name + " さん");
}
```

```sh
java Hello.java          # コンパイルしてすぐ実行（1 ファイルならこれで十分）
javac Hello.java         # クラスファイル（Hello.class）を作る
jshell                   # 対話モード（式を打つとすぐ結果が出る）
```

本格的なプログラムでは、ファイル名と同じ名前の `public class` の中に `public static void main(String[] args)` を書きます。この書き方は「パッケージとモジュール」で扱います。文末には `;` が必要で、ブロックは `{}` で囲みます。

### 変数と基本の型

変数には型があります。`var` を使うと右辺から型が推論されます（ローカル変数のみ）。数値・真偽値・文字はプリミティブ型で、`null` を持てません。

```java
void main() {
    int count = 3;              // 32 ビット整数
    long big = 10_000_000_000L; // 64 ビット整数（_ で桁区切り）
    double price = 1.5;         // 浮動小数点数
    boolean ok = true;          // true / false
    char initial = 'J';         // 1 文字（シングルクォート）
    var title = "Stacklas";     // String と推論される
    final int max = 100;        // final は再代入できない

    IO.println(7 / 2 + " " + 7.0 / 2 + " " + 7 % 2); // 3 3.5 1
    IO.println(count * price);                     // 4.5（int が double に広がる）
    IO.println((int) 3.99);                        // 3（キャストは切り捨て）
    IO.println(Integer.parseInt("42") + 1);        // 43
    IO.println(Integer.MAX_VALUE + 1);             // -2147483648（オーバーフロー）
    IO.println(big + " " + ok + " " + initial + " " + title + " " + max);
}
```

`int` に対応するクラス（ラッパー型）が `Integer` で、コレクションに入れるときは自動で変換されます（オートボクシング）。

### 文字列とテキストブロック

`String` は変更できない（イミュータブル）オブジェクトです。中身の比較は `==` ではなく `equals` を使います。

```java
void main() {
    String lang = "java";
    IO.println(lang.toUpperCase() + " は " + lang.length() + " 文字"); // JAVA は 4 文字
    IO.println("%s は %d 年生まれ".formatted("Java", 1995));          // Java は 1995 年生まれ
    IO.println(String.format("%.2f|%5d|%-5s|", 3.14159, 42, "ab"));   // 3.14|   42|ab   |

    IO.println(String.join("-", "a", "b", "c"));        // a-b-c
    IO.println("a,b,c".split(",").length);              // 3
    IO.println("  hi  ".strip() + "!");                 // hi!
    IO.println(lang.contains("av") + " " + lang.substring(1, 3)); // true av
    IO.println("ab".repeat(3) + " " + "".isEmpty());    // ababab true

    String a = "hello";
    String b = new String("hello");
    IO.println((a == b) + " " + a.equals(b));           // false true

    String json = """
        {
          "name": "Duke",
          "age": 30
        }
        """;                                            // テキストブロック（複数行）
    IO.print(json);

    var sb = new StringBuilder();                       // 繰り返し連結するときは StringBuilder
    for (int i = 0; i < 3; i++) sb.append(i).append(',');
    IO.println(sb);                                     // 0,1,2,
}
```

### 条件分岐とループ

`if` / `for` / `while` は C 言語と同じ形です。`switch` は値を返す式としても書け、`->` を使うと `break` が要りません。

```java
void main() {
    int score = 72;
    if (score >= 80) {
        IO.println("A");
    } else if (score >= 60) {
        IO.println("B");
    } else {
        IO.println("C");
    }

    String day = "SAT";
    String kind = switch (day) {        // switch 式
        case "SAT", "SUN" -> "週末";
        case "MON", "TUE", "WED", "THU", "FRI" -> "平日";
        default -> "不明";
    };
    IO.println(kind);                   // 週末

    String label = score >= 60 ? "合格" : "不合格"; // 三項演算子
    IO.println(label);

    for (int i = 0; i < 3; i++) {
        IO.print(i + " ");              // 0 1 2
    }
    IO.println("");

    for (String fruit : List.of("apple", "banana")) { // 拡張 for 文
        IO.println(fruit);
    }

    int n = 0;
    while (n < 3) n++;
    IO.println(n);                      // 3

    outer:
    for (int i = 0; i < 3; i++) {
        for (int j = 0; j < 3; j++) {
            if (j == 2) continue outer; // ラベル付きで外側のループへ
            if (i == 2) break outer;
            IO.print(i + "" + j + " "); // 00 01 10 11
        }
    }
    IO.println("");
}
```

コンパクトソースファイルでは `java.base` モジュールのクラス（`List` など）を import なしで使えます。通常のクラスファイルでは `import java.util.List;` が必要です。

### メソッド

戻り値の型・名前・引数の型を書きます。同じ名前で引数の違うメソッドを複数定義できます（オーバーロード）。

```java
int add(int a, int b) {
    return a + b;
}

double add(double a, double b) { // オーバーロード
    return a + b;
}

int sum(int... nums) {           // 可変長引数（配列として受け取る）
    int total = 0;
    for (int n : nums) total += n;
    return total;
}

static String greet(String name) { // static メソッドはインスタンスなしで呼べる
    return "こんにちは、" + name;
}

void main() {
    IO.println(add(1, 2));         // 3
    IO.println(add(1.5, 2.0));     // 3.5
    IO.println(sum(4, 5, 6));      // 15
    IO.println(greet("Duke"));     // こんにちは、Duke

    int x = 10;
    change(x);
    IO.println(x);                 // 10（プリミティブは値渡し）

    var list = new ArrayList<String>();
    addItem(list);
    IO.println(list);              // [追加]（オブジェクトは参照の値渡し）
}

void change(int v) { v = 99; }
void addItem(List<String> l) { l.add("追加"); }
```

Java には引数の既定値や名前付き引数がありません。代わりにオーバーロードや、後述のビルダー・レコードを使います。

### 配列とコレクション

固定長の配列（`int[]`）より、可変長の `List`、キーと値の `Map`、重複なしの `Set` を使うのが一般的です。`List.of` などで作ったものは変更できません。

```java
void main() {
    int[] arr = {3, 1, 2};
    Arrays.sort(arr);
    IO.println(Arrays.toString(arr) + " " + arr.length); // [1, 2, 3] 3

    List<String> fixed = List.of("a", "b", "c");   // 変更不可
    List<Integer> nums = new ArrayList<>(List.of(3, 1, 2));
    nums.add(5);
    Collections.sort(nums);
    IO.println(nums + " " + nums.size() + " " + nums.get(0)); // [1, 2, 3, 5] 4 1
    IO.println(nums.contains(3) + " " + nums.indexOf(5));     // true 3
    IO.println(fixed.getFirst() + fixed.getLast());           // ac（Java 21 以降）
    IO.println(fixed.reversed());                             // [c, b, a]

    Map<String, Integer> ages = new TreeMap<>();   // キー順に並ぶ Map
    ages.put("Bob", 30);
    ages.put("Ann", 20);
    ages.merge("Ann", 1, Integer::sum);            // 既存値に加算
    IO.println(ages);                              // {Ann=21, Bob=30}
    IO.println(ages.getOrDefault("Cid", 0));       // 0
    for (var e : ages.entrySet()) {
        IO.println(e.getKey() + ": " + e.getValue());
    }

    Set<String> tags = new LinkedHashSet<>(List.of("java", "jvm", "java"));
    IO.println(tags);                              // [java, jvm]（挿入順を保つ）

    try {
        fixed.add("d");
    } catch (UnsupportedOperationException e) {
        IO.println("List.of は変更できない");
    }
}
```

`HashMap` / `HashSet` は順序が保証されません。表示順を安定させたいときは `TreeMap`（キー順）や `LinkedHashMap`（挿入順）を選びます。

### クラスとレコード

クラスはフィールド・コンストラクタ・メソッドをまとめたものです。値を運ぶだけのクラスは `record` で書くと、コンストラクタ・アクセサ・`equals`・`toString` が自動で作られます。

```java
class Account {
    private final String owner;  // private で外から隠す
    private int balance;

    Account(String owner) {      // コンストラクタ
        this.owner = owner;
    }

    void deposit(int amount) {
        if (amount <= 0) throw new IllegalArgumentException("金額は正の数");
        balance += amount;
    }

    int balance() { return balance; }

    @Override
    public String toString() {
        return owner + ": " + balance + " 円";
    }
}

class SavingsAccount extends Account { // 継承（extends は 1 つだけ）
    SavingsAccount(String owner) { super(owner); }

    @Override
    void deposit(int amount) {
        super.deposit(amount + 10);    // ボーナス付き
    }
}

record Point(int x, int y) {
    Point {                            // コンパクトコンストラクタで検証
        if (x < 0 || y < 0) throw new IllegalArgumentException("負の座標");
    }
    double distance() { return Math.sqrt(x * x + y * y); }
}

void main() {
    var acc = new Account("Ann");
    acc.deposit(500);
    IO.println(acc);                   // Ann: 500 円

    Account s = new SavingsAccount("Bob");
    s.deposit(100);
    IO.println(s.balance());           // 110（実際の型のメソッドが呼ばれる）

    var p = new Point(3, 4);
    IO.println(p + " " + p.x() + " " + p.distance());  // Point[x=3, y=4] 3 5.0
    IO.println(p.equals(new Point(3, 4)));             // true
}
```

アクセス修飾子は `public`（どこからでも）、`protected`（サブクラスと同じパッケージ）、なし（同じパッケージ）、`private`（クラス内のみ）の 4 段階です。

### インターフェースと sealed

インターフェースは「できること」の約束です。`sealed` で実装できる型を限定すると、`switch` のパターンマッチで全ケースを網羅しているかをコンパイラが確認してくれます。

```java
sealed interface Shape permits Circle, Rect, Square {}
record Circle(double r) implements Shape {}
record Rect(double w, double h) implements Shape {}
record Square(double side) implements Shape {}

double area(Shape s) {
    return switch (s) {                       // default 不要（網羅を検査）
        case Circle c -> Math.PI * c.r() * c.r();
        case Rect(double w, double h) -> w * h; // レコードパターンで分解
        case Square(var side) -> side * side;
    };
}

interface Greeter {
    String name();
    default String greet() {                  // 既定の実装を持てる
        return "こんにちは、" + name();
    }
}

String describe(Object o) {
    return switch (o) {
        case Integer i when i > 100 -> "大きい整数 " + i; // when で条件を追加
        case Integer i -> "整数 " + i;
        case String str -> "文字列 " + str.length() + " 文字";
        case null -> "null";
        default -> "その他";
    };
}

void main() {
    List<Shape> shapes = List.of(new Circle(1), new Rect(3, 4), new Square(2));
    for (Shape s : shapes) {
        IO.println("%.2f".formatted(area(s)));       // 3.14 / 12.00 / 4.00
    }

    Greeter g = () -> "Duke";                        // メソッドが 1 つならラムダで実装できる
    IO.println(g.greet());                           // こんにちは、Duke

    IO.println(describe(500) + " / " + describe(7) + " / " + describe("hi")); // 大きい整数 500 / 整数 7 / 文字列 2 文字

    Object obj = "pattern";
    if (obj instanceof String str && str.length() > 3) { // instanceof で型確認と変数宣言を同時に
        IO.println(str.toUpperCase());               // PATTERN
    }
}
```

### 例外処理

失敗は例外で知らせます。`Exception` を継承した「検査例外」は、`catch` するか `throws` で宣言しないとコンパイルできません。`RuntimeException` 系（非検査例外）は宣言不要です。

```java
class ConfigException extends Exception {  // 検査例外
    ConfigException(String message, Throwable cause) {
        super(message, cause);
    }
}

int parsePort(String text) throws ConfigException {
    try {
        int port = Integer.parseInt(text);
        if (port <= 0 || port >= 65536) {
            throw new IllegalArgumentException("範囲外: " + port); // 非検査例外
        }
        return port;
    } catch (NumberFormatException e) {
        throw new ConfigException("数値ではありません: " + text, e); // 原因をつないで投げ直す
    }
}

void main() {
    for (String s : List.of("8080", "http", "70000")) {
        try {
            IO.println("ポート " + parsePort(s));
        } catch (ConfigException e) {
            IO.println("設定エラー: " + e.getMessage());
        } catch (IllegalArgumentException | NullPointerException e) { // まとめて捕まえる
            IO.println("不正な値: " + e.getMessage());
        } finally {
            IO.println("-- " + s + " を処理");
        }
    }
    // ポート 8080 / 設定エラー: 数値ではありません: http / 不正な値: 範囲外: 70000（各行のあとに -- ... を処理）
}
```

ファイルや接続など閉じる必要があるものは、`try (var r = ...) { }` の形（try-with-resources）で開くと、ブロックを抜けるときに自動で `close()` されます。例は「よく使う標準ライブラリ」にあります。

### ラムダと Stream API

関数を値として渡すにはラムダ式（`x -> x * 2`）やメソッド参照（`String::length`）を使います。コレクションの変換・絞り込み・集計は Stream API でつなげて書きます。

```java
record Tool(String name, String lang, int stars) {}

void main() {
    var nums = List.of(1, 2, 3, 4, 5);
    IO.println(nums.stream().map(n -> n * 2).toList());          // [2, 4, 6, 8, 10]
    IO.println(nums.stream().filter(n -> n % 2 == 0).toList());  // [2, 4]
    IO.println(nums.stream().mapToInt(Integer::intValue).sum()); // 15
    IO.println(nums.stream().reduce(1, (a, b) -> a * b));        // 120

    var tools = List.of(
        new Tool("maven", "java", 4_000),
        new Tool("gradle", "kotlin", 17_000),
        new Tool("spring-boot", "java", 76_000));

    var names = tools.stream()
        .filter(t -> t.lang().equals("java"))
        .sorted(Comparator.comparingInt(Tool::stars).reversed())   // スター数の多い順
        .map(Tool::name)
        .collect(Collectors.joining(", "));
    IO.println(names);                                           // spring-boot, maven

    Map<String, Long> byLang = tools.stream()
        .collect(Collectors.groupingBy(Tool::lang, TreeMap::new, Collectors.counting()));
    IO.println(byLang);                                          // {java=2, kotlin=1}

    Optional<Tool> found = tools.stream().filter(t -> t.stars() > 100_000).findFirst();
    IO.println(found.map(Tool::name).orElse("なし"));            // なし（null の代わりに Optional）

    Function<Integer, Integer> twice = x -> x * 2;               // 関数型インターフェース
    Supplier<String> hello = () -> "hello";
    IO.println(twice.andThen(x -> x + 1).apply(5) + " " + hello.get()); // 11 hello
}
```

Stream は一度しか使えません。同じデータで別の集計をするときは、元のコレクションから `stream()` を呼び直します。

### ジェネリクス

`<T>` で型をパラメータにすると、型安全なまま使い回せるクラスやメソッドを書けます。`<T extends Comparable<T>>` のように、使える型を制約できます。

```java
class Stack<T> {
    private final Deque<T> items = new ArrayDeque<>();

    void push(T item) { items.push(item); }

    Optional<T> pop() {
        return Optional.ofNullable(items.poll());
    }
}

<T extends Comparable<T>> T max(List<T> list) {
    T best = list.getFirst();
    for (T x : list) {
        if (x.compareTo(best) > 0) best = x;
    }
    return best;
}

double total(List<? extends Number> nums) { // ワイルドカード: Number のサブ型なら何でも
    return nums.stream().mapToDouble(Number::doubleValue).sum();
}

void main() {
    var s = new Stack<String>();
    s.push("a");
    s.push("b");
    IO.println(s.pop().orElse("空") + s.pop().orElse("空") + s.pop().orElse("空")); // ba空

    IO.println(max(List.of(3, 9, 4)) + " " + max(List.of("go", "java", "c"))); // 9 java
    IO.println(total(List.of(1, 2.5, 3L)));                                    // 6.5
}
```

ジェネリクスの型情報は実行時には消えます（型消去）。`new T()` や `List<int>` は書けず、プリミティブは `List<Integer>` のようにラッパー型で扱います。

### パッケージとモジュール

複数ファイルのプログラムは、ディレクトリ構成と同じ名前の「パッケージ」に分けます。実際の開発では Maven や Gradle の標準レイアウト（`src/main/java`）を使います。

```java
// src/main/java/com/example/greet/Greeter.java
package com.example.greet;

public class Greeter {           // public なクラスは他のパッケージから使える
    public static String hello(String name) {
        return "こんにちは、" + capitalize(name);
    }

    private static String capitalize(String s) {  // クラス内専用
        return s.substring(0, 1).toUpperCase() + s.substring(1);
    }
}
```

```java
// src/main/java/com/example/App.java
package com.example;

import com.example.greet.Greeter;  // 使うクラスを import する

public class App {
    public static void main(String[] args) {
        System.out.println(Greeter.hello("duke")); // こんにちは、Duke
    }
}
```

```sh
javac -d out src/main/java/com/example/App.java src/main/java/com/example/greet/Greeter.java
java -cp out com.example.App
jar --create --file app.jar --main-class com.example.App -C out .   # 実行可能 JAR
java -jar app.jar
```

Java 25 では `import module java.sql;` のようにモジュール単位でまとめて import できます。ライブラリを公開する側は `module-info.java` で、外に見せるパッケージ（`exports`）と依存するモジュール（`requires`）を宣言できます。

### 仮想スレッドと並行処理

Java 21 から使える仮想スレッドは、OS スレッドよりずっと軽いスレッドです。待ち時間の多い処理（HTTP や DB の呼び出し）を 1 リクエスト 1 スレッドの素直な書き方のまま大量にさばけます。

```java
String fetch(int id) throws InterruptedException {
    Thread.sleep(100);                 // I/O 待ちのつもり
    return "結果" + id;
}

void main() throws Exception {
    long start = System.currentTimeMillis();
    try (var executor = Executors.newVirtualThreadPerTaskExecutor()) { // 1 タスク 1 仮想スレッド
        List<Future<String>> futures = new ArrayList<>();
        for (int i = 0; i < 10_000; i++) {
            int id = i;
            futures.add(executor.submit(() -> fetch(id)));
        }
        IO.println(futures.getLast().get());                     // 結果9999
    }                                                            // close() で全タスクの完了を待つ
    long elapsed = System.currentTimeMillis() - start;
    IO.println("1 万件が 1 秒未満: " + (elapsed < 1000));            // true（100 ミリ秒 × 1 万件なのに）

    var counter = new AtomicInteger();                           // スレッド安全なカウンター
    Thread t = Thread.ofVirtual().start(() -> counter.incrementAndGet());
    t.join();
    IO.println(counter.get());                                   // 1

    CompletableFuture<String> cf = CompletableFuture
        .supplyAsync(() -> "非同期")
        .thenApply(v -> v + "処理");
    IO.println(cf.join());                                       // 非同期処理
}
```

複数のスレッドから同じデータを書き換えるときは、`AtomicInteger` や `ConcurrentHashMap`、`synchronized` / `ReentrantLock` で守ります。

### よく使う標準ライブラリ

日時は `java.time`、ファイルは `java.nio.file.Files`、HTTP は `java.net.http.HttpClient` が標準で使えます。

```java
void main() throws Exception {
    var date = LocalDate.of(2026, 4, 1);
    IO.println(date.plusWeeks(1) + " " + date.getDayOfWeek());          // 2026-04-08 WEDNESDAY
    IO.println(date.format(DateTimeFormatter.ofPattern("yyyy/MM/dd"))); // 2026/04/01
    IO.println(Duration.ofMinutes(135));                                // PT2H15M
    IO.println(ChronoUnit.DAYS.between(date, LocalDate.of(2026, 12, 25))); // 268

    Path path = Files.createTempFile("note", ".txt");
    Files.writeString(path, "1 行目\n2 行目\n");
    for (String line : Files.readAllLines(path)) {
        IO.println(line);
    }
    try (var lines = Files.lines(path)) {                // try-with-resources で自動クローズ
        IO.println(lines.count() + " 行");               // 2 行
    }

    var rnd = new Random(42);                            // シードを固定すると毎回同じ乱数列
    IO.println(Math.max(3, 7) + " " + Math.round(2.5) + " " + Math.abs(-4)); // 7 3 4
    IO.println(Objects.requireNonNullElse(null, "既定値"));                    // 既定値
    IO.println(UUID.randomUUID().toString().length() + " " + (rnd.nextInt(10) >= 0)); // 36 true
}
```

HTTP クライアントも標準ライブラリだけで書けます。

```java
import module java.net.http; // java.net.http モジュールのクラスをまとめて import（Java 25 以降）

void main() throws Exception {
    try (var client = HttpClient.newHttpClient()) {
        var request = HttpRequest.newBuilder(URI.create("https://example.com/")).build();
        HttpResponse<String> res = client.send(request, HttpResponse.BodyHandlers.ofString());
        IO.println(res.statusCode() + " " + res.body().length()); // 200 と本文の文字数
    }
}
```

JSON の読み書きは標準ライブラリにないため、Jackson や Gson などのライブラリを Maven / Gradle で追加して使います。

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を表示するメソッド `topWords(String text, int n)` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```java
record WordCount(String word, long count) {}

List<WordCount> topWords(String text, int n) {
    return Arrays.stream(text.toLowerCase().split("[^a-z']+"))
        .filter(w -> !w.isEmpty())
        .collect(Collectors.groupingBy(w -> w, Collectors.counting()))
        .entrySet().stream()
        .map(e -> new WordCount(e.getKey(), e.getValue()))
        .sorted(Comparator.comparingLong(WordCount::count).reversed()  // 回数の多い順
            .thenComparing(WordCount::word))                           // 同数なら辞書順
        .limit(n)
        .toList();
}

void main() {
    IO.println(topWords("The cat and the hat. The END and the start", 3));
    // [WordCount[word=the, count=4], WordCount[word=and, count=2], WordCount[word=cat, count=1]]
}
```

</details>
