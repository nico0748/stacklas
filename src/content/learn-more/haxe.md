---
can:
  - { text: 同じ計算の決まりを、ブラウザの JavaScript とサーバーの Python の両方から呼べる, see: 1 つの料金計算を JS と Python で使う }
  - { text: 1 つのゲームのコードを、ブラウザでもデスクトップでも動かせる, see: Heaps でブラウザとデスクトップに出す }
  - { text: JSON のデータをコンパイル時に読み込み、項目名の間違いをその場で見つけられる, see: JSON を型付きで埋め込むマクロ }
  - { text: npm のライブラリに型を付け、使い方の間違いをコンパイルエラーにできる, see: Express に extern で型を付ける }
  - { text: 敵キャラクターの動きのような状態の移り変わりを、1 つの対応表として書ける, see: 見張りの動きを状態ごとに書く }
checked: Haxe 4.3.7 で実行。JS は Node.js 22.24 と Chromium、Python は 3.13、デスクトップは HashLink 1.15（ソースからビルド）で確認。Express 5.3、Heaps 2.1.1 と format 3.8.0（haxelib のサーバーにつながらず、GitHub のソースを haxelib dev で登録。Heaps 2.1 でもコンパイルを確認）
---

## この言語ならではの書き方

### 代入するだけで変換される abstract

> `"#2563EB"` という文字列を渡すと、中では整数として計算される色の型を作る。

```haxe
abstract Color(Int) {                             // 実体は Int
    inline function new(rgb:Int) this = rgb;

    @:from static function parse(text:String):Color
        return new Color(Std.parseInt("0x" + text.substr(1)));

    @:op(A * B) function scale(rate:Float):Color {
        inline function part(shift:Int)
            return Std.int((this >> shift & 0xff) * rate) << shift;
        return new Color(part(16) | part(8) | part(0));
    }
    @:to public function css():String return "#" + StringTools.hex(this, 6);
}

class Main {
    static function paint(target:String, color:Color) trace('$target $color');

    static function main() {
        paint("button", "#2563EB");               // button #2563EB
        var base:Color = "#2563EB";
        paint("hover", base * 0.8);               // hover #1D4FBC
        trace(base);                              // 2450411
        // paint("button", 255);                  // Int should be Color
    }
}
```

`@:from` は「この型から作れる」、`@:to` は「この型として使える」という暗黙の変換を登録します。書いた変換だけが働くので、同じ `Int` でも `255` は渡せません。`@:op` は演算子の意味を決めます。`@:` で始まる印はメタデータといい、コンパイラやマクロへの指示です。

変換後の JavaScript には色のオブジェクトがなく、数値と関数の呼び出しだけが残ります。

```js
var base = Color.parse("#2563EB");                // 中身は 2450411 という数値
Main.paint("hover",Color.scale(base,0.8));
```

そのため `trace(base)` のように、型を問わない引数へ渡すと、元の整数がそのまま出ます。文字列にしたいときは `base.css()` と書きます。

### 読み書きを別々に決めるプロパティ

> 外から見れば普通の変数のまま、書き込みだけに検査を挟む。

```haxe
class Player {
    public final maxHp = 100;
    public var hp(default, set):Int;              // 読むのは素通り、書くと set_hp を通る
    public var alive(get, never):Bool;            // 書き込めない。値も持たない

    public function new() hp = maxHp;

    function set_hp(value:Int):Int
        return hp = value < 0 ? 0 : value > maxHp ? maxHp : value;
    function get_alive():Bool return hp > 0;
}

class Main {
    static function main() {
        var p = new Player();
        p.hp -= 130;
        trace(p.hp, p.alive);                     // 0,false
        p.hp += 500;
        trace(p.hp, p.alive);                     // 100,true
        // p.alive = true;   // This expression cannot be accessed for writing
    }
}
```

かっこの中は「読み方、書き方」の順です。`default` はそのまま、`null` はクラスの中だけ、`never` は禁止で、`get` と `set` は `get_名前`、`set_名前` という関数を通します。`p.hp -= 130` は `p.set_hp(p.hp - 130)` に変換されます。`set_hp` の中での `hp = …` は、関数を呼び直さずに値を入れます。

両方を `(get, set)` にすると、値を入れる場所が作られません。関数の中でその名前を読むと、次のエラーになります。場所も必要なら、宣言の前に `@:isVar` を付けます。

```text
This field cannot be accessed because it is not a real variable
Add @:isVar here to enable it
```

### 形が合う型にメソッドを足す using

> 「`hp` と `name` があるもの」すべてに、継承させずに同じメソッドを生やす。

```haxe
using Main.Damage;                                // Damage の関数をメソッドの形で呼べる

typedef Target = { var hp:Int; final name:String; }

class Damage {
    public static function hit(target:Target, power:Int) {
        target.hp -= power;
        trace('${target.name}: ${target.hp}');
    }
    public static function weakest<T:{hp:Int}>(all:Array<T>):T {
        var min = all[0];
        for (x in all) if (x.hp < min.hp) min = x;
        return min;
    }
}
class Slime {                                     // Target とは一言も書いていない
    public var hp = 10;
    public final name = "スライム";
    public final jump = 2;
    public function new() {}
}
class Main {
    static function main() {
        var slime = new Slime();
        slime.hit(3);                             // スライム: 7
        var box:Target = {name: "木箱", hp: 5};
        box.hit(1);                               // 木箱: 4
        trace([new Slime(), slime].weakest().jump);   // 2
    }
}
```

`using` は、1 つ目の引数の型が合う値に、その静的関数をメソッドのように見せます。`slime.hit(3)` は `Damage.hit(slime, 3)` に変換されます。引数の型が `{ var hp:Int; … }` のような構造だと、同じ形のフィールドを持つクラスのインスタンスも合います。`T:{hp:Int}` は「`hp` を持つ何かの型」という条件で、戻り値は元の型のままなので `jump` も読めます。

合うかどうかは、読み書きの権限まで見ます。`hp` を `(default, null)` にしたクラスでは `Ghost has no field hit` としか出ません。`Damage.hit(ghost, 1)` と書き直すと、理由が分かります。

```text
Ghost should be Target
... Inconsistent setter for field hp : null should be default
```

読むだけの関数なら、引数を `{var hp(default, never):Int;}` と宣言すると、このクラスも渡せます。`{final hp:Int;}` では渡せません。

### switch で木の形を書き換える

> 検索条件の入れ子から無駄な部分を、「この形ならこう直す」と並べて取り除く。

```haxe
enum Filter {
    All;
    Tag(name:String);
    Not(f:Filter);
    And(a:Filter, b:Filter);
}

class Main {
    static function simplify(f:Filter):Filter {
        return switch f {
            case Not(Not(x)): simplify(x);                   // 二重の否定
            case And(All, x) | And(x, All): simplify(x);     // どちら側でもよい
            case And(Tag(a), Tag(b)) if (a == b): Tag(a);
            case And(a, b): And(simplify(a), simplify(b));
            case Not(x): Not(simplify(x));
            case All | Tag(_): f;
        }
    }
    static function parse(text:String):Filter {
        return switch text.split(":") {
            case [_.toLowerCase() => "all"]: All;            // 変換した結果で照合
            case ["tag", name]: Tag(name);
            case ["not", "tag", name]: Not(Tag(name));
            case parts: throw '読めません: ${parts.join(":")}';
        }
    }
    static function main() {
        trace(simplify(And(All, Not(Not(And(Tag("js"), All))))));   // Tag(js)
        trace(parse("ALL"), parse("not:tag:web"));                  // All,Not(Tag(web))
    }
}
```

パターンは何段でも入れ子にでき、配列は長さと中身で照合します。`|` でつないだ両方に同じ変数を書くと、どちらに合っても使えます。`式 => パターン` は、`_` に値を入れて計算し、その結果を右側と比べる書き方です。

`case Not(x)` の行を消すと、`Unmatched patterns: Not(All | And | Tag)` というコンパイルエラーになります。二重の否定だけは上の行で扱っているので、残った形だけが並びます。`case _:` で済ませると、あとで `Filter` に種類を足したときにこの検査が働きません。

## 一歩進んだ記法

### JSON を型付きで埋め込むマクロ

> ファイルをコンパイル中に読み、中身を型の付いた値としてコードに埋め込む。

```haxe
// Embed.hx
import haxe.macro.Context;

class Embed {
    public static macro function json(path:String) {
        Context.registerModuleDependency(Context.getLocalModule(), path);
        try {
            var data = haxe.Json.parse(sys.io.File.getContent(path));
            return macro $v{data};                // 値を、その値を書いたコードに直す
        } catch (e) {
            return Context.error('$path: ${e.message}', Context.currentPos());
        }
    }
}
```

```haxe
// Main.hx
class Main {
    static function main() {
        final levels = Embed.json("levels.json");
        for (level in levels) trace('${level.title}: ${level.enemies.length} 体');
        // 森: 2 体
        // 城: 1 体
        // trace(levels[0].enemy);
        // { title : String, enemies : Array<String> } has no field enemy
    }
}
```

`levels.json` の中身は `[{"title":"森","enemies":["slime","bat"]},{"title":"城","enemies":["boss"]}]` です。

`macro` を付けた関数は、プログラムの実行中ではなくコンパイル中に、Haxe のまま動きます。返すのは値ではなくコードです。`macro …` は後ろに書いたコードをそのまま値として取り出し、`$v{}` はその中に計算済みの値を差し込みます。変換後の JavaScript には配列がじかに書かれるので、ファイルを読めないブラウザでも動きます。JSON が壊れていれば、呼び出した行の番号付きでコンパイルが止まります。

`registerModuleDependency` は、JSON が変わったら読み直すという登録です。省くと、`haxe --wait` でコンパイル結果を使い回すときに、JSON を書き換えても古い中身が残ります。

### フィールドを見てコードを足す @:build

> `final` のフィールドを並べるだけで、コンストラクターと文字列表示を自動で作る。

```haxe
// Record.hx
import haxe.macro.Context;
import haxe.macro.Expr;

class Record {
    public static macro function build():Array<Field> {
        var fields = Context.getBuildFields();       // クラスに書かれたフィールド
        var args:Array<FunctionArg> = [];
        var body:Array<Expr> = [];
        for (f in fields) switch f.kind {
            case FVar(type, value) if (f.access.contains(AFinal)):
                var name = f.name;
                args.push({name: name, type: type, value: value});
                body.push(macro this.$name = $i{name});
                f.kind = FVar(type);                 // 初期値は引数の既定値へ移した
            case _:
        }
        var shown = [for (a in args) macro $v{a.name} + "=" + $i{a.name}];
        var extra = macro class {
            public function toString() return $a{shown}.join(", ");
        };
        fields.push({
            name: "new", access: [APublic], pos: Context.currentPos(),
            kind: FFun({args: args, expr: macro $b{body}})
        });
        return fields.concat(extra.fields);
    }
}
```

```haxe
// Main.hx
@:build(Record.build())
class Order {
    public final item:String;
    public final count:Int = 1;
}
class Main {
    static function main() {
        trace(new Order("本", 3));                   // item=本, count=3
        trace(new Order("ペン"));                    // item=ペン, count=1
        // new Order(3);                             // Int should be String
    }
}
```

`@:build` のマクロは、クラスを作っている途中のフィールドの一覧を受け取り、手を加えた一覧を返します。コードは `haxe.macro.Expr` という enum の木なので、普通の `switch` で種類を見分けられます。`$i{}` は名前、`$a{}` は並び、`$b{}` は文の並びとして差し込みます。できたコンストラクターの引数は、手で書いたものと同じように型を検査されます。

継承した先のクラスにも同じ処理をかけるときは、親に `@:autoBuild` を付けます。関数を 1 つ書けば済む繰り返しに、マクロは使いません。

### キーごとに戻り値の型を変える enum

> `get(Port)` は整数、`get(Host)` は文字列と、同じ関数の戻り値を引数で決める。

```haxe
enum Key<T> {
    Port:Key<Int>;
    Host:Key<String>;
    Flag(name:String):Key<Bool>;
}

@:nullSafety(Strict)
class Main {
    static final env = ["PORT" => "8080", "FLAG_BETA" => "on"];

    static function get<T>(key:Key<T>):T {
        return switch key {
            case Port: Std.parseInt(env["PORT"] ?? "") ?? 3000;
            case Host: env["HOST"] ?? "127.0.0.1";
            case Flag(name): env['FLAG_${name.toUpperCase()}'] == "on";
        }
    }

    static function main() {
        trace(get(Port) + 1);                        // 8081
        trace(get(Host).split(".").length);          // 4
        trace(get(Flag("beta")) ? "新" : "旧");      // 新
        // var host:Int = get(Host);                 // String should be Int
    }
}
```

コンストラクターごとに `Key<Int>` や `Key<String>` と型を書いた enum は、GADT（一般化された代数的データ型）と呼ばれます。`case Port:` の中では `T` が `Int` だと分かるので、分岐ごとに違う型を返せて、キャストも `Dynamic` も要りません。文字列のキーと違い、キーの打ち間違いもコンパイルエラーです。キーが実行中に増える設定には `Map` を使います。

`Map` にないキーを引くと `null` です。Haxe は、何もしなければこれを `String` に代入できてしまい、使ったところで落ちます。`@:nullSafety(Strict)` を付けたクラスでは、`final host:String = env["HOST"];` が `Null safety: Cannot assign nullable value here.` で止まります。ただし、この例の分岐のように型引数 `T` の値として返す所は、Haxe 4.3.7 では検査されませんでした。`??`（`null` のときの代わりの値）は自分で忘れずに書きます。

## 小さな実装例

### 1 つの料金計算を JS と Python で使う

> 画面の見積もりとサーバーの請求額を、同じソースから作ってずれをなくす。

席数から月額を計算し、入力の間違いを一覧にする部品です。`src/Price.hx` に書き、JavaScript と Python のファイルを一度に作ります。

```haxe
@:expose                                             // JS の外側から呼べるようにする
class Price {
    static final unit = ["basic" => 980, "team" => 1450];

    /** 月額の合計。10 席以上は 5% 引き、1 円未満は四捨五入 */
    public static function monthly(plan:String, seats:Int):Int {
        var sum = unit[plan] * seats;
        return Math.round(seats >= 10 ? sum * 0.95 : sum);
    }

    public static function problems(plan:String, seats:Int):Array<String> {
        var found = [];
        if (!unit.exists(plan)) found.push('プラン $plan はありません');
        if (seats < 1) found.push("席数は 1 以上にします");
        if (plan == "team" && seats < 3) found.push("team は 3 席からです");
        return found;
    }
}
```

```hxml
# build.hxml（--each より上は、すべての出力に共通）
--class-path src
Price
--dce full
--each

--js web/price.js
--next
--python server/price.py
```

`haxe build.hxml` のあと、それぞれの言語から普通のモジュールとして使います。

```js
const { Price } = require("./web/price.js");   // ブラウザなら <script> で window.Price
console.log(Price.monthly("team", 11), Price.problems("team", 0));
// 15153 [ '席数は 1 以上にします', 'team は 3 席からです' ]
```

```python
from server.price import Price
print(Price.monthly("team", 11), Price.problems("team", 0))
# 15153 ['席数は 1 以上にします', 'team は 3 席からです']
print(round(1450 * 11 * 0.95))                       # 15152（Python で書き直した場合）
```

割引後の額は 15152.5 円です。Python の `round` は端数がちょうど半分のとき偶数に寄せるので、両方の言語で書くと 1 円ずれます。Haxe の `Math.round` は、Python でも `Math.floor(x + 0.5)` に変換され、JavaScript と同じ値になります。`Array` は JavaScript の配列、Python の `list` になりますが、`Map` は Haxe 独自のオブジェクトになります。外から呼ばれる関数の引数と戻り値は、文字列、数値、`Array` にしておくと扱いやすくなります。

### 見張りの動きを状態ごとに書く

> 「見回る、追う、探す」の切り替えを、状態と見えたものの組み合わせで決める。

通路を見張るキャラクターが、相手を見つけると追い、見失うと最後に見えた位置まで行ってから立ち止まって探し、また見回りに戻るプログラムです。`Main.hx` に続けて書き、`haxe --main Main --interp` で動かします。

```haxe
enum State {
    Patrol(dir:Int);
    Chase(goal:Int);
    Search(turns:Int);
}

class Guard {
    public static inline final WIDTH = 16;
    public var x(default, null) = 9;
    public var state(default, null) = Patrol(-1);
    public function new() {}

    public function step(seen:Null<Int>) {           // 見えた位置。見えなければ null
        state = switch [state, seen] {
            case [_, at] if (at != null): Chase(at);
            case [Chase(goal), _] if (x == goal): Search(2);
            case [Search(0), _]: Patrol(1);
            case [Search(n), _]: Search(n - 1);
            case [Patrol(d), _] if (x + d < 0 || x + d >= WIDTH): Patrol(-d);
            case _: state;
        }
        x += switch state {
            case Patrol(dir): dir;
            case Chase(goal): goal > x ? 1 : goal < x ? -1 : 0;
            case Search(_): 0;
        }
    }
}
```

```haxe
class Main {
    static function main() {
        var guard = new Guard();
        var path:Array<Null<Int>> = [1, 2, 3, 4, 4, null, null, null, null, null];
        for (player in path) {                       // null は物陰に隠れたターン
            var near = player != null && Math.abs(player - guard.x) <= 4;
            guard.step(near ? player : null);
            var cells = [for (i in 0...Guard.WIDTH)
                i == guard.x ? "G" : i == player ? "P" : "."];
            Sys.println(cells.join("") + "  " + guard.state);
        }
    }
}
```

```text
.P......G.......  Patrol(-1)
..P....G........  Patrol(-1)
...P..G.........  Chase(3)
....PG..........  Chase(4)
....G...........  Chase(4)
....G...........  Search(2)
....G...........  Search(1)
....G...........  Search(0)
.....G..........  Patrol(1)
......G.........  Patrol(1)
```

状態が enum なので、追っている間だけ必要な `goal` は `Chase` の中にだけあります。見回り中に古い目標を読む間違いは、書けません。`switch [state, seen]` は 2 つの値を組にして上から照合する書き方で、「どの状態でも、見えたら追う」を先頭の 1 行で言えます。この組は変換後の JavaScript では配列にならず、`switch` と `if` の分岐になります。

## ライブラリと組み合わせる

### Heaps でブラウザとデスクトップに出す

> 画面に置いた物を動かすだけの短いコードを、WebGL でもネイティブの窓でも動かす。

Heaps 2 は、画面に置いた物を親子の木で管理し、GPU で描くゲーム用のライブラリです。『Dead Cells』などの市販のゲームでも使われています。

```sh
haxelib install heaps
haxelib install hlsdl        # デスクトップ（HashLink）用
```

```haxe
import h2d.Bitmap;
import hxd.Key;

class Main extends hxd.App {
    var plate:Bitmap;
    var label:h2d.Text;
    var drops:Array<Bitmap> = [];
    var score = 0;
    var wait = 0.0;

    function box(color:Int, w:Int, h:Int, x:Float, y:Float) {
        var b = new Bitmap(h2d.Tile.fromColor(color, w, h), s2d);   // s2d は 2D の画面
        b.setPosition(x, y);
        return b;
    }
    override function init() {                       // 起動したとき 1 回
        plate = box(0x60A5FA, 120, 12, 0, s2d.height - 40);
        label = new h2d.Text(hxd.res.DefaultFont.get(), s2d);
        label.setScale(2);
    }
    override function update(dt:Float) {             // 毎フレーム。dt は経過した秒数
        var dir = (Key.isDown(Key.RIGHT) ? 1 : 0) - (Key.isDown(Key.LEFT) ? 1 : 0);
        plate.x = hxd.Math.clamp(plate.x + dir * 500 * dt, 0, s2d.width - 120);
        if ((wait -= dt) <= 0) {
            wait = 0.5;
            drops.push(box(0xFBBF24, 16, 16, hxd.Math.random(s2d.width - 16), 0));
        }
        for (d in drops.copy()) {
            d.y += 250 * dt;
            var caught = d.getBounds().intersects(plate.getBounds());
            if (caught) label.text = 'SCORE ${++score}';
            if (caught || d.y > s2d.height) { d.remove(); drops.remove(d); }
        }
    }
    static function main() new Main();
}
```

```sh
haxe --main Main --library heaps --js game.js
haxe --main Main --library heaps --library hlsdl --hl game.hl && hl game.hl
```

ブラウザでは、次の HTML で読み込みます。

```html
<!doctype html>
<canvas id="webgl" style="width: 100%; height: 100vh"></canvas>
<script src="game.js"></script>
```

黒い画面の上から黄色い四角が落ち、左右のキーで動かす青い板で受けると、左上の `SCORE` が増えます。`js.Browser` から canvas を直接使うと、毎フレームの消去と描き直し、キーの記録を自分で書くことになり、ブラウザでしか動きません。Heaps では `d.y += …` と置き場所を変えるだけで、描画と入力の違いはライブラリが受け持ちます。

### Express に extern で型を付ける

> npm のパッケージを、使う関数の形だけ宣言して Haxe から呼ぶ。

```sh
npm install express
```

`extern` は「実体は外にある」という宣言で、変換後のコードに中身は作られません。[Express](/entries/express/) 5 のうち、使う部分だけを書きます。

```haxe
// Express.hx
@:jsRequire("express")                               // require("express") に変換される
extern class Express {
    @:selfCall function new();                       // new Express() → Express()
    static function json():Handler;
    function use(handler:Handler):Void;
    function get(path:String, handler:Handler):Void;
    function post(path:String, handler:Handler):Void;
    function listen(port:Int, ready:() -> Void):Void;
}
typedef Handler = (req:Request, res:Response, next:() -> Void) -> Void;
typedef Request = {
    final params:haxe.DynamicAccess<String>;         // キーが決まっていないオブジェクト
    final body:Any;
}
typedef Response = {
    function status(code:Int):Response;
    function json(body:Any):Void;
}
```

```haxe
// Main.hx
typedef Note = { title:String }

class Main {
    static final notes:Array<Note> = [{title: "買い物"}];

    static function main() {
        var app = new Express();
        app.use(Express.json());
        app.get("/notes/:id", (req, res, _) -> {
            switch notes[Std.parseInt(req.params["id"]) - 1] {
                case null: res.status(404).json({error: "見つかりません"});
                case note: res.json(note);
            }
        });
        app.post("/notes", (req, res, _) -> {
            var note:Note = req.body;                // 中身は確かめていない
            notes.push(note);
            res.status(201).json({id: notes.length});
        });
        app.listen(3000, () -> trace("http://localhost:3000"));
    }
}
```

```sh
haxe --main Main --js server.js && node server.js
curl localhost:3000/notes/1    # {"title":"買い物"}
curl localhost:3000/notes/9    # {"error":"見つかりません"}
curl localhost:3000/notes -H "Content-Type: application/json" -d '{"title":5}'  # {"id":2}
```

型を付けずに `js.Lib.require("express")` で読み込むと、値は何でも通る `Dynamic` になり、`res.jsn(…)` の間違いも実行するまで分かりません。extern があれば `Response has no field jsn (Suggestion: json)` でコンパイルが止まります。

extern は約束を書いただけで、実行時の検査は増えません。最後の `curl` のように、`title` に数値を送っても受け付けてしまいます。外から来た値は、`Std.isOfType(note.title, String)` などで別に確かめます。Haxe 4 に `async` / `await` の構文はないので、Promise を返すライブラリは `js.lib.Promise` として宣言し、`then` でつなぎます。
