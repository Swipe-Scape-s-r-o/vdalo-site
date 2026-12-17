import {escapeHtml as e} from './content-revisions/html-fragments.mjs';

const siteReleases = [
  {
    date: '2026-11-07',
    title: 'Гіди про овербукінг',
    description: 'Зібрали практичні матеріали для рецепції та керівників про те, як звірити доступність, запобігти накладенню бронювань і діяти після помилки.',
    path: '/blog/overbuking-u-goteli',
    link: 'Читати гід про овербукінг'
  },
  {
    date: '2026-10-30',
    title: 'Довідник і реєстр туристичного збору',
    description: 'Додали нові локації, пошук за назвою та позначки стану перевірки ставок.',
    path: '/tourist-tax/rates/',
    link: 'Відкрити реєстр ставок'
  }
];

const beta = [
  ['PIN-коди для цифрового заїзду', '/hotel-access-control', 'Коди доступу в погоджених конфігураціях.'],
  ['Мінібар у фоліо', '/hotel-housekeeping', 'Запис споживання до рахунку проживання з телефона.'],
  ['Розширені правила тарифів', '/hotel-revenue-management', 'Правила ціни за тривалістю проживання, завантаженням і кількістю гостей.']
];

const inDevelopment = [
  ['AI-помічник для гостей', '/hotel-ai-assistant', 'Відповіді на запитання про проживання та сценарії повідомлень.'],
  ['Інтеграція з Дією', '/hotel-check-in', 'Робота з даними для підготовки до заселення.'],
  ['ПРРО та фіскалізація', '/hotel-prro', 'Оформлення фіскальних чеків.'],
  ['Облік білизни й запасів', '/hotel-housekeeping', 'Робота пральні, облік білизни та витратних матеріалів.'],
  ['Інтеграції з електронними замками', '/hotel-access-control', 'Керування доступом через сумісне обладнання.'],
  ['Керування енергією, світлом і кліматом', '/hotel-energy-management', 'Сценарії використання сумісних пристроїв.'],
  ['Рекомендації для тарифів', '/hotel-revenue-management', 'Розширені рекомендації на основі ринкових даних.'],
  ['Аналітика QR', '/hotel-guest-app', 'Статистика сканувань і переходів гостя.']
];

const planned = [
  ['Оплата на кіоску заселення', '/hotel-self-check-in-kiosk', 'Окремий сценарій оплати під час самостійного заїзду.']
];

const dateLabel = new Intl.DateTimeFormat('uk-UA', {dateStyle:'long', timeZone:'UTC'});

function releasedUpdates() {
  const cards = [...siteReleases]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(({date, title, description, path, link}) => `<article class="seo-card"><p class="eyebrow"><time datetime="${e(date)}">${e(dateLabel.format(new Date(date)))}</time></p><h3>${e(title)}</h3><p>${e(description)}</p><a href="${e(path)}">${e(link)} <span aria-hidden="true">↗</span></a></article>`).join('');
  return `<p>Дати стосуються публікацій на сайті VDALO.</p><div class="seo-card-grid">${cards}</div>`;
}

function statusList(items) {
  return `<ul>${items.map(([title, path, description]) => `<li><a href="${e(path)}">${e(title)}</a>. ${e(description)}</li>`).join('')}</ul>`;
}

export const productUpdatesPage = {
  title: 'Оновлення VDALO: що нового і що в розробці',
  description: 'Журнал оновлень VDALO для готелів та інших об’єктів гостинності. Що вже опублікували, які функції тестуємо і що готуємо далі.',
  h1: 'Що нового у VDALO',
  eyebrow: 'VDALO / ЖУРНАЛ ОНОВЛЕНЬ',
  lead: 'У журналі видно, які можливості вже доступні, які проходять бета-тестування і які ще готуємо. Перед запуском звірте статус потрібної функції та умови її підключення.',
  heroCta: 'Переглянути випуски',
  heroPrimaryHref: '#recent-updates',
  heroSecondary: 'Що в роботі',
  heroSecondaryHref: '#product-roadmap',
  heroImage: 'vdalo-hotel-team-review-vdalo.webp',
  heroAlt: 'Соломія й Орися звіряють робочі записи біля ноутбука.',
  sections: [
    ['САЙТ VDALO', 'Останні випуски', releasedUpdates(), 'recent-updates'],
    ['ПРОДУКТ VDALO', 'Доступно зараз', statusList([
      ['Автопілот ціни', '/hotel-price-autopilot', 'Доступний в Україні. Задайте нижню та верхню межі для автоматичної зміни тарифу за категорією.'],
      ['Онлайн-оплата прямого бронювання', '/hotel-online-payments', 'Гість може оплатити карткою через WayForPay, зокрема внести часткову передоплату. Після успішної оплати бронювання підтверджується автоматично.'],
      ['Конструктор сайту об’єкта', '/hotel-site-builder', 'Власник може створити, відредагувати й опублікувати сайт, підключити свій домен і модуль бронювання.'],
      ['Внутрішній AI-помічник', '/hotel-ai-assistant', 'Доступний клієнтам в Україні. Не входить у базовий тариф.'],
      ['Підключення Hotels24.ua', '/integrations/hotels24', 'Перевірили передавання цін і доступності та надходження бронювань у календар.']
    ])],
    ['ПРОДУКТ VDALO', 'На бета-тестуванні', '<p>Тестові сценарії відкриваємо за домовленістю з командою VDALO.</p>' + statusList(beta), 'product-roadmap'],
    ['', 'У розробці', statusList(inDevelopment), 'in-development'],
    ['', 'Заплановано', statusList(planned), 'planned'],
    ['', 'Де перевірити доступні функції', '<p>Поточні можливості описані в <a href="/hotel-pms-modules">каталозі функцій</a>. Покрокові сценарії є в <a href="/help">довідковому центрі</a>. Якщо цікавить бета-тест або конкретний модуль для вашого об’єкта, <a href="/contact">напишіть команді VDALO</a>.</p>']
  ]
};
