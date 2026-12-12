---
name:
  en: Azure Key Vault
aliases:
  - az keyvault
category:
  main: security
  sub: secret-vault
tags:
  - saas
  - paid
  - cli
icon: devicon:azure/azure-original.svg
summary:
  ja: Microsoft Azure のシークレット・暗号鍵・証明書の管理サービス。Microsoft Entra ID（RBAC）でアクセス制御し、HSM で保護された鍵やマネージド ID 経由のアクセスに対応する。操作数に応じた従量課金。
  en: Safeguard cryptographic keys and other secrets used by cloud apps and services.
useCases:
  - Azure 上のアプリのシークレットや証明書を一元管理したいとき
  - マネージド ID でキーを使わずに Key Vault にアクセスしたいとき
  - HSM で保護された暗号鍵を使う必要があるとき
links:
  website: https://azure.microsoft.com/products/key-vault
  docs: https://learn.microsoft.com/azure/key-vault/
license: Proprietary
platforms:
  - web
  - linux
  - macos
  - windows
relations:
  alternatives:
    - aws-secrets-manager
    - google-secret-manager
security:
  caution: false
---

### Key Vault の作成（Azure CLI）

```sh
az keyvault create --name my-kv --resource-group my-rg --location japaneast
```

### シークレットの保存と取得

```sh
az keyvault secret set --vault-name my-kv --name DbPassword --value 's3cr3t'
az keyvault secret show --vault-name my-kv --name DbPassword --query value -o tsv
```

一覧

```sh
az keyvault secret list --vault-name my-kv -o table
```

### アプリから読む（Python）

```python
from azure.identity import DefaultAzureCredential
from azure.keyvault.secrets import SecretClient

client = SecretClient("https://my-kv.vault.azure.net/", DefaultAzureCredential())
print(client.get_secret("DbPassword").value)
```
