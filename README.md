# Ёлочная лавка

Учебный интернет-магазин новогодних игрушек и декора: каталог с поиском, фильтрами и сортировкой, карточка товара, корзина с расчётом доставки и форма заказа, тёмная и светлая тема, адаптация под телефон.

**Стек:** React 19 · Vite · TypeScript · React Router · Cloudflare Workers (статические файлы)

## Запуск

```bash
npm install
npm run dev      # локально: http://localhost:5173
npm run build    # сборка в dist/
```

## Автодеплой (CI/CD)

Каждый `git push` в ветку `main` собирает и публикует сайт на Cloudflare:

1. GitHub хранит код.
2. Cloudflare Workers Builds следит за репозиторием и запускает `npx wrangler deploy`. Перед публикацией Wrangler сам выполняет `npm run build` (см. `build.command` в `wrangler.jsonc`), поэтому поле Build command в панели можно оставить пустым.
3. Настройки хостинга лежат в [`wrangler.jsonc`](wrangler.jsonc): раздаётся папка `dist`, а любые неизвестные адреса отдают `index.html` (нужно для маршрутов React Router).

Настройка в панели Cloudflare: **Workers & Pages → Create → Import a repository** → выбрать этот репозиторий. Deploy command: `npx wrangler deploy`.

## Фотографии

Все фото опубликованы авторами под свободными лицензиями. Список авторов и лицензий есть на странице `/credits` сайта (источник: `src/data/credits.ts`).
