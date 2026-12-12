---
intro: Objective-C の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは main 関数を含む完全なプログラムなので、Mac で main.m に貼って clang -fobjc-arc -framework Foundation main.m -o main でビルドすれば実行できます。iOS / macOS アプリの既存コードを読むことを意識して、Foundation フレームワークと ARC（自動参照カウント）を前提にしています。
requires: Xcode 15 以降（Command Line Tools でも可）の Apple Clang と macOS の Foundation フレームワーク
resources:
  - { label: Programming with Objective-C（Apple の公式ガイド）, url: https://developer.apple.com/library/archive/documentation/Cocoa/Conceptual/ProgrammingWithObjectiveC/Introduction/Introduction.html }
  - { label: Objective-C Runtime リファレンス, url: https://developer.apple.com/documentation/objectivec }
  - { label: Foundation リファレンス, url: https://developer.apple.com/documentation/foundation }
---

### はじめの一歩

`main.m` を作ってビルドし、実行します。Objective-C は C に「メッセージ送信」によるオブジェクト指向を加えた言語で、C のコードもそのまま書けます。

```objc
#import <Foundation/Foundation.h>

int main(void) {
    @autoreleasepool {
        NSLog(@"Hello, World!");
        NSString *name = @"Objective-C";
        NSLog(@"こんにちは、%@ さん", name);
    }
    return 0;
}
```

```sh
clang -fobjc-arc -framework Foundation main.m -o main   # ARC を有効にしてビルド
./main
xcrun clang --version                                  # Xcode の Clang のバージョン
```

`#import` は二重読み込みを自動で防ぐ `#include` です。`@"..."` は `NSString` オブジェクトのリテラル、`%@` はオブジェクトを埋め込む書式です。`NSLog` は日時などの前置きの後ろにメッセージを出力します（このページのコメントではメッセージ部分だけを書きます）。

### 変数と基本の型

C の型（`int`、`double` など）に加えて、Foundation の `NSInteger`（環境に合わせた整数）、`BOOL`（`YES` / `NO`）を使います。オブジェクトは常にポインタ（`NSString *`）で扱い、「何もない」は `nil` です。

```objc
#import <Foundation/Foundation.h>

int main(void) {
    @autoreleasepool {
        NSInteger count = 3;
        double price = 1.5;
        BOOL ok = YES;
        NSString *title = @"Stacklas";
        id anything = title;            // id はどのオブジェクトでも指せる型
        NSString *none = nil;

        NSLog(@"%ld %.1f %d %@", (long)count, price, ok, title); // 3 1.5 1 Stacklas
        NSLog(@"%ld %.1f %ld", 7 / 2, 7 / 2.0, 7 % 2L);          // 3 3.5 1
        NSLog(@"%@ %@", anything, none);                         // Stacklas (null)

        NSNumber *n = @42;                // 数値をオブジェクトに包む（ボクシング）
        NSNumber *f = @(price * 2);
        NSLog(@"%@ %@ %ld", n, f, (long)(n.integerValue + 1)); // 42 3 43
    }
    return 0;
}
```

`NSInteger` を `NSLog` で表示するときは、32 / 64 ビットの違いを吸収するため `(long)` にキャストして `%ld` を使うのが定石です。配列や辞書にはオブジェクトしか入れられないので、数値は `NSNumber` に包みます。

### メッセージ送信

メソッドの呼び出しは `[受け手 メッセージ]` と書きます。引数はメソッド名の一部（ラベル）の後ろに `:` で続けます。

```objc
#import <Foundation/Foundation.h>

int main(void) {
    @autoreleasepool {
        NSString *s = @"hello";
        NSUInteger len = [s length];                        // 引数なし
        NSString *upper = [s uppercaseString];
        BOOL has = [s hasPrefix:@"he"];                     // 引数 1 つ
        NSString *r = [s stringByReplacingOccurrencesOfString:@"l"
                                                   withString:@"L"]; // 引数 2 つ
        NSLog(@"%lu %@ %d %@", (unsigned long)len, upper, has, r);  // 5 HELLO 1 heLLo

        NSString *joined = [[s stringByAppendingString:@" world"] capitalizedString]; // 入れ子
        NSLog(@"%@", joined);                               // Hello World

        NSLog(@"%lu", (unsigned long)s.length);             // 5（プロパティはドット記法でも呼べる）

        NSString *nothing = nil;
        NSLog(@"%lu", (unsigned long)[nothing length]);     // 0（nil へのメッセージは何もせず 0 / nil を返す）

        SEL sel = @selector(uppercaseString);               // メソッド名を値として扱う（セレクター）
        NSLog(@"%d", [s respondsToSelector:sel]);           // 1
    }
    return 0;
}
```

`stringByReplacingOccurrencesOfString:withString:` までが 1 つのメソッド名です。長いけれど「読めば分かる」名前を付けるのが Objective-C（と Cocoa）の流儀です。

### NSString と書式化

`NSString` は変更できない文字列です。少しずつ組み立てるときは `NSMutableString` を使います。比較は `==` ではなく `isEqualToString:` で行います。

```objc
#import <Foundation/Foundation.h>

int main(void) {
    @autoreleasepool {
        NSString *lang = @"objc";
        NSString *s = [NSString stringWithFormat:@"%@ は %lu 文字", lang, (unsigned long)lang.length];
        NSLog(@"%@", s);                                    // objc は 4 文字
        NSLog(@"%@", [NSString stringWithFormat:@"%.2f|%5d|%03d", 3.14159, 42, 7]); // 3.14|   42|007

        NSArray *parts = [@"a,b,c" componentsSeparatedByString:@","];
        NSLog(@"%@", [parts componentsJoinedByString:@"-"]); // a-b-c
        NSLog(@"%d %d", [lang containsString:@"bj"], [lang isEqualToString:@"objc"]); // 1 1
        NSLog(@"%@", [@"  hi  " stringByTrimmingCharactersInSet:
                         [NSCharacterSet whitespaceCharacterSet]]); // hi
        NSLog(@"%@", [lang substringToIndex:2]);            // ob
        NSLog(@"%ld", (long)([@"41" integerValue] + 1));    // 42

        NSMutableString *buf = [NSMutableString stringWithString:@"Hello"];
        [buf appendString:@", World"];
        [buf appendFormat:@"%d", 1];
        NSLog(@"%@", buf);                                  // Hello, World1

        NSString *jp = @"日本語";
        NSLog(@"%lu %lu", (unsigned long)jp.length,          // 3（UTF-16 の単位数）
              (unsigned long)[jp lengthOfBytesUsingEncoding:NSUTF8StringEncoding]); // 9
    }
    return 0;
}
```

### 条件分岐とループ

制御構文は C と同じです。コレクションの要素をたどるときは高速列挙（`for ... in`）を使います。

```objc
#import <Foundation/Foundation.h>

int main(void) {
    @autoreleasepool {
        int score = 72;
        if (score >= 80) {
            NSLog(@"A");
        } else if (score >= 60) {
            NSLog(@"B");                          // B
        } else {
            NSLog(@"C");
        }

        for (int i = 0; i < 3; i++) {
            NSLog(@"%d", i);                      // 0 / 1 / 2
        }

        for (NSString *fruit in @[@"apple", @"banana"]) { // 高速列挙
            NSLog(@"%@", fruit);                  // apple / banana
        }

        int n = 0;
        while (n < 10) {
            n += 3;
        }
        NSLog(@"%d", n);                          // 12

        switch (score / 10) {                     // switch は整数で分岐
        case 9:
        case 8:
            NSLog(@"優");
            break;
        case 7:
            NSLog(@"良");                         // 良
            break;
        default:
            NSLog(@"可");
        }
    }
    return 0;
}
```

### コレクション

`NSArray`（配列）、`NSDictionary`（辞書）、`NSSet`（集合）は変更できず、変更したいときは `NSMutableArray` などの `Mutable` 版を使います。`@[ ]` と `@{ }` のリテラルと `[ ]` による添字アクセスが使えます。

```objc
#import <Foundation/Foundation.h>

int main(void) {
    @autoreleasepool {
        NSArray<NSString *> *langs = @[@"c", @"objc", @"swift"]; // <> は要素の型（軽量ジェネリクス）
        NSLog(@"%lu %@ %@", (unsigned long)langs.count, langs[1], langs.lastObject); // 3 objc swift
        NSLog(@"%d", [langs containsObject:@"swift"]);           // 1

        NSMutableArray<NSNumber *> *nums = [@[@3, @1, @2] mutableCopy];
        [nums addObject:@5];
        [nums sortUsingSelector:@selector(compare:)];
        NSLog(@"%@", [nums componentsJoinedByString:@","]);      // 1,2,3,5

        NSDictionary<NSString *, NSNumber *> *ages = @{@"Ann": @20, @"Bob": @30};
        NSLog(@"%@ %@", ages[@"Ann"], ages[@"Dan"]);             // 20 (null)（無いキーは nil）

        NSMutableDictionary *m = [ages mutableCopy];
        m[@"Cid"] = @40;
        [m removeObjectForKey:@"Bob"];
        for (NSString *key in [m.allKeys sortedArrayUsingSelector:@selector(compare:)]) {
            NSLog(@"%@ %@", key, m[key]);                         // Ann 20 / Cid 40
        }

        NSSet *tags = [NSSet setWithArray:@[@"objc", @"c", @"objc"]];
        NSLog(@"%lu %d", (unsigned long)tags.count, [tags containsObject:@"c"]); // 2 1
    }
    return 0;
}
```

コレクションに `nil` は入れられません。「値なし」を入れたいときは `[NSNull null]` を使います。辞書の順序は決まっていないので、順番に表示するときはキーを並べ替えます。

### クラスの定義

クラスは宣言（`@interface`）と実装（`@implementation`）に分けて書きます。`@property` を宣言すると、値を保持する変数とアクセサーメソッドが自動で作られます。

```objc
#import <Foundation/Foundation.h>

@interface Tool : NSObject
@property (nonatomic, copy) NSString *name;    // copy: 受け取った文字列をコピーして保持
@property (nonatomic) NSInteger stars;
- (instancetype)initWithName:(NSString *)name;  // - はインスタンスメソッド
+ (instancetype)toolWithName:(NSString *)name;  // + はクラスメソッド
- (BOOL)isPopular;
- (void)star:(NSInteger)n;
@end

@implementation Tool
- (instancetype)initWithName:(NSString *)name {
    self = [super init];        // 親クラスの初期化を先に行う
    if (self) {
        _name = [name copy];    // init の中ではプロパティの裏の変数 _name を直接使う
        _stars = 0;
    }
    return self;
}

+ (instancetype)toolWithName:(NSString *)name {
    return [[self alloc] initWithName:name];
}

- (BOOL)isPopular {
    return self.stars >= 10000;
}

- (void)star:(NSInteger)n {
    self.stars += n;
}

- (NSString *)description {     // NSLog の %@ で表示される文字列
    return [NSString stringWithFormat:@"Tool(%@, %ld)", self.name, (long)self.stars];
}
@end

int main(void) {
    @autoreleasepool {
        Tool *hugo = [[Tool alloc] initWithName:@"hugo"]; // alloc で確保して init で初期化
        [hugo star:80000];
        NSLog(@"%@ %ld %d", hugo.name, (long)hugo.stars, [hugo isPopular]); // hugo 80000 1
        NSLog(@"%@", hugo);                                // Tool(hugo, 80000)

        Tool *cmake = [Tool toolWithName:@"cmake"];
        cmake.stars = 5;                                   // ドット記法で setter を呼ぶ
        NSLog(@"%@", cmake);                               // Tool(cmake, 5)
    }
    return 0;
}
```

ふつうは `@interface` をヘッダー（`Tool.h`）に、`@implementation` をソース（`Tool.m`）に分けて書き、使う側は `#import "Tool.h"` します。

### 継承とプロトコル

クラスの継承は 1 つだけですが、プロトコル（`@protocol`、ほかの言語のインターフェース）は複数採用できます。プロトコルのメソッドは `@optional` で任意にもできます。

```objc
#import <Foundation/Foundation.h>

@protocol Shape <NSObject>
- (double)area;
@optional
- (NSString *)kind;
@end

@interface Rect : NSObject <Shape>         // Shape プロトコルを採用
@property (nonatomic) double w, h;
@end

@implementation Rect
- (double)area { return self.w * self.h; }
- (NSString *)kind { return @"長方形"; }
@end

@interface Square : Rect                   // Rect を継承
@end

@implementation Square
- (NSString *)kind { return @"正方形"; }   // オーバーライド
@end

@interface Circle : NSObject <Shape>
@property (nonatomic) double r;
@end

@implementation Circle
- (double)area { return M_PI * self.r * self.r; }
@end

int main(void) {
    @autoreleasepool {
        Rect *rect = [Rect new];           // new は alloc + init
        rect.w = 3; rect.h = 4;
        Square *sq = [Square new];
        sq.w = 2; sq.h = 2;
        Circle *c = [Circle new];
        c.r = 1;

        for (id<Shape> s in @[rect, sq, c]) {            // id<Shape> は Shape を採用した何か
            NSString *kind = [s respondsToSelector:@selector(kind)] ? [s kind] : @"図形";
            NSLog(@"%@ %.2f", kind, [s area]);            // 長方形 12.00 / 正方形 4.00 / 図形 3.14
        }
        NSLog(@"%d %d", [sq isKindOfClass:[Rect class]], [c conformsToProtocol:@protocol(Shape)]); // 1 1
    }
    return 0;
}
```

UIKit や AppKit では、表示の部品がイベントを「デリゲート」（プロトコルを採用したオブジェクト）に通知する設計が多用されています。

### カテゴリとクラス拡張

カテゴリを使うと、既存のクラス（`NSString` などの標準クラスも含む）にメソッドを後から追加できます。クラス拡張は、実装ファイルの中だけで使う非公開のプロパティを宣言するのに使います。

```objc
#import <Foundation/Foundation.h>

@interface NSString (Shout)                // NSString に Shout カテゴリを追加
- (NSString *)shout;
@end

@implementation NSString (Shout)
- (NSString *)shout {
    return [[self uppercaseString] stringByAppendingString:@"!"];
}
@end

@interface Counter : NSObject
- (NSInteger)next;
@end

@interface Counter ()                      // クラス拡張（名前なしのカテゴリ）
@property (nonatomic) NSInteger count;     // 外からは見えないプロパティ
@end

@implementation Counter
- (NSInteger)next {
    self.count += 1;
    return self.count;
}
@end

int main(void) {
    @autoreleasepool {
        NSLog(@"%@", [@"hello" shout]);    // HELLO!

        Counter *c = [Counter new];
        [c next];
        NSLog(@"%ld", (long)[c next]);     // 2
    }
    return 0;
}
```

他人のクラスに追加するカテゴリのメソッドには、名前の衝突を避けるため `xyz_shout` のように接頭辞を付けるのが安全です。

### ブロック

ブロックは `^` で書く無名関数で、外側の変数を取り込めます（クロージャ）。並べ替えや非同期処理のコールバックに使われます。

```objc
#import <Foundation/Foundation.h>

typedef NSInteger (^IntOp)(NSInteger);    // ブロックの型に名前を付ける

IntOp makeAdder(NSInteger base) {
    return ^NSInteger(NSInteger x) {      // base を取り込んだブロックを返す
        return base + x;
    };
}

int main(void) {
    @autoreleasepool {
        NSInteger (^square)(NSInteger) = ^(NSInteger x) { return x * x; };
        NSLog(@"%ld", (long)square(4));                  // 16

        IntOp add10 = makeAdder(10);
        NSLog(@"%ld", (long)add10(5));                   // 15

        __block NSInteger total = 0;                     // ブロック内で書き換える変数には __block
        [@[@1, @2, @3] enumerateObjectsUsingBlock:^(NSNumber *n, NSUInteger i, BOOL *stop) {
            total += n.integerValue;
        }];
        NSLog(@"%ld", (long)total);                      // 6

        NSArray *words = @[@"pear", @"fig", @"banana"];
        NSArray *sorted = [words sortedArrayUsingComparator:^NSComparisonResult(NSString *a, NSString *b) {
            return [@(a.length) compare:@(b.length)];    // 文字数の少ない順
        }];
        NSLog(@"%@", [sorted componentsJoinedByString:@" "]); // fig pear banana

        NSPredicate *longWord = [NSPredicate predicateWithBlock:^BOOL(NSString *w, NSDictionary *b) {
            return w.length > 3;
        }];
        NSLog(@"%@", [[words filteredArrayUsingPredicate:longWord] componentsJoinedByString:@" "]); // pear banana
    }
    return 0;
}
```

### メモリ管理（ARC）

Objective-C のオブジェクトは参照カウントで管理されます。ARC を有効にすると、コンパイラが `retain` / `release` を自動で挿入するので、手で書く必要はありません。ただし、オブジェクト同士が互いを強く参照する「循環参照」は自動では解放されないため、片方を `weak` にします。

```objc
#import <Foundation/Foundation.h>

@class Owner;

@interface Pet : NSObject
@property (nonatomic, weak) Owner *owner;      // weak: 参照カウントを増やさない
@end
@implementation Pet
@end

@interface Owner : NSObject
@property (nonatomic, strong) Pet *pet;        // strong: 保持する（既定）
@property (nonatomic, copy) void (^callback)(void);
@end
@implementation Owner
- (void)dealloc {
    NSLog(@"Owner が解放されました");
}
- (void)setUp {
    __weak typeof(self) weakSelf = self;       // ブロックから self を弱く参照する
    self.callback = ^{
        NSLog(@"%@", weakSelf.pet);
    };
}
@end

int main(void) {
    @autoreleasepool {
        Owner *owner = [Owner new];
        owner.pet = [Pet new];
        owner.pet.owner = owner;   // Pet → Owner は weak なので循環しない
        [owner setUp];             // ブロック → self も weak なので循環しない
        owner = nil;               // ここで「Owner が解放されました」
        NSLog(@"終了");
    }
    return 0;
}
```

ブロックの中で `self` を直接使うと、「self → ブロック → self」の循環参照になりがちです。`__weak` で受けてから使うのが定番のパターンです。

### エラー処理

失敗する可能性のある処理は、`NSError **` を最後の引数で受け取り、戻り値（`NO` や `nil`）で失敗を知らせるのが Cocoa の規約です。例外（`@try` / `@catch`）は範囲外アクセスのようなプログラムの誤りにだけ使います。

```objc
#import <Foundation/Foundation.h>

static NSString *const AppErrorDomain = @"AppErrorDomain";

NSInteger parsePort(NSString *text, NSError **error) {
    NSScanner *scanner = [NSScanner scannerWithString:text];
    NSInteger port = 0;
    if (![scanner scanInteger:&port] || !scanner.isAtEnd || port <= 0 || port > 65535) {
        if (error) {                    // 呼び出し側が NULL を渡すこともある
            *error = [NSError errorWithDomain:AppErrorDomain
                                         code:1
                                     userInfo:@{NSLocalizedDescriptionKey: @"不正なポート番号です"}];
        }
        return -1;
    }
    return port;
}

int main(void) {
    @autoreleasepool {
        NSError *error = nil;
        NSInteger port = parsePort(@"8080", &error);
        NSLog(@"port=%ld", (long)port);                       // port=8080

        if (parsePort(@"http", &error) < 0) {                 // 失敗は戻り値で判定する
            NSLog(@"%@ (%ld)", error.localizedDescription, (long)error.code); // 不正なポート番号です (1)
        }

        NSString *text = [NSString stringWithContentsOfFile:@"/no/such/file"
                                                   encoding:NSUTF8StringEncoding
                                                      error:&error];
        if (text == nil) {
            NSLog(@"読めません");                               // 読めません
        }

        @try {
            NSArray *a = @[@1];
            NSLog(@"%@", a[5]);                               // 範囲外アクセスで例外
        } @catch (NSException *e) {
            NSLog(@"例外: %@", e.name);                       // 例外: NSRangeException
        }
    }
    return 0;
}
```

### Swift との共存

既存の Objective-C のコードは、同じプロジェクトの Swift からそのまま呼び出せます。ヘッダーに null を許すかどうか（nullability）や要素の型を書いておくと、Swift 側で自然な型として見えます。

```objc
// TodoStore.h
#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN                       // この範囲のポインタは既定で nonnull

@interface TodoStore : NSObject
@property (nonatomic, copy, readonly) NSArray<NSString *> *items; // Swift では [String]
- (void)addItem:(NSString *)item;
- (nullable NSString *)itemAtIndex:(NSUInteger)index;            // Swift では String?
- (BOOL)saveToPath:(NSString *)path error:(NSError **)error;     // Swift では throws になる
@end

NS_ASSUME_NONNULL_END
```

```swift
// Swift 側（ブリッジングヘッダーで TodoStore.h を読み込んでおく）
let store = TodoStore()
store.addItem("牛乳を買う")
if let first = store.item(at: 0) {
    print(first)
}
do {
    try store.save(toPath: "/tmp/todo.plist")
} catch {
    print(error.localizedDescription)
}
```

Swift から見たメソッド名は自動で変換されます（`itemAtIndex:` → `item(at:)`）。名前を指定したいときは `NS_SWIFT_NAME` マクロを使います。

### よく使う Foundation のクラス

```objc
#import <Foundation/Foundation.h>

int main(void) {
    @autoreleasepool {
        NSString *path = [NSTemporaryDirectory() stringByAppendingPathComponent:@"note.txt"];
        [@"1 行目\n2 行目\n" writeToFile:path atomically:YES
                                 encoding:NSUTF8StringEncoding error:NULL];   // ファイルに書く
        NSString *text = [NSString stringWithContentsOfFile:path
                                                   encoding:NSUTF8StringEncoding error:NULL];
        for (NSString *line in [text componentsSeparatedByString:@"\n"]) {
            if (line.length > 0) NSLog(@"[%@]", line);                        // [1 行目] / [2 行目]
        }

        NSFileManager *fm = [NSFileManager defaultManager];
        NSLog(@"%d", [fm fileExistsAtPath:path]);                            // 1
        [fm removeItemAtPath:path error:NULL];

        NSData *json = [@"{\"name\":\"Ann\",\"age\":20}" dataUsingEncoding:NSUTF8StringEncoding];
        NSDictionary *obj = [NSJSONSerialization JSONObjectWithData:json options:0 error:NULL];
        NSLog(@"%@ %@", obj[@"name"], obj[@"age"]);                          // Ann 20

        NSDateFormatter *fmt = [NSDateFormatter new];
        fmt.dateFormat = @"yyyy-MM-dd";
        NSLog(@"%@", [fmt stringFromDate:[NSDate date]]);                    // 今日の日付

        NSCountedSet *counts = [[NSCountedSet alloc] initWithArray:@[@"a", @"b", @"a"]];
        NSLog(@"%lu", (unsigned long)[counts countForObject:@"a"]);          // 2
    }
    return 0;
}
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を表示する関数 `TopWords(NSString *text, NSUInteger n)` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```objc
#import <Foundation/Foundation.h>

NSArray<NSString *> *TopWords(NSString *text, NSUInteger n) {
    NSCharacterSet *separators = [[NSCharacterSet letterCharacterSet] invertedSet];
    NSCountedSet *counts = [NSCountedSet new];
    for (NSString *word in [text.lowercaseString componentsSeparatedByCharactersInSet:separators]) {
        if (word.length > 0) [counts addObject:word];
    }

    NSArray *sorted = [counts.allObjects sortedArrayUsingComparator:^NSComparisonResult(NSString *a, NSString *b) {
        NSUInteger ca = [counts countForObject:a], cb = [counts countForObject:b];
        if (ca != cb) return ca > cb ? NSOrderedAscending : NSOrderedDescending; // 回数の多い順
        return [a compare:b];                                                    // 同数なら辞書順
    }];

    NSMutableArray *result = [NSMutableArray array];
    for (NSString *word in [sorted subarrayWithRange:NSMakeRange(0, MIN(n, sorted.count))]) {
        [result addObject:[NSString stringWithFormat:@"%@ %lu", word,
                                                     (unsigned long)[counts countForObject:word]]];
    }
    return result;
}

int main(void) {
    @autoreleasepool {
        for (NSString *line in TopWords(@"The cat and the hat. The END and the start", 3)) {
            NSLog(@"%@", line);
        }
        // the 4
        // and 2
        // cat 1
    }
    return 0;
}
```

</details>
