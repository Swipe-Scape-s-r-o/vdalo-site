import { assetUrl, assetVersion } from './assets.mjs';
import { icon } from './ui.mjs';

export const giftPrizes = [
 { id: 'pms-month', icon: 'calendar', label: 'Базова PMS', term: '1 місяць', title: 'Базова PMS у подарунок', detail: '1 місяць · кількість номерів без обмежень', notification: 'базова PMS на місяць', chance: 6 },
 { id: 'direct-booking', icon: 'website', label: 'Сайт + бронювання', term: '1 місяць', title: 'Сайт і модуль прямих бронювань', detail: '1 місяць безкоштовно', notification: 'сайт і прямі бронювання', chance: 3 },
 { id: 'guest-page', icon: 'guest', label: 'Гостьова сторінка', term: '1 місяць', title: 'Персональна гостьова сторінка', detail: '1 місяць безкоштовно', notification: 'гостьова сторінка на місяць', chance: 9 },
 { id: 'guest-journey', icon: 'handoff', label: 'Шлях гостя', term: 'консультація', title: 'Консультація щодо шляху гостя', detail: 'Розберемо сценарій вашого об’єкта', notification: 'консультація щодо шляху гостя', chance: 17 },
 { id: 'pms-7', icon: 'tag', label: '−7%', term: 'Базова PMS', title: 'Знижка 7% на базову PMS', detail: 'На 1 платний місяць', notification: 'знижка 7% на базову PMS', chance: 40 },
 { id: 'pms-16', icon: 'tag', label: '−16%', term: 'Базова PMS', title: 'Знижка 16% на базову PMS', detail: 'На 1 платний місяць', notification: 'знижка 16% на базову PMS', chance: 25 }
];

export const giftRulesPath = '/gift-rules';
export const giftConfirmationPath = '/gift-confirmation';
export const getGiftPrize = id => giftPrizes.find(prize => prize.id === id);

function prizeIcon(prize) {
 return `<span class="gift-prize-icon" data-gift-tone="${prize.icon}">${icon(prize.icon)}</span>`;
}

export function renderGiftWheel() {
 return `<div class="gift-wheel-wrap" aria-hidden="true">
 <div class="gift-wheel">${giftPrizes.map(prize => `<div class="gift-wheel-label" data-gift-id="${prize.id}">
 ${icon(prize.icon)}<strong>${prize.label}</strong><span>${prize.term}</span></div>`).join('')}</div>
 <div class="gift-wheel-pointer"></div><div class="gift-wheel-hub">V</div>
 </div>`;
}

export function renderPrizeList() {
 return `<div class="gift-prizes-heading"><h3>Що може випасти</h3></div>
 <ul class="gift-prize-list">${giftPrizes.map(prize => `<li data-prize="${prize.id}">
 ${prizeIcon(prize)}<div><strong data-prize-title>${prize.title}</strong><small data-prize-detail>${prize.detail}</small></div>
 </li>`).join('')}</ul>`;
}

function renderRules() {
 return `<ul class="gift-rules">
 <li>Колесо можна крутити кілька разів. Клієнт може отримати один подарунок протягом 12 місяців від дати попередньої заявки, за якою він отримав подарунок. Команда VDALO перевіряє це за номером телефону перед активацією.</li>
 <li>Активуйте подарунок протягом одного календарного місяця від дати підтвердження заявки. Кінцеву дату покажемо після її прийняття.</li>
 <li>Доступ до PMS, сайту, модуля прямих бронювань або гостьової сторінки діє один місяць від активації. Знижки 7% і 16% діють на один платний місяць базової PMS.</li>
 </ul>`;
}

const dateLabel = new Intl.DateTimeFormat('uk-UA', { timeZone: 'UTC', dateStyle: 'long' });

export function renderGiftPage(receipt = null, today = '') {
 const prize = receipt && getGiftPrize(receipt.prizeId);
 const confirmed = Boolean(prize);
 const title = confirmed ? 'Заявку отримано' : 'Правила отримання подарунка';
 return `<!doctype html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <title>${title} | VDALO</title><meta name="robots" content="noindex,follow">
 <link rel="stylesheet" href="/v1/site.css"><link rel="stylesheet" href="/v1/trial-offer.css?v=${assetVersion('trial-offer.css')}"></head>
 <body class="gift-document"><header class="gift-document-header"><a href="/" aria-label="VDALO, на головну"><img src="/v1${assetUrl('vdalo-canonical-496.png')}" alt="VDALO" width="124" height="41"></a></header>
 <main id="main" class="gift-document-main">
 <h1>${title}</h1>
 ${confirmed ? `<div class="gift-award">${prizeIcon(prize)}<div><h2>${prize.title}</h2><p>${prize.detail}</p></div></div>
 <p>Команда VDALO перевірить умови участі й зателефонує на вказаний номер.</p>
 <p class="gift-activation">${today > receipt.activateUntil ? 'Строк активації минув. Останній день – ' : 'Якщо умови участі виконані, активуйте подарунок до '}<time datetime="${receipt.activateUntil}">${dateLabel.format(new Date(receipt.activateUntil))}</time>${today > receipt.activateUntil ? '.' : ' включно.'}</p>
 <h2>Правила отримання</h2>` : '<p>Залиште ім’я та телефон після обертання, щоб подати заявку на подарунок. Команда VDALO допоможе з активацією.</p>'}
 ${renderRules()}${renderPrizeList()}
 <a class="gift-action" href="/">Повернутися до сайту</a>
 </main></body></html>`;
}
