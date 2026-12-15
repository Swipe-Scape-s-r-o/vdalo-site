import {assetUrl} from './assets.mjs';
import {salesChannelGroups} from './content/sales-channels.mjs';
import {escapeHtml as e} from './content-revisions/html-fragments.mjs';

const existingLogos = {
  'Booking.com': ['booking-logo.svg', 500, 83],
  Airbnb: ['airbnb-logo.svg', 320, 100],
  Expedia: ['expedia-logo.svg', 220, 56],
  Agoda: ['agoda-logo.svg', 200, 56],
  'Hotels24.ua': ['hotels24-logo.svg', 220, 56]
};
const channelsWithoutLogo = new Set(['Hookusbookus', 'HRS Australia', 'Ratedock']);
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const priorityNames = ['Booking.com', 'Airbnb', 'Expedia', 'Google Hotels & Vacation Rentals', 'Hostelworld', 'VRBO', 'Trip.com', 'Agoda'];
const groupIds = ['international','outdoors','europe','other-markets','distribution','ukraine'];
const publishedStatus = {
  Agoda: 'Нові підключення Agoda у VDALO наразі на паузі',
  'Hotels24.ua': 'Обмін перевірено · запуск через команду VDALO'
};
const searchAliases = {
  'Booking.com': 'букінг|букінг ком',
  Airbnb: 'аірбнб|ейрбнб|аербнб',
  VRBO: 'врбо|вірбо',
  Pitchup: 'пітчап|пітчуп',
  Hostelworld: 'хостелворлд',
  'Google Hotels & Vacation Rentals': 'гугл готелі|гугл тревел',
  'Trip.com': 'тріп|тріпком',
  Agoda: 'агода',
  Expedia: 'експедія',
  'Hotels24.ua': 'hotels24|hotels 24|хотелс24|готелі24'
};

export const salesChannelNames = salesChannelGroups.flatMap(([,channels])=>channels.map(([name])=>name));
export const salesChannelCount = salesChannelNames.length;

const logos = new Map(salesChannelNames.filter(name=>!channelsWithoutLogo.has(name)).map(name=>{
  const [file,width,height] = existingLogos[name] ?? [`channel-${slug(name)}.webp`,280,108];
  return [name,{src:`/v1${assetUrl(file)}`,width,height}];
}));

function channelLogo(name){
  const logo = logos.get(name);
  return logo ? `<img src="${logo.src}" width="${logo.width}" height="${logo.height}" alt="" loading="lazy" decoding="async">` : '';
}

const channelExchange = {
 'Booking.com':'Після зіставлення номерів і тарифів перевірте передачу цін та доступності на Booking.com і появу бронювання в PMS.',
 Airbnb:'Зіставте оголошення з житлом. Підтвердьте, які ціни, дати й дані бронювання передає саме ваш обліковий запис.',
 VRBO:'Перевірте зайняті ночі для цілого будинку й надходження бронювання. Збори звірте в кабінеті Vrbo.',
 'Google Hotels & Vacation Rentals':'Перехід до віджета вашого сайту. Звірте дати, ціну й об’єкт після переходу з Google.',
 'Hotels24.ua':'З VDALO на канал передаються ціни та доступність. Нові бронювання надходять у календар VDALO.',
 Agoda:'Нове підключення зараз недоступне. Для чинного підключення уточніть умови обміну.'
};

function channelCard([name,description,guide]){
  return `<li class="sales-channel-card" id="channel-${slug(name)}" data-sales-channel data-search-aliases="${e(searchAliases[name] ?? '')}">
    ${logos.has(name) ? `<div class="sales-channel-logo">${channelLogo(name)}</div>` : ''}
    <h4>${e(name)}</h4>
    <p><strong>${e(publishedStatus[name] ?? 'Сумісність для об’єкта перевіряємо окремо')}</strong></p>
    <p class="channel-exchange">${e(channelExchange[name]??'Формат обміну, передачу цін, доступності та бронювань потрібно підтвердити для вашого акаунта.')}</p>
    <p class="channel-description">${e(description)}</p>
    ${guide ? `<a href="${guide}">Як працює підключення ${e(name)}</a>` : ''}
    <a class="channel-support" href="/contact" data-open="audit" data-location="channel-search" data-form-context="channels" data-interest="Канал ${e(name)}">${name==='Agoda'?'Уточнити статус':'Перевірити сумісність'} ↗</a>
  </li>`;
}

export function renderSalesChannelDirectory(){
  const channelsByName = new Map(salesChannelGroups.flatMap(([,channels])=>channels.map(channel=>[channel[0],channel])));
  const priority = priorityNames.map(name=>channelCard(channelsByName.get(name))).join('');
  const shortcuts = salesChannelGroups.map(([group],index)=>`<a href="#channel-group-${groupIds[index]}">${e(group)}</a>`).join('');
  const groups = salesChannelGroups.map(([group,channels],index)=>{
    const remaining = channels.filter(([name])=>!priorityNames.includes(name));
    return `<details class="sales-channel-group" id="channel-group-${groupIds[index]}"><summary><span>${e(group)}</span><span class="sales-channel-count" aria-hidden="true">${remaining.length}</span></summary>
     <ul class="sales-channel-grid">${remaining.map(channelCard).join('')}</ul></details>`;
  }).join('');
  return `<p>Каталог містить ${salesChannelCount} каналів і платформ дистрибуції для перевірки. Перед запуском погоджуємо сумісність для вашого об’єкта, авторизацію акаунта та поля обміну.</p>
    <div class="sales-channel-search" role="search" aria-label="Пошук у каталозі каналів" hidden>
     <label for="sales-channel-query">Знайти канал за назвою</label>
     <div><input id="sales-channel-query" type="search" maxlength="100" aria-controls="channel-search-matches" placeholder="Наприклад, Airbnb або Pitchup" autocomplete="off"><button type="button" data-channel-clear hidden>Очистити пошук</button></div>
     <p class="sales-channel-results" role="status" aria-live="polite" aria-atomic="true"></p>
    </div>
    <ul class="sales-channel-grid" id="channel-search-matches" aria-label="Результати пошуку" hidden></ul>
    <div class="channel-missing" hidden><p>Залиште запит, і ми перевіримо можливість підключення.</p><a href="/contact" data-open="audit" data-location="channel-search" data-form-context="channels" class="button">Уточнити підключення ↗</a></div>
    <aside class="channel-rate" data-channel-rate hidden>
     <p></p><a data-module-link="channels" href="/pricing?modules=channels#pricing-calculator">Переглянути розрахунок</a>
    </aside>
    <nav class="sales-channel-shortcuts" aria-label="Групи каналів">${shortcuts}</nav>
    <div data-channel-priority>
    <div data-channel-advice>
    <h3>З яких каналів почати</h3>
    <p>Для більшості готелів почніть із Booking.com. Якщо здаєте апартаменти або будинки, перевірте й Airbnb. Інші канали обирайте за форматом житла та географією гостей. Для хостелів окремо оцініть Hostelworld, а для кемпінгів і глемпінгів відкрийте розділ відпочинку на природі.</p>
    </div>
    <ul class="sales-channel-grid sales-channel-priority">${priority}</ul>
    </div>
    <h3 data-channel-other>Інші канали за типом і ринком</h3>
    <div class="sales-channel-groups">${groups}</div>
    <p data-channel-note>Якщо користуєтеся Doba.ua, назвіть цей сервіс у запиті на консультацію. Він поки відсутній у каталозі.</p>`;
}

export function renderHomeChannelMarks(){
  return `<ul class="home-sales-channel-marks" aria-label="Канали для різних форматів розміщення">${priorityNames.slice(0,6).map(name=>
    `<li><a href="/hotel-channel-manager#channel-${slug(name)}">${channelLogo(name)}<span>${e(name)}</span></a></li>`).join('')}</ul>`;
}
