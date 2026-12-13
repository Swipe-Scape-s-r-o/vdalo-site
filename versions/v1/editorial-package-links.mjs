import {renderArticleMarkdown} from './article-markdown.mjs';
import {elements,hasClass,inner,textOf} from './content-revisions/html-fragments.mjs';

const placements = new Map([
  ["/tools/hotel-website-checklist/", [
    "Як користуватися чеклістом",
    "Якщо за результатами перевірки замовляєте доопрацювання, перенесіть спостереження й очікуваний результат у [шаблон технічного завдання на сайт готелю](/blog/tekhnichne-zavdannia-na-sait-hoteliu).",
  ]],
  ["/hotel-direct-booking", [
    "Як рецепція бачить бронювання",
    "Для сайту, який уже працює, перегляньте, [як встановити модуль бронювання](/blog/yak-vstanovyty-modul-broniuvannia-na-sait-hoteliu) й звірити контрольний запис.",
  ]],
  ["/hotel-online-payments", [
    "Що робити, якщо статус оплати відрізняється",
    "Порядок дій для рецепції та навчальний розрахунок за тарифом зібрали в посібнику про те, [як налаштувати передоплату і звіряти платежі](/blog/yak-pryimaty-peredoplatu-za-broniuvannia-hoteliu).",
  ]],
  ["/hotel-site-builder", [
    "Що перевірити на сайті перед публікацією",
    "Для нового проєкту скористайтеся [планом створення сайту готелю з бронюванням](/blog/yak-stvoryty-sait-hoteliu-z-broniuvanniam). Під час вибору виконавця зіставте [кошториси сайту на перший рік](/blog/vartist-stvorennia-saitu-hoteliu).",
  ]],
  ["/blog/hotel-website-conversion", [
    "Позначте події від пошуку до фактичного результату",
    "Якщо гість зупиняється ще до вибору дат, перевірте фото, місткість і видимість кнопки за [прикладами сторінок номера](/blog/yak-oformyty-storinku-nomera-hoteliu).",
  ]],
  ["/blog/pryami-bronyuvannya-ta-vidzhet-gotelyu", [
    "Телефон, месенджер і віджет в одному обліку",
    "Для трафіку з соцмереж перевірте, [як відстежувати бронювання з Instagram](/blog/broniuvannia-z-instagram-dlia-hoteliu) та звіряти джерело переходу з каналом оформлення.",
  ]],
  ["/hotel-erp", [
    "Що можна робити у VDALO",
    "Перевірте цей зв’язок на одному бронюванні з додатковою послугою та оплатою. Покроковий сценарій і критерії вибору зібрали в [посібнику про ERP для готелю](/blog/shcho-take-erp-dlya-gotelyu).",
  ]],
  ["/hotel-finance", [
    "Операції, фоліо та фінансові звіти",
    "Для рецепції підготували [регламент звірки фоліо перед виїздом](/blog/yak-zviryty-folio-gostia). У ньому є приклади передоплати, різних платників і спірної позиції.",
  ]],
  ["/hotel-hms", [
    "Що можна робити у VDALO",
    "Візьміть бронювання зі зміною номера та пізнім прибуттям. У [посібнику про шлях гостя в HMS](/blog/hms-shlyah-gostya-v-goteli) є приклад переходу від підтвердження до виїзду.",
  ]],
  ["/hotel-access-control", [
    "Відпрацюйте пізній заїзд до закриття рецепції",
    "Підготуйте чергового до ситуації, коли гість уже біля входу. У [регламенті збою самозаселення](/blog/samozaselennia-ne-spratsiuvav-dostup) є порядок дій та шаблони повідомлень.",
  ]],
  ["/hotel-front-desk", [
    "Передайте справу колезі",
    "Для першої перевірки візьміть найближчі заїзди, готовність номерів і відкриті питання щодо оплат. Скористайтеся [чеклістом приймання зміни на рецепції](/blog/yak-pryiniaty-zminu-na-retseptsii).",
  ]],
  ["/hotel-ai-assistant", [
    "Перевірте внутрішнього AI на відомому запиті",
    "Для контрольного пілота у вашому готелі підготуйте навчальні записи, контрольні відповіді та дві робочі ролі. Використайте [шаблон перевірки внутрішнього AI-помічника](/blog/yak-pereviryty-ai-pomichnyka-hoteliu).",
  ]],
  ["/solutions/apartments", [
    "Робота з двома будинками в одній групі",
    "Почніть із двох адрес і одного процесу між виїздом та заселенням. У [посібнику з керування апартаментами](/blog/keruvannia-apartamentamy-kilka-adres) є приклади структури календарів і назв.",
  ]],
  ["/hotel-multi-property", [
    "Налаштуйте права під роботу команди",
    "Зіставте робочі завдання й повноваження на кожній адресі. Для підготовки скористайтеся [зразком матриці ролей](/blog/matrytsia-rolei-apartamenty-kilka-adres).",
  ]],
  ["/hotel-housekeeping", [
    "Від виїзду до готовності номера",
    "Якщо одна команда працює за різними адресами, розрахуйте дорогу, приймання й запас часу. Подивіться [приклад графіка прибирання та заселення на двох адресах](/blog/prybyrannia-zaselennia-apartamentiv-dvi-adresy).",
  ]],
  ["/solutions/glamping", [
    "Дати й доступність",
    "У [посібнику з керування глемпінгом](/blog/broniuvannia-ta-keruvannia-glempinhom) є приклад спільного фонду для кількох пропозицій. На день заїздів підготуйте [чекліст приймання будиночків](/blog/pidhotovka-budynochkiv-do-zaizdiv-na-vykhidnykh). Для продажу конкретного житла через власний сайт скористайтеся [посібником про прямі бронювання котеджів і глемпінгу](/blog/priami-broniuvannia-kotedzhiv-i-hlempinhu).",
  ]],
  ["/integrations/airbnb", [
    "Зіставте оголошення з житлом",
    "Звірте ID оголошення, адресу, відповідність квартири й найближчі бронювання. Скористайтеся [чеклістом звірки Airbnb після підключення](/blog/airbnb-zvirka-ogoloshen-apartamentiv).",
  ]],
  ["/integrations/vrbo", [
    "Звірка одного будинку",
    "Візьміть одне оголошення й перевірте всі ночі, місткість та підсумкову пропозицію для гостя. Порядок дій зібрали в [інструкції з перевірки бронювання будинку на Vrbo](/blog/vrbo-perevirka-broniuvannia-tsiloho-budynku).",
  ]],
  ["/hotel-price-autopilot", [
    "Хто змінює ціну та коли діють межі",
    "Візьміть одну категорію, тариф і контрольну дату. У [посібнику з меж ціни автопілота](/blog/mezhy-tsiny-avtopilota-hoteliu) є сценарії перевірки нижньої та верхньої меж і ручного винятку.",
  ]],
  ["/cases/guest-services-glamping", [
    "Що можна перенести в роботу іншого об’єкта",
    "Для першого прогону візьміть один підтверджений заїзд і запит на чан, сауну або сніданок. Зіставте календар проживання, підтвердження послуги й доступний час команди. Дивіться [посібник з керування глемпінгом](/blog/broniuvannia-ta-keruvannia-glempinhom).",
  ]],
  ["/cases/direct-bookings-calendar", [
    "Як перевірити подібний маршрут",
    "Якщо житло є ще й на Airbnb, пройдіть окрему звірку ID оголошення, квартири й найближчих дат. Скористайтеся [інструкцією зі звірки Airbnb після підключення](/blog/airbnb-zvirka-ogoloshen-apartamentiv). Якщо сайт ще проєктується, пройдіть [повний план запуску сайту готелю з бронюванням](/blog/yak-stvoryty-sait-hoteliu-z-broniuvanniam).",
  ]],
  ["/cases/hotel-booking-reconciliation", [
    "Де залишається контроль людини",
    "Щоб відтворити звірку на рівні одного проживання, спочатку зіставте нарахування, оплату та її джерело. Для рецепції є [чекліст звірки фоліо перед виїздом](/blog/yak-zviryty-folio-gostia).",
  ]],
  ["/cases/night-self-checkin-germany", [
    "Як перевіряти невдалий заїзд",
    "Проведіть контрольний пізній заїзд після зміни номера або часу прибуття. Перевірте, чи гість отримує правильну інструкцію, а черговий знає про резервний доступ. Скористайтеся [регламентом збою самозаселення](/blog/samozaselennia-ne-spratsiuvav-dostup).",
  ]],
  ["/cases/hotel-data-migration", [
    "Як погодити приймання перенесених даних",
    "Після переходу перевірте, хто бачить кожен об’єкт і хто може змінювати записи в ньому. Для кількох адрес використайте [матрицю ролей і тестові сценарії доступу](/blog/matrytsia-rolei-apartamenty-kilka-adres).",
  ]],
  ["/cases/booking-widget-study-2118", [
    "Що варто змінити на сайті після такого перегляду",
    "Після перевірки видимого модуля бронювання пройдіть шлях від першого пошуку до підтвердження. Для власного сайту використайте [шаблон вимірювання конверсії](/blog/hotel-website-conversion).",
  ]],
  ["/blog/shcho-take-pms-dlya-gotelyu", [
    "Чим PMS відрізняється від Channel Manager, Booking Engine та CRM?",
    "Якщо потрібно пов’язати бронювання, операції кількох команд і фінансову звірку, перегляньте [посібник з ERP для готелю](/blog/shcho-take-erp-dlya-gotelyu).",
  ]],
  ["/blog/night-audit-hotel", [
    "Навчальний приклад трьох фоліо",
    "Для одного проживання використайте [чекліст звірки фоліо](/blog/yak-zviryty-folio-gostia), а для всієї зміни – розділи цієї інструкції.",
  ]],
  ["/blog/night-front-desk", [
    "Гість приїхав пізніше",
    "Якщо гість уже біля входу і доступ не працює, використайте [аварійний сценарій самозаселення](/blog/samozaselennia-ne-spratsiuvav-dostup).",
  ]],
  ["/blog/hotel-early-check-in-handoff", [
    "Приклад Орисі на двох змінах",
    "Коли є кілька одночасних заїздів, застосуйте [чекліст приймання зміни](/blog/yak-pryiniaty-zminu-na-retseptsii).",
  ]],
  ["/blog/hotel-morning-briefing", [
    "Що підготувати до початку наради",
    "Для відкритих задач між адміністраторами використайте [журнал передачі зміни](/blog/yak-pryiniaty-zminu-na-retseptsii).",
  ]],
  ["/blog/status-gotovnosti-nomera-housekeeping", [
    "Коротка картка приймання номера",
    "Якщо прибирання й заїзди відбуваються на двох адресах, складіть [графік із часом дороги й приймання](/blog/prybyrannia-zaselennia-apartamentiv-dvi-adresy).",
  ]],
  ["/blog/pms-booking-rizna-dostupnist", [
    "Що передати підтримці PMS або Channel Manager",
    "Збережіть параметри пошуку й джерело залишку в [шаблоні інциденту «Канал не продає»](/blog/kanal-ne-prodaie-shablon-intsydentu).",
  ]],
  ["/blog/channel-manager-perevirky-pered-sezonom", [
    "2. Звірте об’єкт і статус підключення",
    "Для першого приймання використайте [звірку Airbnb](/blog/airbnb-zvirka-ogoloshen-apartamentiv) або [перевірку Vrbo](/blog/vrbo-perevirka-broniuvannia-tsiloho-budynku) залежно від каналу.",
  ]],
  ["/blog/hotel-rate-plans", [
    "Базовий і похідні тарифи",
    "Для автоматичного режиму окремо визначте [нижню та верхню межі ціни](/blog/mezhy-tsiny-avtopilota-hoteliu).",
  ]],
  ["/blog/weekend-room-rate-by-date", [
    "Що має бачити гість після зміни",
    "Якщо на ці дати працює автопілот, перевірте [пріоритет режиму й межі ціни](/blog/mezhy-tsiny-avtopilota-hoteliu).",
  ]],
  ["/blog/hotel-season-preparation", [
    "Окремий чекліст для глемпінгу",
    "Для об’єкта з будиночками пройдіть [чекліст підготовки глемпінгу до вихідних](/blog/pidhotovka-budynochkiv-do-zaizdiv-na-vykhidnykh).",
  ]],
  ["/blog/shcho-avtomatyzuvaty-v-goteli-pershym", [
    "Як вибрати процес для першого пілота",
    "Для AI-пілота оцініть одну операційну задачу за [контрольними сценаріями для внутрішнього помічника](/blog/yak-pereviryty-ai-pomichnyka-hoteliu).",
  ]],
]);

export function applyEditorialPackageLinks(html, route) {
  const placement = placements.get(route);
  if (!placement) return html;

  const [title, copy] = placement;
  const nodes = elements(html);
  const heading = nodes.find(node => node.tag === 'h2' &&
    textOf(inner(html, node)).replaceAll("'", '’') === title);
  if (!heading) return html;

  // Section layouts vary between features, guides and cases. Keep each link
  // in the content section it explains, outside grid and list containers.
  let section = heading.parent;
  while (section && section.tag !== 'section' && section.tag !== 'article' && !hasClass(section, 'seo-content')) section = section.parent;
  if (!section) return html;
  const paragraph = renderArticleMarkdown(copy).html.replace('<p>', '<p class="editorial-package-link">');
  return html.slice(0, section.closeStart) + paragraph + html.slice(section.closeStart);
}
