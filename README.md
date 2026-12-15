<p align="center"><img src="static/img/mark.svg" width="76" alt=""></p>
<h1 align="center">eShop</h1>
<p align="center">Магазин электроники</p>
<p align="center">
  <img alt="Python" src="https://img.shields.io/badge/Python-3.12-345781?style=flat-square">
  <img alt="Django" src="https://img.shields.io/badge/Django-5.2-146347?style=flat-square">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-16-345781?style=flat-square">
</p>
<p align="center"><a href="#start">Запуск</a> · <a href="docs/guide.md">Инструкция</a> · <a href="docs/architecture.md">Схемы</a> · <a href="docs/reference.md">Справочник</a></p>

![eShop на компьютере](docs/screenshots/desktop.png)

## Возможности

- Каталог и фильтры
- Корзина и оформление заказа
- Кабинет и история покупок

<details>
<summary>Другие экраны · мобильный вид и каталог</summary>

<img src="docs/screenshots/mobile.png" width="22%" alt="Мобильный вид">
<img src="docs/screenshots/second.png" width="74%" alt="Каталог">

</details>

<a id="start"></a>
## Локальный запуск

Понадобятся Git, Docker и Compose v2. Выполняйте команды в корне проекта на изолированной машине.

1. Скопируйте `.env.example` в `.env`, если файла ещё нет.
2. Задайте уникальные значения `SECRET_KEY` и `POSTGRES_PASSWORD`. Для каждого отдельно можно выполнить `openssl rand -hex 32`. Если указан `DATABASE_URL`, сверьте пароль с настройкой PostgreSQL.
3. Прочитайте [настройки первого входа](docs/guide.md) и запустите сервисы.

```sh
docker compose config --quiet
docker compose up -d --build
docker compose ps
```

Откройте [приложение](http://localhost:8000/). Для создания отдельного администратора выполните `docker compose exec web python manage.py createsuperuser`.

## Проверка

```sh
docker compose exec web python manage.py check
docker compose exec web python manage.py test
```

## Документация

[Сценарии и эксплуатация](docs/guide.md) · [Архитектура и данные](docs/architecture.md) · [Маршруты и поля моделей](docs/reference.md) · [Размещение](docs/DEPLOYMENT.md)
