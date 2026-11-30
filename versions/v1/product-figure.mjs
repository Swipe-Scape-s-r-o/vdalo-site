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
 sources: ['vdalo-pms-channel-sources-icons.png',1194,458,'Джерела бронювань у PMS VDALO, зокрема прямі бронювання та Booking.com','Джерела бронювань у PMS. Комісія для демоготелю, піктограми адаптовані для сайту.']
};

export function productFigure(filename, width, height, alt, caption) {
 const src=escape(assetUrl(filename));
 return `<figure class="product-evidence">
  <img src="${src}" width="${width}" height="${height}" loading="lazy" decoding="async" alt="${escape(alt)}">
  <figcaption><span>${escape(caption)}</span><a href="${src}" aria-label="Відкрити повний розмір. ${escape(alt)}">Відкрити повний розмір</a></figcaption>
 </figure>`;
}
