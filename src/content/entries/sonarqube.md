---
name:
  en: SonarQube
aliases:
  - SonarQube Server
  - SonarQube Cloud
  - SonarCloud
  - SonarLint
  - SonarQube for IDE
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - freemium
  - self-hosted
  - saas
  - server
icon: devicon:sonarqube/sonarqube-original.svg
summary:
  ja: Sonar社のコード品質・セキュリティ解析プラットフォーム。多数の言語のバグ・脆弱性・コードスメルを継続的に検出し、品質ゲートでマージを止められる。無料のCommunity Build（LGPL-3.0）、有料のSonarQube Server、SaaSのSonarQube Cloud（旧SonarCloud）、IDE拡張（旧SonarLint）がある。
  en: Continuous inspection of code quality and security.
useCases:
  - 多言語のバグや脆弱性・コードスメルを継続的に検出したいとき
  - 品質ゲートで基準を満たさないコードのマージを止めたいとき
  - 自社サーバーでコード品質のダッシュボードを運用したいとき
links:
  website: https://www.sonarsource.com/products/sonarqube/
  repo: https://github.com/SonarSource/sonarqube
  docs: https://docs.sonarsource.com/sonarqube-server/
sources:
  github: SonarSource/sonarqube
  versionScheme: calver
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - java
relations:
  alternatives:
    - qodana
    - codacy
  pairs:
    - semgrep
---

### サーバーを起動（Community Build）

```sh
docker run -d --name sonarqube -p 9000:9000 sonarqube:community
```

### 解析を実行（SonarScanner）

```sh
docker run --rm \
  -e SONAR_HOST_URL="http://host.docker.internal:9000" \
  -e SONAR_TOKEN="$SONAR_TOKEN" \
  -v "$(pwd):/usr/src" \
  sonarsource/sonar-scanner-cli
```

### 設定（sonar-project.properties）

```properties
sonar.projectKey=my-app
sonar.sources=src
sonar.tests=tests
sonar.exclusions=**/generated/**
```
