import {readFileSync} from 'node:fs';

const topics = {
  'booking-pms': 'Бронювання, PMS і канали',
  'hotel-operations': 'Рецепція та операції готелю',
  automation: 'Автоматизація роботи готелю',
};

const articles = [
  ["shcho-take-erp-dlya-gotelyu", "Що таке ERP для готелю і коли її варто підключати до PMS", "Що таке ERP для готелю і чим вона відрізняється від PMS", "Як ERP пов’язує роботу рецепції, послуги, оплати й кілька об’єктів. Приклад готельного процесу та 7 перевірок перед впровадженням.", "hotel-erp-guide-vdalo.webp", "Соломія й Богдан звіряють робочі записи й витрати за столом.", "booking-pms", true, "oleh-stepeniev"],
  ["yak-zviryty-folio-gostia", "Як звірити фоліо гостя перед виїздом із готелю", "Як звірити фоліо гостя перед виїздом із готелю", "Що перевірити у фоліо перед виїздом гостя. Приклади передоплати, різних платників, спірних нарахувань і шаблон для передачі зміни.", "guest-folio-checkout-vdalo.webp", "Данило й Орися звіряють рахунок біля стійки.", "hotel-operations", false, "oleh-stepeniev"],
  ["hms-shlyah-gostya-v-goteli", "Що таке HMS для готелю та як побудувати шлях гостя від бронювання до виїзду", "HMS для готелю та шлях гостя від бронювання до виїзду", "Що таке HMS для готелю та як організувати шлях гостя. Підтвердження, підготовка номера, заселення, послуги, виїзд і приклад для команди.", "hotel-hms-guest-journey-vdalo.webp", "Орися уточнює з Данилом деталі заїзду біля стійки.", "hotel-operations", true, "oleh-stepeniev"],
  ["samozaselennia-ne-spratsiuvav-dostup", "Що робити, якщо гість приїхав пізно й самозаселення не спрацювало", "Самозаселення в готелі, якщо код або ключ не працює", "Що робити черговому, якщо гість приїхав пізно й не може зайти. Перевірка бронювання, резервний доступ, шаблони повідомлень і журнал збою.", "hotel-self-check-in-access-failure-vdalo.webp", "Данило телефонує від входу до готелю ввечері.", "hotel-operations", false, "oleh-stepeniev"],
  ["keruvannia-apartamentamy-kilka-adres", "Як організувати керування апартаментами за кількома адресами", "Як керувати апартаментами за кількома адресами", "Як вести апартаменти за кількома адресами. Налаштуйте об’єкти, календарі, ролі, канали бронювання, прибирання та інструкції для гостей.", "multi-address-apartments-management-vdalo.webp", "Орися звіряє записи про заїзди за ноутбуком.", "hotel-operations", true, "oleh-stepeniev"],
  ["prybyrannia-zaselennia-apartamentiv-dvi-adresy", "Як організувати прибирання й заселення на двох адресах в один день", "Прибирання й заселення апартаментів на двох адресах", "Як скласти графік прибирання й заселення на двох адресах в один день. Приклад із часом дороги, резервом, затримкою виїзду та шаблоном зміни.", "apartment-turnover-natalia.webp", "Покоївка Наталя звіряє список підготовки апартаментів поруч із чистими рушниками", "hotel-operations", false, "oleh-stepeniev", 1536, 1024],
  ["broniuvannia-ta-keruvannia-glempinhom", "Як організувати бронювання й керування глемпінгом або котеджним комплексом", "Як організувати бронювання та керування глемпінгом", "Як вести бронювання глемпінгу й котеджів. Налаштуйте календар, тарифи, канали продажу, додаткові послуги та підготовку до заїздів.", "glamping-booking-management-vdalo.webp", "Орися звіряє дати заїздів у глемпінг за календарем VDALO PMS.", "hotel-operations", true, "oleh-stepeniev"],
  ["pidhotovka-budynochkiv-do-zaizdiv-na-vykhidnykh", "Як підготувати будиночки глемпінгу до заїздів на вихідних", "Як підготувати будиночки глемпінгу до заїздів на вихідних", "Чекліст підготовки будиночків глемпінгу до вихідних. Графік п’ятниці, приймання житла, інструкції гостям і дії при затримці.", "glamping-turnover-natalia.webp", "Покоївка Наталя кладе рушники на застелене ліжко в будиночку глемпінгу", "hotel-operations", false, "oleh-stepeniev", 1536, 1024],
  ["airbnb-zvirka-ogoloshen-apartamentiv", "Як звірити оголошення Airbnb з апартаментами після підключення до PMS", "Як звірити оголошення Airbnb з апартаментами в PMS", "Як перевірити зіставлення оголошень Airbnb після підключення до PMS. Звірте адреси, бронювання, доступність, контакти гостя та обмін iCal.", "airbnb-listing-apartment-mapping-vdalo.webp", "Соломія звіряє фотографії апартаментів за чеклістом VDALO.", "booking-pms", false, "kostiantyn-tripailo"],
  ["vrbo-perevirka-broniuvannia-tsiloho-budynku", "Як перевірити бронювання цілого будинку на Vrbo", "Як перевірити бронювання цілого будинку на Vrbo", "Як звірити доступність цілого будинку на Vrbo. Перевірте всі ночі, кількість гостей, правила заїзду, повну ціну й запис у PMS.", "vrbo-entire-home-booking-check-vdalo.webp", "Дарина звіряє доступні дати й фото будинку на терасі.", "booking-pms", false, "kostiantyn-tripailo"],
  ["kanal-ne-prodaie-shablon-intsydentu", "Що робити, якщо VDALO показує сигнал «Канал не продає»", "Сигнал «Канал не продає» у PMS та шаблон інциденту", "Що перевірити, якщо канал не продає вільний номер. Повторіть пошук гостя, звірте тарифи та правила й зафіксуйте інцидент за шаблоном.", "hotel-channel-sales-incident-vdalo.webp", "Дарина й Орися звіряють дати в календарі VDALO PMS після зупинки продажів на каналі.", "booking-pms", false, "kostiantyn-tripailo"],
  ["mezhy-tsiny-avtopilota-hoteliu", "Як встановити й перевірити межі ціни для автопілота готелю", "Як встановити й перевірити межі ціни автопілота", "Як визначити мінімальну й максимальну ціну номера. Навчальний розрахунок і тест меж автопілота, ручної ціни та пропозиції на каналі.", "hotel-price-autopilot-limits.webp", "Руки працівника звіряють тарифи в паперовій таблиці поруч із калькулятором", "booking-pms", false, "kostiantyn-tripailo"],
  ["yak-pryiniaty-zminu-na-retseptsii", "Як прийняти зміну на рецепції готелю за 15 хвилин", "Як прийняти зміну на рецепції готелю за 15 хвилин", "Як прийняти зміну на рецепції готелю за 15 хвилин. Чекліст заїздів, номерів, оплат і відкритих задач, шаблон журналу та розбір винятку.", "shift-handover-orysia-solomiia.webp", "Орися передає керуючій Соломії папку із записами про заїзди", "hotel-operations", false, "oleh-stepeniev", 1536, 1024],
  ["yak-pereviryty-ai-pomichnyka-hoteliu", "Як готелю перевірити внутрішнього AI-помічника перед пілотом", "Як готелю перевірити AI-помічника перед пілотом", "Як перевірити внутрішнього AI-помічника готелю. Тестові питання для рецепції, перевірка джерел і прав доступу, критерії допуску до пілота.", "hotel-ai-assistant-pilot-vdalo.webp", "Соломія й Орися переглядають панель AI-помічника поруч із календарем VDALO PMS.", "automation", false, "oleh-stepeniev"],
  ["matrytsia-rolei-apartamenty-kilka-adres", "Матриця доступів для апартаментів за кількома адресами", "Матриця доступів для апартаментів за кількома адресами", "Як розподілити права доступу між рецепцією, прибиранням, керівником і фінансистом. Матриця ролей для двох адрес і чекліст перевірки.", "apartment-multi-property-access-matrix-vdalo.webp", "Соломія розкладає ключі для різних об’єктів.", "automation", false, "oleh-stepeniev"],
];

export const seoPackageArticles = articles.map(([slug, headline, title, description, coverFile, imageAlt, category, pillar, authorSlug, imageWidth = 1672, imageHeight = 941]) => {
  const body = readFileSync(new URL('./content/seo-package-2026-11-30/' + slug + '.md', import.meta.url), 'utf8').trim();
  return Object.freeze({
    slug: '/blog/' + slug,
    headline,
    title,
    description,
    lead: description,
    image: '/assets/' + coverFile,
    imageAlt,
    imageWidth,
    imageHeight,
    minutes: pillar ? 16 : 8,
    body,
    authorSlug,
    pendingPublicationDate: true,
    topic: topics[category],
    category,
    pillar,
  });
});
