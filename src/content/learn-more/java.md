---
can:
  - { text: 重い依存先を待つリクエストを、1 件 1 スレッドの素直な書き方のまま何千件も同時にさばける, see: 3 つの依存先をまとめる API サーバー }
  - { text: データの形を型で書き切り、扱い忘れた種類をコンパイル時に見つけられる, see: 検索式を木にして 2 通りに使う }
  - { text: 手元の CPU コアをすべて使って、大量のファイルを調べる道具を書ける, see: 重複ファイルを並列に探す }
  - { text: クラスに付けた印を実行時に読み、設定や変換のコードを書かずに済ませる仕組みを作れる, see: アノテーションを作って実行時に読む }
  - { text: アノテーションとインターフェースを並べるだけで、データベースにつながる業務 API を組み立てられる, see: Spring Data JPA で検索と更新 }
note: 1 ファイルの例は Java 25 以降の書き方。通常のクラスに書くときは java.util などの import が要る
checked: JDK 25.0.5 で実行（1 ファイルの例は java コマンド、ライブラリの例は Maven 3.9）。Spring Boot 4.2.1、JUnit 6.1.3、AssertJ 3.27.7、Jackson 3.3.1。Spring Initializr は未確認
---

## この言語ならではの書き方

### ラムダの型は置いた場所で決まる

> `x -> …` を渡せる相手を自分で作り、渡した処理どうしをつなげられるようにする。

```java
interface Rule<T> {
    boolean test(T value);                       // 実装のないメソッドが 1 つだけ
    default Rule<T> and(Rule<T> other) { return v -> test(v) && other.test(v); }
}

String run(Runnable r) { r.run(); return "Runnable"; }
<T> String run(Callable<T> c) throws Exception { return "Callable: " + c.call(); }

void main() throws Exception {
    Predicate<String> a = s -> s.isBlank();
    Function<String, Boolean> b = s -> s.isBlank();   // 同じ式でも、型は別
    IO.println(a.test("") + " " + b.apply("x"));      // true false

    Rule<String> longEnough = s -> s.length() >= 8;
    Rule<String> strong = longEnough.and(s -> s.matches(".*\\d.*"));
    IO.println(strong.test("password") + " " + strong.test("passw0rd"));  // false true

    IO.println(run(() -> {}));                        // Runnable
    IO.println(run(() -> 42));                        // Callable: 42
}
```

Java に「関数の型」はありません。ラムダは、実装のないメソッドが 1 つだけのインターフェース（関数型インターフェース）を、その場で実装する書き方です。どのインターフェースになるかは、代入先や引数の型からコンパイラが決めます。`run` のように候補が複数あるときは、本体が値を返すかどうかで選ばれます。`default` メソッドを足しておけば、`and` のようにラムダどうしをつなぐ部品になります。

置き場所から型が決まらないと、コンパイルできません。外側のローカル変数を書き換えることもできず、合計などは `Stream` の `sum()` や `AtomicInteger` で求めます。

```java
var f = s -> s.length();
// error: cannot infer type for local variable f
//   (lambda expression needs an explicit target-type)

int total = 0;
List.of(1, 2).forEach(n -> total += n);
// error: local variables referenced from a lambda expression must be final or effectively final
```

### :: が指す 4 種類のメソッド

> 引数を右から左へ渡すだけのラムダを、メソッドの名前だけで書く。

```java
record Tool(String name, int stars) {
    static Tool parse(String line) {
        var p = line.split(":");
        return new Tool(p[0], Integer.parseInt(p[1]));
    }
}

void main() {
    var allowed = Set.of("maven", "gradle");
    String[] names = Stream.of("maven:4600", "gradle:17000", "jooq:6300")
        .map(Tool::parse)              // static:       line -> Tool.parse(line)
        .sorted(Comparator.comparingInt(Tool::stars))
        .map(Tool::name)               // 型::メソッド:   t -> t.name()
        .filter(allowed::contains)     // 値::メソッド:   n -> allowed.contains(n)
        .toArray(String[]::new);       // コンストラクタ: n -> new String[n]
    IO.println(String.join(", ", names));               // maven, gradle

    BiFunction<String, String, Boolean> eq = String::equalsIgnoreCase;
    IO.println(eq.apply("JAVA", "java"));               // true（1 つ目の引数が . の左に来る）

    String title = null;
    Supplier<Integer> lazy = () -> title.length();      // 作るだけなら何も起きない
    try {
        Supplier<Integer> eager = title::length;        // ここで title を調べる
    } catch (NullPointerException e) {
        IO.println("呼ぶ前に NPE");                     // 呼ぶ前に NPE
    }
}
```

`Tool::name` と `allowed::contains` は同じ形に見えますが、`::` の左が型か値かで意味が変わります。型なら最初の引数が呼び出し相手になり、値ならその値がいつも相手になります。`toArray(String[]::new)` は、実行時に要素の型が消えているジェネリクスの代わりに、配列の作り方を渡しています。

左が値のときは、`::` を書いた時点でその値が決まります。ラムダは呼ばれたときに評価するので、最後の例のように、例外の出る場所が変わります。引数を加工してから渡すなら、ラムダのまま書きます。

### 定数ごとに中身が違う enum

> 種類ごとの計算を `switch` で散らさず、定数の側に 1 か所ずつ持たせる。

```java
enum Shipping {
    PICKUP {
        int fee(int grams) { return 0; }
    },
    MAIL {
        int fee(int grams) { return grams <= 1000 ? 210 : 370; }
        @Override boolean tracked() { return false; }
    },
    PARCEL {
        int fee(int grams) { return 800 + grams / 1000 * 100; }
    };

    abstract int fee(int grams);         // どの定数も実装しないとコンパイルできない
    boolean tracked() { return true; }   // 既定の動き。MAIL だけが上書き
}

void main() {
    for (var s : Shipping.values()) IO.println(s + " " + s.fee(2500) + " " + s.tracked());
    // PICKUP 0 true
    // MAIL 370 false
    // PARCEL 1000 true

    var tracked = EnumSet.allOf(Shipping.class);
    tracked.removeIf(s -> !s.tracked());
    var counts = new EnumMap<Shipping, Integer>(Shipping.class);
    counts.merge(Shipping.PARCEL, 2, Integer::sum);
    counts.merge(Shipping.MAIL, 1, Integer::sum);
    IO.println(tracked + " " + counts);  // [PICKUP, PARCEL] {MAIL=1, PARCEL=2}
}
```

Java の enum の定数は数値ではなく、1 つずつしか作られないオブジェクトです。メソッドもフィールドも持て、インターフェースも実装できます。`EnumSet` と `EnumMap` は定数の並び順を添字に使う専用のコレクションで、`HashMap` と違って宣言した順に並びます。

`ordinal()`（何番目か）をデータベースに保存すると、定数を途中に足したときに、保存済みの値の意味がずれます。保存には `name()` を使います。種類ごとに違うデータを持たせたいときは、enum ではなく `sealed` インターフェースとレコードを選びます。

### クラスの中のクラスと、外側への参照

> 自作のコレクションを、拡張 for 文でそのまま回せるようにする。

```java
class Playlist implements Iterable<String> {
    private final List<String> songs = new ArrayList<>(List.of("intro", "main", "outro"));

    class Cursor implements Iterator<String> {       // static なし: 外側の songs が見える
        private int next = 0;
        public boolean hasNext() { return next < songs.size(); }
        public String next() { return songs.get(next++); }
    }
    public Iterator<String> iterator() { return new Cursor(); }

    Runnable printer() {
        return new Runnable() {                      // 名前のないクラス（匿名クラス）
            public void run() {
                IO.println(this instanceof Runnable);          // true（this は匿名クラス自身）
                IO.println(Playlist.this.songs.size());        // 3
            }
        };
    }
    Runnable lambda() { return () -> IO.println(this instanceof Playlist); }
}

void main() {
    var list = new Playlist();
    for (var song : list) IO.print(song + " ");      // intro main outro
    IO.println("");
    list.printer().run();
    list.lambda().run();                             // true（this は Playlist のまま）
    Playlist.Cursor cursor = list.new Cursor();      // 外から作るときは「どの list の」かを書く
    IO.println(cursor.next());                       // intro
}
```

`Cursor` は `songs` を使うために、自分を作った外側のオブジェクトへの参照を隠し持っています。`list.new Cursor()` という見慣れない書き方は、その参照先を指定するものです。`for (… : list)` は `iterator()` を呼ぶだけなので、`Iterable` を実装すればどんなクラスでも回せます。

参照を持つということは、内側のオブジェクトが生きている間は外側も解放されないということです。外側の値を使わないクラスには `static` を付けます。メソッドが 1 つのインターフェースなら、匿名クラスではなくラムダで足ります。

### 同じ数の == が false になるとき

> `int` と `Integer` を行き来する場所で起きる、比較と削除の間違いを見抜く。

```java
void main() {
    Integer a = 127, b = 127;
    Integer c = 128, d = 128;
    IO.println((a == b) + " " + (c == d) + " " + c.equals(d));  // true false true

    Long id = 1L;
    IO.println(id.equals(1) + " " + id.equals(1L));             // false true

    var scores = new ArrayList<>(List.of(3, 2, 1));
    scores.remove(1);                          // 位置 1 を消す
    scores.remove(Integer.valueOf(1));         // 値 1 を消す
    IO.println(scores);                        // [3]

    Map<String, Integer> stock = new HashMap<>();
    try {
        int n = stock.get("pen");              // null を int に入れようとする
    } catch (NullPointerException e) {
        IO.println(e.getMessage());
        // Cannot invoke "java.lang.Integer.intValue()" because
        // the return value of "java.util.Map.get(Object)" is null
    }
}
```

`int` は値そのもの、`Integer` は値を入れた箱です。`==` は、片方でも `int` なら数を比べますが、両方が箱だと同じ箱かどうかを比べます。-128〜127 の箱は使い回されるので、小さい数で書いたテストは通り、本番の大きな ID で失敗します。箱どうしは `equals` で比べ、型も `Long` と `Integer` で食い違わないようにします。

`remove(1)` は、箱に入れずに済む `remove(int index)` が優先されます。`Map` から取り出すときは、`getOrDefault("pen", 0)` のように、`null` が `int` の変数へ届かない形にします。

### 後始末の順番と、隠れた例外

> 自作のクラスを `try ( )` に入れ、途中で失敗しても必ず元に戻す。

```java
record Step(String name, boolean failOnClose) implements AutoCloseable {
    Step { IO.println("開始 " + name); }
    @Override public void close() {
        IO.println("終了 " + name);
        if (failOnClose) throw new IllegalStateException(name + " を閉じられない");
    }
}

void main() {
    try (var db = new Step("DB", false);
         var tx = new Step("トランザクション", true)) {
        throw new RuntimeException("在庫不足");
    } catch (RuntimeException e) {
        IO.println(e.getMessage());
        for (var s : e.getSuppressed()) IO.println("  ほかに: " + s.getMessage());
    }
}
// 開始 DB
// 開始 トランザクション
// 終了 トランザクション
// 終了 DB
// 在庫不足
//   ほかに: トランザクション を閉じられない
```

`AutoCloseable` を実装したものは、すべて `try ( )` に入れられます。閉じる順番は開いた順の逆で、`catch` に入る前に全部が閉じ終わります。ファイルや接続に限らず、「終わったら元に戻す」処理（計測、一時フォルダー、ロック）を同じ形で書けます。

本体と `close()` の両方が失敗すると、本体の例外が残り、`close()` の例外は `getSuppressed()` に入ります。`finally { r.close(); }` と自分で書くと、あとから起きた `close()` の例外が本体の例外を消してしまい、本当の原因（在庫不足）がログに残りません。

## 一歩進んだ記法

### ? extends は読む、? super は書く

> `List<Integer>` と `List<Object>` のどちらも受け取れるメソッドを、型を崩さずに書く。

```java
<T> void copyIf(List<? extends T> from, List<? super T> to, Predicate<? super T> ok) {
    for (T x : from) if (ok.test(x)) to.add(x);
}

void main() {
    List<Integer> ints = List.of(1, -2, 3);
    List<Object> all = new ArrayList<>(List.of("見出し"));
    Predicate<Number> positive = n -> n.doubleValue() > 0;
    this.<Integer>copyIf(ints, all, positive);   // T は Integer。Object の入れ物へ書ける
    IO.println(all);                             // [見出し, 1, 3]

    Object[] array = new Integer[1];             // 配列は代入できてしまい…
    try {
        array[0] = "x";
    } catch (ArrayStoreException e) {
        IO.println(e);                           // java.lang.ArrayStoreException: java.lang.String
    }
}
```

`Integer` は `Number` の一種ですが、`List<Integer>` は `List<Number>` の一種ではありません。もしそうなら、`List<Number>` として `1.5` を足せてしまうからです。配列はこれを許しているので、間違いが実行時まで分かりません。

代わりに、使う側で向きを書きます。`? extends T` は「T として取り出せる」入れ物で、`? super T` は「T を入れられる」入れ物です。`? extends` の側へ足そうとすると、中身が `Integer` か `Double` か分からないので止まります。

```java
List<? extends Number> nums = new ArrayList<>(List.of(1, 2));
nums.add(3);
// error: no suitable method found for add(int)
//   (argument mismatch; int cannot be converted to CAP#1)
```

取り出しも書き込みもする引数は、`?` を付けずに `List<T>` とします。戻り値に `?` を付けると、受け取った側まで `?` を引きずるので避けます。

### Gatherer で Stream に中間操作を足す

> 移動平均や「変化した点だけ残す」のように、前後の要素を見る処理を `map` と同じ列に並べる。

Java 24 以降の機能です。

```java
<T> Gatherer<T, ?, T> changes() {
    class State { T last; }                       // 1 本の流れごとに作られる作業場所
    return Gatherer.ofSequential(
        State::new,
        (state, item, out) -> {
            if (item.equals(state.last)) return true;   // 流さずに、次へ進む
            state.last = item;
            return out.push(item);                // 下流へ流す。false なら打ち切り
        });
}

void main() {
    var temps = List.of(20, 22, 27, 25, 21);
    IO.println(temps.stream()
        .gather(Gatherers.windowSliding(3))       // [20, 22, 27], [22, 27, 25], …
        .map(w -> w.stream().mapToInt(t -> t).average().orElseThrow())
        .toList());                               // [23.0, 24.666666666666668, 24.333333333333332]

    IO.println(temps.stream().gather(Gatherers.scan(() -> 0, Integer::sum)).toList());
    // [20, 42, 69, 94, 115]

    IO.println(Stream.of("UP", "UP", "DOWN", "DOWN", "UP").gather(changes()).toList());
    // [UP, DOWN, UP]
}
```

`map` や `filter` は 1 件ずつしか見られず、`collect` は最後の 1 回しか書けません。その間を埋めるのが `gather` です。受け取った 1 件に対して、0 件でも複数件でも下流へ流せ、途中で打ち切ることもできます。

外の `ArrayList` を `map` の中で書き換えても似たことはできますが、`parallel()` を付けた途端に結果が壊れます。`ofSequential` で作った `Gatherer` は、並列のストリームの中でも先頭から順に処理されます。待ち時間のある処理には、同時実行数を指定できる `Gatherers.mapConcurrent(4, this::fetch)` があります（仮想スレッドを使います）。

### アノテーションを作って実行時に読む

> レコードに印を付けるだけで、コマンドの引数を型付きの値に変える。

```java
@Retention(RetentionPolicy.RUNTIME)              // 実行時まで残す
@interface Option {
    String value();
    String orElse() default "";
}

record Config(
    @Option("--port") int port,
    @Option(value = "--host", orElse = "localhost") String host) {}

<T extends Record> T parse(Class<T> type, String... args) throws Exception {
    var given = new HashMap<String, String>();
    for (int i = 0; i + 1 < args.length; i += 2) given.put(args[i], args[i + 1]);

    var parts = type.getRecordComponents();      // port と host の情報
    var types = new Class<?>[parts.length];
    var values = new Object[parts.length];
    for (int i = 0; i < parts.length; i++) {
        var option = parts[i].getAnnotation(Option.class);
        String text = given.getOrDefault(option.value(), option.orElse());
        types[i] = parts[i].getType();
        values[i] = types[i] == int.class ? (Object) Integer.parseInt(text) : text;
    }
    return type.getDeclaredConstructor(types).newInstance(values);
}

void main() throws Exception {
    IO.println(parse(Config.class, "--port", "8080"));   // Config[port=8080, host=localhost]
}
```

アノテーションは、それ自体では何もしない印です。`getAnnotation` のように、クラスの中身を実行時に調べる機能（リフレクション）で誰かが読んで、初めて意味を持ちます。Spring の `@GetMapping` も JUnit の `@Test` も、この読む側をライブラリが持っているだけです。

`@Retention(RetentionPolicy.RUNTIME)` を忘れると、コンパイルは通るのに `getAnnotation` が `null` を返します。リフレクションの間違いは実行するまで分からないので、自分のアプリの中だけで使うなら、`new Config(…)` と直接書くほうが安全です。

### Proxy で呼び出しに割り込む

> 元のクラスを変えずに、すべてのメソッドの前後へ記録や計測を差し込む。

```java
import java.lang.reflect.Proxy;                  // java.net にも同じ名前のクラスがある

interface Orders {
    int count(String user);
    int total(String user);
}

class DbOrders implements Orders {
    public int count(String user) { return 3; }
    public int total(String user) { return count(user) * 500; }   // 自分の count を呼ぶ
}

<T> T logged(Class<T> type, T target) {
    InvocationHandler handler = (_, method, args) -> {
        var result = method.invoke(target, args);
        IO.println(method.getName() + Arrays.toString(args) + " = " + result);
        return result;
    };
    return type.cast(Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, handler));
}

void main() {
    Orders orders = logged(Orders.class, new DbOrders());
    orders.count("ann");                                          // count[ann] = 3
    orders.total("bob");                                          // total[bob] = 1500
    IO.println(orders instanceof DbOrders);                       // false
}
```

`Proxy` は、渡したインターフェースを実装するクラスを実行中に作ります。どのメソッドを呼んでも `handler` の 1 か所に届くので、メソッドが何個あっても割り込む処理は 1 回書くだけです。Spring の `@Transactional` や `@Cacheable`、実装を書かない Spring Data のリポジトリも、代理オブジェクトで動きます（Spring Boot の `@Transactional` は、標準ではクラスを継承した代理を使います）。

`total` の中で呼んだ `count` は記録されていません。クラスの中から自分のメソッドを呼ぶと、代理を通らないためです。Spring で「同じクラスの `@Transactional` メソッドを呼んだのに、トランザクションが始まらない」ときの原因もこれで、別のクラスに分けると直ります。

### スレッドに安全な Map でも失われる更新

> 複数のスレッドから数える処理で、件数が合わなくなる原因を見つけて直す。

```java
void inParallel(Runnable task) {
    try (var pool = Executors.newFixedThreadPool(8)) {
        for (int i = 0; i < 100_000; i++) pool.submit(task);
    }                                                     // 全部終わるまで待つ
}

void main() {
    var hits = new ConcurrentHashMap<String, Integer>();

    hits.put("/", 0);
    inParallel(() -> hits.put("/", hits.get("/") + 1));   // 読む → 足す → 書く
    IO.println(hits.get("/") == 100_000);                 // false

    hits.put("/", 0);
    inParallel(() -> hits.merge("/", 1, Integer::sum));   // 3 つの動きが 1 つになる
    IO.println(hits.get("/"));                            // 100000

    var fast = new ConcurrentHashMap<String, LongAdder>();
    inParallel(() -> fast.computeIfAbsent("/", _ -> new LongAdder()).increment());
    IO.println(fast);                                     // {/=100000}
}
```

`ConcurrentHashMap` が守るのは、`get` や `put` の 1 回ずつです。`get` と `put` の間に別のスレッドが割り込むと、2 人が同じ値を読んで同じ値を書き、1 件が消えます。最初の結果は実行のたびに変わり、小さなデータではたまたま合うこともあります。`merge` や `compute` は、そのキーについて読み書きをひとまとまりに行います。

フィールドの `count++` も、同じ 3 つの動きです。`volatile` は「ほかのスレッドの書き込みが見える」ことだけを約束するので、付けても数は合いません。停止の合図のような 1 回の書き込みには `volatile`、数えるなら `AtomicInteger` か、書き込みが多いときに速い `LongAdder`、複数の変数をそろえて変えるなら `synchronized` を使います。

## 小さな実装例

### 3 つの依存先をまとめる API サーバー

> 遅い処理を待つだけのリクエストを、非同期用の書き方なしで 2,000 件同時に受ける。

利用者の情報、注文、おすすめを別々の場所から集め、1 つの JSON で返すサーバーです。標準ライブラリだけで動きます。起動したあと自分自身へ 2,000 件を同時に送り、時間を測って終わります。`Dashboard.java` として保存します。

```java
import module java.net.http;
import module jdk.httpserver;

final ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor();   // 1 件に 1 本の仮想スレッド

Callable<String> call(String service, int ms) {
    return () -> {
        Thread.sleep(ms);                          // 本来はここで HTTP や DB を待つ
        return "\"%s\":\"OK\"".formatted(service);
    };
}

String dashboard() throws InterruptedException {
    var jobs = List.of(call("profile", 100), call("orders", 200), call("recommend", 5000));
    return pool.invokeAll(jobs, 300, TimeUnit.MILLISECONDS).stream()        // 300 ms で打ち切る
        .filter(f -> f.state() == Future.State.SUCCESS)                     // 間に合った分だけ
        .map(Future::resultNow)
        .collect(Collectors.joining(",", "{", "}"));
}

void handle(HttpExchange ex) throws IOException {
    try (ex) {
        byte[] body = dashboard().getBytes();
        ex.getResponseHeaders().set("Content-Type", "application/json");
        ex.sendResponseHeaders(200, body.length);
        ex.getResponseBody().write(body);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

void main() throws Exception {
    var server = HttpServer.create(new InetSocketAddress("127.0.0.1", 8080), 4096);
    server.setExecutor(pool);
    server.createContext("/dashboard", this::handle);
    server.start();

    try (pool; var client = HttpClient.newHttpClient()) {
        var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:8080/dashboard")).build();
        var text = HttpResponse.BodyHandlers.ofString();
        Callable<String> get = () -> client.send(request, text).body();
        IO.println(get.call());

        long start = System.nanoTime();
        var results = pool.invokeAll(Collections.nCopies(2000, get));
        long ok = results.stream().filter(f -> f.state() == Future.State.SUCCESS).count();
        IO.println("%d 件 %d ms".formatted(ok, (System.nanoTime() - start) / 1_000_000));
    } finally {
        server.stop(0);
    }
}
```

```sh
java Dashboard.java
```

2 行目の時間は環境で変わります。

```text
{"profile":"OK","orders":"OK"}
2000 件 1261 ms
```

1 件に 300 ms かかるので、順番に処理すると 10 分です。依存先への呼び出しも含めて、同時に動くスレッドはおよそ 1 万本になりますが、`Thread.sleep` や通信を待つ仮想スレッドは OS のスレッドを手放します。そのため、コールバックや `async` を使わず、上から順に読めるコードのまま並べられます。

間に合わなかった `recommend` は `invokeAll` が取り消し、応答から除かれます。仮想スレッドが速くするのは「待ち」だけです。画像の変換のような計算が中心の処理では、コアの数より多く並べても速くなりません。

### 重複ファイルを並列に探す

> 数十 GB のフォルダーでも全部は読まず、必要なファイルだけを全コアで照合する。

フォルダーの中から、名前が違っても中身が同じファイルを見つけるコマンドです。`Dup.java` として保存します。

```java
String hash(Path file) {
    try (var raw = Files.newInputStream(file);
         var in = new DigestInputStream(raw, MessageDigest.getInstance("SHA-256"))) {
        in.transferTo(OutputStream.nullOutputStream());       // 読み捨てながら計算する
        return HexFormat.of().formatHex(in.getMessageDigest().digest());
    } catch (IOException e) {
        throw new UncheckedIOException(e);                    // ラムダの外へ出せる例外に包む
    } catch (NoSuchAlgorithmException e) {
        throw new AssertionError(e);
    }
}

void main(String[] args) throws IOException {
    var root = Path.of(args[0]);
    Map<Long, List<Path>> bySize;
    try (var files = Files.walk(root)) {
        bySize = files.filter(Files::isRegularFile)
            .collect(Collectors.groupingBy(f -> f.toFile().length()));
    }
    var suspects = bySize.values().stream()                   // 同じ大きさの相手がいるものだけ
        .filter(group -> group.size() > 1).flatMap(List::stream).toList();

    var byHash = suspects.parallelStream()                    // ここだけ全コアで計算する
        .collect(Collectors.groupingByConcurrent(this::hash));

    long waste = 0;
    for (var group : byHash.values()) {
        if (group.size() < 2) continue;
        long size = group.getFirst().toFile().length();
        waste += size * (group.size() - 1);
        IO.println("%,d バイト × %d".formatted(size, group.size()));
        group.stream().sorted().forEach(f -> IO.println("  " + root.relativize(f)));
    }
    IO.println("%d 個を照合、%,d バイトが重複".formatted(suspects.size(), waste));
}
```

```sh
java Dup.java photos
```

```text
8,000,000 バイト × 2
  2025/img12.jpg
  backup/img12.jpg
8,000,000 バイト × 3
  2025/img7.jpg
  backup/copy-of-img7.jpg
  backup/img7.jpg
63 個を照合、24,000,000 バイトが重複
```

`stream()` を `parallelStream()` に変えると、要素がコアの数だけのスレッドに分けられます。100 MB のファイル 41 個では、4 コアの環境で 3.9 秒が 1.7 秒になりました。上の例のように合計 0.5 GB ほどだと、ほとんど差が出ません。集計先も `groupingByConcurrent` にして、スレッドごとの `Map` をあとで合体させる手間を省いています。

`hash` を `throws IOException` と宣言すると、`this::hash` のところで `incompatible thrown types IOException in functional expression` となりコンパイルできません。`Stream` が受け取る関数型インターフェースは、検査例外を投げる約束になっていないためです。非検査例外の `UncheckedIOException` に包んで投げます。

### 検索式を木にして 2 通りに使う

> 1 つの検索式を、SQL の条件にも、メモリ上のデータの判定にも使い回す。

`lang:java stars>10000` のような検索式を読み取って木にし、SQL の `WHERE` と、その場での絞り込みの両方に使います。`Query.java` として保存します。

```java
sealed interface Expr {}
record And(Expr left, Expr right) implements Expr {}
record Or(Expr left, Expr right) implements Expr {}
record Not(Expr inner) implements Expr {}
record Match(String key, String op, String value) implements Expr {}
final Deque<String> tokens = new ArrayDeque<>();   // 検索式を区切った単語の列
Expr or() {
    var left = and();
    while ("or".equals(tokens.peek())) { tokens.pop(); left = new Or(left, and()); }
    return left;
}
Expr and() {
    var left = unary();
    while (!tokens.isEmpty() && !tokens.peek().matches("\\)|or")) left = new And(left, unary());
    return left;
}
Expr unary() {
    var token = tokens.pop();
    if (token.equals("-")) return new Not(unary());
    if (token.equals("(")) { var inner = or(); tokens.pop(); return inner; }
    var m = Pattern.compile("(name(?=:)|lang(?=:)|stars)([:<>])(.+)").matcher(token); // <>は数値だけ
    if (!m.matches()) throw new IllegalArgumentException("読めない条件: " + token);
    return new Match(m.group(1), m.group(2).replace(":", "="), m.group(3));
}
String sql(Expr expr, List<Object> params) {
    return switch (expr) {
        case Not(Not(var inner)) -> sql(inner, params);                // 二重の否定を消す
        case Not(Or or) -> "NOT " + sql(or, params);                   // or は自分でかっこを付ける
        case Not(var inner) -> "NOT (" + sql(inner, params) + ")";
        case And(var l, var r) -> sql(l, params) + " AND " + sql(r, params);
        case Or(var l, var r) -> "(" + sql(l, params) + " OR " + sql(r, params) + ")";
        case Match(var key, var op, var value) -> {
            if (key.equals("stars")) params.add(Integer.valueOf(value)); else params.add(value);
            yield key + " " + op + " ?";                               // 値は SQL に混ぜず、別に渡す
        }
    };
}
boolean test(Expr expr, Map<String, String> row) {
    return switch (expr) {
        case Not(var inner) -> !test(inner, row);
        case And(var l, var r) -> test(l, row) && test(r, row);
        case Or(var l, var r) -> test(l, row) || test(r, row);
        case Match(var key, var op, var value) when key.equals("stars") -> {   // 数値で比べる
            int diff = Integer.compare(Integer.parseInt(row.get(key)), Integer.parseInt(value));
            yield op.equals("=") ? diff == 0 : op.equals(">") ? diff > 0 : diff < 0;
        }
        case Match(var key, var op, var value) -> row.get(key).equals(value);
    };
}
void main(String[] args) {
    Pattern.compile("[()]|-|[^\\s()]+").matcher(args[0]).results()
        .forEach(m -> tokens.add(m.group()));
    var expr = or();
    var params = new ArrayList<Object>();
    IO.println("WHERE " + sql(expr, params) + "  " + params);
    var tools = List.of(
        Map.of("name", "spring-boot", "lang", "java", "stars", "76000"),
        Map.of("name", "ktor", "lang", "kotlin", "stars", "14000"));
    for (var tool : tools) if (test(expr, tool)) IO.println(tool.get("name"));
}
```

```sh
java Query.java 'stars>10000 -(lang:kotlin or name:maven)'
```

```text
WHERE stars > ? AND NOT (lang = ? OR name = ?)  [10000, kotlin, maven]
spring-boot
```

`case Not(Not(var inner))` は、否定の中にまた否定がある形だけに合い、内側の式を `inner` に取り出します。レコードのパターンは入れ子にできるので、木の形を見て書き換える処理が `if` とキャストなしで書けます。

`Expr` に新しい種類（たとえば前方一致の `Prefix`）を足すと、`sql` と `test` の両方が `the switch expression does not cover all possible input values` で止まります。対応し忘れた場所をコンパイラが教えるように、`default` は書かずにおきます。

## ライブラリと組み合わせる

### Spring Boot 4 で REST API を作る

> クラスに役割の印を付けるだけで、部品の組み立てと入力の検査を任せる。

[Spring Initializr](https://start.spring.io/) で Maven を選んで作ったひな形か、`spring-boot-starter-parent` を親にした `pom.xml` に、次の 2 つを入れます。

```xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-webmvc</artifactId>
</dependency>
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-validation</artifactId>
</dependency>
```

```java
package com.example.notes;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@SpringBootApplication
public class NotesApplication {
    public static void main(String[] args) { SpringApplication.run(NotesApplication.class, args); }
}

record NewNote(@NotBlank @Size(max = 20) String title) {}
record Note(long id, String title) {}

@Service
class NoteService {
    private final Map<Long, Note> notes = new ConcurrentHashMap<>();
    private final AtomicLong nextId = new AtomicLong(1);

    Note add(String title) {
        var note = new Note(nextId.getAndIncrement(), title);
        notes.put(note.id(), note);
        return note;
    }
    Note find(long id) {
        var note = notes.get(id);
        if (note == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "ノートがありません");
        return note;
    }
}

@RestController
@RequestMapping("/notes")
class NoteController {
    private final NoteService service;
    NoteController(NoteService service) { this.service = service; }   // Spring が渡してくれる

    @GetMapping("/{id}")
    Note get(@PathVariable long id) { return service.find(id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Note post(@Valid @RequestBody NewNote body) { return service.add(body.title()); }
}
```

```sh
./mvnw spring-boot:run   # 手書きの pom.xml だけなら mvn spring-boot:run
curl localhost:8080/notes -H 'Content-Type: application/json' -d '{"title":"買い物"}'
# {"id":1,"title":"買い物"}
curl localhost:8080/notes/9
# {"timestamp":"…","status":404,"error":"Not Found","path":"/notes/9"}
curl localhost:8080/notes -H 'Content-Type: application/json' -d '{"title":""}'
# {"timestamp":"…","status":400,"error":"Bad Request","path":"/notes"}
```

「3 つの依存先をまとめる API サーバー」では、`createContext` への登録も、バイト列への変換も、ステータスコードも自分で書きました。[Spring Boot](/entries/spring-boot/) では、起動時に `@Service` や `@RestController` の付いたクラスを探して 1 つずつ作り、`NoteController` のコンストラクタが求める `NoteService` を渡します（依存性の注入）。JSON とレコードの変換、`@NotBlank` の検査、404 への変換も、アノテーションを読んだ Spring が行います。`NoteController` は `NoteService` を自分で作らず受け取るだけなので、テストでは中身を差し替えたものを渡せます。

`@Service` を付け忘れてもコンパイルは通り、起動したときに止まります。

```text
Parameter 0 of constructor in com.example.notes.NoteController required a bean of type
'com.example.notes.NoteService' that could not be found.
```

### Spring Data JPA で検索と更新

> メソッドの名前から SQL を作らせ、保存の命令なしで変更を書き戻す。

[Spring Boot](/entries/spring-boot/) 4 のプロジェクトに、次の 2 つを足します。[H2](https://h2database.com/) は、設定なしでメモリ上に動くデータベースです。

```xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
<dependency>
  <groupId>com.h2database</groupId>
  <artifactId>h2</artifactId>
  <scope>runtime</scope>
</dependency>
```

```java
package com.example.tools;

import jakarta.persistence.*;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@SpringBootApplication
public class ToolsApplication implements CommandLineRunner {
    private final ToolRepository tools;
    private final StarService stars;
    ToolsApplication(ToolRepository tools, StarService stars) {
        this.tools = tools; this.stars = stars;
    }

    public static void main(String[] args) { SpringApplication.run(ToolsApplication.class, args); }

    @Override
    public void run(String... args) {
        tools.saveAll(List.of(new Tool("maven", "java", 4600), new Tool("ktor", "kotlin", 14000),
            new Tool("spring-boot", "java", 76000), new Tool("jooq", "java", 6300)));
        var popular = tools.findByLangAndStarsGreaterThanOrderByStarsDesc("java", 5000);
        for (var t : popular) System.out.println(t.name);
        stars.add("maven", 400);
        System.out.println(tools.findById("maven").orElseThrow().stars);
    }
}

@Entity
class Tool {
    @Id String name;
    String lang;
    int stars;

    protected Tool() {}                          // JPA が中身を詰めるときに使う
    Tool(String name, String lang, int stars) {
        this.name = name; this.lang = lang; this.stars = stars;
    }
}

interface ToolRepository extends JpaRepository<Tool, String> {
    List<Tool> findByLangAndStarsGreaterThanOrderByStarsDesc(String lang, int stars);
}

@Service
class StarService {
    private final ToolRepository tools;
    StarService(ToolRepository tools) { this.tools = tools; }

    @Transactional
    public void add(String name, int n) {
        tools.findById(name).orElseThrow().stars += n;
    }
}
```

`application.properties` に `spring.jpa.show-sql=true` と書くと、実行された SQL が見えます（保存の部分は省略）。

```text
Hibernate: select t1_0.name,t1_0.lang,t1_0.stars from tool t1_0 where t1_0.lang=? and t1_0.stars>? order by t1_0.stars desc
spring-boot
jooq
Hibernate: select t1_0.name,t1_0.lang,t1_0.stars from tool t1_0 where t1_0.name=?
Hibernate: update tool set lang=?,stars=? where name=?
Hibernate: select t1_0.name,t1_0.lang,t1_0.stars from tool t1_0 where t1_0.name=?
5000
```

`ToolRepository` を実装したクラスは、どこにも書いていません。Spring Data が起動時にメソッド名を `Lang`、`StarsGreaterThan`、`OrderByStarsDesc` と読み分け、代わりのオブジェクトを作ります。標準の JDBC なら、SQL の文字列、`?` への代入、1 行ずつの詰め替えを自分で書くところです。名前を `findByLangAndStarGreaterThan…` と間違えると、起動時に `No property 'star' found for type 'Tool'; Did you mean 'stars'` で止まります。

`add` は `stars` を足しただけで、保存を命じていません。`@Transactional` のメソッドの中で読み出したオブジェクトは見張られていて、終わるときに変わった分が `UPDATE` になります。`@Transactional` を外すと、エラーも出ずに `4600` のままです。条件が 3 つを超えたら、名前で表さずに `@Query` で書きます。

### Jackson 3 で JSON をレコードに変える

> 種類の違うデータが混ざった JSON を、型で見分けて安全に取り出す。

`pom.xml` に足すのは次の 1 つです。Spring Boot 4 の Web には最初から入っています。

```xml
<dependency>
  <groupId>tools.jackson.core</groupId>
  <artifactId>jackson-databind</artifactId>
  <version>3.3.1</version>
</dependency>
```

次の例は、`mvn dependency:copy-dependencies -DoutputDirectory=lib` で集めた JAR を使い、`java -cp "lib/*" Main.java` で動かせます。

```java
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

@JsonTypeInfo(use = JsonTypeInfo.Id.SIMPLE_NAME, property = "type")   // type の値でレコードを選ぶ
sealed interface Event {}
record Paid(String orderId, int yen, Optional<String> coupon) implements Event {}
record Shipped(String orderId, LocalDate on) implements Event {}

void main() {
    var mapper = JsonMapper.builder().build();
    var json = """
        [ {"type":"Paid","orderId":"A1","yen":1200},
          {"type":"Shipped","orderId":"A1","on":"2026-12-24"} ]""";

    List<Event> events = mapper.readValue(json, new TypeReference<List<Event>>() {});
    for (var event : events) {
        IO.println(switch (event) {
            case Paid(var id, var yen, var coupon) ->
                id + " 入金 " + yen + " " + coupon.orElse("クーポンなし");
            case Shipped(var id, var on) -> id + " 発送 " + on.getDayOfWeek();
        });
    }
    // A1 入金 1200 クーポンなし
    // A1 発送 THURSDAY
    IO.println(mapper.writeValueAsString(events.getLast()));
    // {"type":"Shipped","orderId":"A1","on":"2026-12-24"}

    List<Event> wrong = mapper.readValue(json, List.class);   // unchecked の警告だけで通る
    try {
        Event first = wrong.getFirst();
    } catch (ClassCastException e) {
        IO.println(e.getMessage().split(" \\(")[0]);
        // class java.util.LinkedHashMap cannot be cast to class Main$Event
    }
}
```

JDK には JSON を読む機能がなく、手で書くと `Map` から取り出してキャストする行が項目の数だけ並びます。Jackson は、レコードの項目名と型をリフレクションで読み、`LocalDate` や `Optional` にも直して、コンストラクタを呼びます。`sealed` の実装が何種類あるかも自分で調べるので、対応表は要りません。

`new TypeReference<List<Event>>() {}` は、中身が空の匿名クラスです。`List<Event>` の `Event` は実行時には消えますが、クラスの継承元に書いた型は残るので、それを読ませています。`List.class` では何のリストか伝わらず、取り出した行で初めて失敗します。

2.x とはパッケージが違い、`com.fasterxml.jackson.databind` が `tools.jackson.databind` になりました（アノテーションは元のまま）。3 の例外は非検査例外なので、`throws` も要りません。

### JUnit 6 と AssertJ で表形式のテスト

> 入力と期待値を表に並べ、1 行を 1 件のテストとして走らせる。

```xml
<dependency>
  <groupId>org.junit.jupiter</groupId>
  <artifactId>junit-jupiter</artifactId>
  <version>6.1.3</version>
  <scope>test</scope>
</dependency>
<dependency>
  <groupId>org.assertj</groupId>
  <artifactId>assertj-core</artifactId>
  <version>3.27.7</version>
  <scope>test</scope>
</dependency>
```

```java
// src/main/java/Shift.java
import java.time.*;

record Shift(LocalTime start, LocalTime end) {
    Shift {
        if (start.equals(end)) throw new IllegalArgumentException("開始と終了が同じ: " + start);
    }
    Duration length() {
        var d = Duration.between(start, end);
        return d.isNegative() ? d.plusDays(1) : d;      // 日をまたぐ勤務
    }
}
```

```java
// src/test/java/ShiftTest.java
import static org.assertj.core.api.Assertions.*;

import java.time.*;
import java.util.List;
import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class ShiftTest {
    @ParameterizedTest(name = "{0} から {1} は {2}")
    @CsvSource({
        "09:00, 17:30, PT8H30M",
        "22:00, 06:00, PT8H",
        "00:00, 23:59, PT23H59M",
    })
    void 勤務時間(LocalTime start, LocalTime end, Duration expected) {
        assertThat(new Shift(start, end).length()).isEqualTo(expected);
    }

    @Test
    void 同じ時刻は受け付けない() {
        var nine = LocalTime.of(9, 0);
        assertThatThrownBy(() -> new Shift(nine, nine))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("09:00");
    }

    @Test
    void 夜勤だけを取り出す() {
        var shifts = List.of(shift("09:00", "17:00"), shift("22:00", "06:00"));
        assertThat(shifts)
            .filteredOn(s -> s.end().isBefore(s.start()))
            .extracting(Shift::start, Shift::length)
            .containsExactly(tuple(LocalTime.of(22, 0), Duration.ofHours(8)));
    }

    private static Shift shift(String start, String end) {
        return new Shift(LocalTime.parse(start), LocalTime.parse(end));
    }
}
```

```sh
mvn test    # Tests run: 5, Failures: 0, Errors: 0, Skipped: 0
```

`@CsvSource` に書けるのは文字列だけですが、[JUnit](https://junit.org/) は引数の型を見て、`"22:00"` を `LocalTime` に、`"PT8H"` を `Duration` に変えます。メソッド名に日本語を使えるので、失敗したテストの名前がそのまま説明になります。標準の `assert` 文は、`java -ea` を付けないと実行されません。

AssertJ の `assertThat` は、渡した値の型に合うメソッドだけを補完に出し、失敗すると違う部分を示します。日をまたぐ勤務の補正を外したときの表示です。

```text
Expecting actual:
  [(22:00, -16H)]
to contain exactly (and in same order):
  [(22:00, 8H)]
```

`assertThat(shifts.isEmpty())` のように、後ろに何もつなげない行は何も確かめず、必ず成功します。`assertThat(shifts).isEmpty()` と書きます。
