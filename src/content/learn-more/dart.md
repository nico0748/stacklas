---
can:
  - { text: スマートフォン、Web、デスクトップで動く画面を、1 つのコードから作れる, see: 指で描いた線を再生するお絵描きアプリ }
  - { text: 入力の検査のような決まりを、サーバーとブラウザの両方で同じファイルから使える, see: サーバーと画面で同じ検査を使う予約フォーム }
  - { text: Dart を入れていない相手にも、実行ファイル 1 つでコマンドを配れる, see: 重複ファイルを探す単体のコマンド }
  - { text: 重い計算の間も、画面やタイマーを止めずに動かせる, see: Isolate で計算を別のメモリへ出す }
  - { text: 比較、複製、JSON の変換を、型の宣言から生成できる, see: freezed 4 でデータ用のクラスを生成する }
checked: Dart 3.14.5（Flutter の例は Flutter 3.50.4 と Dart 3.14.4）で実行。crypto 3.0.8、web 1.1.2、freezed 4.0.3、json_serializable 6.15.2、shelf 1.4.3、test 1.34.0、fake_async 1.3.3、material_ui 1.14.0。Flutter の例はウィジェットテストと Chromium で確かめ、iOS と Android では動かしていない
---

## この言語ならではの書き方

### 型名を省くドットの書き方

> `Duration.zero` や `Level.info` の型名を、型が分かっている場所では書かずに済ませる。

Dart 3.10 以降の書き方です。

```dart
enum Level { debug, info, error }

class Retry {
  final int times;
  final Duration wait;
  const Retry(this.times, {this.wait = const .new(seconds: 1)});
  const Retry.none() : this(0);
  static const standard = Retry(3);
}

String fetch(String url, {Level log = .info, Retry retry = .standard}) =>
    '$url log=${log.name} retry=${retry.times}/${retry.wait.inSeconds}s';

void main() {
  print(fetch('/a'));                                   // /a log=info retry=3/1s
  print(fetch('/b', log: .debug, retry: .none()));      // /b log=debug retry=0/1s
  print(fetch('/c', retry: .new(5, wait: .zero)));      // /c log=info retry=5/0s

  final Level level = .values.byName('error');
  print(level == .error);                               // true

  final List<Duration> waits = [.zero, .new(seconds: 2), .new(minutes: 1)];
  print(waits.map((w) => w.inSeconds).toList());        // [0, 2, 60]
}
```

enum の値だけでなく、static な変数、名前付きコンストラクタ、`.new`（名前なしのコンストラクタ）も書けます。コンパイラは、引数や変数の宣言から「ここに来る型」を先に決め、その型の中で名前を探します。`==` では右側だけが対象です。`var a = .info;` のように型の手がかりがないと、`No type was provided to find the dot shorthand 'info'.` で止まります。

Flutter の `mainAxisAlignment: .center` や `padding: .all(8)` もこの書き方です。ただし `color: .red` はエラーで、エディタには `Instance member 'red' can't be accessed using static access` と出ます。引数の型は `Color` で、赤の定数は別のクラス `Colors` にあるためです。

### const で同じオブジェクトを使い回す

> 変わらない部品をコンパイル時に 1 つだけ作り、作り直しと比較の手間を省く。

```dart
class Style {
  final String color;
  final List<int> padding;
  const Style(this.color, {this.padding = const [8, 8]});
}

const env = String.fromEnvironment('ENV', defaultValue: 'dev');

void main() {
  print(identical(Style('red'), Style('red')));              // false
  print(identical(const Style('red'), const Style('red')));  // true

  const theme = {'ok': Style('green'), 'ng': Style('red', padding: [4, 4])};
  print(identical(theme['ok'], const Style('green')));       // true

  final tags = const ['web'];
  try {
    tags.add('cli');
  } catch (e) {
    print(e);  // Unsupported operation: Cannot add to an unmodifiable list
  }
  print(env);                                                // dev
}
```

`const` を付けた式はコンパイル時に計算され、中身が同じならプログラム全体で同じ 1 個になります。外側に `const` があれば、内側の `Style(…)` や `[4, 4]` にも付いたものとして扱われます。`env` もコンパイル時に決まる値で、`dart run -DENV=prod main.dart` と渡すと `prod` になります。

`final` は「再代入しない変数」で、値は実行時に決まってかまいません。`const now = DateTime.now();` は、`Cannot invoke a non-'const' constructor where a const expression is expected.` になります。

[Flutter](/entries/flutter/) で `const Text('保存')` と書くのは、前回と同じオブジェクトだと分かれば、その部品の作り直しを飛ばせるからです。

### コンストラクタの初期化リスト

> 変更できないフィールドを、受け取った文字列から計算して埋める。

`:` の後ろに並ぶのが初期化リストです。`{this._note}` と `super.note` の書き方には Dart 3.12 以降が要ります。

```dart
class Period {
  final DateTime start, end;
  final String _note;
  late final int days = _count();            // 最初に読まれたときに 1 回だけ計算する

  Period(this.start, this.end, {this._note = ''}) : assert(!end.isBefore(start));
  Period.parse(String text, {this._note = ''})
      : start = DateTime.parse(text.split('/').first),
        end = DateTime.parse(text.split('/').last);

  int _count() {
    print('数える');
    return end.difference(start).inDays;
  }
}

class Booking extends Period {
  final int guests;
  Booking(super.start, super.end, {required this.guests, super.note});
}

void main() {
  final trip = Period.parse('2026-05-01/2026-05-04', note: '京都');
  print('${trip.days} 日 ${trip._note}');     // 数える / 3 日 京都
  print(trip.days);                           // 3
  final stay = Booking(DateTime.utc(2026, 5, 1), DateTime.utc(2026, 5, 2), guests: 2);
  print('${stay.guests} 名 ${stay.days} 日');  // 数える / 2 名 1 日
}
```

`final` のフィールドは、本体の `{ }` が始まる前に値が決まっていなければなりません。`Period.parse` の計算を本体に書くと、`Final field 'start' is not initialized.` になります。初期化リストは本体より前に動くので、まだ完成していない `this` のメソッドは呼べません。

`this` が要る計算は `late final` に回します。`days` は読まれるまで計算されず、2 回目からは覚えた値を返します。`this._note` は非公開のフィールドを埋めますが、呼ぶ側の引数名は `_` を取った `note` です。`super.start` は、受け取った値をそのまま親のコンストラクタに渡します。

`assert` は既定では実行されず、`dart run --enable-asserts` や Flutter のデバッグ実行のときだけ働きます。利用者の入力を調べるなら例外を投げます。

### 値がなければ消える ?要素

> 省略できる項目を、`null` を残さずに Map やリストへ組み込む。

`?tag` の書き方には Dart 3.8 以降が要ります。

```dart
Map<String, String> query({String? tag, int? limit, List<String> sort = const []}) => {
  'q': 'dart',
  'tag': ?tag,                                     // null なら項目ごと消える
  'limit': ?limit?.toString(),
  if (sort case [final first, ...]) 'sort': first, // 1 件以上あるときだけ
};

String? note(bool ok) => ok ? '全部成功' : null;

void main() {
  print(query());                                  // {q: dart}
  print(query(tag: 'cli', limit: 5, sort: ['stars', 'name']));
  // {q: dart, tag: cli, limit: 5, sort: stars}

  final jobs = {'test': ['get', '#cache', 'run'], 'lint': ['analyze']};
  final lines = [
    for (final MapEntry(key: job, value: steps) in jobs.entries) ...[
      '[$job]',
      for (final (i, step) in steps.indexed)
        if (step.startsWith('#')) '  (省略)' else '  ${i + 1}. $step',
    ],
    ?note(true),
  ];
  print(lines.join(' '));
  // [test]   1. get   (省略)   3. run [lint]   1. analyze 全部成功

  print({'tag': note(false)});                     // {tag: null}（? を忘れた場合）
}
```

リストや Map の `[ ]` と `{ }` の中には、`if`、`for`、`...` を入れ子で書けます。全体が 1 つの式なので、関数の引数や戻り値の位置にそのまま置けます。Flutter の `children: [ … ]` で行を繰り返したり隠したりするのも同じ書き方で、テンプレート用の別の記法はありません。

`map` と `where` をつなぐ書き方は、1 件が 1 件に対応する変換に向きます。1 件から複数の行が出るときや、途中に固定の行を挟むときは、この書き方のほうが結果の形に近くなります。

### JSON の形を switch で見分ける

> 種類ごとに形の違う JSON を、検査と取り出しを 1 行にまとめて振り分ける。

```dart
import 'dart:convert';

String summarize(Object? event) => switch (event) {
  {'type': 'push', 'commits': [..., {'id': String last}] && List(length: final n)} =>
    '$n 件の push（最後は $last）',
  {'type': 'issue', 'number': int no, 'labels': List labels} when labels.contains('bug') =>
    'バグ #$no',
  {'type': 'issue', 'number': int no, 'user': {'name': String name}} => '#$no by $name',
  {'type': String type} => '未対応: $type',
  _ => '形が違います',
};

void main() {
  const body = '''
[{"type":"push","commits":[{"id":"a1"},{"id":"b2"}]},
 {"type":"issue","number":7,"labels":["bug","ui"]},
 {"type":"issue","number":8,"labels":[],"user":{"name":"ann","id":1}},
 {"type":"push","commits":[]},
 {"kind":"star"}]''';
  for (final event in jsonDecode(body) as List) {
    print(summarize(event));
  }
  // 2 件の push（最後は b2）
  // バグ #7
  // #8 by ann
  // 未対応: push
  // 形が違います

  final json = jsonDecode('{"tags":["web","cli"]}');
  if (json case {'tags': List<String> tags}) print('ここには来ない $tags');
  if (json case {'tags': List tags}) print(tags.cast<String>().first);  // web
}
```

`jsonDecode` が返すのは型の分からない値ですが、パターンは「キーがある」「型が合う」「値が一致する」を順に調べ、合ったときだけ変数を作ります。`&&` は両方のパターンに合うこと、`...` は残りの要素を表します。Map のパターンは書いていないキーを無視し、リストのパターンは `...` がなければ件数まで一致を求めます。

`List<String>` と書いたパターンは、JSON の配列には合いません。`jsonDecode` が作るのは `List<dynamic>` で、中身がすべて文字列でも `List<String>` とは別の型だからです。エラーにもならずに素通りするので、`List` で受けてから `cast<String>()` で変換します。

形が 1 つに決まっていて、項目が多いデータなら、`fromJson` を生成する json_serializable のほうが向きます。

### どのクラスもインターフェースになる

> 本物のクラスに手を加えず、テスト用の偽物を差し込む。

```dart
class Clock {
  final String zone;
  Clock(this.zone);
  DateTime now() => DateTime.now();
}

class FixedClock implements Clock {             // 継承せず、形だけを借りる
  final DateTime time;
  FixedClock(this.time);
  @override
  String get zone => 'test';
  @override
  DateTime now() => time;
}

class ClockSpy implements Clock {               // 全部は書かず、呼ばれたものを受け止める
  final calls = <Symbol>[];
  @override
  dynamic noSuchMethod(Invocation call) {
    calls.add(call.memberName);
    return call.memberName == #now ? DateTime(2026) : '';
  }
}

String greet(Clock clock) => clock.now().hour < 12 ? 'おはよう' : 'こんにちは';

void main() {
  print(greet(FixedClock(DateTime(2026, 1, 1, 13))));  // こんにちは
  final spy = ClockSpy();
  print(greet(spy));                                   // おはよう
  print(spy.calls);                                    // [Symbol("now")]
}
```

`extends` は中身ごと受け継ぎ、`implements` はメソッドとフィールドの名前と型だけを引き受けます。フィールド `zone` もゲッターで置き換えられます。`noSuchMethod` を書くと、足りないメソッドへの呼び出しがそこに届きます。mockito や mocktail のようなモックのパッケージは、この仕組みの上に作られています。

パッケージとして配るクラスでは、何でも `implements` されると、あとからメソッドを足しただけで利用者のコードが壊れます。`class` の前の修飾子で、別のファイルからの使い方を絞れます。

```text
interface class … implements はできるが extends はできない
base class      … extends はできる（子にも base などが要る）が implements はできない
final class     … どちらもできない
sealed class    … どちらもできず、switch で網羅を調べられる
```

同じファイルの中では、`interface` や `final` が付いていても `extends` や `implements` ができます。ただし `base` と `final` の子には、ここでも `base`、`final`、`sealed` のどれかが要ります。

## 一歩進んだ記法

### extension type で int に型を着せる

> ユーザー番号と注文番号の取り違えを、実行時の負担なしに防ぐ。

Dart 3.3 以降の機能です。

```dart
extension type const UserId(int value) {}
extension type const OrderId(int value) {
  OrderId.parse(String text) : this(int.parse(text.replaceFirst('#', '')));
}
extension type Repo(Map<String, Object?> _json) {      // JSON に、読むための窓口を付ける
  String get name => _json['name'] as String;
  bool get popular => (_json['stars'] as int) >= 1000;
}

String cancel(UserId user, OrderId order) => 'user ${user.value} が ${order.value} を取り消し';

void main() {
  print(cancel(UserId(7), OrderId.parse('#42')));      // user 7 が 42 を取り消し

  final json = {'name': 'shelf', 'stars': 1200};
  final repo = Repo(json);
  print('${repo.name} ${repo.popular}');               // shelf true
  print(identical(repo, json));                        // true

  final Object? id = UserId(7);
  print(id.runtimeType);                               // int
  print(id is OrderId);                                // true
}
```

引数を逆にすると、`The argument type 'OrderId' can't be assigned to the parameter type 'UserId'.` で止まります。`UserId(1) + 1` のような計算も、元の型のメソッドを隠しているのでできません。`extension type const Yen(int value) implements int` と書けば、`int` としても使えるようになります。

包んだオブジェクトは作られず、実行時に残るのは中身の `int` や `Map` だけです。そのため、最後の行のように、実行時の `is` では `UserId` と `OrderId` を区別できません。実行時にも見分けたい値には、普通のクラスを使います。ブラウザの API を Dart から呼ぶ `package:web` は、JavaScript のオブジェクトをこの仕組みで包んでいます。

### mixin の on と super の順番

> 記録やキャッシュを別々の部品にして、重ねる順番で動きを組み立てる。

```dart
abstract class Api {
  String get(String path);
}

class HttpApi extends Api {
  @override
  String get(String path) {
    print('  通信 $path');
    return 'body';
  }
}

mixin Cached on Api {                                  // Api の子にだけ混ぜられる
  final _cache = <String, String>{};
  @override
  String get(String path) => _cache[path] ??= super.get(path);
}

mixin Logged on Api {
  @override
  String get(String path) {
    print('→ $path');
    return super.get(path);                            // 1 つ左の get を呼ぶ
  }
}

class Client extends HttpApi with Cached, Logged {}
class QuietClient extends HttpApi with Logged, Cached {}

void main() {
  Client()..get('/a')..get('/a');
  // → /a
  //   通信 /a
  // → /a
  QuietClient()..get('/a')..get('/a');
  // → /a
  //   通信 /a
}
```

`with A, B` は、親クラスの上に A、その上に B を順に積みます。外から呼ばれるのは右端の `get` で、`super` は 1 つ左を指します。`Logged` を右に置くと、キャッシュから返した分も記録されます。左に置くと、キャッシュになかった分だけが記録されます。

`on Api` は「`Api` を継承したクラスにだけ混ぜられる」という条件です。これを書くと、mixin の中から `super.get` を呼べます。条件に合わないクラスに混ぜると、`'Object' doesn't implement 'Api' so it can't be used with 'Logged'.` になります。

Flutter のアニメーションで書く `with SingleTickerProviderStateMixin` は `on State` の mixin で、`State` の `dispose` に自分の後始末を重ねています。

### 実行時に残る型引数と共変

> `di.get<Mailer>()` のように、型そのものを鍵にして値を取り出す。

```dart
class Container {
  final _items = <Type, Object>{};
  void put<T extends Object>(T item) => _items[T] = item;   // 型そのものをキーにする
  T get<T extends Object>() => _items[T] as T;
}

abstract class Mailer {
  String send();
}

class FakeMailer implements Mailer {
  @override
  String send() => '送ったことにする';
}

void main() {
  final di = Container()
    ..put<Mailer>(FakeMailer())
    ..put(8080);
  print(di.get<Mailer>().send());                      // 送ったことにする
  print(di.get<int>());                                // 8080

  final Object ints = [1, 2];
  print(ints is List<num>);                            // true
  print(ints is List<String>);                         // false

  final List<num> nums = <int>[1, 2];                  // コンパイルは通る
  try {
    nums.add(0.5);
  } on TypeError catch (e) {
    print(e);  // type 'double' is not a subtype of type 'int' of 'value'
  }
  print(List<num>.of(nums)..add(0.5));                 // [1, 2, 0.5]
}
```

Java や TypeScript と違い、Dart の型引数は実行時にも残ります。`T` を値として読めるので、リフレクションなしで型ごとの入れ物を作れます。`is List<num>` も、中身を 1 件ずつ見ずに答えが出ます。`put(FakeMailer())` と型を省くと、鍵が `FakeMailer` になり、`get<Mailer>()` では見つかりません。

`List<int>` は `List<num>` として渡せます（共変）。読むだけなら安全ですが、書き込みの型違いはコンパイル時に見つからず、`add` した行で `TypeError` になります。受け取ったリストに足すときは、`List<num>.of` で自分の型のリストに写してからにします。

### Stream に自作の加工を足す

> 検索欄の入力が止まったときだけ通信する、という流れを 1 語で書けるようにする。

```dart
import 'dart:async';

extension Debounce<T> on Stream<T> {
  /// [wait] の間に次の値が来なければ、最後の値だけを流す。
  Stream<T> debounce(Duration wait) {
    Timer? timer;
    late final StreamSubscription<T> source;
    late final StreamController<T> out;
    out = StreamController(
      onListen: () => source = listen((value) {
        timer?.cancel();
        timer = Timer(wait, () => out.add(value));
      }),
      onCancel: () {
        timer?.cancel();
        return source.cancel();
      },
    );
    return out.stream;
  }
}

Future<void> main() async {
  final input = StreamController<String>();
  final searches = input.stream.debounce(const Duration(milliseconds: 80));
  final sub = searches.map((q) => '検索: $q').listen(print);

  for (final (text, pause) in [('d', 10), ('da', 10), ('dart', 150), ('dart io', 150)]) {
    input.add(text);
    await Future.delayed(Duration(milliseconds: pause));
  }
  // 検索: dart
  // 検索: dart io
  await sub.cancel();

  try {
    input.stream.listen(print);
  } catch (e) {
    print(e);  // Bad state: Stream has already been listened to.
  }
}
```

`StreamController` は、値を入れる口（`add`）と出す口（`stream`）を持つ部品です。`onListen` は誰かが聞き始めたとき、`onCancel` はやめたときに呼ばれるので、聞く人がいない間は元の Stream も動かしません。`extension` で `Stream` に足したため、標準の `map` や `where` と並べてつなげられます。値を 1 つずつ順に処理するだけなら、`async*` と `await for` のほうが短く書けます。時間切れのように複数の出来事を扱うときに `StreamController` を使います。この短い版は、元の Stream の終了やエラーを後ろに伝えません。実際に使うなら、`listen` の `onDone` と `onError` も中継します。

普通の Stream を聞けるのは 1 度きりです。最後のように、聞くのをやめた後でも 2 回目は失敗します。複数の画面で同じ通知を受けるときは `StreamController.broadcast()` で作ります。こちらは、誰も聞いていない間の値を捨てます。

### Isolate で計算を別のメモリへ出す

> 数秒かかる計算の間も、画面の描画やサーバーの応答を止めない。

```dart
import 'dart:async';
import 'dart:isolate';

int calls = 0;

int countPrimes(int max) {
  calls++;
  var found = 0;
  for (var n = 2; n < max; n++) {
    var prime = true;
    for (var d = 2; d * d <= n && prime; d++) {
      if (n % d == 0) prime = false;
    }
    if (prime) found++;
  }
  return found;
}

Future<void> main() async {
  var ticks = 0;
  final timer = Timer.periodic(const Duration(milliseconds: 10), (_) => ticks++);

  print(countPrimes(3000000));                         // 216816
  print('その場で計算: $ticks 回');                    // その場で計算: 0 回

  print(await Isolate.run(() => countPrimes(3000000)));  // 216816
  print('Isolate で計算: $ticks 回');                  // Isolate で計算: 108 回（毎回変わる）

  print(calls);                                        // 1
  timer.cancel();
}
```

10 ミリ秒ごとのタイマーは、その場で計算している間は 1 度も動きません。`async` を付けても、`await` のない計算は同じスレッドを占有し続けます。`Isolate.run` は別のスレッドで関数を動かし、結果だけを返します。

Isolate 同士はメモリを共有しません。`calls` が 1 のままなのは、もう一方の Isolate が自分用の `calls` を増やしたからです。ロックが要らない代わりに、渡す値は基本的に複製されます。通信の待ち時間は `await` だけで足り、Isolate が効くのは大きな JSON の解析や画像の処理です。

渡す関数がメソッドの中にあると、`this` ごと送られます。`this` が `Timer` や `ReceivePort` を持っていると、`object is unsendable` で失敗します。必要な値だけをローカル変数に写してから渡します。JavaScript にコンパイルしたときは `Isolate.run` を使えません。Flutter の `compute` なら、Web では同じスレッドで動きます。

## 小さな実装例

### 重複ファイルを探す単体のコマンド

> CPU のコア数だけ並べて中身を比べ、結果を実行ファイル 1 つで配る。

フォルダーの中から、中身が同じファイルを探すコマンドです。`bin/dupes.dart` を次の内容にします。

```sh
dart create dupes && cd dupes
dart pub add crypto
```

```dart
import 'dart:io';
import 'dart:isolate';

import 'package:crypto/crypto.dart';

typedef Content = (int size, String hash);

// openRead で少しずつ読むので、大きなファイルも丸ごとはメモリに載せない
Future<List<(Content, String)>> hashAll(List<String> paths) async => [
  for (final path in paths)
    ((await File(path).length(), '${await sha256.bind(File(path).openRead()).first}'), path),
];

Future<void> main(List<String> args) async {
  final bySize = <int, List<String>>{};
  final root = Directory(args.firstOrNull ?? '.');
  await for (final entity in root.list(recursive: true, followLinks: false)) {
    if (entity is File) (bySize[await entity.length()] ??= []).add(entity.path);
  }
  // 大きさが同じファイルだけ中身を読む
  final targets = [for (final paths in bySize.values) if (paths.length > 1) ...paths];

  final cores = Platform.numberOfProcessors;
  final results = await [
    for (var n = 0; n < cores; n++)
      Isolate.run(() => hashAll([for (var i = n; i < targets.length; i += cores) targets[i]])),
  ].wait;

  final groups = <Content, List<String>>{};             // レコードをそのままキーにする
  for (final (content, path) in results.expand((found) => found)) {
    (groups[content] ??= []).add(path);
  }

  var wasted = 0;
  for (final MapEntry(key: (size, _), value: paths) in groups.entries) {
    if (paths.length == 1) continue;
    wasted += size * (paths.length - 1);
    print('$size バイト: ${(paths..sort()).join('  ')}');
  }
  print('${bySize.values.expand((p) => p).length} 件を調べ、重複は合計 $wasted バイト');
}
```

```sh
dart compile exe bin/dupes.dart -o dupes
./dupes sample
```

```text
5000 バイト: sample/a.bin  sample/old/a-copy.bin
5 バイト: sample/memo.txt  sample/old/memo.txt
5 件を調べ、重複は合計 5005 バイト
```

`dart compile exe` が作った `dupes` は 6.8 MB で、Dart を入れていない PC でも動きます。コンパイル済みなので、起動してからこの結果が出るまでは 0.03 秒でした。

レコードは、中身が等しければ等しい値として扱われます。`(int size, String hash)` を Map のキーにできるのはそのためで、`==` と `hashCode` を書いたクラスは要りません。リスト同士の `==` は同じ 1 つのリストかどうかを見るので、キーには向きません。`[…].wait` は、Future のリストが全部終わるのを待ちます。

### サーバーと画面で同じ検査を使う予約フォーム

> 1 つの関数を、ブラウザ向けの JavaScript とサーバーの両方に組み込む。

入力中はブラウザが、送信後はサーバーが、同じ関数で内容を調べる予約フォームです。

```sh
dart create -t package booking && cd booking
dart pub add web
```

```dart
// lib/booking.dart
Map<String, String> problems(Map<String, String> form) => {
  if ((form['name'] ?? '').trim().isEmpty) 'name': '名前を入れてください',
  'guests': ?switch (int.tryParse(form['guests'] ?? '')) {
    null => '人数は数字で入れてください',
    < 1 || > 8 => '1〜8 名で入れてください',
    _ => null,                                    // 問題がなければ項目ごと消える
  },
};
```

```dart
// web/main.dart
import 'package:booking/booking.dart';
import 'package:web/web.dart';

void main() {
  final inputs = {
    for (final name in ['name', 'guests'])
      name: document.querySelector('[name=$name]') as HTMLInputElement,
  };
  void check() {
    final found = problems(inputs.map((name, input) => MapEntry(name, input.value)));
    document.querySelector('#problems')!.textContent = found.values.join(' / ');
    (document.querySelector('button') as HTMLButtonElement).disabled = found.isNotEmpty;
  }

  document.querySelector('form')!.onInput.listen((_) => check());
  check();
}
```

```dart
// bin/server.dart
import 'dart:convert';
import 'dart:io';

import 'package:booking/booking.dart';

Future<void> main() async {
  final server = await HttpServer.bind('127.0.0.1', 8080);
  await for (final request in server) {             // リクエストも Stream として届く
    final response = request.response..headers.contentType = ContentType.html;
    switch ((request.method, request.uri.path)) {
      case ('GET', '/'):
        await response.addStream(File('web/index.html').openRead());
      case ('GET', '/main.js'):
        response.headers.contentType = ContentType('text', 'javascript');
        await response.addStream(File('web/main.js').openRead());
      case ('POST', '/'):
        final found = problems(Uri.splitQueryString(await utf8.decodeStream(request)));
        response.statusCode = found.isEmpty ? 201 : 422;
        response.write(found.isEmpty ? '予約を受け付けました' : found.values.join(' / '));
      default:
        response.statusCode = 404;
    }
    await response.close();
  }
}
```

```html
<!-- web/index.html -->
<!doctype html>
<meta charset="utf-8">
<form method="post">
  <input name="name" placeholder="名前">
  <input name="guests" placeholder="人数">
  <button>予約する</button>
</form>
<p id="problems"></p>
<script src="main.js"></script>
```

```sh
dart compile js -O2 web/main.dart -o web/main.js
dart run bin/server.dart
```

`http://127.0.0.1:8080` を開いて人数に 20 と入れると、送信ボタンが押せなくなり、「1〜8 名で入れてください」と出ます。画面を通さずに送っても、サーバーが同じ文で断ります。

```sh
curl 127.0.0.1:8080 -d 'name=ann&guests=20'   # 1〜8 名で入れてください
curl 127.0.0.1:8080 -d 'name=ann&guests=3'    # 予約を受け付けました
```

このサーバーは `await for` の中で待つので、リクエストを 1 件ずつ順に処理します。

共有できるのは、`dart:io` も `package:web` も使っていない `lib/booking.dart` です。`main.js` は 72 KB で、使わなかったコードはコンパイラが取り除きます。

### 指で描いた線を再生するお絵描きアプリ

> 画面の 1 点ずつを自分で描き、描いた順に再生するアプリを 1 ファイルで作る。

指やマウスで線を描き、右端のボタンで描いた順に再生する Flutter のアプリです。`lib/main.dart` を次の内容に置き換えます。

```sh
flutter create draw && cd draw
flutter run
```

```dart
import 'package:material_ui/material_ui.dart';

typedef Stroke = ({Color color, List<Offset> points});
void main() => runApp(const MaterialApp(home: Board()));

class Board extends StatefulWidget {
  const Board({super.key});
  @override
  State<Board> createState() => _BoardState();
}

class _BoardState extends State<Board> with SingleTickerProviderStateMixin {
  final strokes = <Stroke>[];
  Color color = Colors.indigo;
  late final replay = AnimationController(vsync: this, duration: const .new(seconds: 2), value: 1);
  @override
  void dispose() {
    replay.dispose();
    super.dispose();
  }
  @override
  Widget build(BuildContext context) => Scaffold(
    body: GestureDetector(
      onPanStart: (d) => setState(() => strokes.add((color: color, points: [d.localPosition]))),
      onPanUpdate: (d) => setState(() => strokes.last.points.add(d.localPosition)),
      child: CustomPaint(painter: BoardPainter(strokes, replay), size: .infinite),
    ),
    bottomNavigationBar: Row(
      mainAxisAlignment: .center,
      children: [
        for (final c in [Colors.indigo, Colors.teal, Colors.deepOrange])
          IconButton(icon: Icon(Icons.brush, color: c), onPressed: () => setState(() => color = c)),
        IconButton(icon: const Icon(Icons.replay), onPressed: () => replay.forward(from: 0)),
      ],
    ),
  );
}

class BoardPainter extends CustomPainter {
  final List<Stroke> strokes;
  final Animation<double> progress;
  BoardPainter(this.strokes, this.progress) : super(repaint: progress);
  @override
  void paint(Canvas canvas, Size size) {
    final total = strokes.fold(0, (sum, s) => sum + s.points.length);
    var rest = (total * progress.value).ceil();            // いま見せる点の数
    for (final (:color, :points) in strokes) {
      final paint = Paint()
        ..color = color
        ..strokeWidth = 6
        ..strokeCap = .round;
      for (var i = 1; i < points.length && i < rest; i++) {
        canvas.drawLine(points[i - 1], points[i], paint);
      }
      rest -= points.length;
    }
  }
  @override
  bool shouldRepaint(BoardPainter old) => true;
}
```

Flutter は OS のボタンや Web の HTML 要素を並べるのではなく、`Canvas` に自分で描きます。標準の部品も `BoardPainter` と同じ `paint` で描かれているため、同じコードがどの端末でも同じ見た目になります。`replay` は 2 秒かけて 0 から 1 へ進む値で、進むたびに `paint` だけが呼ばれます。

`late final` にしているのは、`vsync: this` で完成した `this` を渡すためです。`late` を取ると `this` を参照できないというエラーになります。Flutter 3.47 以降の `flutter create` は、`material_ui` を依存に入れます。古い解説にある `package:flutter/material.dart` は、非推奨になりました。

`Color` を付けずに `var color = Colors.indigo;` と書くと、型は `MaterialColor` に決まり、`Color(0xff336699)` のような普通の色を代入できなくなります。

## ライブラリと組み合わせる

### Flutter で状態ごとの画面を書き分ける

> 読み込み中、失敗、成功の 3 つの画面を `switch` で並べ、書き忘れをなくす。

`flutter create` で作ったプロジェクトの `lib/main.dart` に書きます。Material の部品は `material_ui` パッケージから読み込みます。古い解説にある `package:flutter/material.dart` は、Flutter 3.47 で非推奨になりました。前から使っているプロジェクトには `flutter pub add material_ui` で足します。

```dart
import 'package:material_ui/material_ui.dart';

sealed class Load {}
class Loading extends Load {}
class Failed extends Load { final Object error; Failed(this.error); }
class Loaded extends Load { final List<String> names; Loaded(this.names); }

class ToolPage extends StatefulWidget {
  final Future<List<String>> Function() fetch;
  const ToolPage({super.key, required this.fetch});
  @override
  State<ToolPage> createState() => _ToolPageState();
}

class _ToolPageState extends State<ToolPage> {
  Load load = Loading();
  final picked = <String>{};

  @override
  void initState() {
    super.initState();
    reload();
  }

  Future<void> reload() async {
    setState(() => load = Loading());
    Load next;
    try {
      next = Loaded(await widget.fetch());
    } catch (e) {
      next = Failed(e);
    }
    if (mounted) setState(() => load = next);    // 待つ間に閉じられた画面には触らない
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: Text('${picked.length} 件を選択中')),
    body: switch (load) {
      Loading() => const Center(child: CircularProgressIndicator()),
      Failed(:final error) => TextButton(onPressed: reload, child: Text('$error（再試行）')),
      Loaded(names: []) => const Text('ありません'),
      Loaded(:final names) => ListView(
        padding: const .all(8),
        children: [
          for (final name in names)
            CheckboxListTile(
              title: Text(name),
              value: picked.contains(name),
              onChanged: (on) => setState(() => on! ? picked.add(name) : picked.remove(name)),
            ),
        ],
      ),
    },
  );
}

void main() => runApp(MaterialApp(
  home: ToolPage(fetch: () async => ['shelf', 'freezed', 'riverpod']),   // 本来は通信する
));
```

`setState` で値を変えると `build` がもう一度呼ばれ、返した部品の木と前回の木との差だけが画面に反映されます。部品はただの Dart のオブジェクトなので、`switch` 式もリストの中の `for` も、そのまま画面の構造になります。`Load` に種類を足すと、`body` の `switch` がコンパイルエラーになって知らせます。

`if (mounted)` を省くと、通信を待つ間に画面が閉じられたとき、`setState() called after dispose()` で失敗します。`await` の後で画面に触る行には、この確認を付けます。

### freezed 4 でデータ用のクラスを生成する

> フィールドを並べるだけで、比較、複製、表示、JSON の変換をそろえる。

```sh
dart pub add freezed_annotation json_annotation dev:build_runner dev:freezed dev:json_serializable
```

`lib/repo.dart` に宣言だけを書きます。クラス名の後ろにフィールドを並べる書き方には、Dart 3.13 以降が要ります。

```dart
import 'package:freezed_annotation/freezed_annotation.dart';

part 'repo.freezed.dart';                        // 生成されるファイル
part 'repo.g.dart';

@freezed
@JsonSerializable(checked: true)
class Repo({
  required final String name,
  @JsonKey(name: 'stargazers_count') required final int stars,
  final List<String> topics = const [],
  final Owner? owner,
}) with _$Repo {
  factory Repo.fromJson(Map<String, Object?> json) => _$RepoFromJson(json);
  Map<String, Object?> toJson() => _$RepoToJson(this);
}

@freezed
@JsonSerializable()
class Owner({required final String login, final bool verified = false}) with _$Owner {
  factory Owner.fromJson(Map<String, Object?> json) => _$OwnerFromJson(json);
  Map<String, Object?> toJson() => _$OwnerToJson(this);
}
```

`dart run build_runner build` で残りを生成してから使います（パッケージ名が `models` の場合）。

```dart
import 'dart:convert';
import 'package:models/repo.dart';

void main() {
  const body = '{"name":"shelf","stargazers_count":1000,"owner":{"login":"dart-lang"}}';
  final repo = Repo.fromJson(jsonDecode(body));
  print(repo == Repo.fromJson(jsonDecode(body)));        // true

  final next = repo.copyWith(stars: 1001).copyWith.owner!(verified: true);
  print('${next.stars} ${next.owner} / ${repo.stars}');
  // 1001 Owner(login: dart-lang, verified: true) / 1000
  print(repo.copyWith(owner: null).owner);               // null

  try {
    Repo.fromJson({'name': 'x'});
  } catch (e) {
    print(e);
  }
  // CheckedFromJsonException
  // Could not create `Repo`.
  // There is a problem with "stargazers_count".
  // type 'Null' is not a subtype of type 'num' in type cast
}
```

Dart の普通のクラスは、中身が同じでも `==` は `false` です。手で書くなら `==`、`hashCode`、`toString`、`copyWith`、`fromJson` を、フィールドを足すたびに直します。`copyWith` を `owner ?? this.owner` と手書きすると `null` に戻せませんが、生成されたものは「省略」と「`null` を渡した」を区別します。

`part` は、別のファイルを同じライブラリの一部にする宣言です。生成側のコードが `_$RepoFromJson` のような `_` で始まる名前を使えるのはこのためです。`checked: true` を外すと、例外は最後の 1 行だけになり、どの項目が悪いのか分かりません。レコードで足りる小さな値には使いません。

### shelf で関数を重ねてサーバーを作る

> リクエストを受けて応答を返す関数に、認証や記録を外側からかぶせる。

```sh
dart pub add shelf shelf_router
```

```dart
import 'dart:convert';

import 'package:shelf/shelf.dart';
import 'package:shelf/shelf_io.dart';
import 'package:shelf_router/shelf_router.dart';

Response json(Object? body, {int status = 200}) =>
    Response(status, body: jsonEncode(body), headers: {'content-type': 'application/json'});

Middleware requireToken(String token) => (inner) => (request) =>
    request.headers['authorization'] == 'Bearer $token'
        ? inner(request)
        : json({'error': '認証が必要です'}, status: 401);

final notes = {'1': '買い物'};

Handler buildApp() {
  final router = Router()
    ..get('/notes/<id>', (Request request, String id) => switch (notes[id]) {
      final title? => json({'id': id, 'title': title}),
      null => json({'error': '見つかりません'}, status: 404),
    })
    ..post('/notes', (Request request) async {
      if (jsonDecode(await request.readAsString()) case {'title': String title}) {
        final id = '${notes.length + 1}';
        notes[id] = title;
        return json({'id': id}, status: 201);
      }
      return json({'error': 'title が要ります'}, status: 422);
    });
  return const Pipeline()
      .addMiddleware(logRequests())
      .addMiddleware(requireToken('secret'))   // 試すための値。本物は環境変数から読む
      .addHandler(router.call);
}

Future<void> main() => serve(buildApp(), '127.0.0.1', 8081);
```

```sh
url=127.0.0.1:8081/notes
auth='Authorization: Bearer secret'
curl $url/1                                  # {"error":"認証が必要です"}
curl $url/1 -H "$auth"                       # {"id":"1","title":"買い物"}
curl $url -H "$auth" -d '{"title":"掃除"}'   # {"id":"2"}
curl $url -H "$auth" -d '{"title":3}'        # {"error":"title が要ります"}
```

shelf の `Handler` は `Request` を受けて `Response` を返す関数、`Middleware` は `Handler` を受けて `Handler` を返す関数の別名です。`requireToken` の `=>` が 3 つ続くのは、設定、内側の処理、リクエストを順に受け取るからです。標準の `HttpServer` では、届いたリクエストの `response` に書き込んで `close` を呼びます。shelf では値を返すだけなので、サーバーを立てずに `await buildApp()(Request('GET', uri))` と呼んでテストできます。

ミドルウェアは、先に足したものが外側です。この順番だと、断った 401 も記録に残ります。壊れた JSON を送ると `jsonDecode` の例外が外まで届き、応答は 500 になります。400 で返したいときは、`FormatException` を受けるミドルウェアを 1 つ重ねます。

### test と fake_async で時計を進める

> 「2 秒待って保存」のような処理と、途中の通知の順番を、待たずに確かめる。

```sh
dart pub add dev:test dev:fake_async
```

```dart
// lib/autosave.dart
import 'dart:async';

class AutoSave {
  AutoSave(this._save, {this._wait = const .new(seconds: 2)});
  final Future<void> Function(String text) _save;
  final Duration _wait;
  final _status = StreamController<String>();
  Timer? _timer;
  Future<void> _last = Future.value();

  Stream<String> get status => _status.stream;

  void edit(String text) {
    _timer?.cancel();
    _status.add('未保存');
    // 前の保存の後ろにつなぎ、古い内容が後から書かれないようにする
    _timer = Timer(_wait, () => _last = _last.then((_) => _write(text)));
  }

  Future<void> _write(String text) async {
    _status.add('保存中');
    try {
      await _save(text);
      _status.add('保存済み');
    } catch (_) {
      _status.add('保存に失敗');                      // 次の保存は続けて動く
    }
  }
}
```

```dart
// test/autosave_test.dart
import 'package:autosave/autosave.dart';
import 'package:fake_async/fake_async.dart';
import 'package:test/test.dart';

void main() {
  test('入力が 2 秒止まったら、最後の内容だけを保存する', () => fakeAsync((clock) {
    final saved = <String>[];
    final note = AutoSave((text) async => saved.add(text));
    expect(note.status, emitsInOrder(['未保存', '未保存', '保存中', '保存済み']));

    note.edit('買い');
    clock.elapse(const Duration(seconds: 1));
    note.edit('買い物');
    clock.elapse(const Duration(seconds: 1));
    expect(saved, isEmpty);
    clock.elapse(const Duration(seconds: 1));
    expect(saved, ['買い物']);
  }));
}
```

`AutoSave` に、時計を差し替えるための引数はありません。Dart では、コードを動かす環境（Zone）ごとに `Timer` や `print` の動きを取り替えられます。`fakeAsync` はそれを使い、中で作られたタイマーを `elapse` まで止めておきます。標準ライブラリだけでも同じことができます。

```dart
import 'dart:async';

void remind() => Timer(const Duration(hours: 1), () => print('時間です'));

void main() {
  runZoned(remind, zoneSpecification: ZoneSpecification(
    createTimer: (self, parent, zone, duration, callback) {
      print('$duration を 0 秒に');                    // 1:00:00.000000 を 0 秒に
      return parent.createTimer(zone, Duration.zero, callback);
    },
  ));
}
// 時間です（すぐに出る）
```

`fakeAsync` に渡す関数を `async` にしてはいけません。中の `await` は、誰も進めない偽の時計を待ちます。`{ }` の本体の中で結果を返さずに呼ぶと、後ろの `expect` が 1 度も実行されないまま、テストは成功と表示されます。`await` を使うテストには、`fakeAsync` を付けずに、待ち時間を短くした `AutoSave` を渡します。
