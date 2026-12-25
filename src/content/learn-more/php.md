---
can:
  - { text: PHP ファイル 1 つで、フォームとデータベースのある Web アプリを作れる, see: 1 ファイルの短縮 URL サービス }
  - { text: 圧縮された Shift_JIS の CSV を、展開も変換もせずにそのまま集計できる, see: Shift_JIS の gzip CSV を集計する }
  - { text: 標準の機能だけで HTML を読み、リンクカードの情報を取り出せる, see: 記事の HTML からリンクカードを作る }
  - { text: クラスやメソッドに書いた目印をもとに、URL の振り分けや入力の検査を組み立てられる, see: アトリビュートで URL を割り当てる }
  - { text: 数行のモデルとルートだけで、データベースの中身を返す API を作れる, see: Laravel 13 で表を読む API を作る }
checked: PHP 8.6.1 で実行。Laravel 13.49、Symfony 8.2、Twig 3.32、Pest 5.5（PHPUnit 13.4）。ワーカーモードは実行せず文書で確認
---

## この言語ならではの書き方

### 連想配列のキーと + での合成

> 渡された設定に足りない項目だけを、既定値の配列から `+` で補う。

```php
<?php
$defaults = ["host" => "localhost", "port" => 3306];
$given    = ["port" => 5432, "user" => "app"];

echo json_encode($given + $defaults), "\n";
// {"port":5432,"user":"app","host":"localhost"}

echo json_encode(["a", "b"] + ["x", "y", "z"]), "\n";         // ["a","b","z"]
echo json_encode([...["a", "b"], ...["x", "y", "z"]]), "\n";  // ["a","b","x","y","z"]
```

配列の `+` は、左にないキーだけを右から足します。同じキーがあれば左が勝つので、「指定された値 + 既定値」の順に書きます。リストのキーも 0、1、2 という整数なので、`+` でつなぐと先頭の 2 つが重なり、`"z"` しか足されません。リストをつなぐのは `...` か `array_merge` です。

キーになれるのは整数と文字列だけで、`"1001"` のような整数に見える文字列は整数に変わります。

```php
<?php
$staff = ["1001" => "Ann", "1002" => "Bob"];
foreach ($staff as $id => $name) var_dump($id === "1001");     // bool(false) が 2 回

echo json_encode(array_merge($staff, ["1003" => "Cy"])), "\n"; // ["Ann","Bob","Cy"]
echo json_encode($staff + ["1003" => "Cy"]), "\n";   // {"1001":"Ann","1002":"Bob","1003":"Cy"}
```

`array_merge` と `...` は整数のキーを 0 から振り直すので、社員番号が消えました。番号をキーにした表を合わせるときは `+` を使います。`"01"` のように先頭が 0 の文字列は変わりません。

### 参照で一覧から木を組み立てる

> 親の ID を持つ行の一覧を、1 回のループで入れ子のメニューやコメント欄の形にする。

```php
<?php
$rows = [
    ["id" => 1, "parent" => null, "name" => "Web"],
    ["id" => 3, "parent" => 2,    "name" => "Laravel"],     // 親の行より先に出てくる
    ["id" => 2, "parent" => 1,    "name" => "PHP"],
];

$nodes = $roots = [];
foreach ($rows as ["id" => $id, "parent" => $parent, "name" => $name]) {
    $nodes[$id]["name"] = $name;
    if ($parent === null) $roots[] = &$nodes[$id];
    else $nodes[$parent]["children"][] = &$nodes[$id];
}
echo json_encode($roots), "\n";
// [{"name":"Web","children":[{"children":[{"name":"Laravel"}],"name":"PHP"}]}]
```

配列は代入するとコピーされるので、`&` を付けずに `$roots[] = $nodes[1]` と書くと、あとから足した子は `$roots` に現れません。`&` は 2 つの場所に同じ中身を共有させます。`&$nodes[2]` のように、まだない要素を参照すると、その場で作られます。親の行が後ろにあっても動くのはこのためです。

参照は変数を使い終わっても残ります。

```php
<?php
$prices = [100, 200, 300];
foreach ($prices as &$p) $p *= 2;
foreach ($prices as $p) {}                 // 読むだけのつもりのループ
echo json_encode($prices), "\n";           // [200,400,400]
```

1 つ目のループのあとも `$p` は最後の要素を指したままで、2 つ目のループが `$p` に代入するたびに書き換わります。`foreach` に `&` を付けたら、直後に `unset($p);` と書きます。

### リクエストごとに白紙から始まる

> 前の人のデータが残る心配をせずに、グローバルな状態を使える理由を確かめる。

`hits.php` として保存し、`php -S localhost:8000` で配信します。

```php
<?php
final class Counter { public static int $hits = 0; }
Counter::$hits++;

$file = __DIR__ . "/hits.txt";
$saved = (int) @file_get_contents($file) + 1;     // @ は「ファイルがない」警告を消す
file_put_contents($file, $saved);

echo "メモリ: ", Counter::$hits, " / ファイル: {$saved}\n";
```

```sh
curl localhost:8000/hits.php    # メモリ: 1 / ファイル: 1
curl localhost:8000/hits.php    # メモリ: 1 / ファイル: 2
curl localhost:8000/hits.php    # メモリ: 1 / ファイル: 3
```

PHP はリクエストのたびにファイルの先頭から実行し、返し終わると変数もクラスの静的プロパティも捨てます。サーバーのプロセスが生き続けていても同じです。確保したままのメモリは次のリクエストに持ち越されません。通常の設定なら、ファイルを置き換えるだけで、再起動せずに新しいコードに切り替わります。続けて使う値は、データベース、Redis、セッションなど外に置きます。

Laravel Octane や FrankenPHP のワーカーモードは、起動の手間を省くために 1 つのプロセスで何件も処理します。そこでは静的プロパティや関数内の `static` 変数が次のリクエストまで残るので、ログイン中のユーザーなどを入れてはいけません。上の `hits.txt` の書き方は説明用です。アクセスが同時に来ると数え漏れます。

### include の戻り値と出力バッファ

> PHP のファイルを、設定値としても、文字列を返す HTML テンプレートとしても読み込む。

```php
<?php
// config.php
return [
    "title" => getenv("SITE_TITLE") ?: "読書メモ",
    "books" => [["name" => "PHP & Web", "done" => true], ["name" => "SQL <入門>", "done" => false]],
];
```

```php
<h1><?= h($title) ?></h1>
<ul>
<?php foreach ($books as $book): ?>
  <li><?= h($book["name"]) ?><?php if ($book["done"]): ?> 済<?php endif ?></li>
<?php endforeach ?>
</ul>
```

上の HTML を `list.phtml` とし、次の `page.php` から読み込みます。

```php
<?php
function h(string $s): string { return htmlspecialchars($s); }

function render(string $file, array $vars): string
{
    extract($vars);              // ["title" => …] を $title などの変数にする
    ob_start();                  // ここから先の出力をためる
    include $file;               // この関数の変数が、そのまま中で見える
    return ob_get_clean();       // ためた出力を文字列で受け取る
}

$config = include __DIR__ . "/config.php";
echo render(__DIR__ . "/list.phtml", $config);
// <h1>読書メモ</h1>
// <ul>
//   <li>PHP &amp; Web 済</li>
//   <li>SQL &lt;入門&gt;</li>
// </ul>
```

`include` は「その行にファイルの中身を書いた」のと同じに働く式で、読み込んだ側の変数が見え、`return` した値が結果になります。`<?php ?>` の外にある HTML は、`echo` と同じ出力です。`ob_start()` で出力を受け止めれば、テンプレートの結果をメールの本文やキャッシュに回せます。`foreach (): … endforeach` は、閉じかっこが HTML に埋もれないようにするための別の書き方です。

`extract` は同じ名前の変数を上書きするので、`$_GET` のような外から来た配列には使いません。

### 文字列でクラスやメソッドを選ぶ

> 形式名とクラスの対応表を配列で持ち、`switch` を書かずに処理を差し替える。

```php
<?php
final class Csv
{
    public function __construct(private string $sep = ",") {}
    public function run(array $row): string { return implode($this->sep, $row); }
}
final class Json
{
    public function run(array $row): string { return json_encode($row); }
}

$formats = ["csv" => [Csv::class], "tsv" => [Csv::class, "sep" => "\t"], "json" => [Json::class]];

foreach ($formats as $name => $spec) {
    $class = array_shift($spec);              // ただの文字列。"Csv" など
    echo $name, ": ", (new $class(...$spec))->run(["php", 8]), "\n";
}
// csv: php,8
// tsv: php	8
// json: ["php",8]

$method = "run";
echo (new Csv)->$method(["a", "b"]), "\n";                          // a,b
echo implode(" ", array_map([new Json, "run"], [[1], [2]])), "\n";  // [1] [2]
```

`Csv::class` はクラス名の文字列で、`new` の右や `->` の右に変数を置くと、その名前のクラスやメソッドが使われます。文字列のキーを持つ配列を `...` で渡すと、名前付き引数になります。`[オブジェクト, "メソッド名"]` という 2 要素の配列は、関数を受け取る場所にそのまま渡せます。

フレームワークのルート定義 `[NoteController::class, 'show']` もこの形です。利用者が送った文字列を `new $class` に直接渡すと、読み込めるクラスを何でも作られてしまうため、必ず上のような対応表を通します。関数が 1 つに決まっているなら、名前の間違いにその場で気づける `$csv->run(...)` を使います。

### ?? と ?-> と throw を式でつなぐ

> 「なければ例外、途中が null なら既定値」を、`if` を重ねずに 1 行で書く。

```php
<?php
final readonly class Member {
    public function __construct(public string $name, public ?string $email = null) {}
}
final readonly class Team {
    public function __construct(public string $name, public ?Member $lead = null) {}
}

$teams = ["web" => new Team("Web", new Member("Ann", "ann@example.com")), "ops" => new Team("Ops")];

function mailTo(array $teams, string $id): string
{
    $team = $teams[$id] ?? throw new OutOfBoundsException("チーム {$id} がありません");
    return $team->lead?->email ?? "info@example.com";
}

echo mailTo($teams, "web"), "\n";          // ann@example.com
echo mailTo($teams, "ops"), "\n";          // info@example.com
try { mailTo($teams, "db"); } catch (OutOfBoundsException $e) { echo $e->getMessage(), "\n"; }
// チーム db がありません

$options = ["limit" => 0];
echo $options["limit"] ?? 20, " ", $options["limit"] ?: 20, "\n";    // 0 20

$rates = [];
$rates["tax"] ??= 0.1;                     // ないときだけ入れる
```

`throw` は式なので `??` の右に置けます。`?->` は左が `null` なら、その右をまとめて飛ばして `null` を返します。`??` は存在しない配列のキーやプロパティにも警告を出さないため、`isset()` で囲む必要がありません。

`?:` は `null` だけでなく、`0`、`""`、`"0"`、`[]` も「ない」とみなします。件数に 0 を指定できる `limit` のような項目では `??` を使います。`??` は書き間違えたプロパティ名も黙って `null` にするので、必ずあるはずの値には付けません。

## 一歩進んだ記法

### アトリビュートで URL を割り当てる

> メソッドの真上に書いた `#[Route("/notes")]` を、プログラムから読んで使う。

```php
<?php
#[Attribute(Attribute::TARGET_METHOD | Attribute::IS_REPEATABLE)]
final class Route {
    public function __construct(public string $path, public string $method = "GET") {}
}

final class NoteController
{
    #[Route("/notes")]
    public function index(): string { return "一覧"; }

    #[Route("/notes/{id}"), Route("/n/{id}")]
    public function show(int $id): string { return "メモ {$id}"; }
}

function dispatch(string $class, string $method, string $path): string
{
    foreach (new ReflectionClass($class)->getMethods() as $action) {
        foreach ($action->getAttributes(Route::class) as $attribute) {
            $route = $attribute->newInstance();                // ここで初めて new Route(...) される
            $regex = "#^" . preg_replace('/\{(\w+)\}/', '(?<$1>[^/]+)', $route->path) . "$#";
            if ($route->method === $method && preg_match($regex, $path, $m)) {
                $args = array_filter($m, is_string(...), ARRAY_FILTER_USE_KEY);   // 名前付きの部分だけ
                return $action->invokeArgs(new $class, $args);
            }
        }
    }
    return "404";
}

echo dispatch(NoteController::class, "GET", "/n/42"), "\n";    // メモ 42
echo dispatch(NoteController::class, "POST", "/notes"), "\n";  // 404
```

アトリビュートは、クラスやメソッドに付ける「読み取れるコメント」です。書いただけでは何も起きず、リフレクション（クラスの構造を実行時に調べる仕組み）で取り出した側が意味を与えます。昔のフレームワークは `/** @Route("/notes") */` というコメントを文字列として解析していましたが、アトリビュートは構文なので、引数に定数や名前付き引数も書けます。[Symfony](/entries/symfony/) のルートや検査の条件は、この仕組みで書きます。

`Route` を `Rout` と書き間違えても、エラーになるのは `newInstance()` を呼んだときです。上のように `Route::class` で絞ると一致しないだけなので、単に 404 になります。実在しないアトリビュートは [PHPStan](/entries/phpstan/) などの静的解析で見つけます。

### 存在しないプロパティやメソッドを受け止める

> データベースの列のように、名前が前もって決まらない項目を `$row->name` で読めるようにする。

```php
<?php
final class Record implements ArrayAccess
{
    private function __construct(private array $data) {}

    public static function __callStatic(string $name, array $args): self   // Record::tool([...])
    {
        return new self(["type" => $name, ...$args[0]]);
    }
    public function __call(string $name, array $args): self                // ->withStars(5)
    {
        if (!str_starts_with($name, "with")) throw new BadMethodCallException("{$name} はありません");
        return new self([...$this->data, lcfirst(substr($name, 4)) => $args[0]]);
    }
    public function __get(string $key): mixed { return $this->data[$key] ?? null; }
    public function __isset(string $key): bool { return isset($this->data[$key]); }

    public function offsetGet(mixed $key): mixed { return $this->data[$key] ?? null; }
    public function offsetExists(mixed $key): bool { return isset($this->data[$key]); }
    public function offsetSet(mixed $key, mixed $value): void {
        throw new LogicException("読み取り専用です");
    }
    public function offsetUnset(mixed $key): void { throw new LogicException("読み取り専用です"); }
}

$tool = Record::tool(["name" => "Laravel"])->withStars(80000);
echo "{$tool->type} {$tool->name} {$tool['stars']}\n";                 // tool Laravel 80000
try { $tool["name"] = "x"; } catch (LogicException $e) { echo $e->getMessage(), "\n"; }  // 読み取り専用です
echo $tool->license ?? "不明", "\n";                                    // 不明
```

`tool()` も `withStars()` も `$name` も、クラスのどこにも書かれていません。見つからないメソッドは `__call`（静的なら `__callStatic`）に、見つからないプロパティは `__get` に、名前の文字列付きで回ってきます。`$tool["stars"]` の形は `ArrayAccess` が受けます。[Laravel](/entries/laravel/) の `Book::where(...)` や `$book->title` はこの仕組みで動いています。

`__isset` を書き忘れると、値のある項目でも `isset($tool->name)` が `false`、`empty($tool->name)` が `true` になります。`isset` と `empty` は、先に `__isset` に尋ねるからです。項目が決まっているなら、補完も型検査も効く普通のプロパティにします。

### ジェネレーターで巨大なファイルを読む

> 何十万行のログでも、`foreach` の形のまま 1 MB 足らずのメモリで処理する。

```php
<?php
function lines(string $path): Generator
{
    $f = fopen($path, "r");
    try {
        while (($line = fgets($f)) !== false) yield rtrim($line);
    } finally {
        fclose($f);
        echo "閉じました\n";
    }
}
function matching(iterable $lines, string $word): Generator
{
    foreach ($lines as $line) if (str_contains($line, $word)) yield $line;
}

$path = sys_get_temp_dir() . "/access.log";                // 30 万行の見本を作る
$out = fopen($path, "w");
for ($i = 1; $i <= 300_000; $i++) fwrite($out, "GET /p/{$i} " . ($i % 100 ? 200 : 500) . "\n");
fclose($out);

$errors = 0;
foreach (matching(lines($path), " 500") as $_) $errors++;  // 閉じました
printf("%d 件 %.1f MB\n", $errors, memory_get_peak_usage() / 1e6);   // 3000 件 0.6 MB

foreach (lines($path) as $line) { echo $line, "\n"; break; }
// GET /p/1 200
// 閉じました

$all = file($path);                                        // 全行を配列で持つと
printf("%.1f MB\n", memory_get_peak_usage() / 1e6);        // 28.6 MB
```

`yield` を含む関数を呼んでも本体は動かず、`foreach` が次の値を求めるたびに 1 行ずつ進みます。`matching` のように重ねても、途中の配列は作られません。`break` で抜けたときも `finally` が動き、ファイルは閉じられます。PHP には 1 リクエストで使えるメモリの上限（`memory_limit`、既定は 128 MB）があるので、大きなファイルや大量の行ではこの差が効きます。

`yield from` で別のジェネレーターに任せると、キーが重なることがあります。

```php
<?php
function ids(): Generator { yield 1; yield from [2, 3]; yield 4; }

echo json_encode(iterator_to_array(ids())), "\n";          // [2,4]
echo json_encode(iterator_to_array(ids(), false)), "\n";   // [1,2,3,4]
```

`yield 1` のキーは 0、`[2, 3]` のキーも 0 と 1 です。配列に直すと後の値が上書きするため、第 2 引数に `false` を渡してキーを捨てます。

### Fiber で深い呼び出しの途中から戻る

> 普通の関数の奥で処理を止め、答えが届いてから続きを動かす。

```php
<?php
function ask(string $question): string
{
    return Fiber::suspend($question);       // ここで止まり、resume の値が戻り値になる
}
function register(): string
{
    $form = array_map(fn($field) => ask("{$field}は？"), ["名前", "言語"]);
    return implode(" / ", $form);
}

$answers = ["名前は？" => "Ann", "言語は？" => "PHP"];
$fiber = new Fiber(register(...));

$question = $fiber->start();
while (!$fiber->isTerminated()) {
    echo $question, " → ", $answers[$question], "\n";
    $question = $fiber->resume($answers[$question]);
}
echo $fiber->getReturn(), "\n";
// 名前は？ → Ann
// 言語は？ → PHP
// Ann / PHP
```

Fiber は、呼び出しの積み重ねごと止めて、あとで再開できる実行の単位です。`ask` は `array_map` に渡した関数の中で止まっています。`yield` では書いた関数しか止められないので、間に `array_map` のような普通の関数が挟まると同じことはできません。`register` の側には、止まることを示す `async` のような印も要りません。

自分で並行処理を組むより、AMPHP や ReactPHP のようなライブラリの下で働いていることが多い機能です。通信の結果を待つ間だけ別の Fiber を動かし、書く側には順番どおりのコードを見せます。Fiber の外で `ask` を呼ぶと、`FiberError: Cannot suspend outside of a fiber` で止まります。

### 読み取りだけ公開するプロパティ

> getter を書かずに、「外からは読めるが書き換えられない」値と、その場で計算する値を作る。

`private(set)` とプロパティフックは PHP 8.4 以降の書き方です。

```php
<?php
interface HasTotal { public int $total { get; } }         // 「total を読めること」を求める

final class Cart implements HasTotal
{
    public private(set) array $items = [];                 // 読むのは public、書くのは private
    public int $total { get => array_sum(array_column($this->items, "price")); }

    public function add(string $name, int $price): static
    {
        $this->items[] = compact("name", "price");         // ["name" => $name, "price" => $price]
        return $this;
    }
}

$cart = (new Cart)->add("本", 1200)->add("ペン", 300);
echo count($cart->items), " 点 ", $cart->total, " 円\n";   // 2 点 1500 円

try { $cart->items[] = ["name" => "おまけ"]; } catch (Error $e) { echo $e->getMessage(), "\n"; }
// Cannot indirectly modify private(set) property Cart::$items from global scope
try { $cart->total = 0; } catch (Error $e) { echo $e->getMessage(), "\n"; }
// Cannot write to get-only virtual property Cart::$total
```

`$total` はどこにも保存されず、読むたびに `get` の式が動きます。普通のプロパティとして公開したあとで計算や検査が必要になっても、`$cart->total` と書いた呼び出し側は直さずに済みます。そのため、将来に備えて `getTotal()` を先回りして作る理由がなくなりました。

`readonly` は一度入れたら中からも変えられません。作ったあとも自分で更新する値は `private(set)`、作ったら変わらない値は `readonly` と分けます。

## 小さな実装例

### 1 ファイルの短縮 URL サービス

> フォーム、データベース、転送を 1 つの PHP ファイルに収めて動かす。

URL を登録すると短いアドレスを作り、開かれた回数を数える Web アプリです。`index.php` として保存します。

```php
<?php
declare(strict_types=1);

$db = new PDO("sqlite:" . __DIR__ . "/links.db");
$db->exec("CREATE TABLE IF NOT EXISTS links
    (code TEXT PRIMARY KEY, url TEXT, hits INTEGER DEFAULT 0)");

session_start(["cookie_samesite" => "Lax", "cookie_httponly" => true]);
$_SESSION["token"] ??= bin2hex(random_bytes(16));
$code = trim(parse_url($_SERVER["REQUEST_URI"], PHP_URL_PATH) ?: "", "/");

if ($code !== "") {                                   // /ab12cd を開いたら、元の URL へ
    $find = $db->prepare("UPDATE links SET hits = hits + 1 WHERE code = ? RETURNING url");
    $find->execute([$code]);
    $url = $find->fetchColumn();
    if ($url === false) { http_response_code(404); exit("見つかりません"); }
    header("Location: {$url}", response_code: 302);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    if (!hash_equals($_SESSION["token"], $_POST["token"] ?? "")) {
        http_response_code(403);
        exit("やり直してください");
    }
    $url = filter_var($_POST["url"] ?? "", FILTER_VALIDATE_URL);
    if ($url && in_array(parse_url($url, PHP_URL_SCHEME), ["http", "https"], true)) {
        $add = $db->prepare("INSERT INTO links (code, url) VALUES (?, ?)
            ON CONFLICT(code) DO NOTHING");
        do {                                          // コードがかぶったら作り直す
            $add->execute([bin2hex(random_bytes(3)), $url]);
        } while ($add->rowCount() === 0);
    }
    header("Location: /", response_code: 303);        // 再読み込みで二重に登録しない
    exit;
}
$links = $db->query("SELECT * FROM links ORDER BY rowid DESC LIMIT 20", PDO::FETCH_OBJ);
?>
<!doctype html>
<meta charset="utf-8"><title>短縮 URL</title>
<form method="post">
  <input type="hidden" name="token" value="<?= $_SESSION["token"] ?>">
  <input type="url" name="url" required> <button>短くする</button>
</form>
<table>
<?php foreach ($links as $link): ?>
  <tr><td><a href="/<?= $link->code ?>">/<?= $link->code ?></a>
      <td><?= htmlspecialchars($link->url) ?><td><?= $link->hits ?> 回
<?php endforeach ?>
</table>
```

```sh
php -S localhost:8000 index.php
```

`https://example.com/docs` を登録し、できたリンクを 1 回開くと、一覧はこうなります。コードは毎回変わります。

```text
/79fd12   https://example.com/docs   1 回
```

フォームの値は `$_POST`、URL は `$_SERVER`、ログイン情報などは `$_SESSION` に最初から入っていて、`header()` と `echo` がそのまま応答になります。Web の入出力が言語に組み込まれているので、ルーターもテンプレートエンジンも入れずに済みました。

隠し項目の `token` は、別のサイトに置かれたフォームからの送信（CSRF）を断るための合い言葉です。`filter_var` だけでは `javascript://…` のような URL も通るため、`http` と `https` に絞っています。

サーバーに公開するときは、`links.db` を URL で取れない場所に移し、`/ab12cd` のような URL を `index.php` に回す設定をします。

### Shift_JIS の gzip CSV を集計する

> 100 万行の圧縮ファイルを、解凍も文字コードの変換も済ませずに読む。

店舗ごと、日ごとの売上表を CSV で出すコマンドです。`sales.php` として保存します。

```php
<?php
declare(strict_types=1);

function rows(string $source): Generator
{
    $filter = "php://filter/read=convert.iconv.CP932.UTF-8";
    $f = fopen("{$filter}/resource=compress.zlib://{$source}", "r")
        ?: throw new RuntimeException("開けません: {$source}");
    $head = fgetcsv($f, escape: "");
    while ($row = fgetcsv($f, escape: "")) yield array_combine($head, $row);
}

$total = [];
foreach (rows($argv[1]) as ["店舗" => $store, "日付" => $date, "金額" => $yen]) {
    $total[$store][$date] = ($total[$store][$date] ?? 0) + (int) $yen;
}
uasort($total, fn($a, $b) => array_sum($b) <=> array_sum($a));       // 売上の多い店から

$dates = array_keys(array_merge(...array_values($total)));
sort($dates);
$out = fopen("php://output", "w");
fputcsv($out, ["店舗", ...$dates, "合計"], escape: "");
foreach ($total as $store => $days) {
    $cells = array_map(fn($d) => $days[$d] ?? 0, $dates);
    fputcsv($out, [$store, ...$cells, array_sum($days)], escape: "");
}
fprintf(STDERR, "最大メモリ %.1f MB\n", memory_get_peak_usage() / 1e6);
```

見本のデータを Shift_JIS（CP932）の gzip にして渡します。

```sh
cat > sales.csv <<'EOF'
日付,店舗,商品,金額
2026-04-01,東京,ノート,1200
2026-04-01,大阪,"ペン, 赤",300
2026-04-02,東京,本,2400
2026-04-02,大阪,本,1800
EOF
iconv -f UTF-8 -t CP932 sales.csv | gzip > sales.csv.gz
php sales.php sales.csv.gz
```

```text
店舗,2026-04-01,2026-04-02,合計
東京,1200,2400,3600
大阪,300,1800,2100
最大メモリ 0.6 MB
```

`fopen` に渡しているのは、「gzip を解きながら読み、CP932 から UTF-8 に直して渡す」という指示です。PHP では `php://filter` や `compress.zlib://` を、`fopen` や `file_get_contents` のファイル名の場所に書けます。変換は読んだ分だけ進むので、100 万行の CSV でも最大メモリは 0.6 MB のままでした。

この仕組みがあるため、利用者が送った文字列をそのまま `fopen` や `include` に渡すと、パスの検査をすり抜けて別の読み方をされます。`fgetcsv` の `escape: ""` は、`\` を特別扱いする PHP 独自の動きを止める指定です。

### 記事の HTML からリンクカードを作る

> ページのタイトル、説明、画像を取り出し、チャットに貼ったときのような紹介文にする。

URL を渡すと、リンクカードに使う情報を JSON で出すコマンドです。`card.php` として保存します。HTML5 を読む `Dom\HTMLDocument` は PHP 8.4、`Uri\WhatWg\Url` は PHP 8.5 で標準に入りました。

```php
<?php
declare(strict_types=1);

use Dom\HTMLDocument;
use Uri\WhatWg\Url;

function linkCard(string $html, Url $page): array
{
    $doc = HTMLDocument::createFromString($html, LIBXML_NOERROR);
    $meta = fn(string $name) => $doc
        ->querySelector("meta[property='og:{$name}'], meta[name='{$name}']")
        ?->getAttribute("content");

    $image = $meta("image") ?? $doc->querySelector("article img[src]")?->getAttribute("src");
    $text = $meta("description") ?? $doc->querySelector("p")?->textContent ?? "";
    return [
        "title" => $meta("title") ?? $doc->title,
        "description" => mb_strimwidth($text, 0, 40, "…"),
        "image" => $image === null ? null : $page->resolve($image)->toAsciiString(),
        "site" => $page->getUnicodeHost(),
    ];
}

$page = new Url($argv[1]);
$html = file_get_contents($argv[2] ?? $page->toAsciiString());     // 第 2 引数があれば手元のファイル
$flags = JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES;
echo json_encode(linkCard($html, $page), $flags), "\n";
```

手元の `page.html` を、`https://例え.jp/blog/2026/` にある記事として読ませます。

```html
<!doctype html>
<meta charset="utf-8">
<title>PHP 8.6 の変更点</title>
<meta name="description" content="部分適用と clamp() を、これまでの書き方と並べて確かめます。">
<article>
  <p>本文です。
  <img src="../img/cover.png" alt="">
</article>
```

```sh
php card.php https://例え.jp/blog/2026/ page.html
```

```text
{
    "title": "PHP 8.6 の変更点",
    "description": "部分適用と clamp() を、これまでの書き方…",
    "image": "https://xn--r8jz45g.jp/blog/img/cover.png",
    "site": "例え.jp"
}
```

`querySelector` にはブラウザと同じ CSS セレクターを書けます。`<p>` の閉じタグがない HTML も、ブラウザと同じ規則で補って読みます。以前からある `DOMDocument` は HTML5 の規則を知らないので、新しく書くなら `Dom\HTMLDocument` にします。`Url::resolve` は `../img/cover.png` のような相対パスを、ページの URL を基準に直します。

Web アプリに組み込んで、利用者が入力した URL を取りに行くときは、社内のサーバーを読まされないよう、接続先の制限が別に必要です。

## ライブラリと組み合わせる

### Laravel 13 で表を読む API を作る

> SQL も JSON への変換も書かず、モデルとルートの数行で検索結果を返す。

```sh
composer create-project laravel/laravel shelf
cd shelf
php artisan make:model Book -m      # モデルと、表を作るファイルのひな形
```

`database/migrations/` にできたファイルの `$table->id();` の下に、列を 3 つ足します。

```php
$table->string('title');
$table->integer('pages');
$table->json('tags');
```

```php
<?php
// app/Models/Book.php
namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\{Fillable, Scope};
use Illuminate\Database\Eloquent\{Builder, Model};

#[Fillable(['title', 'pages', 'tags'])]             // まとめて代入してよい列
class Book extends Model
{
    protected function casts(): array { return ['tags' => 'array']; }   // JSON の列を配列で扱う

    #[Scope]
    protected function thick(Builder $query, int $pages = 300): void
    {
        $query->where('pages', '>=', $pages);
    }
}
```

```php
<?php
// routes/web.php
use App\Models\Book;
use Illuminate\Support\Facades\Route;

Route::get('/books', fn () => Book::thick()->latest('pages')->get(['title', 'pages']));
Route::get('/books/tags', fn () => Book::all()->flatMap->tags->countBy()->sortDesc());
Route::get('/books/{book}', fn (Book $book) => $book->only('title', 'tags'));
```

見本を 2 件入れて、開発サーバーに問い合わせます。

```sh
php artisan migrate
php artisan tinker --execute '
  App\Models\Book::create(["title" => "PHP Basics", "pages" => 420, "tags" => ["php", "web"]]);
  App\Models\Book::create(["title" => "Web Maps", "pages" => 80, "tags" => ["web"]]);'
php artisan serve &
curl localhost:8000/books         # [{"title":"PHP Basics","pages":420}]
curl localhost:8000/books/tags    # {"web":2,"php":1}
curl localhost:8000/books/1       # {"title":"PHP Basics","tags":["php","web"]}
```

PDO で書くと、接続、SQL、`fetchAll`、`json_decode`、`json_encode`、見つからないときの 404 を自分で並べます。[Laravel](/entries/laravel/) の `Book` には列の宣言がありません。`$book->title` は `__get` が、`Book::thick()` は `__callStatic` が受けて、表の列や絞り込みにつなぎます。`fn (Book $book)` と型を書くだけで、URL の `1` から行を探し、なければ 404 を返します。

名前から動きを決めるので、書き間違いはエラーになりにくく、`$book->titel` は `null` です。`app/Providers/AppServiceProvider.php` の `boot()` に次の 1 行を入れると、開発中は `MissingAttributeException` で止まります。

```php
\Illuminate\Database\Eloquent\Model::shouldBeStrict(! app()->isProduction());
```

### Symfony 8 で入力の検査を型に任せる

> 受け取りたい JSON の形をクラスで書き、合わないものは処理が始まる前に断る。

```sh
composer create-project symfony/skeleton booking
cd booking
composer require symfony/serializer-pack symfony/validator
```

次の内容を `src/Controller/ReservationController.php` に置きます。実際のアプリでは、`Room` と `Reservation` を別のファイルに分けます。

```php
<?php
namespace App\Controller;

use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Validator\Constraints as Assert;

enum Room: string { case Small = 'small'; case Hall = 'hall'; }

final readonly class Reservation
{
    public function __construct(
        #[Assert\NotBlank] public string $name,
        #[Assert\Range(min: 1, max: 30)] public int $people,
        public Room $room,
        public \DateTimeImmutable $date,
    ) {}
}

final class ReservationController
{
    #[Route('/reservations', methods: ['POST'], format: 'json')]
    public function create(#[MapRequestPayload] Reservation $r): JsonResponse
    {
        $summary = "{$r->date->format('n/j')} {$r->room->name} x{$r->people}";
        return new JsonResponse(['ok' => $summary], 201);
    }
}
```

```sh
php -S localhost:8000 -t public &
post() { curl -s localhost:8000/reservations -H 'Content-Type: application/json' -d "$1"; }

post '{"name":"Ann","people":4,"room":"hall","date":"2027-04-01"}'
# {"ok":"4\/1 Hall x4"}
post '{"name":"","people":40,"room":"hall","date":"2027-04-01"}' | jq -r .detail
# name: This value should not be blank.
# people: This value should be between 1 and 30.
post '{"name":"Ann","people":"many","room":"attic","date":"2027-04-01"}' | jq -r .detail
# people: This value should be of type int.
# room: This value was of an unexpected type.
```

素の PHP では `json_decode` の結果はただの配列で、`isset`、`is_int`、範囲の比較を項目ごとに書きます。[Symfony](/entries/symfony/) の `#[MapRequestPayload]` は、引数の型 `Reservation` を見て JSON からオブジェクトを組み立てます。文字列は `Room` や `DateTimeImmutable` にも変わり、合わなければ `create` を呼ばずに 422 を返します。

検査の条件は型宣言とアトリビュートに書いてあるだけです。コードの中で `new Reservation(name: "", …)` と作ったときには、`NotBlank` は働きません。

### Twig 3 で画面の骨組みを使い回す

> エスケープを書き忘れても安全な状態にして、共通のレイアウトに中身を差し込む。

```sh
composer require twig/twig
```

```twig
{# templates/base.html.twig #}
<title>{% block title %}社内ツール{% endblock %}</title>
<main>{% block body %}{% endblock %}</main>
```

```twig
{# templates/orders.html.twig #}
{% extends "base.html.twig" %}
{% block title %}注文一覧 | {{ parent() }}{% endblock %}
{% block body %}
{% for order in orders|filter(o => o.total > 0)|sort((a, b) => b.total <=> a.total) %}
  <p>{{ loop.index }}. {{ order.customer }} {{ order.total|yen }}</p>
{% else %}
  <p>注文はありません</p>
{% endfor %}
{% endblock %}
```

```php
<?php
// index.php
require __DIR__ . "/vendor/autoload.php";

use Twig\{Environment, TwigFilter};
use Twig\Loader\FilesystemLoader;

final readonly class Order {
    public function __construct(public string $customer, public int $total) {}
}

$twig = new Environment(new FilesystemLoader(__DIR__ . "/templates"), ["strict_variables" => true]);
$twig->addFilter(new TwigFilter("yen", fn(int $n) => number_format($n) . " 円"));   // 自作のフィルター

echo $twig->render("orders.html.twig", ["orders" => [
    new Order("Ann", 1200), new Order("<b>Bob</b>", 48000), new Order("Cy", 0),
]]);
// <title>注文一覧 | 社内ツール</title>
// <main>  <p>1. &lt;b&gt;Bob&lt;/b&gt; 48,000 円</p>
//   <p>2. Ann 1,200 円</p>
// </main>
```

PHP のファイルをテンプレートにすると、`<?= $name ?>` のたびに `htmlspecialchars` が要り、1 か所の書き忘れが穴になります。Twig は `{{ }}` の中を自動でエスケープし、外したい場所にだけ `|raw` を書きます。`extends` を使うと、子のテンプレートは差し替える `block` だけを書けば済みます。

`order.total` は、プロパティ、`total()`、`getTotal()`、配列のキーのどれでも読めます。`strict_variables` を付けないと、`order.totl` のような間違いは空文字になります。付ければ `Neither the property "totl" nor one of the methods "totl()", … exist` と、テンプレートの行番号付きで止まります。

### Pest 5 で入力の表を流し込む

> 境目の値を名前付きの表に並べ、どの行で失敗したかが分かるテストにする。

```sh
composer require --dev pestphp/pest -W    # プラグインの実行を許可するか聞かれたら y
```

`composer.json` の `autoload` に `"psr-4": { "App\\": "src/" }` を書き、`composer dump-autoload` しておきます。

```php
<?php
// src/Fee.php
namespace App;

final class Fee
{
    public static function of(int $yen): int
    {
        if ($yen < 0) throw new \InvalidArgumentException("金額が負です: {$yen}");
        return $yen >= 5000 ? 0 : 550;
    }
}
```

```php
<?php
// tests/FeeTest.php
use App\Fee;

test('5,000 円以上なら送料は無料', function (int $yen, int $fee) {
    expect(Fee::of($yen))->toBe($fee);
})->with([
    '少額' => [100, 550],
    '境目の手前' => [4999, 550],
    '境目' => [5000, 0],
]);

test('負の金額は受け付けない', function () {
    Fee::of(-1);
})->throws(InvalidArgumentException::class, '金額が負です');

arch('src に調査用の出力を残さない')->expect('App')->not->toUse(['var_dump', 'print_r']);
```

`>=` を `>` と間違えた状態で `vendor/bin/pest` を実行すると、境目の行だけが落ちます（結果の一部）。

```text
  ✓ 5,000 円以上なら送料は無料 with dataset "少額"
  ✓ 5,000 円以上なら送料は無料 with dataset "境目の手前"
  ⨯ 5,000 円以上なら送料は無料 with dataset "境目"
  ✓ 負の金額は受け付けない
  ✓ src に調査用の出力を残さない
```

Pest は PHPUnit の上で動いています。PHPUnit では `final class FeeTest extends TestCase` の中に `test` で始まるメソッドを書き、表は `#[DataProvider]` で別のメソッドから渡します。Pest はテストを関数の呼び出しにし、`->with()` や `->throws()` をつなげて条件を足します。最後の `arch` は、`src` のコードがどの関数を使っているかを調べるテストで、`var_dump` を消し忘れると失敗します。
