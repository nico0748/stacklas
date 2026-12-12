---
intro: PHP の基本文法を、手を動かしながら上から順に読めるようにまとめています。コードは <?php から始まる完全なスクリプトなので、そのまま .php ファイルに貼って php コマンドで実行できます。
requires: PHP 8.5 以降（パイプ演算子 |> と array_first() を使うため。最新の安定版は 8.6 系）
playground: https://3v4l.org/
resources:
  - { label: PHP マニュアル（公式・日本語）, url: https://www.php.net/manual/ja/ }
  - { label: 言語リファレンス, url: https://www.php.net/manual/ja/langref.php }
  - { label: PHP The Right Way（日本語訳）, url: https://ja.phptherightway.com/ }
  - { label: Composer ドキュメント, url: https://getcomposer.org/doc/ }
---

### はじめの一歩

`hello.php` を作って実行します。PHP のコードは `<?php` タグの後に書きます。ファイルが PHP だけなら、閉じタグ `?>` は書かないのが慣習です。

```php
<?php
echo "Hello, World!\n";
$name = "PHPer";
echo "こんにちは、{$name} さん\n";
var_dump($name);   // string(5) "PHPer"
```

```sh
php hello.php              # ファイルを実行
php -r 'echo 1 + 2, "\n";' # 1 行だけ実行
php -S localhost:8000      # 開発用 Web サーバーを起動
```

変数は必ず `$` で始め、文の終わりには `;` が必要です。`echo` は値を出力し、`var_dump` は型と中身をデバッグ用に表示します。

### 変数と型

型宣言なしで代入できます。基本の型は `int`・`float`・`string`・`bool`・`array`・`null` です。

```php
<?php
$count = 3;          // int
$price = 1.5;        // float
$title = "Stacklas"; // string
$ok = true;          // bool
$nothing = null;     // 値がない
const MAX_SIZE = 100; // 定数

echo gettype($count), " ", get_debug_type($price), "\n"; // integer float
echo intdiv(7, 2), " ", 7 / 2, " ", 7 % 2, " ", 2 ** 10, "\n"; // 3 3.5 1 1024
echo (int) "42" + 1, " ", 42 . "!", "\n";                 // 43 42!
var_dump(0 == "a", "1" == "01", 1 === 1.0);               // bool(false) bool(true) bool(false)（1 行ずつ表示）
echo $nothing ?? "既定値", "\n";                           // 既定値
```

`==` は型を変換してから比べるので、思わぬ一致が起きます。比較は型も見る `===` / `!==` を使うのが基本です。`??` は左辺が `null`（または未定義）のときに右辺を返します。

### 文字列

ダブルクォートの中では変数が展開され、シングルクォートではそのままです。文字列の連結は `+` ではなく `.` を使います。

```php
<?php
$lang = "php";
echo "{$lang} は " . strlen($lang) . " 文字\n";   // php は 3 文字
echo 'そのまま $lang', "\n";                       // そのまま $lang
printf("%.2f|%5d|%s\n", 3.14159, 42, "ok");       // 3.14|   42|ok

$s = "  a,b,c  ";
print_r(explode(",", trim($s)));                   // Array ( [0] => a ... ) の形で表示
echo implode("-", ["x", "y", "z"]), "\n";         // x-y-z
var_dump(str_contains($lang, "h"), str_starts_with($lang, "ph")); // bool(true) が 2 行
echo str_replace("p", "P", $lang), " ", strtoupper($lang), "\n";  // PhP PHP
echo $lang[0], " ", $lang[-1], " ", substr($lang, 1, 2), "\n";    // p p hp

echo strlen("日本語"), " ", mb_strlen("日本語"), "\n";  // 9 3（strlen はバイト数）

$text = <<<EOT
    ヒアドキュメントでは {$lang} も展開されます
    終わりの EOT の字下げぶんは取り除かれます
    EOT;
echo $text, "\n";
```

日本語のように 1 文字が複数バイトになる文字列は、`mb_strlen`・`mb_substr` など `mb_` で始まる関数で扱います。

### 条件分岐と match

```php
<?php
$score = 72;

if ($score >= 80) {
    $grade = "A";
} elseif ($score >= 60) {
    $grade = "B";
} else {
    $grade = "C";
}
echo $grade, "\n";                         // B

echo $score >= 60 ? "合格" : "不合格", "\n"; // 合格

$label = match (true) {                    // 最初に一致した腕の値を返す
    $score >= 90 => "優",
    $score >= 70 => "良",
    default => "可",
};
echo $label, "\n";                         // 良

$method = "POST";
echo match ($method) {                     // === で比較する
    "GET", "HEAD" => "読み取り",
    "POST" => "作成",
    default => "その他",
}, "\n";                                   // 作成
```

`match` は値を返す式で、`===` で比較し、どの腕にも一致しないと `UnhandledMatchError` になります。`break` 忘れが起きる `switch` より安全なので、新しいコードでは `match` を使います。

### ループ

配列を回すときは `foreach` を使います。`as $key => $value` でキーも受け取れます。

```php
<?php
for ($i = 0; $i < 3; $i++) {
    echo $i, " ";               // 0 1 2
}
echo "\n";

$fruits = ["apple", "banana"];
foreach ($fruits as $i => $fruit) {
    echo "{$i}: {$fruit}\n";    // 0: apple / 1: banana
}

$n = 0;
while ($n < 3) {
    $n++;
}

foreach ([1, 2, 3, 4, 5, 6] as $x) {
    if ($x % 2 === 1) continue; // 次の繰り返しへ
    if ($x > 4) break;          // ループを抜ける
    echo $x, " ";               // 2 4
}
echo "\n";
```

### 関数とクロージャ

引数と戻り値に型を書けます。名前付き引数を使うと、順番に関係なく必要な引数だけ渡せます。

```php
<?php
function greet(string $name, string $greeting = "こんにちは"): string
{
    return "{$greeting}、{$name}";
}

echo greet("Rasmus"), "\n";                    // こんにちは、Rasmus
echo greet(greeting: "やあ", name: "Ann"), "\n"; // やあ、Ann（名前付き引数）

function total(float ...$nums): float           // 可変長引数
{
    return array_sum($nums);
}
echo total(1.5, 2.5, 3), "\n";                  // 7

$rate = 1.1;
$withTax = fn(int $price): int => (int) round($price * $rate); // アロー関数は外の変数を自動で使える
echo $withTax(1000), "\n";                      // 1100

$counter = function () use (&$n) {             // 無名関数は use で外の変数を取り込む
    return ++$n;
};
$n = 0;
$counter();
echo $counter(), "\n";                          // 2

$upper = strtoupper(...);                       // 既存の関数をクロージャとして取り出す
echo $upper("first-class"), "\n";               // FIRST-CLASS
```

`function () use (...)` は外の変数をコピーして取り込み、`&` を付けると参照になります。1 行で書けるアロー関数 `fn` は外の変数を自動で（値として）使えます。

### 配列

PHP の配列は、リストとしても連想配列（キーと値の組）としても使える順序付きのマップです。

```php
<?php
$nums = [3, 1, 2];
$nums[] = 5;                       // 末尾に追加
sort($nums);                       // その場で並べ替える
echo implode(",", $nums), "\n";    // 1,2,3,5
echo count($nums), " ", max($nums), " ", array_sum($nums), "\n"; // 4 5 11
var_dump(in_array(2, $nums, true)); // bool(true)（第3引数 true で === 比較）

[$first, , $third] = $nums;        // 分割代入（2 番目は捨てる）
echo $first, " ", $third, "\n";    // 1 3

$user = ["name" => "Ann", "age" => 20];
$user["email"] = "ann@example.com";
echo $user["name"], " ", $user["phone"] ?? "未登録", "\n"; // Ann 未登録
var_dump(array_key_exists("age", $user));                 // bool(true)
foreach ($user as $key => $value) {
    echo "{$key}={$value}\n";
}
echo json_encode(array_keys($user)), "\n";                 // ["name","age","email"]
['name' => $name, 'age' => $age] = $user;                  // キーを指定して分割代入
echo "{$name}({$age})\n";                                  // Ann(20)

$merged = [...[1, 2], ...[3]];                             // スプレッド構文
echo json_encode($merged), "\n";                           // [1,2,3]
```

配列は代入や引数渡しで**コピー**されます（値渡し）。関数の中で書き換えても呼び出し元には影響しません。

### 配列関数で集計する

ループを書かずに、`array_map`・`array_filter`・`array_reduce` などで変換や集計ができます。

```php
<?php
$nums = [1, 2, 3, 4, 5, 6];
echo json_encode(array_map(fn($n) => $n * $n, $nums)), "\n";    // [1,4,9,16,25,36]
$even = array_filter($nums, fn($n) => $n % 2 === 0);
echo json_encode($even), "\n";                    // {"1":2,"3":4,"5":6}（キーが残る）
echo json_encode(array_values($even)), "\n";      // [2,4,6]
echo array_reduce($nums, fn($acc, $n) => $acc + $n, 0), "\n";   // 21
echo json_encode(array_slice($nums, 1, 3)), "\n"; // [2,3,4]
echo json_encode(array_chunk($nums, 4)), "\n";    // [[1,2,3,4],[5,6]]
echo array_first($nums), " ", array_last($nums), "\n";  // 1 6（PHP 8.5 以降）
echo array_find($nums, fn($n) => $n > 3), "\n";          // 4（PHP 8.4 以降）

$words = ["apple", "avocado", "banana", "cherry"];
usort($words, fn($a, $b) => strlen($b) <=> strlen($a) ?: strcmp($a, $b));
echo implode(" ", $words), "\n";                  // avocado banana cherry apple
echo json_encode(array_count_values(array_map(strlen(...), $words))), "\n"; // {"7":1,"6":2,"5":1}
echo json_encode(array_column([["id" => 1, "n" => "a"], ["id" => 2, "n" => "b"]], "n", "id")), "\n"; // {"1":"a","2":"b"}
```

`array_filter` は元のキーを残すので、リストとして使い直すときは `array_values` で番号を振り直します。`<=>`（宇宙船演算子）は左が小さければ -1、等しければ 0、大きければ 1 を返し、並べ替えの比較関数でよく使います。

### クラスとオブジェクト

コンストラクタの引数に `public` などを付けると、プロパティの宣言と代入を一度に書けます（コンストラクタのプロパティ昇格）。

```php
<?php
class Counter
{
    public function __construct(private int $value = 0) {}

    public function increment(int $step = 1): static
    {
        $this->value += $step;
        return $this;                     // 自分を返すとメソッドをつなげられる
    }

    public function value(): int
    {
        return $this->value;
    }
}

$c = (new Counter())->increment()->increment(5);
echo $c->value(), "\n";                   // 6

final readonly class Point                // readonly クラス: 全プロパティが書き換え不可
{
    public function __construct(public int $x, public int $y) {}

    public function withX(int $x): static
    {
        return clone($this, ['x' => $x]); // PHP 8.5 以降: 値を変えながら複製
    }
}

$p = new Point(1, 2);
$q = $p->withX(10);
echo "{$p->x},{$p->y} / {$q->x},{$q->y}\n";  // 1,2 / 10,2

class Tool
{
    public string $name {                 // プロパティフック（PHP 8.4 以降）
        set => strtolower($value);        // 代入時に小文字へそろえる
    }
    public int $stars = 0;

    public function __construct(string $name) { $this->name = $name; }
}

class Library extends Tool                // 継承
{
    public function __toString(): string
    {
        return "{$this->name} ★{$this->stars}";
    }
}

$lib = new Library("Laravel");
$lib->stars = 80000;
echo $lib, "\n";                          // laravel ★80000
var_dump($lib instanceof Tool);           // bool(true)
```

メソッドとプロパティには `$this->` でアクセスし、静的なものには `self::` / `static::` を使います。オブジェクトは代入しても同じものを指す（ハンドルのコピー）ので、複製するときは `clone` を使います。

### インターフェース・トレイト・列挙型

```php
<?php
interface Shape
{
    public function area(): float;
}

trait Describable                          // トレイト: メソッドの詰め合わせを取り込む
{
    public function describe(): string
    {
        return static::class . " の面積は " . round($this->area(), 2);
    }
}

final class Circle implements Shape
{
    use Describable;
    public function __construct(private float $r) {}
    public function area(): float { return M_PI * $this->r ** 2; }
}

final class Rect implements Shape
{
    use Describable;
    public function __construct(private float $w, private float $h) {}
    public function area(): float { return $this->w * $this->h; }
}

foreach ([new Circle(1), new Rect(2, 3)] as $shape) {
    echo $shape->describe(), "\n";         // Circle の面積は 3.14 / Rect の面積は 6
}

enum Status: string                        // 値付きの列挙型
{
    case Active = 'active';
    case Archived = 'archived';

    public function label(): string
    {
        return match ($this) {
            Status::Active => '公開中',
            Status::Archived => 'アーカイブ',
        };
    }
}

$s = Status::from('archived');             // 文字列から列挙子へ
echo $s->name, " ", $s->value, " ", $s->label(), "\n";  // Archived archived アーカイブ
var_dump(Status::tryFrom('draft'));         // NULL（ないときは null）
echo count(Status::cases()), "\n";           // 2
```

`enum` は決まった選択肢だけを取る型を作ります。DB の値などは `from()` / `tryFrom()` で列挙子に変換すると、ありえない値が紛れ込みません。

### 例外処理

```php
<?php
final class PortException extends RuntimeException {}  // 独自の例外

function parsePort(string $text): int
{
    $port = filter_var($text, FILTER_VALIDATE_INT);
    if ($port === false) {
        throw new PortException("数値ではありません: {$text}");
    }
    if ($port < 1 || $port > 65535) {
        throw new PortException("範囲外のポート番号: {$port}");
    }
    return $port;
}

foreach (["8080", "http", "70000"] as $input) {
    try {
        echo parsePort($input), "\n";        // 8080
    } catch (PortException $e) {
        echo "エラー: ", $e->getMessage(), "\n";
    } finally {
        echo "-- {$input} を処理しました\n";
    }
}

try {
    intdiv(1, 0);
} catch (DivisionByZeroError $e) {          // 言語レベルのエラーは Error 系
    echo get_class($e), ": ", $e->getMessage(), "\n"; // DivisionByZeroError: Division by zero
}
```

例外は `Exception` 系、型エラーやゼロ除算のような言語レベルの問題は `Error` 系に分かれていて、どちらも `Throwable` インターフェースを実装しています。

### 型宣言と strict_types

ファイルの先頭に `declare(strict_types=1);` を書くと、そのファイルからの関数呼び出しで型の自動変換をしなくなります。新しいコードでは付けておくのがおすすめです。

```php
<?php
declare(strict_types=1);

function double(int $n): int
{
    return $n * 2;
}

function find(array $items, string $key): ?string   // ?string は string か null
{
    return $items[$key] ?? null;
}

function toText(int|float|null $v): string           // ユニオン型
{
    return $v === null ? "なし" : (string) $v;
}

echo double(21), "\n";                       // 42
var_dump(find(["a" => "x"], "b"));           // NULL
echo toText(1.5), " ", toText(null), "\n";   // 1.5 なし

try {
    echo double("21");                       // strict_types=1 では文字列を受け付けない
} catch (TypeError $e) {
    echo "TypeError\n";
}
```

型は実行時にチェックされます。さらに PHPStan などの静的解析ツールを使うと、実行前に型の誤りを見つけられます。

### 名前空間と Composer

クラスは名前空間で整理し、Composer の**オートロード**でファイルを自動で読み込むのが現在の標準です。`composer.json` に「名前空間の接頭辞 → ディレクトリ」の対応（PSR-4）を書きます。

```json
{
    "require": {
        "php": ">=8.5",
        "guzzlehttp/guzzle": "^7.9"
    },
    "autoload": {
        "psr-4": { "App\\": "src/" }
    }
}
```

```php
<?php
// src/Service/Greeter.php
declare(strict_types=1);

namespace App\Service;

final class Greeter
{
    public function hello(string $name): string
    {
        return "Hello, {$name}";
    }
}
```

```php
<?php
// public/index.php
declare(strict_types=1);

require __DIR__ . '/../vendor/autoload.php';  // Composer のオートローダー

use App\Service\Greeter;                       // 名前空間付きのクラスを短い名前で使う

echo (new Greeter())->hello('Composer'), "\n";
```

```sh
composer install           # vendor/ に依存を入れ、オートローダーを作る
composer dump-autoload     # autoload の設定を変えたら作り直す
php public/index.php       # Hello, Composer
```

`App\Service\Greeter` は `src/Service/Greeter.php` から読み込まれます。`composer.lock` はアプリではリポジトリにコミットします。

### パイプ演算子と部分適用

PHP 8.5 のパイプ演算子 `|>` は、左の値を右の関数（引数 1 つのクロージャ）に渡します。関数呼び出しを内側から外側へ読む代わりに、上から順に処理を書けます。

```php
<?php
$slug = "  Hello PHP World  "
    |> trim(...)
    |> strtolower(...)
    |> (fn($s) => str_replace(" ", "-", $s));
echo $slug, "\n";                 // hello-php-world

// 同じ処理を入れ子で書くと内側から読むことになる
echo str_replace(" ", "-", strtolower(trim("  Hello PHP World  "))), "\n"; // hello-php-world
```

PHP 8.6 では、引数の一部に `?` を書いて残りを後から渡すクロージャを作る**部分適用**が加わり、パイプと組み合わせやすくなりました。

```php
<?php
// PHP 8.6 以降
$csv = ["a", "b", "c"]
    |> implode(",", ?)              // implode(",", $x) を待つクロージャ
    |> str_pad(?, 7, "*");          // 残りの引数を固定
echo $csv, "\n";                    // a,b,c**
echo clamp(150, min: 0, max: 100), "\n"; // 100（範囲に収める）
```

### フォームと HTML の出力

Web ページでは、リクエストの値を `$_GET` / `$_POST` から受け取り、HTML に出すときは必ず `htmlspecialchars` でエスケープします（XSS 対策）。

```php
<?php
// public/index.php（php -S localhost:8000 -t public で確認）
declare(strict_types=1);

function h(string $s): string
{
    return htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
}

$name = $_GET['name'] ?? 'ゲスト';
?>
<!doctype html>
<meta charset="utf-8">
<p>こんにちは、<?= h($name) ?> さん</p>
<form>
  <input name="name" value="<?= h($name) ?>">
  <button>送信</button>
</form>
```

`<?= ... ?>` は `<?php echo ... ?>` の短縮形です。DB を扱うときは PDO のプリペアドステートメントで値を渡し、SQL に文字列を連結しないようにします（SQL インジェクション対策）。

```php
<?php
$pdo = new PDO('sqlite::memory:', options: [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$pdo->exec('CREATE TABLE tools (name TEXT, stars INTEGER)');

$insert = $pdo->prepare('INSERT INTO tools (name, stars) VALUES (?, ?)');
foreach ([['laravel', 80000], ['symfony', 30000]] as $row) {
    $insert->execute($row);
}

$stmt = $pdo->prepare('SELECT name FROM tools WHERE stars >= :min ORDER BY name');
$stmt->execute(['min' => 50000]);
echo json_encode($stmt->fetchAll(PDO::FETCH_COLUMN)), "\n"; // ["laravel"]
```

### よく使う標準ライブラリ

```php
<?php
// JSON
$data = json_decode('{"tools":["laravel","symfony"]}', true, flags: JSON_THROW_ON_ERROR);
echo $data['tools'][0], "\n";                                       // laravel
echo json_encode(['name' => '日本語'], JSON_UNESCAPED_UNICODE), "\n"; // {"name":"日本語"}

// 日付（イミュータブルな DateTimeImmutable を使う）
$d = new DateTimeImmutable('2026-04-01 09:30:00', new DateTimeZone('Asia/Tokyo'));
echo $d->format('Y年m月d日 H:i'), "\n";                // 2026年04月01日 09:30
echo $d->modify('+1 day')->format('m/d'), "\n";        // 04/02

// 正規表現
preg_match('/(\d+)-(\d+)-(\d+)/', '2026-04-01', $m);
echo $m[1], "\n";                                       // 2026
echo json_encode(preg_split('/\s*,\s*/', 'a , b,c')), "\n"; // ["a","b","c"]

// ファイル
$path = sys_get_temp_dir() . '/stacklas.txt';
file_put_contents($path, "1行目\n2行目\n");
echo count(file($path, FILE_IGNORE_NEW_LINES)), "\n";  // 2

// 乱数・ハッシュ
echo strlen(bin2hex(random_bytes(4))), "\n";           // 8
$hash = password_hash('secret', PASSWORD_DEFAULT);
var_dump(password_verify('secret', $hash));            // bool(true)
echo number_format(1234567), "\n";                      // 1,234,567
```

パスワードの保存には `md5` や `sha1` ではなく `password_hash` / `password_verify` を使います。HTTP 通信は Composer で Guzzle や Symfony HttpClient を入れるのが一般的です。

### 練習問題

文章中の単語の出現回数を数え、多い順（同数なら単語の辞書順）に上位 3 件を `単語 => 回数` の連想配列で返す関数 `topWords(string $text): array` を書いてみましょう。大文字・小文字は区別しません。

<details>
<summary>解答例</summary>

```php
<?php
declare(strict_types=1);

function topWords(string $text, int $n = 3): array
{
    preg_match_all("/[a-z']+/", strtolower($text), $m);
    $counts = array_count_values($m[0]);       // ["the" => 4, "cat" => 1, ...]
    uksort($counts, fn($a, $b) => $counts[$b] <=> $counts[$a] ?: strcmp($a, $b));
    return array_slice($counts, 0, $n, true);  // true でキーを残す
}

print_r(topWords("The cat and the hat. The END and the start"));
// Array
// (
//     [the] => 4
//     [and] => 2
//     [cat] => 1
// )
```

`array_count_values` は値ごとの個数を数えた連想配列を返します。`uksort` はキーで並べ替える関数ですが、比較関数の中で `$counts` を参照すれば「回数の降順、同数ならキーの昇順」にできます。`array_slice` の第 4 引数を `true` にしないと、数値のキーが振り直されてしまう点に注意します。

</details>
