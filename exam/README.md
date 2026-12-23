# Сешат: экзамен

Telegram Mini App для подготовки к экзаменам по ВиВ. 5 курсов, 180 вопросов. Статический сайт без сборщика и сервера.

- `content/*.txt`: вопросы, планы ответов, задания. `content/sources.json`: источники.
- `tools/build.py`: проверяет содержание и собирает `js/data.js`. Запуск: `python3 tools/build.py`.
- `js/app.js` экраны, `js/store.js` прогресс, `js/sims.js` расчётные модели, `js/figures.js` схемы.

Прогресс хранится в CloudStorage Telegram, вне Telegram в браузере. Номера вопросов менять нельзя: по ним записан прогресс.

## Подключение

1. Разместить `index.html`, `css`, `js`, `fonts`, `assets` по публичному адресу HTTPS.
2. В @BotFather: `/newbot`, затем `/newapp`, выбрать бота и указать адрес.
3. Для кнопки в чате: `/mybots`, бот, Bot Settings, Menu Button.
