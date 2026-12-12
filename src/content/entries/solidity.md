---
name:
  en: Solidity
aliases:
  - sol
  - solc
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:solidity/solidity-original.svg
summary:
  ja: Ethereum などの EVM 互換ブロックチェーン上で動くスマートコントラクトを書くための、静的型付けの言語。トークン（ERC-20）・NFT・DeFi などのコントラクト開発で事実上の標準になっており、Foundry や Hardhat、OpenZeppelin のライブラリと組み合わせて使う。2026年12月の 0.9.0 で、ABI coder v1 や古い EVM バージョンなど非推奨だった機能が削除された。
  en: A statically typed language for writing smart contracts on the Ethereum Virtual Machine.
useCases:
  - Ethereumなどでトークン（ERC-20）やNFTのコントラクトを作りたいとき
  - DeFiのような金融サービスをブロックチェーン上で書きたいとき
  - EVM互換チェーンにスマートコントラクトをデプロイしたいとき
links:
  website: https://soliditylang.org/
  repo: https://github.com/argotorg/solidity
  docs: https://docs.soliditylang.org/
sources:
  github: argotorg/solidity
  npm: solc
  versionFrom: github
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - solidity
relations:
  pairs:
    - typescript
    - nodejs
---

### solc でコンパイル

バージョン確認と、ABI・バイトコードの出力

```sh
solc --version
solc --abi --bin --optimize -o build/ contracts/Token.sol
```

npm 版（solc-js）を使う場合

```sh
npx solc --abi --bin -o build/ contracts/Token.sol
```

### Foundry（forge / cast / anvil）

プロジェクト作成・ビルド・テスト

```sh
forge init my-contract && cd my-contract
forge build
forge test -vvv          # 失敗時のトレースを詳しく表示
forge test --gas-report  # 関数ごとのガス消費
```

ライブラリの追加とローカルノード

```sh
forge install OpenZeppelin/openzeppelin-contracts
anvil                    # ローカルの EVM ノードを起動
```

秘密鍵はキーストアに入れ、スクリプトでデプロイ

```sh
cast wallet import deployer --interactive
forge script script/Deploy.s.sol --rpc-url "$RPC_URL" --account deployer --broadcast
cast call "$TOKEN" "balanceOf(address)(uint256)" "$ADDR" --rpc-url "$RPC_URL"
```

### Hardhat

```sh
npx hardhat --init       # 対話形式でプロジェクトを作る（Hardhat 3）
npx hardhat compile
npx hardhat test         # Solidity と TypeScript のテストを実行
```
