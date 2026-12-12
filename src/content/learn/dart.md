---
intro: Dart の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは main 関数を含む完全なプログラムなので、そのまま .dart ファイルに貼って dart run で実行できます。
requires: Dart 3.0 以降（レコード・パターン・sealed クラス・switch 式を使うため。「プライマリコンストラクタ」の節だけ 3.13 以降）
playground: https://dartpad.dev/
resources:
  - { label: Dart の言語ガイド（公式）, url: https://dart.dev/language }
  - { label: Dart チュートリアル, url: https://dart.dev/tutorials }
  - { label: Effective Dart（スタイルガイド）, url: https://dart.dev/effective-dart }
  - { label: pub.dev（パッケージ）, url: https://pub.dev/ }
---

### はじめの一歩

`hello.dart` を作って実行します。プログラムは `main` 関数から始まります。

```dart
void main() {
  print('Hello, World!');
  var name = 'Dart';
  print('こんにちは、$name さん');
  print('${name.length} 文字'); // 4 文字
}
```

```sh
dart run hello.dart              # ファイルを実行
dart create my_app && cd my_app  # プロジェクトを作る
dart run                         # bin/my_app.dart を実行
```

文の終わりには `;` が必要で、ブロックは `{ }` で囲みます。文字列はシングルクォートで書くのが Dart の慣習です。

### 変数と型

`var` で宣言すると型は推論されます。再代入しない変数は `final`、コンパイル時に値が決まる定数は `const` にします。

```dart
void main() {
  var count = 3;          // int
  double price = 1.5;     // 型を明示
  final title = 'Stacklas'; // 再代入できない
  const maxSize = 100;    // コンパイル時定数
  var ok = true;          // bool

  print(count.runtimeType); // int
  print(7 / 2);           // 3.5（/ は常に double）
  print(7 ~/ 2);          // 3（整数除算）
  print(7 % 2);           // 1
  print(int.parse('42') + 1); // 43
  print(42.toString() + '!'); // 42!
  print(3.14159.toStringAsFixed(2)); // 3.14
  print(price * maxSize);  // 150.0
  print('$title $ok');     // Stacklas true
}
```

Dart は静的型付けの言語で、型の誤りはコンパイル時に検出されます。`int` と `double` は自動では変換されないので、`toDouble()` や `round()` で明示的に変換します。

### null 安全

Dart の型は既定で `null` を許しません。`null` を入れたい変数は、型名の後ろに `?` を付けます。

```dart
String? findEmail(String name) => name == 'ann' ? 'ann@example.com' : null;

void main() {
  String? email = findEmail('bob'); // null かもしれない
  print(email ?? '未登録');          // 未登録（null なら右辺）
  print(email?.length);              // null（null なら呼び出さない）

  email = findEmail('ann');
  if (email != null) {
    print(email.length);             // 15（チェック後は String として扱える）
  }

  int? port;
  port ??= 8080;                     // null のときだけ代入
  print(port);                       // 8080

  late final String config;          // 後で必ず初期化する変数
  config = 'loaded';
  print(config);                     // loaded
}
```

`!` を付けると「null ではない」とコンパイラに伝えられますが、実際に `null` だと実行時エラーになります。まずは `??`・`?.`・`if` でのチェックを使います。

### 文字列

```dart
void main() {
  var lang = 'dart';
  print('$lang は ${lang.length} 文字'); // dart は 4 文字
  print(lang.toUpperCase());             // DART
  print(lang.substring(1, 3));           // ar
  print(lang.contains('ar'));            // true
  print(lang.replaceAll('d', 'D'));      // Dart
  print('a,b,c'.split(',').join('-'));   // a-b-c
  print('  spaces  '.trim());            // spaces
  print('7'.padLeft(3, '0'));            // 007
  print('ab' * 3);                       // ababab
  print(r'raw 文字列では \n も $lang もそのまま'); // raw 文字列では \n も $lang もそのまま

  var text = '''
複数行の文字列は
3 つのクォートで囲みます''';
  print(text);

  var sb = StringBuffer();               // 文字列を何度も連結するときに使う
  for (var i = 0; i < 3; i++) {
    sb.write(i);
  }
  print(sb.toString());                  // 012
}
```

`$変数` や `${式}` で値を埋め込めます。文字列は変更できない値なので、メソッドは新しい文字列を返します。

### 条件分岐と switch

```dart
void main() {
  var score = 72;

  if (score >= 80) {
    print('A');
  } else if (score >= 60) {
    print('B');                          // B
  } else {
    print('C');
  }

  print(score >= 60 ? '合格' : '不合格'); // 合格

  var label = switch (score) {           // switch 式は値を返す
    >= 90 => '優',
    >= 70 => '良',
    _ => '可',                           // _ はその他すべて
  };
  print(label);                          // 良

  var method = 'POST';
  switch (method) {                      // switch 文（break は不要）
    case 'GET' || 'HEAD':
      print('読み取り');
    case 'POST':
      print('作成');                     // 作成
    default:
      print('その他');
  }
}
```

Dart 3 の `switch` では、`>= 90` のような関係パターンや `||` で複数の値を書けます。`case` の終わりで次の `case` に流れ落ちることはありません。

### ループ

```dart
void main() {
  for (var i = 0; i < 3; i++) {
    print(i);                       // 0 / 1 / 2
  }

  for (final fruit in ['apple', 'banana']) {
    print(fruit);
  }

  var n = 0;
  while (n < 3) {
    n++;
  }
  print(n);                         // 3

  for (var x = 1; x <= 6; x++) {
    if (x.isOdd) continue;          // 次の繰り返しへ
    if (x > 4) break;               // ループを抜ける
    print(x);                       // 2 / 4
  }

  ['a', 'b'].asMap().forEach((i, v) => print('$i: $v')); // 0: a / 1: b
}
```

### 関数

引数には、位置で渡すもの・`[ ]` の省略可能なもの・`{ }` の名前付きのものがあります。名前付き引数は省略可能で、必須にするときは `required` を付けます。

```dart
String greet(String name, {String greeting = 'こんにちは'}) {
  return '$greeting、$name';
}

int square(int x) => x * x;            // 式 1 つならアロー構文

String tag(String name, [String? cls]) => // [ ] は省略可能な位置引数
    cls == null ? '<$name>' : '<$name class="$cls">';

void connect({required String host, int port = 443}) {
  print('$host:$port');
}

void main() {
  print(greet('Lars'));                     // こんにちは、Lars
  print(greet('Ann', greeting: 'やあ'));    // やあ、Ann
  print(square(7));                         // 49
  print(tag('a'));                          // <a>
  print(tag('a', 'link'));                  // <a class="link">
  connect(host: 'example.com');             // example.com:443

  var add = (int a, int b) => a + b;        // 無名関数
  print(add(1, 2));                         // 3

  int Function() counter() {                // 関数を返す関数（クロージャ）
    var c = 0;
    return () => ++c;
  }
  var next = counter();
  next();
  print(next());                            // 2
}
```

### コレクション

主なコレクションは `List`（配列）、`Set`（重複なしの集合）、`Map`（キーと値）です。

```dart
void main() {
  var nums = [3, 1, 2];               // List<int>
  nums.add(5);
  nums.sort();
  print(nums);                        // [1, 2, 3, 5]
  print('${nums.first} ${nums.last} ${nums.length}'); // 1 5 4
  print(nums.contains(2));            // true

  print(nums.map((n) => n * n).toList());        // [1, 4, 9, 25]
  print(nums.where((n) => n.isOdd).toList());    // [1, 3, 5]
  print(nums.reduce((a, b) => a + b));           // 11
  print(nums.fold<int>(0, (sum, n) => sum + n));      // 11
  print(nums.any((n) => n > 4));                 // true
  print(nums.sublist(1, 3));                     // [2, 3]

  var tags = {'web', 'cli'};          // Set<String>
  print(tags.add('web'));             // false（すでにあるので追加されない）
  print(tags);                        // {web, cli}

  var user = {'name': 'Ann', 'age': '20'}; // Map<String, String>
  user['email'] = 'ann@example.com';
  print(user['name']);                // Ann
  print(user['phone'] ?? '未登録');   // 未登録（ないキーは null）
  print(user.containsKey('age'));     // true
  user.forEach((k, v) => print('$k=$v'));

  var counts = <String, int>{};
  for (final w in ['a', 'b', 'a']) {
    counts[w] = (counts[w] ?? 0) + 1; // 出現回数を数える
  }
  print(counts);                      // {a: 2, b: 1}

  var isAdmin = true;
  var menu = [
    'ホーム',
    if (isAdmin) '管理画面',          // collection if
    for (var i = 1; i <= 2; i++) 'ページ$i', // collection for
    ...['ヘルプ'],                    // スプレッド
  ];
  print(menu);                        // [ホーム, 管理画面, ページ1, ページ2, ヘルプ]
}
```

`map` や `where` は遅延評価の `Iterable` を返すので、リストが必要なときは `toList()` を付けます。

### クラス

```dart
class Counter {
  int _value;                         // _ で始まる名前はライブラリ外から見えない

  Counter([int start = 0]) : _value = start;

  int get value => _value;            // ゲッター

  Counter increment([int step = 1]) {
    _value += step;
    return this;
  }

  @override
  String toString() => 'Counter($_value)';
}

class Point {
  final int x;
  final int y;

  const Point(this.x, this.y);        // this.x でフィールドに直接代入
  Point.origin() : this(0, 0);        // 名前付きコンストラクタ

  factory Point.fromList(List<int> xy) => Point(xy[0], xy[1]); // ファクトリ

  Point operator +(Point other) => Point(x + other.x, y + other.y);

  @override
  String toString() => 'Point($x, $y)';
}

void main() {
  var c = Counter(1)
    ..increment()                     // カスケード記法: 同じオブジェクトに続けて呼ぶ
    ..increment(5);
  print(c);                           // Counter(7)
  print(c.value);                     // 7

  print(Point(1, 2) + Point.fromList([3, 4])); // Point(4, 6)
  print(Point.origin());              // Point(0, 0)
}
```

`..` はカスケード記法で、メソッドの戻り値ではなく元のオブジェクトに対して続けて操作します。Dart では `new` キーワードは省略するのが普通です。

### プライマリコンストラクタ

Dart 3.13 では、クラス名の直後に引数リストを書いて、フィールドとコンストラクタを一度に宣言できる**プライマリコンストラクタ**が入りました。

```dart
// Dart 3.13 以降
class Point(final int x, final int y);         // フィールド x・y とコンストラクタを宣言

class User({required final String name, final int age = 0}) {
  String get label => '$name ($age)';
}

class Rect(final int w, final int h) {
  this : assert(w >= 0 && h >= 0);             // 本体側で初期化リストや assert を書く
  int get area => w * h;
}

void main() {
  var p = Point(1, 2);
  print('${p.x}, ${p.y}');                     // 1, 2
  print(User(name: 'Ann', age: 20).label);     // Ann (20)
  print(Rect(3, 4).area);                      // 12
}
```

`final` や `var` を付けた引数はフィールドになり、付けない引数はコンストラクタの中だけで使える普通の引数になります。

### 継承・抽象クラス・mixin

```dart
abstract class Shape {                  // 抽象クラス: 直接インスタンス化できない
  double get area;
  String describe() => '$runtimeType の面積は ${area.toStringAsFixed(2)}';
}

class Circle extends Shape {
  final double r;
  Circle(this.r);
  @override
  double get area => 3.14159 * r * r;
}

class Rect extends Shape {
  final double w, h;
  Rect(this.w, this.h);
  @override
  double get area => w * h;
}

mixin Loggable {                        // mixin: 複数のクラスに機能を混ぜ込む
  void log(String msg) => print('[$runtimeType] $msg');
}

class Service with Loggable {
  void start() => log('起動しました');
}

void main() {
  for (final s in <Shape>[Circle(1), Rect(2, 3)]) {
    print(s.describe());                // Circle の面積は 3.14 / Rect の面積は 6.00
  }
  Service().start();                    // [Service] 起動しました
}
```

Dart のクラスはすべて暗黙にインターフェースでもあり、`implements` で別のクラスの「形」だけを実装できます。

### 列挙型・レコード・パターン

`enum` には値やメソッドを持たせられます。**レコード**は複数の値をまとめて返す軽量な型で、**パターン**で分解できます。

```dart
enum Status {
  active('公開中'),
  archived('アーカイブ');

  const Status(this.label);
  final String label;
}

(int, int) minMax(List<int> nums) {         // レコードで 2 つの値を返す
  var sorted = [...nums]..sort();
  return (sorted.first, sorted.last);
}

sealed class Result {}                      // sealed: サブクラスがこのファイルに限られる
class Ok extends Result {
  final int value;
  Ok(this.value);
}
class Err extends Result {
  final String message;
  Err(this.message);
}

String show(Result r) => switch (r) {       // 全パターンを網羅しないとコンパイルエラー
      Ok(:var value) => '成功: $value',
      Err(:var message) => '失敗: $message',
    };

void main() {
  print(Status.archived.label);             // アーカイブ
  print(Status.values.map((s) => s.name).toList()); // [active, archived]

  var (lo, hi) = minMax([5, 3, 9]);         // レコードを分解
  print('$lo $hi');                         // 3 9

  var user = (name: 'Ann', age: 20);        // 名前付きフィールドのレコード
  print(user.name);                         // Ann

  var json = {'name': 'Bob', 'tags': ['dart', 'flutter']};
  if (json case {'name': String name, 'tags': [_, var second]}) {
    print('$name $second');                 // Bob flutter
  }

  print(show(Ok(42)));                      // 成功: 42
  print(show(Err('timeout')));              // 失敗: timeout
}
```

`sealed` クラスを `switch` で分岐すると、サブクラスの扱い漏れをコンパイラが教えてくれます。

### 例外処理

```dart
class PortException implements Exception {
  final String message;
  PortException(this.message);
  @override
  String toString() => 'PortException: $message';
}

int parsePort(String text) {
  final port = int.tryParse(text);          // 失敗すると null
  if (port == null) throw PortException('数値ではありません: $text');
  if (port < 1 || port > 65535) throw RangeError.range(port, 1, 65535, 'port');
  return port;
}

void main() {
  for (final input in ['8080', 'http', '70000']) {
    try {
      print(parsePort(input));              // 8080
    } on PortException catch (e) {
      print('エラー: ${e.message}');        // エラー: 数値ではありません: http
    } on RangeError {
      print('範囲外です');                  // 範囲外です
    } finally {
      print('-- $input を処理しました');
    }
  }

  try {
    int.parse('abc');
  } catch (e) {
    print(e.runtimeType);                   // FormatException
  }
}
```

`on 型` で例外の種類ごとに受け取り、`catch (e)` で例外オブジェクトを、`catch (e, st)` でスタックトレースも受け取れます。

### 非同期処理

時間のかかる処理は `Future` を返す非同期関数にします。`async` を付けた関数の中では、`await` で結果を待てます。

```dart
Future<String> fetchUser(int id) async {
  await Future.delayed(Duration(milliseconds: 100)); // 通信の代わり
  return 'user$id';
}

Stream<int> countdown(int from) async* {   // async* は Stream を返す
  for (var i = from; i > 0; i--) {
    await Future.delayed(Duration(milliseconds: 50));
    yield i;
  }
}

Future<void> main() async {
  print(await fetchUser(1));               // user1

  var users = await Future.wait([fetchUser(2), fetchUser(3)]); // 並行して待つ
  print(users);                            // [user2, user3]

  await for (final n in countdown(3)) {    // Stream を順に受け取る
    print(n);                              // 3 / 2 / 1
  }

  try {
    await fetchUser(4).timeout(Duration(milliseconds: 10));
  } catch (e) {
    print(e.runtimeType);                  // TimeoutException
  }
}
```

Dart はシングルスレッドのイベントループで動き、`await` の間に他の処理が進みます。CPU を使う重い処理を並列に動かしたいときは `Isolate.run` を使います。

### ライブラリとパッケージ

1 つの `.dart` ファイルが 1 つのライブラリです。`import` で読み込み、外部パッケージは `pubspec.yaml` に書いて pub.dev から取得します。

```yaml
# pubspec.yaml
name: my_app
environment:
  sdk: ^3.10.0
dependencies:
  http: ^1.5.0
dev_dependencies:
  test: ^1.26.0
```

```dart
// lib/greeter.dart
String hello(String name) => 'Hello, $name';
String _secret() => '見えない'; // _ で始まる名前はこのファイルの外から使えない
```

```dart
// bin/my_app.dart
import 'dart:math' as math;              // 標準ライブラリ（別名を付ける）
import 'package:my_app/greeter.dart';    // 自分のパッケージの lib/ 以下

void main() {
  print(hello('pub'));                   // Hello, pub
  print(math.max(3, 9));                 // 9
}
```

```sh
dart pub add http        # 依存を追加
dart pub get             # pubspec.lock どおりに取得
dart run                 # Hello, pub / 9
```

### よく使う標準ライブラリ

```dart
import 'dart:convert';
import 'dart:io';
import 'dart:math';

void main() {
  // JSON
  var data = jsonDecode('{"tools":["dart","flutter"],"stars":5}') as Map<String, dynamic>;
  print(data['tools'][0]);                               // dart
  print(jsonEncode({'name': 'Ann', 'tags': ['a']}));     // {"name":"Ann","tags":["a"]}

  // 日付
  var d = DateTime(2026, 4, 1, 9, 30);
  print(d.toIso8601String());                            // 2026-04-01T09:30:00.000
  print(d.add(const Duration(days: 1)).day);             // 2
  print(DateTime(2026, 4, 3).difference(d).inHours);     // 38

  // 数学・乱数
  print(sqrt(16));                                       // 4.0
  print(pi.toStringAsFixed(4));                          // 3.1416
  var dice = Random().nextInt(6) + 1;                    // 1〜6
  print(dice >= 1 && dice <= 6);                         // true

  // 正規表現
  var m = RegExp(r'(\d+)-(\d+)-(\d+)').firstMatch('2026-04-01');
  print(m?.group(1));                                    // 2026

  // ファイル（dart:io は Web では使えない）
  var file = File('${Directory.systemTemp.path}/stacklas.txt');
  file.writeAsStringSync('1行目\n2行目\n');
  print(file.readAsLinesSync().length);                  // 2
  file.deleteSync();
}
```

HTTP 通信は pub.dev の `http` パッケージ、日付の書式化は `intl` パッケージを使うのが一般的です。

### 練習問題

文章中の単語の出現回数を数え、多い順（同数なら単語の辞書順）に上位 3 件を `(単語, 回数)` のレコードのリストで返す関数 `topWords` を書いてみましょう。大文字・小文字は区別しません。

<details>
<summary>解答例</summary>

```dart
List<(String, int)> topWords(String text, [int n = 3]) {
  final counts = <String, int>{};
  for (final m in RegExp(r"[a-z']+").allMatches(text.toLowerCase())) {
    final word = m[0]!;
    counts[word] = (counts[word] ?? 0) + 1;
  }
  final entries = counts.entries.toList()
    ..sort((a, b) {
      final byCount = b.value.compareTo(a.value);  // 回数の多い順
      return byCount != 0 ? byCount : a.key.compareTo(b.key); // 同数なら辞書順
    });
  return [for (final e in entries.take(n)) (e.key, e.value)];
}

void main() {
  for (final (word, count) in topWords('The cat and the hat. The END and the start')) {
    print('$word $count');
  }
  // the 4
  // and 2
  // cat 1
}
```

`Map` の `entries` は `MapEntry`（`key` と `value` を持つ）の並びです。`sort` の比較関数は負の数・0・正の数を返し、1 つ目のキーが同じときだけ 2 つ目のキーで比べることで複数キーの並べ替えにしています。`for (final (word, count) in ...)` はパターンでレコードを分解しながら回す書き方です。

</details>
