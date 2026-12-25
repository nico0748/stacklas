---
can:
  - { text: JSON の項目名とプロパティ名を突き合わせ、型の付いたオブジェクトへ自動で詰め替えられる, see: JSON をモデルに詰め替える }
  - { text: 逆の操作を書いておくだけで、取り消しとやり直しのできる編集機能を作れる, see: 取り消しとやり直しのできる買い物メモ }
  - { text: 部品、表示、データが連動する Mac の画面を、つなぐコードを書かずに作れる, see: AppKit で部品とモデルを結び付ける }
  - { text: C のライブラリを、専用の接続用ライブラリなしで呼び出せる, see: SQLite を C の関数のまま使う }
  - { text: ソースコードのない標準クラスの動きに、実行時に処理を足せる, see: 標準クラスのメソッドを入れ替える }
checked: Clang 18 と GNUstep（Base 1.32、GUI 0.33、libobjc2 2.3、Linux）で実行し、macOS と iOS では動かしていない。AppKit の例は、GNUstep にない setActivationPolicy だけ空の実装を足し、仮想画面で操作した。SQLite 3.45。Swift のコードは動かさず、Swift Evolution の SE-0297 と Apple の文書で書き方を確かめた
note: 節ごとのコードを順につなげると main.m になります。Mac では clang -fobjc-arc -framework Foundation main.m -o main でビルドします。NSLog の日時などの前置きは省きました。
---

## この言語ならではの書き方

### 文字列から選ぶセレクター

> コマンド名や設定の文字列から、呼ぶメソッドを実行時に決める。

```objc
#import <Foundation/Foundation.h>

@interface Editor : NSObject
@end

@implementation Editor
- (void)cmd_open:(NSString *)name  { NSLog(@"開く: %@", name); }
- (void)cmd_print:(NSString *)name { NSLog(@"印刷: %@", name); }
@end

int main(void) {
    @autoreleasepool {
        id editor = [Editor new];
        for (NSString *line in @[@"open a.txt", @"print a.txt", @"zoom 200"]) {
            NSArray<NSString *> *words = [line componentsSeparatedByString:@" "];
            NSString *name = [NSString stringWithFormat:@"cmd_%@:", words[0]];
            SEL action = NSSelectorFromString(name);
            if (![editor respondsToSelector:action]) {
                NSLog(@"%@ には応答しません", name);
                continue;
            }
            void (*send)(id, SEL, NSString *) = (void *)[editor methodForSelector:action];
            send(editor, action, words[1]);
        }
        // 開く: a.txt
        // 印刷: a.txt
        // cmd_zoom: には応答しません

        @try { [editor addObject:@"b.txt"]; }          // コンパイルは通る
        @catch (NSException *e) { NSLog(@"%@", e.name); }   // NSInvalidArgumentException
    }
    return 0;
}
```

`[editor cmd_open:name]` は関数の呼び出しではなく、「`cmd_open:` という名前のメッセージを送る」という意味です。動く関数は、届いたときに受け手のクラスを調べて決まります。名前は `SEL` 型の値（セレクター）として扱えるので、この例はメソッドを 1 つ足すだけでコマンドが増えます。AppKit や UIKit のボタンに `@selector(save:)` を渡すのも同じ仕組みです。

`methodForSelector:` は、メソッドの中身である C の関数を返します。最初の 2 つの引数は、普段は隠れている `self` と、自分のセレクターが入る `_cmd` です。`performSelector:withObject:` でも送れますが、ARC では戻り値を解放してよいか判断できず、`performSelector may cause a leak` という警告が出ます。

受け手が `id` のときは、どこかで宣言されているメソッドならどれでも送れます。相手が応答しないと分かるのは実行時で、Mac のログに `unrecognized selector sent to instance` と出たらこれです。外から来た文字列を使うときは、`cmd_` のような接頭辞で、呼ばれてよいメソッドだけに絞ります。

### キーパスで値をたどって集計する

> `for` を書かずに、オブジェクトの配列から合計、最大値、重複のない一覧を取り出す。

```objc
#import <Foundation/Foundation.h>

@interface Shop : NSObject
@property (nonatomic, copy) NSString *name;
@end
@implementation Shop
@end

@interface Order : NSObject
@property (nonatomic, strong) Shop *shop;
@property (nonatomic) NSInteger yen;
@end
@implementation Order
@end
```

```objc
int main(void) {
    @autoreleasepool {
        NSMutableArray<Order *> *orders = [NSMutableArray array];
        for (NSArray *row in @[@[@"東京", @1200], @[@"大阪", @900], @[@"東京", @300]]) {
            Order *order = [Order new];
            order.shop = [Shop new];
            [order setValue:row[0] forKeyPath:@"shop.name"];
            [order setValue:row[1] forKey:@"yen"];   // NSInteger に直る
            [orders addObject:order];
        }
        NSLog(@"%@ %@", [orders valueForKeyPath:@"@sum.yen"],
              [orders valueForKeyPath:@"@max.yen"]);               // 2400 1200
        NSArray *names = [orders valueForKeyPath:@"@distinctUnionOfObjects.shop.name"];
        NSLog(@"%lu", (unsigned long)names.count);                 // 2

        NSPredicate *tokyo = [NSPredicate
            predicateWithFormat:@"shop.name == %@ AND yen > %d", @"東京", 500];
        NSLog(@"%lu", (unsigned long)[orders filteredArrayUsingPredicate:tokyo].count);  // 1

        @try { [orders valueForKeyPath:@"@sum.yem"]; }
        @catch (NSException *e) { NSLog(@"%@", e.name); }          // NSUnknownKeyException
    }
    return 0;
}
```

プロパティを名前の文字列で読み書きする仕組みを、KVC（キー値コーディング）と呼びます。`.` でつないだキーパスは入れ子のオブジェクトをたどり、配列に送ると全要素に対して働きます。`@sum` や `@max` は、その途中に挟む集計用の演算子です。並べ替えの `NSSortDescriptor` や Core Data の検索条件も、同じキーパスで書きます。

キーパスはただの文字列なので、`yem` のような打ち間違いをコンパイラは見つけません。また、数値は要素ごとに `NSNumber` に包まれます。何百万件もの計算には向かず、普通の `for` で足し合わせます。

### KVO でプロパティの変化を受け取る

> 通知のコードを持たないクラスのプロパティを、外から見張って画面や記録に反映する。

```objc
#import <Foundation/Foundation.h>

@interface Cart : NSObject
@property (nonatomic) NSInteger price, count;
@property (nonatomic, readonly) NSInteger total;
- (void)clear;
@end

@implementation Cart
- (NSInteger)total { return self.price * self.count; }
+ (NSSet *)keyPathsForValuesAffectingTotal {    // total の元になるプロパティを教える
    return [NSSet setWithObjects:@"price", @"count", nil];
}
- (void)clear { _count = 0; }
@end
```

```objc
@interface Label : NSObject
@end

@implementation Label
- (void)observeValueForKeyPath:(NSString *)keyPath ofObject:(id)object
                        change:(NSDictionary *)change context:(void *)context {
    NSLog(@"%@: %@ → %@", keyPath, change[NSKeyValueChangeOldKey],
          change[NSKeyValueChangeNewKey]);
}
@end

int main(void) {
    @autoreleasepool {
        Cart *cart = [Cart new];
        Label *label = [Label new];
        [cart addObserver:label forKeyPath:@"total"
                  options:NSKeyValueObservingOptionOld | NSKeyValueObservingOptionNew
                  context:NULL];
        cart.price = 300;                      // total: 0 → 0
        cart.count = 2;                        // total: 0 → 600
        [cart clear];                          // （何も出ない）
        NSLog(@"%ld", (long)cart.total);       // 0
        [cart removeObserver:label forKeyPath:@"total"];
    }
    return 0;
}
```

`Cart` には通知のコードがありません。Apple の実装では、`addObserver:` を呼んだ時点で、そのオブジェクトのクラスが、setter に通知を足したものへ差し替わります（isa-swizzling）。`total` のような計算で決まるプロパティは、`keyPathsForValuesAffecting` に続けて名前を付けたメソッドで、元の値を教えておきます。

通知は setter が呼ばれたかどうかで決まります。1 行目は値が同じでも届き、`_count` に直接書いた `clear` では届きません。メソッドの中で変えるときも `self.count = 0` と書きます。見張る相手が自分で作ったクラス 1 つだけなら、ブロックやデリゲートで知らせるほうが、打ち間違いをコンパイラが見つけてくれます。

### カテゴリに値を持たせる関連オブジェクト

> 標準クラスのオブジェクトに、メソッドだけでなく自分用のデータも添える。

```objc
#import <Foundation/Foundation.h>
#import <objc/runtime.h>

@interface NSURLRequest (Retry)
@property (nonatomic) NSInteger app_retries;
@end

@implementation NSURLRequest (Retry)
- (NSInteger)app_retries {
    return [objc_getAssociatedObject(self, @selector(app_retries)) integerValue];
}
- (void)setApp_retries:(NSInteger)n {
    objc_setAssociatedObject(self, @selector(app_retries), @(n),
                             OBJC_ASSOCIATION_RETAIN_NONATOMIC);
}
@end

int main(void) {
    @autoreleasepool {
        NSURL *url = [NSURL URLWithString:@"https://api.example.com/items"];
        NSURLRequest *list = [NSURLRequest requestWithURL:url];
        NSURLRequest *other = [NSURLRequest requestWithURL:url];

        while (list.app_retries < 3) list.app_retries += 1;
        NSLog(@"%ld %ld", (long)list.app_retries, (long)other.app_retries);   // 3 0

        NSURLRequest *copied = [list mutableCopy];
        NSLog(@"%ld", (long)copied.app_retries);                              // 0
    }
    return 0;
}
```

カテゴリはメソッドしか足せず、値をしまう変数は増やせません。そこでランタイムの関数を使い、「このオブジェクトの、このキーの値」という形でオブジェクトの外に預けます。値はオブジェクトが解放されるときに一緒に解放されます。キーには重ならないアドレスが要るので、getter のセレクターを使うのが定番です。

カテゴリに `@property` だけを書くと、`property 'app_retries' requires method 'app_retries' to be defined` という警告が出ます。無視して使うと、実行時に例外で止まります。最後の行のとおり、`mutableCopy` で作った複製には、預けた値が付いてきません。自分のクラスなら普通のプロパティを使い、サブクラスを差し込めない標準クラスに 1 つか 2 つ添えるときに使います。

## 一歩進んだ記法

### 届いたメッセージを転送する

> 通知先を 1 つしか持てないデリゲートを、複数のオブジェクトで受けられるようにする。

```objc
#import <Foundation/Foundation.h>

@interface Broadcaster : NSProxy
+ (instancetype)to:(NSArray<NSObject *> *)targets;
@end

@implementation Broadcaster {
    NSArray<NSObject *> *_targets;
}
+ (instancetype)to:(NSArray<NSObject *> *)targets {
    Broadcaster *b = [self alloc];                 // NSProxy には init がない
    b->_targets = [targets copy];
    return b;
}
- (BOOL)respondsToSelector:(SEL)sel {
    for (NSObject *t in _targets) if ([t respondsToSelector:sel]) return YES;
    return NO;
}
- (NSMethodSignature *)methodSignatureForSelector:(SEL)sel {
    for (NSObject *t in _targets) {
        if ([t respondsToSelector:sel]) return [t methodSignatureForSelector:sel];
    }
    return [super methodSignatureForSelector:sel];
}
- (void)forwardInvocation:(NSInvocation *)message {
    for (NSObject *t in _targets) {
        if ([t respondsToSelector:message.selector]) [message invokeWithTarget:t];
    }
}
@end
```

```objc
@protocol PlayerDelegate <NSObject>
- (void)didStart:(NSString *)title;
@optional
- (void)didStopAt:(NSInteger)seconds;
@end

@interface Screen : NSObject <PlayerDelegate>
@end
@implementation Screen
- (void)didStart:(NSString *)title { NSLog(@"画面: %@", title); }
@end

@interface History : NSObject <PlayerDelegate>
@end
@implementation History
- (void)didStart:(NSString *)title   { NSLog(@"履歴: %@", title); }
- (void)didStopAt:(NSInteger)seconds { NSLog(@"履歴: %ld 秒まで再生", (long)seconds); }
@end

int main(void) {
    @autoreleasepool {
        id<PlayerDelegate> all = (id)[Broadcaster to:@[[Screen new], [History new]]];
        [all didStart:@"朝のニュース"];
        if ([all respondsToSelector:@selector(didStopAt:)]) [all didStopAt:42];
        // 画面: 朝のニュース
        // 履歴: 朝のニュース
        // 履歴: 42 秒まで再生
    }
    return 0;
}
```

`Broadcaster` は `didStart:` を知りません。メソッドが見つからないと、ランタイムは例外にする前に、引数と戻り値の型を `methodSignatureForSelector:` で尋ねます。答えがあれば、宛先、セレクター、引数を 1 つにまとめた `NSInvocation` を `forwardInvocation:` に渡します。そのため、プロトコルにメソッドが増えても中継役は書き換えずに済みます。

`NSProxy` は `NSObject` を継承しない、中継のための土台です。`NSObject` を継承すると、`description` のように初めから持っているメソッドが転送されません。宛先が 1 つだけなら、`forwardingTargetForSelector:` でその相手を返すほうが短く、`NSInvocation` も作られません。戻り値のあるメソッドを配ると、最後に答えた相手の値だけが返ります。

### 標準クラスのメソッドを入れ替える

> 呼び出し側を書き換えずに、標準クラスのメソッドへ記録や計測を挟む。

```objc
#import <Foundation/Foundation.h>
#import <objc/runtime.h>

@implementation NSFileManager (Audit)
+ (void)load {                                // main より前に 1 度動く
    Method original = class_getInstanceMethod(self, @selector(removeItemAtPath:error:));
    Method audited = class_getInstanceMethod(self, @selector(app_removeItemAtPath:error:));
    method_exchangeImplementations(original, audited);
}

- (BOOL)app_removeItemAtPath:(NSString *)path error:(NSError **)error {
    BOOL ok = [self app_removeItemAtPath:path error:error];     // 元の実装が動く
    NSLog(@"削除に%@: %@", ok ? @"成功" : @"失敗", path.lastPathComponent);
    return ok;
}
@end

int main(void) {
    @autoreleasepool {
        NSString *path = [NSTemporaryDirectory() stringByAppendingPathComponent:@"memo.txt"];
        [@"下書き" writeToFile:path atomically:YES encoding:NSUTF8StringEncoding error:NULL];

        NSFileManager *files = [NSFileManager defaultManager];
        [files removeItemAtPath:path error:NULL];     // 削除に成功: memo.txt
        [files removeItemAtPath:path error:NULL];     // 削除に失敗: memo.txt
    }
    return 0;
}
```

クラスは、セレクターと実装の対応表を持っています。`method_exchangeImplementations` は、この表の 2 つの行の中身を実行中に取り替えます。既存のコードを読むときに出てくる「method swizzling」は、この操作のことです。

自分自身を呼び続けるように見える行が、元の処理を呼ぶ行です。入れ替えたあとは、`app_` の付いた名前が標準の実装を指しています。2 回入れ替えると元に戻るので、クラスごとに 1 度だけ呼ばれる `+load` で行います。

効果はアプリ全体に及び、同じメソッドをほかのライブラリも入れ替えているかもしれません。`class_getInstanceMethod` は親クラスまで探すため、継承しただけのメソッドを入れ替えると、親クラスとほかの子クラスの動きも変わります。計測やテスト、直せない不具合の回避に限り、自分のクラスはサブクラスでオーバーライドします。

### GCD のキューで並列と順番を使い分ける

> 重い処理は同時に進め、結果の書き込みは 1 つずつ行い、全部そろったら知らせる。

```objc
#import <Foundation/Foundation.h>
#import <dispatch/dispatch.h>

int main(void) {
    NSMutableDictionary<NSString *, NSNumber *> *sizes = [NSMutableDictionary dictionary];
    dispatch_queue_t work = dispatch_queue_create("app.work", DISPATCH_QUEUE_CONCURRENT);
    dispatch_queue_t store = dispatch_queue_create("app.store", DISPATCH_QUEUE_SERIAL);
    dispatch_group_t group = dispatch_group_create();
    NSDate *start = [NSDate date];

    for (NSString *page in @[@"home", @"search", @"settings", @"help"]) {
        dispatch_group_async(group, work, ^{
            [NSThread sleepForTimeInterval:0.2];              // 通信や変換の代わり
            NSNumber *size = @(page.length * 100);
            dispatch_sync(store, ^{ sizes[page] = size; });   // 書き込みは 1 つずつ
        });
    }
    dispatch_group_notify(group, dispatch_get_main_queue(), ^{
        NSLog(@"%lu 件、合計 %@", (unsigned long)sizes.count,
              [sizes.allValues valueForKeyPath:@"@sum.self"]);   // 値の合計
        NSLog(@"%.1f 秒", -start.timeIntervalSinceNow);
        exit(0);
    });
    NSLog(@"待たずに次へ進む");
    dispatch_main();                              // メインキューに届く処理を待ち続ける
}
// 待たずに次へ進む
// 4 件、合計 2200
// 0.2 秒（実行のたびに少し変わる）
```

GCD（Grand Central Dispatch）では、スレッドを作る代わりに、ブロックをキューに積みます。`CONCURRENT` のキューは同時に、`SERIAL` のキューは積まれた順に 1 つずつ動かします。`NSMutableDictionary` は複数のスレッドから同時に書き換えると壊れるため、触る処理を 1 本の直列キューに集めると、ロックの代わりになります。アプリの画面は、必ずメインキューで更新します。

`dispatch_sync` は、渡したブロックが終わるまで待ちます。今動いている直列キューに向けて呼ぶと、自分の終わりを自分で待つことになり、そこでプログラムが落ちます。

```objc
dispatch_sync(store, ^{
    dispatch_sync(store, ^{ NSLog(@"ここには来ない"); });
});
```

## 小さな実装例

### JSON をモデルに詰め替える

> 項目ごとの代入を書かずに、JSON からクラスのオブジェクトを組み立てる。

プロパティの宣言を実行時に読み取り、同じ名前の JSON の値を入れるプログラムです。入れ子のオブジェクトと URL も変換します。

```objc
#import <Foundation/Foundation.h>
#import <objc/runtime.h>

@interface Model : NSObject
+ (instancetype)fromJSON:(NSDictionary *)json;
@end

@implementation Model
+ (instancetype)fromJSON:(NSDictionary *)json {
    Model *model = [self new];
    unsigned int count = 0;
    objc_property_t *list = class_copyPropertyList(self, &count);
    for (unsigned int i = 0; i < count; i++) {
        NSString *name = @(property_getName(list[i]));
        id value = json[name];
        if (value == nil || value == [NSNull null]) continue;    // 初期値のまま
        [model setValue:[self convert:value for:list[i]] forKey:name];
    }
    free(list);                       // C の配列は ARC の対象外なので、自分で解放する
    return model;
}

+ (id)convert:(id)value for:(objc_property_t)property {
    // T@"NSURL",&,N,V_homepage のような文字列の先頭が、型を表す
    NSString *type = [@(property_getAttributes(property)) componentsSeparatedByString:@","][0];
    if (![type hasPrefix:@"T@\""]) return value;     // 数値と BOOL は KVC が直す
    Class cls = NSClassFromString([type substringWithRange:NSMakeRange(3, type.length - 4)]);
    if ([cls isSubclassOfClass:[Model class]]) return [cls fromJSON:value];
    if (cls == [NSURL class]) return [NSURL URLWithString:value];
    return value;
}
@end
```

使う側は、プロパティを宣言するだけです。同じ `main.m` に続けて書きます。

```objc
@interface Owner : Model
@property (nonatomic, copy) NSString *name;
@end
@implementation Owner
@end

@interface Repo : Model
@property (nonatomic, copy) NSString *title;
@property (nonatomic) NSInteger stars;
@property (nonatomic) BOOL archived;
@property (nonatomic, strong) NSURL *homepage;
@property (nonatomic, strong) Owner *owner;
@end
@implementation Repo
@end

int main(int argc, const char *argv[]) {
    @autoreleasepool {
        NSData *data = [NSData dataWithContentsOfFile:@(argv[1])];
        NSArray *rows = [NSJSONSerialization JSONObjectWithData:data options:0 error:NULL];
        for (NSDictionary *json in rows) {
            Repo *repo = [Repo fromJSON:json];
            NSLog(@"%@ ★%ld %@ %@ %@", repo.title, (long)repo.stars, repo.owner.name,
                  repo.homepage.host, repo.archived ? @"保管済み" : @"開発中");
        }
    }
    return 0;
}
```

`repos.json` を用意して、`./main repos.json` で実行します。

```json
[
  {"title": "hugo", "stars": 80000, "archived": false,
   "homepage": "https://gohugo.io/", "owner": {"name": "gohugoio"}},
  {"title": "old-tool", "stars": 12, "archived": true, "homepage": null, "license": "MIT"}
]
```

```text
hugo ★80000 gohugoio gohugo.io 開発中
old-tool ★12 (null) (null) 保管済み
```

クラス名、プロパティ名、型は実行時にも残っているので、`class_copyPropertyList` で一覧にできます。書き込みには、名前の文字列で代入する `setValue:forKey:` を使います。JSON にだけある `license` は無視され、`old-tool` にない `owner` は `nil` のままです。

オブジェクトの型は確かめていません。`"title": 123` という JSON だと、`NSString` のはずの `title` に `NSNumber` が入り、`length` を呼んだところで初めて例外になります。外から来る JSON には、`[value isKindOfClass:cls]` の検査を `convert:for:` に足します。

### 取り消しとやり直しのできる買い物メモ

> 変更のたびに逆の操作を記録し、`undo` と `redo` の両方をまかなう。

標準入力のコマンドで一覧を編集し、何段でも元に戻せるプログラムです。

```objc
#import <Foundation/Foundation.h>

@interface Notes : NSObject
- (void)run:(NSString *)line;
@end

@implementation Notes {
    NSMutableArray<NSString *> *_items;
    NSUndoManager *_undo;
}
- (instancetype)init {
    if ((self = [super init])) {
        _items = [NSMutableArray array];
        _undo = [NSUndoManager new];
        _undo.groupsByEvent = NO;             // 戻す単位の区切りを自分で決める
    }
    return self;
}
- (void)insert:(NSString *)text at:(NSUInteger)i {
    [[_undo prepareWithInvocationTarget:self] removeAt:i];         // 逆の操作を記録
    [_items insertObject:text atIndex:i];
}
- (void)removeAt:(NSUInteger)i {
    [[_undo prepareWithInvocationTarget:self] insert:_items[i] at:i];
    [_items removeObjectAtIndex:i];
}
```

続きは、コマンドを読み取る部分です。

```objc
- (void)run:(NSString *)line {
    NSArray<NSString *> *words = [line componentsSeparatedByString:@" "];
    if ([words[0] isEqualToString:@"undo"]) {
        [_undo undo];
    } else if ([words[0] isEqualToString:@"redo"]) {
        [_undo redo];
    } else {
        [_undo beginUndoGrouping];            // ここから end までを 1 回で戻す
        if ([words[0] isEqualToString:@"add"]) [self insert:words[1] at:_items.count];
        if ([words[0] isEqualToString:@"del"]) [self removeAt:words[1].integerValue];
        [_undo endUndoGrouping];
    }
    printf("%s → %s\n", line.UTF8String, [_items componentsJoinedByString:@"、"].UTF8String);
}
@end

int main(void) {
    @autoreleasepool {
        Notes *notes = [Notes new];
        char line[256];
        while (fgets(line, sizeof line, stdin)) {
            line[strcspn(line, "\n")] = '\0';
            [notes run:@(line)];
        }
    }
    return 0;
}
```

```sh
printf 'add 牛乳\nadd 卵\ndel 0\nundo\nundo\nredo\nredo\n' | ./main
```

```text
add 牛乳 → 牛乳
add 卵 → 牛乳、卵
del 0 → 卵
undo → 牛乳、卵
undo → 牛乳
redo → 牛乳、卵
redo → 卵
```

`prepareWithInvocationTarget:` が返すオブジェクトにメッセージを送っても、その場では何も起きません。送ったメッセージが引数ごと保存され、`undo` のときに `self` へ送られます。取り消しで動いた `insert:at:` もまた逆の操作を記録し、今度はやり直しの側に積まれるため、`redo` 用のコードは要りません。

変更の前の一覧をまるごと残す方法と違い、保存するのは操作 1 回分のメッセージだけです。そのかわり、`_items` を書き換える場所すべてで記録しないと、位置がずれて戻せなくなります。

## ライブラリと組み合わせる

### AppKit で部品とモデルを結び付ける

> スライダーを動かすとデータが変わり、表示も変わる画面を、つなぐコードを書かずに作る。

[Xcode](/entries/xcode/) に付いてくる macOS 用のフレームワークなので、追加の導入は要りません。ビルドは `-framework Foundation` を `-framework AppKit` に替えます。

```objc
#import <AppKit/AppKit.h>

@interface Order : NSObject
@property (nonatomic) NSInteger price, count;
@property (nonatomic, readonly) NSString *summary;
@end

@implementation Order
- (NSString *)summary {
    return [NSString stringWithFormat:@"%ld 円 × %ld 個 = %ld 円",
            (long)self.price, (long)self.count, (long)(self.price * self.count)];
}
+ (NSSet *)keyPathsForValuesAffectingSummary {
    return [NSSet setWithObjects:@"price", @"count", nil];
}
@end
```

```objc
int main(void) {
    @autoreleasepool {
        [NSApplication sharedApplication];
        [NSApp setActivationPolicy:NSApplicationActivationPolicyRegular];
        Order *order = [Order new];
        order.price = 300;
        order.count = 2;

        NSWindow *window = [[NSWindow alloc]
            initWithContentRect:NSMakeRect(200, 200, 320, 120)
                      styleMask:NSWindowStyleMaskTitled
                        backing:NSBackingStoreBuffered defer:NO];
        NSSlider *slider = [[NSSlider alloc] initWithFrame:NSMakeRect(20, 70, 280, 24)];
        slider.maxValue = 10;
        NSTextField *label = [[NSTextField alloc] initWithFrame:NSMakeRect(20, 30, 280, 24)];
        label.editable = NO;

        [slider bind:NSValueBinding toObject:order withKeyPath:@"count" options:nil];
        [label bind:NSValueBinding toObject:order withKeyPath:@"summary" options:nil];

        [window.contentView addSubview:slider];
        [window.contentView addSubview:label];
        [window makeKeyAndOrderFront:nil];
        [NSApp run];
    }
    return 0;
}
// 開いた直後 → 300 円 × 2 個 = 600 円
// つまみを 6 の位置まで動かす → 300 円 × 6 個 = 1800 円
```

ターミナルから起動した場合は、Ctrl+C で終了します。

`bind:toObject:withKeyPath:options:` は、部品の値とモデルのプロパティを両方向につなぎます（Cocoa バインディング）。つまみを動かすと `count` へ書き込まれ、`summary` を見張っている表示が読み直します。土台は、名前で読み書きする KVC と、変化を知らせる KVO です。そのため、モデルの側には `summary` が何から決まるかを書くだけで済みます。

バインディングを使わない場合は、`slider.target` と `slider.action` で呼び先のメソッドを決め、その中で `order.count` と `label.stringValue` を順に書き換えます。iOS の UIKit にはバインディングがなく、`addTarget:action:forControlEvents:` でこちらの形を書きます。キーパスの打ち間違いは、ここでも実行するまで分かりません。

### SQLite を C の関数のまま使う

> C のライブラリをヘッダーの読み込みだけで呼び、使いやすい形のクラスに包む。

[SQLite](/entries/sqlite/) は macOS と iOS に入っています。ビルドのときに `-lsqlite3` を付けます。

```objc
#import <Foundation/Foundation.h>
#import <sqlite3.h>

@interface Database : NSObject
@end

@implementation Database {
    sqlite3 *_db;                             // C の構造体へのポインタを、そのまま持てる
}
- (instancetype)initWithPath:(NSString *)path {
    if ((self = [super init])) sqlite3_open(path.UTF8String, &_db);
    return self;
}
- (void)dealloc { sqlite3_close(_db); }       // C の資源は ARC が片付けない

- (BOOL)run:(NSString *)sql with:(NSArray *)args each:(void (^)(NSDictionary *))each {
    sqlite3_stmt *st = NULL;
    if (sqlite3_prepare_v2(_db, sql.UTF8String, -1, &st, NULL) != SQLITE_OK) {
        NSLog(@"%s", sqlite3_errmsg(_db));
        return NO;
    }
    for (int i = 0; i < args.count; i++)
        sqlite3_bind_text(st, i + 1, [args[i] description].UTF8String, -1, SQLITE_TRANSIENT);
    while (sqlite3_step(st) == SQLITE_ROW) {
        NSMutableDictionary *row = [NSMutableDictionary dictionary];
        for (int c = 0; c < sqlite3_column_count(st); c++) {
            const char *text = (const char *)sqlite3_column_text(st, c);
            row[@(sqlite3_column_name(st, c))] = text ? @(text) : [NSNull null];
        }
        if (each) each(row);
    }
    return sqlite3_finalize(st) == SQLITE_OK;
}
@end
```

```objc
int main(void) {
    @autoreleasepool {
        Database *db = [[Database alloc] initWithPath:@":memory:"];
        [db run:@"CREATE TABLE notes (title TEXT, stars INTEGER)" with:nil each:nil];
        for (NSArray *n in @[@[@"買い物", @3], @[@"O'Reilly の本", @5], @[@"掃除", @1]]) {
            [db run:@"INSERT INTO notes VALUES (?, ?)" with:n each:nil];
        }
        [db run:@"SELECT title, stars FROM notes WHERE stars >= ? ORDER BY stars DESC"
           with:@[@3] each:^(NSDictionary *row) {
            NSLog(@"%@ %@", row[@"stars"], row[@"title"]);
        }];
        // 5 O'Reilly の本
        // 3 買い物
        [db run:@"SELECT * FROM memo" with:nil each:nil];   // no such table: memo
    }
    return 0;
}
```

Objective-C は C をそのまま含んでいるので、ほかの言語のような接続用のライブラリ（バインディング）を挟みません。C の側では、値の型ごとに関数を選び、ポインタの寿命と後片付けを自分で考えます。クラスに包むと、片付けを `dealloc` に、`char *` と `NSString` の変換を 1 か所に集められ、呼ぶ側は配列、辞書、ブロックだけで書けます。

`UTF8String` が返すポインタは、長く使える保証がありません。SQLite に写しを作らせる `SQLITE_TRANSIENT` の代わりに `SQLITE_STATIC` を渡すと、写しを取らずに同じ場所をあとから読むため、壊れた文字列が保存されることがあります。

### 完了ブロックを Swift の async で受ける

> 名前の付け方をそろえておき、既存の非同期メソッドを Swift から `await` で呼ぶ。

[Swift](/entries/swift/) と同じ Xcode プロジェクトに置くなら、追加の導入は要りません。Objective-C の側では、最後の引数を `completionHandler:` というブロックにします。

```objc
// TitleLoader.h
#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN
@interface TitleLoader : NSObject
- (void)loadTitleAtPath:(NSString *)path
      completionHandler:(void (^)(NSString *_Nullable title,
                                  NSError *_Nullable error))completionHandler;
@end
NS_ASSUME_NONNULL_END
```

```objc
// TitleLoader.m
#import "TitleLoader.h"

@implementation TitleLoader
- (void)loadTitleAtPath:(NSString *)path
      completionHandler:(void (^)(NSString *, NSError *))completionHandler {
    dispatch_queue_t queue = dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_DEFAULT, 0);
    dispatch_async(queue, ^{
        NSError *error = nil;
        NSData *data = [NSData dataWithContentsOfFile:path options:0 error:&error];
        if (data == nil) {
            completionHandler(nil, error);
            return;
        }
        NSString *text = [[NSString alloc] initWithData:data encoding:NSUTF8StringEncoding];
        NSString *first = [text componentsSeparatedByString:@"\n"].firstObject;
        completionHandler(first ?: @"", nil);       // どの道筋でも 1 回だけ呼ぶ
    });
}
@end
```

ブリッジングヘッダーで `TitleLoader.h` を読み込むと、Swift からは次のように呼べます。

```swift
func show() async {
    let loader = TitleLoader()
    do {
        let title = try await loader.loadTitle(atPath: "memo.md")   // String
        print(title)
    } catch {
        print(error.localizedDescription)
    }
}
```

戻り値が `void` で、最後の引数の名前が `completionHandler` や `completion` のブロックなら、Swift は同じメソッドを `async` としても取り込みます。ブロックの `NSError *` が `_Nullable` だと `throws` が付き、残りの引数が戻り値になります。Objective-C から呼ぶときは `[loader loadTitleAtPath:path completionHandler:^(NSString *title, NSError *error) { … }]` のままで、`error` を調べる `if` を呼ぶたびに書きます。

ブロックは、ちょうど 1 回呼ぶ約束です。早めに `return` する道で呼び忘れると、`await` の続きは動きません。`title` と `error` を両方 `nil` で呼ぶのも誤りです。エラーがなければ値がある、とみなして `String?` ではなく `String` にしているためです。

逆向きでは、Swift の `NSObject` のサブクラスに `@objc func perform(operation: String) async -> Int` と書くと、Objective-C から `performWithOperation:completionHandler:` として呼べます。読み込むのは、Xcode が作る `製品モジュール名-Swift.h` です。
