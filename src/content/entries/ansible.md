---
name:
  en: Ansible
category:
  main: infra
  sub: iac
tags:
  - oss
  - cli
icon: devicon:ansible/ansible-original.svg
summary:
  ja: エージェントレスの構成管理・自動化ツール。SSHでサーバーに接続し、YAMLのPlaybookで設定を冪等に適用する。
  en: Agentless automation and configuration management.
useCases:
  - 複数のサーバーにエージェントを入れずに同じ設定を適用したいとき
  - サーバーの構築手順をYAMLでコード化して再利用したいとき
  - クラウドのリソース作成後にOS内部の設定を自動化したいとき
links:
  website: https://www.ansible.com/
  repo: https://github.com/ansible/ansible
  docs: https://docs.ansible.com/
sources:
  github: ansible/ansible
  pypi: ansible-core
platforms:
  - linux
  - macos
languages:
  - python
  - yaml
relations:
  alternatives:
    - terraform
---

### よく使うコマンド

疎通確認

```sh
ansible all -i inventory.ini -m ping
```

Playbook 実行（ドライラン）

```sh
ansible-playbook -i inventory.ini site.yml --check --diff
```

Vault で暗号化

```sh
ansible-vault encrypt secrets.yml
```
