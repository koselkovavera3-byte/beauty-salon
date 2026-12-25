# ÉLAN — Beauty House

Адаптивный премиальный сайт салона красоты на HTML, CSS и JavaScript.

## Запуск
Статический проект: подключите репозиторий к Vercel. Build command не нужен, output directory — корень репозитория.

## Перед публикацией
1. Заменить демонстрационное название, адрес, телефон, email и соцсети на реальные.
2. Заменить демонстрационные профили мастеров и отзывы реальными.
3. Подключить реальную CRM/систему бронирования. Текущая форма проверяет телефон, запрещает дату в прошлом, требует согласия и подготавливает сообщение в Telegram Share; она не сохраняет заявку на сервере и не подтверждает слот автоматически.
4. Проверить права на изображения и при необходимости заменить их собственными или лицензированными.
5. Заполнить шаблон privacy.html реквизитами оператора, сроками хранения и контактами; проверить документ юридически. На форме добавлено обязательное согласие со ссылкой на политику.

## Стек
HTML5 · CSS3 · Vanilla JavaScript · Google Fonts · Unsplash image URLs


## Конверсионные улучшения
- Добавлены сценарий визита в 4 шага, FAQ и мобильная закреплённая кнопка записи.
- В форму добавлены желаемые дата и время.
- Добавлена базовая Schema.org разметка BeautySalon (адрес пока общий и требует уточнения).
- Цены не выдумывались: администратор должен сообщить точную стоимость до подтверждения записи.

## Конкурентный разбор (Москва, открытые сайты)

Срез по публичным сайтам, проверен 25.12.2026:

- **MAHASH** — сильная связка spa-атмосферы и коммерческой конкретики: отдельные направления, стартовые цены, длительность популярных программ, бренды косметики, акции и онлайн-запись с видимыми слотами. Вывод для ÉLAN: добавить подтверждённый прайс, длительность процедур, популярные комплексы и реальный календарь записи. Источник: https://mahash.ru/
- **Персона Премиум** — делает акцент на конкретных специалистах, должностях, специальных предложениях и возможности записаться. Вывод: профили мастеров должны содержать реальные квалификации, специализацию и работы, а акции — иметь понятные условия и срок. Источник: https://personapremium.ru/
- **La Sante** — структурирует широкий спектр услуг с отдельными прайсами и точками онлайн-записи, а также выделяет VIP-формат. Вывод: не прятать услуги в общий список; дать человеку быстро перейти от категории к прайсу и записи, отдельно показать премиальные/приватные форматы, если салон их действительно оказывает. Источник: https://www.la-sante.ru/

### Позиционирование ÉLAN и возможности усиления
Текущий сайт делает ставку на спокойную editorial luxury-подачу и понятный путь заявки. Чтобы конкурировать не только визуально, нужны доказательства: реальные мастера и квалификации, фотографии работ и интерьера, проверенные отзывы, адрес/часы, прозрачные цены и длительность, а также онлайн-слоты с мгновенным подтверждением. Нельзя публиковать вымышленные цифры, отзывы, бренды или квалификации.

### Что уже сделано / что остаётся
- Сделано: адаптивная главная, направления услуг, демонстрационные карточки команды, отзывы-заглушки, FAQ, сценарий визита, форма первичной заявки.
- Частично: форма передаёт текст заявки через Telegram Share, но не бронирует время и не сохраняет контакт в CRM.
- Не сделано: реальный календарь, CRM/backend, платежи, юридические страницы, реальные цены/адрес/контакты, фотоматериалы салона.


## Live booking (Tula)

The booking form is connected to the dedicated Supabase project `beauty-salon` (EU West) through the `salon-booking` Edge Function.

- Salon timezone: `Europe/Moscow`.
- Availability is calculated from active services, staff-service assignments, weekly working hours, time off, and pending/confirmed bookings.
- Booking requests are created with status `pending`; the salon must confirm them separately.
- Customer booking records are not publicly readable. The public website uses the Edge Function; the database service key is never included in the website.
- The booking calendar remains empty until real services, staff, staff-service assignments, and working hours are entered in Supabase.
- Configure `salon_settings` only with verified salon policy. Current defaults: 2-hour notice and 60-day booking horizon.
- Do not publish demo staff, prices, opening hours, or testimonials as real business facts.

Before launch, add the salon's real service catalogue and staff schedules, test successful and conflicting booking attempts, configure admin notifications/confirmation, and complete legal owner/contact details in `privacy.html`.
