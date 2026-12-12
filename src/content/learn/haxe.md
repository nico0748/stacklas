---
intro: Haxe の基本文法を、手を動かしながら上から順に読めるようにまとめています。Haxe は静的型付けの言語で、同じコードを JavaScript・C++・HashLink・JVM・Python などに変換（トランスパイル）できるのが特徴です。各コードは Main.hx に貼って haxe --main Main --interp で、インストールした Haxe の組み込みインタープリターで実行できます。
requires: Haxe 4.3 以降（アロー関数 x -> ...、配列のキーと値の for、Array.contains を使うため）
playground: https://try.haxe.org/
resources:
  - { label: Haxe Manual（公式）, url: https://haxe.org/manual/ }
  - { label: Haxe Code Cookbook, url: https://code.haxe.org/ }
  - { label: Haxe API リファレンス, url: https://api.haxe.org/ }
---

### はじめの一歩

公式サイトのインストーラーか、パッケージマネージャー（Homebrew、Chocolatey、各 Linux ディストリビューション）で入れます。プログラムの入口は、`--main` で指定したクラスの `static function main()` です。ファイル名とクラス名は同じにします。

```haxe
class Main {
    static function main() {
        var name = "Haxe";
        Sys.println("Hello, World!");
        Sys.println('こんにちは、$name さん');
        trace("デバッグ用の出力");   // Main.hx:6: デバッグ用の出力
    }
}
```

```sh
haxe --main Main --interp           # 組み込みのインタープリターで実行
haxe --main Main --js main.js       # JavaScript に変換
node main.js
haxe --main Main --hl main.hl       # HashLink 用のバイトコード
hl main.hl
```

`trace` はファイル名と行番号付きでデバッグ出力します。`Sys` はファイルやコマンドラインを扱えるターゲット（インタープリター、HashLink、C++、Python など）で使え、ブラウザ向けの JavaScript では使えません。

### 変数と基本の型

変数は `var` で宣言し、型は右辺から推論されます。`: 型` で明示もできます。再代入しない値は `final` にします。

```haxe
class Main {
    static inline final MAX_USERS = 100;   // 定数

    static function main() {
        var count = 3;                 // Int
        var price:Float = 1.5;         // 型を明示
        var title = "Haxe";            // String
        var ok = true;                 // Bool
        final fixed = 10;              // 再代入できない

        Sys.println(count * price);    // 4.5
        Sys.println(7 / 2);            // 3.5（/ は常に Float を返す）
        Sys.println(Std.int(7 / 2));   // 3
        Sys.println(7 % 2);            // 1
        Sys.println(Std.parseInt("42") + 1);   // 43
        Sys.println(Std.string(fixed) + "!");  // 10!
        Sys.println('$title $ok $MAX_USERS');  // Haxe true 100
    }
}
```

`Std.parseInt` は変換できないと `null` を返すため、戻り値の型は `Null<Int>` です。

### 文字列の操作

値の埋め込み（`$変数`、`${式}`）はシングルクォートの文字列でだけ使えます。`using StringTools;` をファイルの先頭に書くと、`trim` などの補助関数を文字列のメソッドのように呼べます（静的拡張）。

```haxe
using StringTools;

class Main {
    static function main() {
        var lang = "haxe";
        Sys.println('${lang.toUpperCase()} は ${lang.length} 文字');   // HAXE は 4 文字

        var s = "  a,b,c  ";
        Sys.println(s.trim().split(",").join("-"));   // a-b-c
        Sys.println(lang.startsWith("ha"));           // true
        Sys.println(lang.replace("h", "H"));          // Haxe
        Sys.println(lang.indexOf("x"));               // 2
        Sys.println(lang.substr(1, 2));               // ax
        Sys.println(lang.charAt(0));                  // h
    }
}
```

### 条件分岐とループ

`if` や `switch` は値を返す式として使えます。数値の範囲は `0...3`（終端を含まない）と書きます。

```haxe
class Main {
    static function main() {
        var score = 72;
        var grade = if (score >= 80) "A" else if (score >= 60) "B" else "C";
        Sys.println(grade);                     // B

        for (i in 0...3) Sys.print('$i ');      // 0 1 2
        Sys.println("");

        var fruits = ["apple", "banana"];
        for (i => fruit in fruits) {            // 添字と値を同時に取り出す
            Sys.println('$i: $fruit');          // 0: apple / 1: banana
        }

        var n = 0;
        while (n < 3) n++;
        Sys.println(n);                         // 3

        var day = "sat";
        var kind = switch (day) {
            case "sat" | "sun": "休日";
            case _: "平日";                     // _ はそれ以外すべて
        }
        Sys.println(kind);                      // 休日
    }
}
```

### 関数とラムダ

関数はクラスの中に `static function`（クラスメソッド）または `function`（インスタンスメソッド）として書きます。引数には既定値を付けられ、関数の型は `Int->Int` のように書きます。

```haxe
class Main {
    static function greet(name:String, greeting = "こんにちは"):String {
        return '$greeting、$name';
    }

    static function apply(f:Int->Int, x:Int):Int {
        return f(x);
    }

    static function main() {
        Sys.println(greet("Nico"));             // こんにちは、Nico
        Sys.println(greet("Nico", "やあ"));     // やあ、Nico

        var square = x -> x * x;                // アロー関数
        Sys.println(apply(square, 4));          // 16

        var add = function(a:Int, b:Int) return a + b;   // 無名関数
        Sys.println(add(1, 2));                 // 3
    }
}
```

### 配列とマップ

`Array<T>` は可変長の配列、`Map<K, V>` は連想配列です。配列内包表記 `[for (...) ...]` で新しい配列を作れます。

```haxe
class Main {
    static function main() {
        var nums = [3, 1, 2];
        nums.push(5);
        nums.sort((a, b) -> a - b);
        Sys.println(nums);                          // [1,2,3,5]
        Sys.println(nums.filter(n -> n % 2 == 1));  // [1,3,5]
        Sys.println(nums.map(n -> n * 10));         // [10,20,30,50]
        Sys.println(nums.length);                   // 4
        Sys.println(nums.contains(2));              // true
        Sys.println([for (n in nums) if (n > 1) n * n]);   // [4,9,25]

        var prices = ["apple" => 120, "kiwi" => 80];   // Map<String, Int>
        prices["banana"] = 100;
        Sys.println(prices["apple"]);               // 120
        Sys.println(prices.exists("grape"));        // false
        Sys.println(prices["grape"]);               // null
        for (name => price in prices) {
            Sys.println('$name: $price');           // 順序は保証されない
        }
    }
}
```

### クラスと継承

`new` がコンストラクターです。`extends` で継承し、上書きするメソッドには `override` を付けます。`interface` は `implements` で実装します。

```haxe
class Animal {
    public var name(default, null):String;     // 外からは読み取りのみ

    public function new(name:String) {
        this.name = name;
    }

    public function speak():String {
        return "...";
    }
}

class Dog extends Animal {                     // コンストラクターは親から引き継ぐ
    override public function speak():String {
        return '$name: ワン';
    }
}

interface Greeter {
    function greet():String;
}

class Robot implements Greeter {
    public function new() {}

    public function greet():String {
        return "こんにちは、ロボットです";
    }
}

class Main {
    static function main() {
        var animals:Array<Animal> = [new Dog("Pochi"), new Animal("Nanashi")];
        for (a in animals) Sys.println(a.speak());   // Pochi: ワン / ...
        Sys.println(new Robot().greet());
    }
}
```

### 列挙型とパターンマッチ

Haxe の `enum` は、値を持てる代数的データ型です。`switch` で構造を分解しながら分岐でき、パターンの書き漏れはコンパイルエラーになります。

```haxe
enum Shape {
    Circle(r:Float);
    Rect(w:Float, h:Float);
}

class Main {
    static function area(s:Shape):Float {
        return switch (s) {
            case Circle(r): Math.PI * r * r;
            case Rect(w, h): w * h;
        }
    }

    static function main() {
        Sys.println(area(Rect(1.5, 3)));                        // 4.5
        Sys.println(Math.round(area(Circle(1)) * 100) / 100);   // 3.14

        var p = {x: 0, y: 5};
        var where = switch (p) {
            case {x: 0, y: 0}: "原点";
            case {x: 0, y: _}: "y 軸上";
            case _: "その他";
        }
        Sys.println(where);                                     // y 軸上
    }
}
```

標準ライブラリの `haxe.ds.Option<T>`（`Some(v)` / `None`）も同じ仕組みの enum です。

### 構造体型とジェネリクス

`{name: "Ann", age: 20}` のような匿名構造体には、`typedef` で型の名前を付けられます。クラスや関数は `<T>` で型パラメーターを取れます。

```haxe
typedef User = {
    var name:String;
    var age:Int;
    var ?email:String;                  // 省略可能なフィールド
}

class Box<T> {
    public var value:T;

    public function new(value:T) {
        this.value = value;
    }

    public function map<U>(f:T->U):Box<U> {
        return new Box(f(value));
    }
}

class Main {
    static function first<T>(items:Array<T>):Null<T> {
        return items.length > 0 ? items[0] : null;
    }

    static function main() {
        var user:User = {name: "Ann", age: 20};
        Sys.println('${user.name} (${user.age})');   // Ann (20)
        Sys.println(user.email == null);             // true

        var b = new Box(21).map(x -> x * 2);
        Sys.println(b.value);                        // 42
        Sys.println(first(["a", "b"]));              // a
    }
}
```

### エラー処理

`throw` で例外を投げ、`try` / `catch` で型ごとに受け止めます。独自の例外は `haxe.Exception` を継承して作ります。

```haxe
class ValidationError extends haxe.Exception {}

class Main {
    static function parsePort(text:String):Int {
        var port = Std.parseInt(text);
        if (port == null) throw new ValidationError('数値ではありません: $text');
        if (port <= 0 || port >= 65536) throw new ValidationError('範囲外のポート番号: $port');
        return port;
    }

    static function main() {
        try {
            parsePort("http");
        } catch (e:ValidationError) {
            Sys.println("エラー: " + e.message);   // エラー: 数値ではありません: http
        } catch (e:haxe.Exception) {
            Sys.println("想定外のエラー: " + e.message);
        }
    }
}
```

### 抽象型（abstract）

`abstract` は、既存の型に別の名前と専用のメソッドを付けた「実行時コストのない型」です。単位の取り違えなどをコンパイル時に防げます。

```haxe
abstract Meters(Float) from Float to Float {
    public inline function toKm():Float {
        return this / 1000;
    }
}

abstract Seconds(Float) from Float to Float {}

class Main {
    static function main() {
        var d:Meters = 1500.0;
        Sys.println(d.toKm());          // 1.5
        var t:Seconds = 30.0;
        // var wrong:Seconds = d;       // Meters から Seconds へは代入できない（コンパイルエラー）
        var speed:Float = (d : Float) / (t : Float);   // 明示的に Float として計算
        Sys.println(speed);             // 50
    }
}
```

変換後のコードでは `Meters` は単なる `Float` になるため、速度は落ちません。

### ターゲットごとの書き分け

`#if ターゲット名 ... #end` で、出力先ごとに異なるコードを書けます（条件付きコンパイル）。ビルドの設定は `.hxml` ファイルにまとめておくと、`haxe build.hxml` だけでビルドできます。

```haxe
class Main {
    static function main() {
        #if js
        trace("JavaScript として実行中");
        #elseif python
        Sys.println("Python として実行中");
        #else
        Sys.println("その他のターゲットで実行中");   // --interp ではここ
        #end
    }
}
```

```hxml
# build.hxml
--class-path src
--main Main
--library heaps
--js bin/main.js
```

ライブラリは公式のパッケージ管理ツール haxelib で入れ（`haxelib install heaps`）、`.hxml` の `--library` で読み込みます。

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を表示してみましょう。大文字・小文字は区別せず、同数の場合はアルファベット順にします。

<details>
<summary>解答例</summary>

```haxe
class Main {
    static function topWords(text:String, n = 3):Array<{word:String, count:Int}> {
        var counts = new Map<String, Int>();
        var re = ~/[a-z']+/i;
        var rest = text;
        while (re.match(rest)) {
            var w = re.matched(0).toLowerCase();
            counts[w] = (counts.exists(w) ? counts[w] : 0) + 1;
            rest = re.matchedRight();
        }
        var list = [for (w => c in counts) ({word: w, count: c})];
        list.sort((a, b) -> a.count != b.count ? b.count - a.count : Reflect.compare(a.word, b.word));
        return list.slice(0, n);
    }

    static function main() {
        for (e in topWords("The cat and the hat. The END and the start")) {
            Sys.println('${e.word} ${e.count}');   // the 4 / and 2 / cat 1
        }
    }
}
```

</details>
