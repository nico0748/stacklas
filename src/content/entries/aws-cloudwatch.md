---
name:
  en: Amazon CloudWatch
aliases:
  - CloudWatch
  - CloudWatch Logs
  - CloudWatch Logs Insights
  - amazon-cloudwatch-agent
category:
  main: observability
  sub: monitoring
tags:
  - saas
  - paid
  - cli
summary:
  ja: AWS のメトリクス・ログ・アラーム・ダッシュボードを担う監視サービス。EC2・Lambda・RDS など各サービスのメトリクスとログが自動で集まり、Logs Insights のクエリ、Application Signals（APM）、Synthetics、RUM も提供する。従量課金で、ログの取り込み量とカスタムメトリクス数がコストの中心。
  en: Observe and monitor resources and applications on AWS, on premises, and on other clouds.
useCases:
  - EC2 や Lambda のメトリクスとログを追加設定なしで確認したいとき
  - AWS リソースの異常をアラームで検知して通知したいとき
  - Logs Insights のクエリで Lambda のエラーログを調べたいとき
links:
  website: https://aws.amazon.com/cloudwatch/
  docs: https://docs.aws.amazon.com/cloudwatch/
license: Proprietary
platforms:
  - linux
  - windows
  - macos
  - web
relations:
  alternatives:
    - datadog
  pairs:
    - grafana
---

### ログを見る

```sh
aws logs tail /aws/lambda/my-function --follow --since 10m
```

Logs Insights のクエリを CLI から実行

```sh
aws logs start-query --log-group-name /aws/lambda/my-function \
  --start-time $(date -d '-1 hour' +%s) --end-time $(date +%s) \
  --query-string 'fields @timestamp, @message | filter @message like /ERROR/ | sort @timestamp desc | limit 20'
aws logs get-query-results --query-id <queryId>
```

### カスタムメトリクスとアラーム

```sh
aws cloudwatch put-metric-data --namespace MyApp --metric-name QueueDepth --value 42 --unit Count

aws cloudwatch put-metric-alarm --alarm-name high-cpu \
  --namespace AWS/EC2 --metric-name CPUUtilization \
  --dimensions Name=InstanceId,Value=i-0123456789abcdef0 \
  --statistic Average --period 300 --evaluation-periods 2 --threshold 80 \
  --comparison-operator GreaterThanThreshold \
  --alarm-actions arn:aws:sns:ap-northeast-1:123456789012:alerts
```

### CloudWatch エージェント

EC2 やオンプレからメモリ・ディスク使用率やログファイルを送る

```sh
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
  -a fetch-config -m ec2 -s -c file:/opt/aws/amazon-cloudwatch-agent/etc/config.json
```
