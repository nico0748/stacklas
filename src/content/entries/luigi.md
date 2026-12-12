---
name:
  en: Luigi
category:
  main: automation
  sub: orchestration
tags:
  - oss
  - library
  - cli
summary:
  ja: Spotify 製の、Python でバッチジョブのパイプラインを組むライブラリ。Task クラスに requires（依存）・output（成果物）・run を書くと依存関係を解決し、成果物が既にあるタスクは再実行しない冪等な実行を行う。中央スケジューラ（luigid）の UI で依存グラフを確認できる。スケジュール機能は持たず cron などと組み合わせる。Apache-2.0。新規採用は Airflow などが主流だが、今も保守され既存の利用は多い。
  en: Python module that helps you build complex pipelines of batch jobs.
useCases:
  - Pythonでバッチジョブの依存関係を書いて順に実行したいとき
  - 成果物が既にあるタスクを飛ばして再実行したいとき
  - 既存のLuigiパイプラインを保守・拡張するとき
links:
  repo: https://github.com/spotify/luigi
  docs: https://luigi.readthedocs.io/
sources:
  github: spotify/luigi
  pypi: luigi
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - python
  alternatives:
    - airflow
---

### タスクを定義する（pipeline.py）

```python
import luigi

class Extract(luigi.Task):
    date = luigi.DateParameter()

    def output(self):
        return luigi.LocalTarget(f"data/raw_{self.date}.csv")

    def run(self):
        with self.output().open("w") as f:
            f.write("id,amount\n1,100\n")

class Report(luigi.Task):
    date = luigi.DateParameter()

    def requires(self):
        return Extract(self.date)

    def output(self):
        return luigi.LocalTarget(f"data/report_{self.date}.txt")

    def run(self):
        with self.input().open() as src, self.output().open("w") as dst:
            dst.write(f"rows: {len(src.readlines()) - 1}\n")
```

### 実行

ローカルスケジューラで実行

```sh
python -m luigi --module pipeline Report --date 2026-12-01 --local-scheduler
```

中央スケジューラ（http://localhost:8082 で依存グラフを表示）を使う

```sh
luigid --port 8082
python -m luigi --module pipeline Report --date 2026-12-01
```
