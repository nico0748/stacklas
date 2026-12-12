---
name:
  en: Django REST framework
aliases:
  - DRF
  - djangorestframework
  - rest_framework
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
icon: devicon:djangorest/djangorest-original.svg
summary:
  ja: DjangoでREST APIを作るための定番ツールキット。シリアライザー・ViewSet・ルーターでモデルからCRUD APIを短く書け、認証・権限・ページング・ブラウズ可能なAPI画面を標準で備える。
  en: Web APIs for Django, made easy.
useCases:
  - 既存の Django アプリのモデルから REST API を作りたいとき
  - ブラウザで API を試せる画面付きで開発したいとき
  - 認証・権限・ページングを標準機能で揃えたいとき
links:
  website: https://www.django-rest-framework.org/
  repo: https://github.com/encode/django-rest-framework
  docs: https://www.django-rest-framework.org/tutorial/quickstart/
sources:
  github: encode/django-rest-framework
  pypi: djangorestframework
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - django
  alternatives:
    - fastapi
---

### インストール

```sh
pip install djangorestframework
```

`settings.py`

```python
INSTALLED_APPS = [
    # ...
    "rest_framework",
]
```

### シリアライザー・ViewSet・ルーター

```python
from django.contrib.auth.models import User
from django.urls import include, path
from rest_framework import routers, serializers, viewsets


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email"]


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer


router = routers.DefaultRouter()
router.register(r"users", UserViewSet)

urlpatterns = [path("api/", include(router.urls))]
```
