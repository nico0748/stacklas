---
name:
  en: ansible-lint
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:ansible/ansible-original.svg
summary:
  ja: AnsibleのPlaybook・ロール・コレクションを検査する公式Linter。非推奨モジュールや冪等性を損なう書き方などを検出し、プロファイル（min〜production）で厳しさを段階的に上げられる。GPL-3.0ライセンス。
  en: Checks playbooks for practices and behavior that could potentially be improved.
useCases:
  - Ansible の Playbook の非推奨な書き方を検出したいとき
  - チームの Ansible コードの品質基準を段階的に上げたいとき
  - CI で Playbook やロールを自動検査したいとき
links:
  website: https://docs.ansible.com/projects/lint/
  repo: https://github.com/ansible/ansible-lint
sources:
  github: ansible/ansible-lint
  pypi: ansible-lint
  versionScheme: calver
platforms:
  - linux
  - macos
languages:
  - python
  - yaml
relations:
  depends:
    - ansible
  pairs:
    - yamllint
---

### よく使うコマンド

インストール

```sh
pip install ansible-lint
```

カレントディレクトリ以下を検査

```sh
ansible-lint
```

自動修正

```sh
ansible-lint --fix
```

### 設定（.ansible-lint）

```yaml
profile: production
exclude_paths:
  - .cache/
skip_list:
  - yaml[line-length]
```

### 個別に抑制

```yaml
- name: Run script
  ansible.builtin.command: ./setup.sh  # noqa: no-changed-when
```
