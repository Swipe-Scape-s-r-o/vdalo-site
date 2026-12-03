import {assetUrl} from './assets.mjs';
import {escapeHtml as escape} from './content-revisions/html-fragments.mjs';

export const pmsScreens = {
 calendar: ['vdalo-pms-calendar.jpg',1119,659,'Планер VDALO з датами, вільними номерами та смугами бронювань','Робочий планер VDALO. На знімку дані демоготелю.'],
 bookings: ['vdalo-pms-bookings.jpg',1119,659,'Список бронювань VDALO з датами заїзду й виїзду, джерелом та станом оплати','Список бронювань у PMS. На знімку дані демоготелю.'],
 arrivalChecks: ['vdalo-pms-arrival-checks.jpg',1077,397,'Список заїздів VDALO з позначками про незавершену оплату й реєстрацію','Перевірка заїзду в PMS. На фрагменті дані демоготелю.'],
 bookingPayments: ['vdalo-pms-booking-payments.jpg',524,266,'Стовпці статусу бронювання, джерела, оплати й суми в PMS VDALO','Фрагмент списку бронювань демоготелю зі станами оплат.'],
 setup: ['vdalo-pms-setup-checklist.jpg',1050,514,'Список налаштування готелю у VDALO з кроками для номерів, тарифів, бронювання й гостьової сторінки','Список першого налаштування в кабінеті демоготелю.'],
 assistant: ['vdalo-pms-assistant-panel.jpg',399,400,'Внутрішній асистент VDALO з підказками для заїзду, нового бронювання й зміни ціни','Панель внутрішнього асистента в кабінеті демоготелю.'],
 housekeeping: ['vdalo-pms-housekeeping.jpg',1119,659,'Борд номерів VDALO зі статусами прибирання й позначками заїзду','Борд номерів у PMS. На знімку дані демоготелю.'],
 widget: ['vdalo-pms-widget-rooms-with-photos.png',454,976,'Картки номерів у віджеті VDALO з датами, цінами та фотографіями','Віджет VDALO з даними демоготелю. Фото номерів ілюстративні.'],
 sources: ['vdalo-pms-channel-sources-icons.png',1194,458,'Джерела бронювань у PMS VDALO, зокрема прямі бронювання та Booking.com','Джерела бронювань у PMS. Комісія для демоготелю, піктограми адаптовані для сайту.'],
 revenueDateGrid: ['vdalo-pms-revenue-date-grid.webp',1192,451,
  'Ціни на 3–5 грудня в календарі тарифів VDALO',
  'Тариф FLEX «Гнучкий» для категорії «Стандарт» у демоготелі. Ціна за ніч 4 грудня становить 1 980 грн, 5 грудня – 2 160 грн.',
  {detail: ['vdalo-pms-revenue-date-grid-detail.webp',512,131]}],
 guestHistory: ['vdalo-pms-guest-history.webp',739,222,
  'Два рядки історії бронювань у картці гостя VDALO',
  'У демоготелі видно два підтверджені бронювання на 13–16 грудня для номерів 201 і 101.'],
 guestArrival: ['vdalo-pms-guest-page-arrival-services.webp',768,1664,
  'Гостьова сторінка VDALO на телефоні з часом заїзду й картками «Сніданок» та «Паркування»',
  'У мобільному перегляді демоготелю гість бачить час заїзду, послуги й кнопку зв’язку. Фото сніданку та паркування ілюстративні.',
  {phone: true}],
 guestPageEditor: ['vdalo-pms-guest-page-editor.webp',1113,508,
  'Блок «Приїзд» у редакторі VDALO з полями часу заїзду, маршруту та паркування',
  'У редакторі демоготелю видно, які дані надходять із профілю об’єкта, і текст інструкції з паркування. Повний кадр також показує гостьовий перегляд до оплати.',
  {detail: ['vdalo-pms-guest-page-editor-detail.webp',527,389]}],
 bookingFolio: ['vdalo-pms-booking-folio.webp',824,520,
  'Підсумок фоліо у VDALO з нарахуваннями, оплатою й залишком',
  'У демобронюванні нараховано 5 300 грн, оплачено 1 980 грн, залишок становить 3 320 грн. У повному кадрі видно рядки проживання, туристичного збору й сніданків.',
  {detail: ['vdalo-pms-booking-folio-detail.webp',792,125]}],
 bookingComReservation: ['vdalo-pms-booking-com-reservation.webp',574,136,
  'Підтверджене бронювання з Booking.com у VDALO для номера категорії «Люкс»',
  'У картці бронювання демоготелю видно джерело Booking.com, номер 304, дати 3–5 грудня й статус «Підтверджено».']
};

export function productFigure(filename, width, height, alt, caption, {detail,phone} = {}) {
 const src=escape(assetUrl(filename));
 const img=`<img src="${src}" width="${width}" height="${height}" loading="lazy" decoding="async" alt="${escape(alt)}">`;
 const visual=detail
  ? `<picture><source media="(max-width: 700px)" srcset="/v1${escape(assetUrl(detail[0]))}" width="${detail[1]}" height="${detail[2]}">${img}</picture>`
  : img;
 return `<figure class="product-evidence${phone?' product-evidence--phone':''}">
  ${visual}
  <figcaption><span>${escape(caption)}</span><a href="${src}" aria-label="Відкрити повний розмір. ${escape(alt)}">Відкрити повний розмір</a></figcaption>
 </figure>`;
}
