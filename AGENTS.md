# AGENTS.md — pelzdesign.ru

Это статический сайт-визитка без сборки. Для работы с новогодним промо сначала прочитайте `PROMO.md` и `AGENTS.md` в репозитории `eventflow-certificates`.

## Ветка

- рабочая ветка: `ny-block`
- `main` — боевой сайт `pelzdesign.ru`; **не пушить в `main`** без отдельного решения.
- баннер этапа 1 уже встроен в `index.html` после hero; `promo.html` — отдельное превью.

## Что важно

- `index.html` — основной баннер после hero; `promo.html` — отдельное превью.
- `promo.css` — только стили этого блока; не менять общий `styles.css` без необходимости.
- `promo.html` использует общий `styles.css`, `app.js`, шрифты и логотипы.
- фото: `images/ny-santa.webp` (портрет с прозрачным фоном).
- `ny-bar` в `index.html` — баннер этапа 1; не добавлять в него сертификат и подарок.

## Дизайн-правила

- Этап 1: **«Сайт за полцены» → «для себя»**.
- Не использовать «Подари», «в подарок», «сертификат» в промо первого этапа.
- CTA открывает окно мессенджеров VK / Telegram / MAX.
- 100% предоплата.
- Цена у кнопки не нужна.
- Фото большое: верх выше заголовка, низ уходит под ленту, не висит в воздухе.
- Тонкая полоса загрузки — только в превью сертификата, не в баннере.
- Не добавлять столы, свечи, мятый бархат, дугу и сгенерированные сцены.

## Как посмотреть

```bash
cd site
python -m http.server 4176
```

Открыть `http://127.0.0.1:4176/promo.html`.

## Проверки

- desktop 1440;
- mobile 390;
- текст читается без увеличения;
- фото не обрезано по нижнему краю в воздухе;
- сертификат не перекрывает лицо;
- CTA открывает окно VK / Telegram / MAX.

## Связанные документы

В `eventflow-certificates`:

- `AGENTS.md`;
- `docs/products/new-year-site/README.md`;
- `docs/products/new-year-site/storyboard.md`;
- `docs/products/new-year-site/content.md`.

Ссылки на GitHub:

- https://github.com/pelzdesign/eventflow-certificates/tree/feat/new-year-site-certificate-prototype
- https://github.com/pelzdesign/pelzdesign/tree/ny-block
