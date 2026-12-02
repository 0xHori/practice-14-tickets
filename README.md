# Система регистрации обращений

Контрольная работа №4. Веб-приложение на React, Express и PostgreSQL.

В приложении можно создавать обращения, менять их статус, удалять с подтверждением, искать по названию и фильтровать по статусу. **Индивидуальный вариант 4** добавляет счётчик закрытых обращений в текущей выборке. Он обновляется вместе с результатами поиска и фильтрации.

## Запуск на Arch Linux

### 1. Установить зависимости проекта

Нужны Node.js, npm и PostgreSQL. Из корня репозитория:

```bash
npm --prefix server ci
npm --prefix client ci
```

### 2. Подготовить PostgreSQL

Если PostgreSQL установлен впервые и каталог `/var/lib/postgres/data` ещё пуст, один раз инициализируйте кластер:

```bash
sudo -u postgres initdb \
  -D /var/lib/postgres/data \
  --encoding=UTF8 \
  --locale=C.UTF-8 \
  --auth-local=peer \
  --auth-host=scram-sha-256
```

Запустите службу:

```bash
sudo systemctl start postgresql.service
```

Для новой учебной базы выполните из корня проекта:

```bash
sudo -u postgres createuser --pwprompt tip_app
sudo -u postgres createdb --owner=tip_app tip_tickets

psql -h 127.0.0.1 -U tip_app -d tip_tickets -W \
  --single-transaction -v ON_ERROR_STOP=1 \
  -f server/sql/001_schema.sql \
  -f server/sql/002_seed.sql
```

`001_schema.sql` создаёт таблицы и ограничения. `002_seed.sql` добавляет три категории и пять начальных обращений. Эти файлы применяются один раз при подготовке базы.

### 3. Настроить сервер

```bash
cp -n server/.env.example server/.env
```

Откройте `server/.env` и подставьте пароль роли `tip_app` вместо `YOUR_PASSWORD` в `DATABASE_URL`. Если пароль содержит специальные символы URL, закодируйте их. Файл `server/.env` игнорируется Git.

### 4. Открыть приложение

В первой вкладке терминала, из корня проекта:

```bash
npm --prefix server start
```

Во второй вкладке, также из корня:

```bash
npm --prefix client run dev
```

Откройте адрес из строки `Local` в выводе Vite, обычно `http://localhost:5173/`. Express слушает `127.0.0.1:3000`. Vite перенаправляет на него запросы `/api`.

## Проверки и сборка

```bash
npm --prefix server test
npm --prefix client run lint
npm --prefix client run build
```

Проверить API при запущенном сервере:

```bash
curl -i http://127.0.0.1:3000/api/health
curl -i http://127.0.0.1:3000/api/categories
curl -i -G http://127.0.0.1:3000/api/tickets \
  --data-urlencode 'q=НЕ РАБОТАЕТ' \
  --data-urlencode 'status=open'
```

На исходных данных последний запрос возвращает одно открытое обращение: «Не работает Wi-Fi в аудитории».

### Результаты испытаний

| Проверка | Фактический результат |
| --- | --- |
| Модульные тесты валидации | 6 из 6 прошли |
| HTTP-проверки | 11 из 11 прошли |
| Создание, смена статуса, удаление | `201`, `200`, `204` соответственно. У `204` пустое тело |
| Короткое название, неизвестная категория, статус `pending` | `400`. После отклонения `pending` прежний статус сохранился |
| Чтение удалённой записи и повторное удаление | `404` |
| Поиск без совпадений | `200`, пустой массив `items` |
| Недоступность PostgreSQL | `GET /api/tickets` вернул `503` и `{"error":"database_unavailable"}`. Отключение и повторное подключение проверены в браузере |
| ESLint и сборка клиента | Обе команды завершились успешно |

## Как сохраняется обращение

Форма React отправляет `POST /api/tickets` с названием и ID категории. Express проверяет данные и передаёт их в PostgreSQL параметрами SQL-запроса. База присваивает записи ID и устанавливает статус `open`. После ответа `201` React заново загружает список с активными фильтрами и пересчитывает счётчики.
