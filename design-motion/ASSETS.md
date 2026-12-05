# Источники

Обновление рендеров, версия 14:
- `media/renders/<slug>/` — рендеры, предоставленные пользователем через Яндекс Диск. Названия и размеры сопоставлены с таблицей «Дома (1).xlsx», лист «КП расчеты»; порядок папок не используется как соответствие.
- Обновлены 25 моделей жилых домов и баня 5×6: 157 исходных ракурсов. Для каждого проекта подготовлены обложка до 1200 px, полные ракурсы до 1920 px и миниатюры до 320 px в WebP. Изображения не перерисовывались; пропорции сохранены.
- Галереи содержат по шесть ракурсов, «Фокус на пространство 9,5×10» — семь. Общие виды используются как обложки, детали — внутри галерей.
- По прямому указанию пользователя у «Фокус на комфорт 8×13 с боковой верандой» и «Фокус на имидж» оставлены прежние изображения. Баня 8×7 не добавлена: действующей карточки для неё нет.
- Исходные ZIP, полная таблица с финансовыми расчётами и ссылки загрузки не публикуются. Цены, комплектации, планы и реальные фотографии построенных домов не изменены. Общий SVG-логотип версии 13 сохранён.

Обновление рендеров и логотипа, версия 13:
- `../brand/focus-house-logo.svg` — вектор, предоставленный пользователем; файл сохранён без изменения геометрии и цветов. Общий для актуального сайта и презентации структуры.
- Шесть `media/uyut-10h10-*-v13.webp` — рендеры пользователя из архива «Галант», папка «12_Галант_10x10». Соответствие «Галант 10×10» → «Фокус на уют 10×10» проверено по таблице «Дома (1).xlsx», лист «КП расчеты», строка 13. Обложка — общий ракурс 01; в галерее также общий 02, два атмосферных, архитектура и сад.
- WebP получены из оригинальных PNG 1678×937. Планировки не заменялись. Полная таблица с финансовыми расчётами и исходный ZIP не публикуются.
- Рендеры других семейств ожидают доступного источника. Их прежние изображения пока сохранены, чтобы не подставлять визуализацию другого проекта.

Точечная карта версий 11–12:
- `media/dots-russia.svg`: собственная точечная генерация из Natural Earth 1:50m, public domain — https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_admin_0_countries.geojson
- `media/dots-moscow.svg` и `media/dots-sochi.svg`: собственная точечная генерация из GIS-Lab / OpenStreetMap через Click That Hood, историческая региональная геометрия 2013 года — https://github.com/codeforgermany/click_that_hood/blob/main/public/data/russia.geojson
- Метаданные источника: https://github.com/codeforgermany/click_that_hood/blob/main/public/data/russia.metadata.json
- Региональные данные и их адаптация: © OpenStreetMap contributors, ODbL — https://www.openstreetmap.org/copyright и https://opendatacommons.org/licenses/odbl/1-0/

Векторные точечные основы доступны в этом репозитории. Геометрия используется для схемы, не для актуальных административных или кадастровых сведений. Метки и графика референса не копировались. Данные домов в production-массиве пустые.

Карта версии 10: `media/geography-base.svg` — собственное SVG-представление физической географии на основе Natural Earth, public domain:
- Суша: https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson
- Реки: https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_rivers_lake_centerlines.geojson
- Условия Natural Earth: https://www.naturalearthdata.com/about/terms-of-use/

Исходный дизайн Blackwood не использовался как графический актив. Координаты региональных центров служат ориентирами, не координатами частных домов.

Рендеры, цены, комплектации и дополнительные работы: ранее собранный каталог focus-dom.ru. Требуют подтверждения перед запуском.

Фото и изображения:
- media/hero.webp: https://focus-grp.plweb.site/wp-content/uploads/2026/03/info-bg_desktop.webp
- media/built-comfort.webp: https://focus-grp.plweb.site/wp-content/uploads/2025/11/photo_2025-12-28_15-04-53-1024x577.webp
- media/built-space.webp: https://focus-grp.plweb.site/wp-content/uploads/2025/11/img-20250617-wa0095-1024x768.webp
- media/built-standard.webp: https://focus-grp.plweb.site/wp-content/uploads/2025/11/photo_2025-11-07_12-30-00-768x1024.webp
- media/frame.webp: https://focus-grp.plweb.site/wp-content/uploads/2025/10/obbvyazka-scaled.webp
- media/interior.webp: https://focus-grp.plweb.site/wp-content/uploads/2025/10/howcalc-middle-pc-1.webp
