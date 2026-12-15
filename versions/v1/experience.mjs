import { solutions } from './content/solutions-ua.mjs';
import { icon, channelMark, productIcons } from './ui.mjs';
import { conversion } from './content/conversion-ua.mjs';
import { site, experience } from './content/vdalo-ua.mjs';
import { renderPricing } from './pricing.mjs';
import { assetUrl } from './assets.mjs';
import { renderMerchantDetails } from './legal.mjs';
import { signupHref } from './signup-links.mjs';
import { renderDemoNextStep } from './demo-next-step.mjs';
import { defaultFooterCopy } from './footer-copy.mjs';
const e=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cta=(kind,text,source,style='',interest='',mode='')=>kind==='trial'?`<a class="button ${style}" href="${signupHref(source)}" data-location="${e(source)}"><span>${e(text)}</span>${icon('arrow','button-arrow')}</a>`:`<button type="button" class="button ${style}" data-open="${kind}" data-location="${source}" ${mode?`data-mode="${e(mode)}"`:''} ${interest?`data-interest="${e(interest)}"`:''}><span>${e(text)}</span>${icon('arrow','button-arrow')}</button>`;
const lines=value=>value.split('\n').map(e).join('<br>');
const title=(value,accent=false)=>value.split('\n').map((line,i,all)=>accent&&i===all.length-1?`<span class="accent">${e(line)}</span>`:e(line)).join('<br>');
const label=text=>`<p class="eyebrow">${e(text.replace(/^\d+ \/ /,''))}</p>`;
const brand=(width=140)=>`<img src="${assetUrl('vdalo-canonical-496.webp')}" width="${width}" height="${Math.round(width/3)}" alt="VDALO®" decoding="async">`;

export function renderHero() {
 return `<section class="hero-v2 hero-v3" aria-labelledby="hero-title"><div class="wrap hero-v2-grid"><div class="hero-v2-copy">${label('СИСТЕМА КЕРУВАННЯ ГОТЕЛЕМ')}<h1 id="hero-title">Керуйте готелем<br><span class="pink-word">вдало.</span></h1><p class="hero-v2-description">VDALO об’єднує бронювання, роботу з номерним фондом і щоденні задачі команди. Почніть із короткої розмови про процеси вашого готелю.</p><div class="hero-v2-conversion"><div class="hero-v2-actions">${cta('audit','Обговорити процеси','hero','','Щоденні процеси готелю')}<a class="hero-product-link" href="#pms">Подивитися демо <span aria-hidden="true">↗</span></a></div><p class="hero-v2-note">Спершу розберемо щоденні процеси вашого готелю. Потім разом визначимо наступний крок.</p></div></div><figure class="hero-v2-photo"><video class="hero-video" data-config-src="heroVideo" poster="${assetUrl('hero-hotel.webp')}" muted autoplay loop playsinline preload="none" aria-label="Відео атмосфери готелю" hidden></video><img src="${assetUrl('hero-hotel.webp')}" width="1122" height="1402" alt="Готельний номер у теплому вечірньому світлі" fetchpriority="high"><figcaption>Порядок у роботі. Увага до гостей.</figcaption></figure></div></section>`;
}

export function trustStrip() {
 return `<section class="trust-strip" aria-labelledby="case-proof-title"><div class="wrap"><div class="trust-strip-heading"><p class="eyebrow">КЕЙС · НІМЕЧЧИНА</p><h2 id="case-proof-title">Гості заселяються після закриття рецепції</h2><p>Міський готель на 31 номер залишив наявну систему бронювання та додав цифровий сценарій пізнього заїзду.</p></div><article class="trust-case-feature"><figure class="trust-case-image"><img src="${assetUrl('case-evening-reception-vdalo.webp')}" width="1536" height="1024" alt="Ярина з валізою відчиняє двері готелю ввечері" loading="lazy" decoding="async"></figure><div class="trust-case-content"><div class="trust-strip-inner"><article class="trust-metric"><strong>1–2 гості</strong><span>заселяються пізно за добу</span></article><article class="trust-metric"><strong>31 номер</strong><span>у міському готелі</span></article><article class="trust-metric"><strong>Поруч</strong><span>із наявною системою бронювання</span></article></div><div class="trust-case-summary"><p>Цифровий сценарій допомагає заселити гостя після закриття рецепції. Фактичний процес залежить від обладнання та правил готелю.</p><a class="trust-case-link" href="/cases/night-self-checkin-germany">Читати кейс нічного заселення <span aria-hidden="true">↗</span></a></div></div></article></div></section>`;
}

function bookingBars(rooms,bookings,dateAt,compact) {
 return bookings.map(x=>`<button type="button" class="reservation ${x.channel}" style="grid-column:${x.start+2} / span ${x.nights};grid-row:${x.room+2}" data-reservation="${x.id}" data-channel="${x.channel}"${compact ? ` data-status="${e(x.status)}"` : ''} aria-pressed="false" aria-describedby="reservation-description-${x.id}"><span>${e(compact ? (x.channel==='direct' ? 'Пряме' : 'Онлайн') : x.label)}</span> <small>${e(x.status)}</small><span id="reservation-description-${x.id}" hidden>Номер ${rooms[x.room][0]}, ${dateAt(x.start)} до ${dateAt(x.start+x.nights)}</span></button>`).join('');
}

export function renderCalendarPlanner({compact=false,reveal=false}={}) {
 const rooms=compact ? experience.calendar.rooms.slice(0,4) : experience.calendar.rooms;
 const weeks=experience.calendar.weeks.map(week=>week.filter(item=>item.room<rooms.length));
 const start=new Date();start.setHours(0,0,0,0);
 const dateAt=offset=>{const date=new Date(start);date.setDate(date.getDate()+offset);return date;};
 const dates=Array.from({length:7},(_,i)=>dateAt(i));
 const last=dates[6];
 const months=['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];
 const period=start.getMonth()===last.getMonth()?`${start.getDate()} до ${last.getDate()} ${months[last.getMonth()]} ${last.getFullYear()}`:`${start.getDate()} ${months[start.getMonth()]} до ${last.getDate()} ${months[last.getMonth()]} ${last.getFullYear()}`;
 const data=JSON.stringify({rooms,weeks,compact}).replace(/</g,'\\u003c');
 const today=compact ? '<button class="calendar-today" type="button" data-week="today">Сьогодні</button>' : '';
 const statuses=[...new Set(weeks.flat().map(item=>item.status))];
 const filters=compact
  ? `<label class="calendar-status-filter"><span>Статус</span><select data-calendar-status><option value="">Усі статуси</option>${statuses.map(status=>`<option value="${e(status)}">${e(status)}</option>`).join('')}</select></label>`
  : '<div class="calendar-filters" role="group" aria-label="Канал бронювання"><button type="button" data-filter="all" aria-pressed="true">Усі бронювання</button><button type="button" data-filter="direct" aria-pressed="false">Прямі</button><button type="button" data-filter="online" aria-pressed="false">Онлайн-канали</button></div>';
 return `<div class="calendar-shell"${reveal?' data-reveal':''}><div class="calendar-topbar"><div class="calendar-brand">${brand(86)}<span>${compact ? 'Планер' : 'Календар бронювань'}</span></div><span class="demo-pill">ДЕМО</span></div><div class="calendar-toolbar"><div class="calendar-period"><button type="button" data-week="previous" aria-label="Попередній демонстраційний тиждень" disabled>‹</button><strong id="calendar-period" aria-live="polite">${period}</strong><button type="button" data-week="next" aria-label="Наступний демонстраційний тиждень">›</button>${today}</div>
  ${filters}</div>
  <p class="calendar-scroll-hint"><span aria-hidden="true">↔</span> Проведіть календар убік, щоб побачити решту дат</p>
  <div class="calendar-scroll" tabindex="0" role="region" aria-label="Календар бронювань. На вузькому екрані прокрутіть горизонтально."><div class="reservation-grid" id="reservation-grid"><div class="grid-corner">${compact ? 'Номери' : 'Номер / категорія'}</div>${dates.map((date,i)=>`<div class="grid-day ${i===0?'today':''}" style="grid-column:${i+2};grid-row:1"><span data-day-weekday="${i}">${new Intl.DateTimeFormat('uk-UA',{weekday:'short'}).format(date).replace('.','')}</span><strong data-day="${i}">${date.getDate()}</strong></div>`).join('')}${rooms.map(([number,type],i)=>`<div class="grid-room" style="grid-column:1;grid-row:${i+2}"><strong>${number}</strong><span>${type}</span></div>${dates.map((_,d)=>`<div class="grid-cell" style="grid-column:${d+2};grid-row:${i+2}" aria-hidden="true"></div>`).join('')}`).join('')}${bookingBars(rooms,weeks[0],offset=>{const date=dateAt(offset);return `${date.getDate()} ${months[date.getMonth()]}`;},compact)}</div></div><div class="reservation-detail" id="reservation-detail" aria-live="polite"><span class="detail-symbol" aria-hidden="true">+</span><div><strong>Оберіть бронювання у календарі.</strong><p>Побачте зв’язок дат, номера, каналу й статусу.</p></div><span class="detail-demo">Інтерактивний приклад</span></div><div class="calendar-bottom">${compact
   ? '<span><i class="calendar-status-confirmed"></i>Підтверджено</span><span><i class="calendar-status-arrival"></i>Очікується заїзд</span><span><i class="calendar-status-stay"></i>Гість проживає</span>'
   : '<span><i class="legend-direct"></i>Пряме бронювання</span><span><i class="legend-online"></i>Онлайн-канал</span><span>Дата, номер, статус і наступний крок</span>'}</div></div>
  <script type="application/json" id="calendar-data">${data}</script>`;
}

export function calendar({embedded=false,signupSource}={}) {
 const intro=embedded
  ? '<div class="pms-intro"><h2>Спробуйте календар бронювань</h2><div><p class="large-copy">Гість із номера 101 хоче залишитися ще на ніч. Знайдіть вільну ніч між двома заїздами й продовжте перше бронювання.</p><p class="demo-disclaimer">Демонстраційні дані. Ваші бронювання не змінюються.</p><p class="night-feedback" role="status" aria-live="polite"></p></div></div>'
  : `<div class="pms-intro"><div>${label('01 / ЯК ПРАЦЮЄ СИСТЕМА')}<h2>Бронювання, дати й номери в одному календарі.</h2></div><div><p class="large-copy">${e(conversion.pms.lead)}</p><p class="demo-disclaimer">Інтерактивний демонстраційний календар із прикладами бронювань.</p></div></div>`;
 const nextStep=signupSource ? renderDemoNextStep(signupSource,'Створіть своє тестове бронювання','У тестовому кабінеті додайте один номер або будиночок, створіть бронювання й звірте дати та статус у календарі.') : '';
 return `<section class="section pms-section${embedded?' seo-calendar-demo':''}" id="pms" tabindex="-1"><div class="wrap">${intro}${renderCalendarPlanner({reveal:!embedded})}${embedded?'':`<div class="pms-benefits">${conversion.pms.benefits.map(([x,y],i)=>`<div>${icon(['calendar','key','team'][i],'feature-icon')}<h3>${x}</h3><p>${y}</p></div>`).join('')}</div>`}${nextStep}</div></section>`;
}

function hotelProblems() {
 const summaries=[
  'Один номер залишився в продажу на двох майданчиках. Узгодьте доступність між каналами, щоб зменшити ризик подвійного бронювання.',
  'Рецепція готує документи й окремо звіряє туристичний збір. Перевірте, як система розраховує збір за налаштованими ставками об’єкта.',
  'Гість приїде після закриття рецепції. Узгодьте час і зберіть потрібні дані до приїзду, щоб завчасно надіслати інструкції.',
  'Гості щодня питають про Wi-Fi, сніданок і паркування. Дайте їм одне посилання, де ці відповіді вже зібрані.',
  '«Можна заселяти?» Покажіть рецепції актуальний статус номера й залиште чат для питань, які справді потребують розмови.'
 ];
 return `<section class="section problem-solution-sequence" id="solutions" aria-labelledby="problem-sequence-title"><div class="wrap"><header class="problem-sequence-heading"><p class="eyebrow">ЩОДЕННА РОБОТА ГОТЕЛЮ</p><h2 id="problem-sequence-title">П’ять ситуацій, знайомих готельній команді</h2><p>Оберіть ситуацію, яка найчастіше забирає час у вашої команди.</p></header><div class="problem-card-grid">${solutions.map((x,i)=>{
  const extension=x.image.endsWith('.webp')?'webp':'jpg';
  const imageBase=x.image.replace(/\.[^.]+$/,'');
  const image480=`/v1${assetUrl(`${imageBase}-480.${extension}`)}`;
  const image768=`/v1${assetUrl(`${imageBase}-768.${extension}`)}`;
  return `<article class="problem-card problem-card--${e(x.productId)}"><figure class="problem-card-photo"><img src="${image768}" srcset="${image480} 480w, ${image768} 768w" width="768" height="512" sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1050px) 44vw, 28vw" alt="${e(x.imageAlt)}" loading="lazy" decoding="async"></figure><div class="problem-card-copy"><p class="eyebrow">ПРОБЛЕМА 0${i+1}</p><h3>${e(x.title)}</h3><p>${e(summaries[i]||x.pain)}</p></div></article>`;
 }).join('')}</div></div></section>`;
}

function uniqueApproach() {
 const items=[['Спочатку процес','З’ясовуємо, як команда виконує роботу сьогодні.'],['Одна задача за раз','Починаємо з процесу, де є зрозумілий наступний крок.'],['Людина зберігає контроль','Важливі й нестандартні ситуації залишаються за командою.'],['Модулі за потреби','Погоджуємо інструменти для першої задачі. Решту можна додати згодом.'],['Сумісність до старту','Перевіряємо канал та обладнання перед тим, як обіцяти сценарій.']];
 return `<section class="section unique-section" id="unique"><div class="wrap"><div class="unique-heading">${label('ПІДХІД VDALO')}<h2>Спочатку процес.<br>Потім технологія.</h2><p class="large-copy">Не кожному завданню потрібен AI, і не кожен процес варто автоматизувати повністю.</p></div><div class="unique-grid">${items.map(([heading,copy],i)=>`<article>${icon(['chart','calendar','team','settings','channels'][i],'unique-icon')}<h3>${e(heading)}</h3><p>${e(copy)}</p></article>`).join('')}</div><a class="text-link" href="#pricing">Обрати потрібні інструменти <span aria-hidden="true">↗</span></a></div></section>`;
}

function authorSection() {
 return `<section class="section author-section" id="author"><div class="wrap author-card"><div class="author-portrait"><div class="author-monogram" data-author-fallback aria-hidden="true">ОС</div><img data-config-src="author.photo" width="640" height="800" alt="Олег Степенєв, засновник VDALO, біля дерев’яного будиночка" loading="lazy" decoding="async" hidden></div><div><p class="eyebrow">ЗНАЙОМСТВО З КОМАНДОЮ</p><h2>Я теж знаю, скільки рутини ховається за роботою готелю.</h2><p>Я Олег Степенєв, засновник VDALO. У першому будиночку в Карлових Варах ми стежили за бронюваннями з Airbnb і Booking.com та готувалися до нічних заїздів. Для цієї роботи спершу зробили Telegram-бота. З нього виросла власна PMS.</p><p>Згодом додалися кемпінг, глемпінг і курортні об’єкти. Цей досвід визначив <a href="/about#місія-візія-та-цінності">місію VDALO</a>. Хочемо, щоб професійні інструменти були доступні і власнику одного будиночка, і команді великого комплексу.</p><a class="author-link" href="/authors/oleh-stepeniev">Досвід і статті Олега ↗</a><a class="button outline" href="#audit">Обговорити процеси</a></div></div></div></section>`;
}

function integrations() {
 const data=conversion.integrations;
 const benefits=[
  ['Продажі в одному місці','Команда бачить бронювання з Booking.com, Airbnb та інших підключених сервісів у VDALO.'],
  ['Менше ручного перенесення','Інтеграції допомагають вести бронювання та доступність у спільному робочому процесі.'],
  ['Канали продажу','VDALO передає ціни, доступність і підтримувані правила та отримує бронювання із сумісних каналів. Готовність конкретного підключення погоджуємо окремо.']
 ];
 return `<section class="section integrations-section" id="integrations" aria-labelledby="integrations-title"><div class="wrap"><div class="integrations-layout"><div class="integrations-heading">${label(data.eyebrow)}<h2 id="integrations-title">${title(data.title)}</h2><p class="large-copy">${e(data.copy)}</p></div><div class="integration-flow" aria-label="Канали, з якими працює VDALO"><p class="integration-list-label">КАНАЛИ VDALO</p><div class="integration-orbit"><span class="orbit-ring orbit-ring-one" aria-hidden="true"></span><span class="orbit-ring orbit-ring-two" aria-hidden="true"></span><ul class="integration-channels" data-config-integrations aria-label="Платформи, з якими можна перевірити підключення у VDALO"></ul><div class="integration-hub"><span class="integration-hub-mark">${icon('building')}</span><div class="integration-hub-copy"><span class="integration-hub-label">ОДНЕ РОБОЧЕ МІСЦЕ</span><strong>${e(data.hubTitle)}</strong><p>${e(data.hubCopy)}</p></div></div></div><p class="integration-qualification">VDALO передає ціни, доступність і підтримувані правила продажу на сумісні OTA-канали та отримує бронювання. Готовність, поля й умови запуску погоджуємо для кожного підключення окремо. Модуль платний.</p></div></div><div class="integration-benefits">${benefits.map(([heading,copy],i)=>`<article>${icon(['channels','message','settings'][i],'feature-icon')}<h3>${e(heading)}</h3><p>${e(copy)}</p></article>`).join('')}</div><div class="integration-bottom">${cta('audit','Обговорити інтеграції','integrations','outline','Інтеграції каналів бронювання')}</div></div></section>`;
}

function directBookingModule() {
 return `<section class="section direct-booking-section" id="direct-booking" aria-labelledby="direct-booking-title">
  <div class="wrap direct-booking-layout">
   <div>
    <p class="eyebrow">ПРЯМІ БРОНЮВАННЯ</p>
    <h2 id="direct-booking-title">Приймайте бронювання з власного сайту</h2>
    <p class="large-copy">Гість обирає житло й дати на вашому сайті. Кожне бронювання через модуль автоматично потрапляє в календар VDALO, де команда бачить обране житло, дати й статус.</p>
    <div class="direct-booking-actions">
     <a class="button" href="/hotel-direct-booking">Переглянути модуль бронювання <span aria-hidden="true">↗</span></a>
     <a class="home-text-link" href="/hotel-site-builder">Створити сайт для об’єкта</a>
    </div>
   </div>
   <div class="direct-booking-flow" aria-label="Шлях прямого бронювання від сайту до календаря VDALO">
    <div class="direct-booking-sources"><span>Власний сайт</span><span>Посилання на бронювання</span></div>
    <span class="direct-booking-arrows" aria-hidden="true">↓</span>
    <div class="direct-booking-engine"><strong>Модуль бронювання VDALO</strong><small>Запис автоматично з’являється в календарі</small></div>
   </div>
  </div>
 </section>`;
}

function guestSelfService() {
  return `<section class="section guest-self-service" id="guest-self-service" aria-labelledby="guest-self-service-title"><div class="wrap"><div class="guest-self-service-grid"><div class="guest-self-service-lead"><div>${label('ОНЛАЙН-СЦЕНАРІЇ ДЛЯ ГОСТЯ')}<h2 id="guest-self-service-title">Гість бронює онлайн. Команда бачить запис в одному календарі.</h2><p class="large-copy">Підключіть потрібні модулі, щоб пов’язати запит на бронювання, підготовку до заїзду та комунікацію з гостем.</p></div><article class="guest-module-card guest-module-booking"><div class="guest-module-icon">${icon('website')}</div><p class="guest-module-kicker">01 / БРОНЮВАННЯ НА САЙТІ</p><h3>Пряме бронювання з вашого сайту</h3><p>Гість обирає дати й номер. За підключеного WayForPay може оплатити карткою або внести часткову передоплату. Після успішної оплати бронювання підтверджується автоматично.</p><div class="guest-booking-flow" aria-label="Вибір номера, оплата карткою, бронювання у VDALO"><span>Вибір номера</span><span aria-hidden="true">→</span><span>Оплата</span><span aria-hidden="true">→</span><strong>VDALO</strong></div></article><div class="guest-module-action">${cta('audit','Обговорити сценарій','guest-self-service','dark','Бронювання на сайті, онлайн-підготовка до заїзду та повідомлення')}<p>Погодимо сценарій і доступні модулі для вашого готелю.</p></div></div><div class="guest-module-stack"><article class="guest-module-card guest-module-documents"><div class="guest-module-icon">${icon('document')}</div><p class="guest-module-kicker">02 / ОНЛАЙН-ПІДГОТОВКА ДО ЗАЇЗДУ</p><h3>Зберіть дані до заїзду</h3><p>Гість може заповнити форму попередньої реєстрації за посиланням. Завантаження паспорта чи підписання документів на сторінці гостя не підтримується.</p></article><article class="guest-module-card guest-module-messages"><div class="guest-module-icon">${icon('message')}</div><p class="guest-module-kicker">03 / КОМУНІКАЦІЯ</p><h3>Передавайте інструкції вчасно</h3><p>Базові повідомлення допомагають передати інформацію про проживання. AI-помічник для гостей ще розробляється й поки не відповідає їм у робочому продукті.</p></article></div></div></div></section>`;
}

function productVisual(product,featureVisual) {
 const demo='';
 if(product.id==='channels') return `${demo}<div class="sample-heading"><strong>Канали продажу</strong><span>Канали бронювання</span></div><div class="channels-sample"><div class="channel-mini logo-tile">${channelMark('Booking.com')}</div><div class="channel-mini logo-tile">${channelMark('Airbnb')}</div><div>Власний сайт</div><strong>VDALO / бронювання та вільні номери</strong></div>`;
  if(product.id==='engine') return `${demo}<div class="sample-heading"><strong>Пряме бронювання з вашого сайту</strong><span>Модуль бронювання</span></div><div class="engine-sample"><div><span>Дата заїзду</span><strong>Оберіть дату</strong></div><div><span>Дата виїзду</span><strong>Оберіть дату</strong></div></div><div class="sample-row"><span>Вибір номера</span><strong>Стандарт / комфорт</strong></div><div class="sample-row"><span>Наступний крок</span><strong>Надіслати запит на підтвердження</strong></div>`;
 if(product.id==='rms') return `${demo}<div class="sample-heading"><strong>Ціни на номери</strong><span>ПРАВИЛА ПРОДАЖУ</span></div><div class="rms-sample"><div><span>01 / КОНТЕКСТ</span><strong>Дата та категорія номера</strong></div><div><span>02 / НАЛАШТУВАННЯ</span><strong>Погоджені правила ціни</strong></div><div><span>03 / СЦЕНАРІЙ</span><strong>Ціна для обраної дати</strong></div></div>`;
 return featureVisual(product.visual);
}
function products(featureVisual) {
 return `<section class="section product-suite" id="features"><div class="wrap"><div class="suite-heading">${label('02 / ПРОДУКТОВИЙ НАБІР')}<h2>${title(conversion.suite.title)}</h2><p class="large-copy">${e(conversion.suite.copy)}</p></div><div class="product-browser" data-reveal><div class="product-tabs" role="tablist" aria-label="Модулі VDALO" aria-orientation="vertical">${experience.products.map((x,i)=>`<button type="button" role="tab" id="product-tab-${x.id}" aria-controls="product-panel-${x.id}" aria-selected="${i===0}" tabindex="${i===0?0:-1}" data-product="${x.id}">${icon(productIcons[x.id],'tab-icon')}<span class="tab-label">${e(x.label)}</span></button>`).join('')}</div><div class="product-panels">${experience.products.map((x,i)=>`<div class="product-panel" role="tabpanel" id="product-panel-${x.id}" aria-labelledby="product-tab-${x.id}" tabindex="0" ${i?'hidden':''}><div class="product-panel-text"><div class="module-mark">${icon(productIcons[x.id])}${label(x.tag)}</div><h3>${e(x.headline)}</h3><p>${e(x.copy)}</p><ul>${x.items.map(y=>`<li><img src="/assets/check.svg" width="16" height="16" alt="" loading="lazy" decoding="async">${e(y)}</li>`).join('')}</ul></div><div class="product-panel-demo"><div class="feature-visual">${productVisual(x,featureVisual)}</div></div></div>`).join('')}</div></div><div class="suite-action"><a class="button" href="#pricing">Переглянути тарифи й модулі ${icon('arrow','button-arrow')}</a></div></div></section>`;
}

function guestJourney() {
 const outcomes=[
  'Номер і дати доступні рецепції.',
  'Гість отримує інструкції до прибуття.',
  'Доступ надається за правилами готелю.',
  'Команда контролює важливі звернення.',
  'Готовність номера видно в календарі.'
 ];
 return `<section class="section dark journey-v2" id="journey"><div class="wrap"><div class="journey-v2-heading">${label('03 / ШЛЯХ ГОСТЯ')}<h2>${title(conversion.journey.title,true)}</h2><p class="large-copy">${e(conversion.journey.copy)}</p></div><div class="journey-tabs" role="tablist" aria-label="Етапи роботи з гостем">${site.journey.map((x,i)=>`<button id="journey-tab-${i}" type="button" role="tab" aria-selected="${i===0}" aria-controls="journey-panel-${i}" tabindex="${i===0?'-1':'-1'}" data-step="${i}">${icon(['calendar','message','key','guest','housekeeping'][i])}<span>${e(x.label)}</span></button>`).join('').replace('tabindex="-1"','tabindex="0"')}</div>${site.journey.map((x,i)=>`<div class="journey-panel" id="journey-panel-${i}" role="tabpanel" aria-labelledby="journey-tab-${i}" tabindex="0" ${i?'hidden':''}><div><h3>${e(x.title)}</h3><p>${e(x.copy)}</p><div class="journey-tags">${x.tags.map(y=>`<span>${e(y)}</span>`).join('')}</div></div><div class="journey-state"><img src="/assets/${e(x.image)}" width="1024" height="1536" sizes="(max-width: 767px) 100vw, 40vw" loading="lazy" decoding="async" alt="${e(x.imageAlt)}"><div><span class="eyebrow">ПРИКЛАД ПРОЦЕСУ</span><strong>${e(x.status)}</strong><p>${e(outcomes[i])}</p></div></div></div>`).join('')}</div></section>`;
}



function rolesAndFit() {
 const tabs=experience.roles.map((role,i)=>`
  <button type="button" role="tab" id="role-tab-${role.id}" data-role="${role.id}" aria-controls="role-panel-${role.id}" aria-selected="${i===0}" tabindex="${i===0?'0':'-1'}">
   ${icon(role.icon)}<span>${e(role.label)}</span>
  </button>`).join('');
 const panels=experience.roles.map((role,i)=>{
  const [href,linkText]=role.link;
  const [filename,imageAlt,imageTitle]=role.screenshot;
  const screenshotUrl=assetUrl(filename);
  const steps=role.items.map(([title,copy])=>`<li><strong>${e(title)}</strong> ${e(copy)}</li>`).join('');
  return `<div class="role-panel" role="tabpanel" id="role-panel-${role.id}" aria-labelledby="role-tab-${role.id}" tabindex="0" ${i?'hidden':''}>
   <div class="role-panel-summary"><h3>${e(role.title)}</h3><p>${e(role.copy)}</p></div>
   <figure class="role-screenshot">
    <img src="${e(screenshotUrl)}" width="1119" height="659" loading="lazy" decoding="async" alt="${e(imageAlt)}">
    <figcaption><span>${e(imageTitle)} у PMS VDALO. Дані демоготелю.</span><a href="${e(screenshotUrl)}" aria-label="Відкрити повний розмір. ${e(imageTitle)}">Відкрити повний розмір ${icon('arrow','button-arrow')}</a></figcaption>
   </figure>
   <div class="role-panel-actions">
    <ol class="role-panel-steps" role="list">${steps}</ol>
    <a class="role-panel-link" href="${e(href)}">${e(linkText)} ${icon('arrow','button-arrow')}</a>
   </div>
  </div>`;
 }).join('');
 const formats=site.audiences.map(([title,copy],i)=>`<details><summary>${icon(['building','home','globe','channels'][i])}<span>${e(title)}</span><span class="fit-plus" aria-hidden="true">+</span></summary><p>${e(copy)}</p></details>`).join('');
 return `<section class="section roles-section" id="roles" aria-labelledby="roles-title">
  <div class="wrap">
   <div class="roles-layout">
    <div class="roles-heading"><h2 id="roles-title">Як команда працює у VDALO</h2><p class="large-copy">Власник планує продажі, керівник готує номери, рецепція домовляється з гостем. Оберіть свою роль і перегляньте приклад роботи в PMS.</p></div>
    <div class="roles-content"><div class="role-tabs" role="tablist" aria-label="Роль у готелі">${tabs}</div>${panels}</div>
   </div>
   <div class="fit-strip" id="audience"><p class="eyebrow">ПІД ВАШ ФОРМАТ</p><div>${formats}</div></div>
  </div>
 </section>`;
}

function onboardingAndConversion() {
 const auditSteps=[['Розбираємо роботу','Обговорюємо щоденні задачі й інструменти команди.'],['Визначаємо пріоритети','Знаходимо процеси та питання для подальшої перевірки.'],['Погоджуємо наступний крок','Вирішуємо, що варто перевірити перед запуском рішення.']];
 return `<section class="section migration-section" id="onboarding"><div class="wrap"><div class="migration-heading">${label('ЯК ПОЧАТИ')}<h2>Від повторюваних завдань до зрозумілого наступного кроку.</h2><p class="large-copy">Почніть із процесу, який забирає час. Ми уточнимо контекст і погодимо, що має сенс робити далі.</p></div><div class="onboarding-columns"><article class="onboarding-card"><p class="eyebrow">РОЗМОВА ПРО ПРОЦЕСИ</p><h3>Спершу розбираємо роботу</h3><ol>${auditSteps.map(([heading,copy],i)=>`<li><span>0${i+1}</span><div><strong>${e(heading)}</strong><p>${e(copy)}</p></div></li>`).join('')}</ol></article><article class="onboarding-card onboarding-card-soft"><p class="eyebrow">ПІСЛЯ ПЕРШОЇ РОЗМОВИ</p><h3>Обираємо доречний формат</h3><p>Звіримо ваші задачі, доступні можливості системи та технічні умови. Тривалість і склад пробного доступу погоджуються окремо для конкретного об’єкта.</p><p class="onboarding-config" data-requires-config="responseTimeText" hidden>Відповідь на запит: <span data-config-text="responseTimeText"></span>.</p></article></div><div class="migration-concerns">${conversion.migration.concerns.map(([question,answer])=>`<details><summary>${e(question)}<span aria-hidden="true">+</span></summary><p>${e(answer)}</p></details>`).join('')}</div></div></section><section class="section start-section" id="next-step"><div class="wrap"><div class="start-heading">${label('ОБЕРІТЬ НАСТУПНИЙ КРОК')}<h2>З чого зручніше почати?</h2><p class="large-copy">Подивіться приклад, самостійно порахуйте базову вартість або розберіть процеси готелю.</p></div><div class="start-routes"><article class="action-route action-route-demo" data-reveal><p class="route-number">01 / ДЕМО</p><h3>Спочатку подивіться на робочий процес.</h3><p>Інтерактивний календар показує, як у системі пов’язані дати, номери та бронювання.</p><a class="button outline" href="#pms">Подивитися демо ${icon('arrow','button-arrow')}</a></article><article class="action-route action-route-pricing" data-reveal><p class="route-number">02 / ВАРТІСТЬ</p><h3>Оцініть базову вартість для свого об’єкта.</h3><p>Вкажіть кількість номерів і потрібні модулі. Калькулятор покаже орієнтовний тариф.</p><a class="button outline" href="#pricing">Порахувати вартість ${icon('arrow','button-arrow')}</a></article><article class="audit-route action-route-audit" id="audit" data-reveal><p class="route-number">03 / РОЗМОВА</p><h3>Визначте, що варто впорядкувати першим.</h3><p>Розберемо повторювані задачі, поточні інструменти та питання, які потребують технічної перевірки.</p><ul><li>Розбираємо інструменти й ручні кроки</li><li>Визначаємо пріоритетний процес</li><li>Погоджуємо наступний крок</li></ul>${cta('audit','Обговорити процеси','action-audit','','Щоденні процеси готелю')}<p class="fine-print">Для першої розмови не потрібні дані гостей або доступи до систем.</p></article></div></div></section>`;
 }
function trustAndFaq() {
 const questions=[
  ['Що таке VDALO?','VDALO допомагає керувати бронюваннями, заселенням і щоденною роботою команди готелю. Починаємо з процесу, який важливий саме вашому об’єкту.'],
  ['Чи потрібно змінювати поточну систему?','Не обов’язково вирішувати це до першої розмови. Спершу з’ясуємо, як ви працюєте зараз. Можливість залишити окремі інструменти та підключити їх поруч перевіряємо для кожного конкретного сценарію.'],
  ['Чи підходить система невеликому готелю?','У тарифах є варіанти для різного номерного фонду. Почнемо з ваших задач і потрібних інструментів.'],
  ['Що входить у безкоштовний аудит?','Обговоримо поточну роботу, повторювані ручні дії та визначимо, який процес варто розглядати першим. Технічні питання, що потребують перевірки, узгодимо окремо.'],
  ['Чи треба передавати дані гостей?','Для першої розмови можна описати процес без персональних даних гостей. Не надсилайте через форму паролі, документи гостей або коди доступу.'],
  ['Які сервіси бронювання можна підключити?','Можливість і спосіб підключення залежить від конкретного сервісу, об’єкта та доступного сценарію. Підтверджуємо сумісність перед початком робіт.'],
  ['На яких умовах доступний пробний період?','Тривалість, склад модулів і формат підключення погоджуються для конкретного об’єкта. Залиште запит, щоб обговорити умови.'],
   ['Чи підтримує VDALO ПРРО та туристичний збір?','ПРРО та інтеграція з Дією перебувають у розробці. VDALO також розраховує туристичний збір за ставками й правилами, які налаштовує об’єкт. Ставки потрібно звіряти з чинним рішенням громади; декларацію до ДПС подає відповідальна особа.'],
  ['Скільки коштує VDALO?','Тарифи для готелів починаються від 390 грн на місяць, для апартаментів від 399 грн. Додаткові модулі та підключення рахуються окремо згідно з опублікованими умовами.']
 ];
 return `<section class="section faq-section" id="faq"><div class="wrap faq-grid"><div>${label('ЗАПИТАННЯ ПЕРЕД СТАРТОМ')}<h2>Запитання про систему керування готелем</h2><p>Розкажіть, як працює команда. Разом визначимо, що варто перевірити.</p><a class="homepage-article-link" href="/blog/shcho-take-pms-dlya-gotelyu"><span>СТАТТЯ У БЛОЗІ · 9 ХВ</span><strong>Що таке PMS для готелю?</strong><small>Просте пояснення системи керування, її функцій і того, що перевірити перед вибором.</small><span class="homepage-article-link-action">Читати статтю <b aria-hidden="true">↗</b></span></a></div><div class="faq-list">${questions.map(([q,a],i)=>`<details data-faq="${i}"><summary>${e(q)}<span aria-hidden="true">+</span></summary><p>${e(a)}</p></details>`).join('')}<div data-config-faq-extra></div></div></div></section><section class="section dark final-cta final-v2"><div class="wrap">${label('НАСТУПНИЙ КРОК')}<h2>З чого вашому готелю почати автоматизацію?</h2><div class="final-bottom"><p>Не потрібно визначати це навмання. Почнімо з ваших процесів і знайдемо доречний напрям для перевірки.</p><div>${cta('audit','Обговорити процеси','final','','Щоденні процеси готелю')}</div></div><p class="final-next-step">Коротко опишіть задачу. Наступний крок погодимо разом.</p></div></section><div class="mobile-cta" aria-label="Почати роботу з VDALO">${cta('audit','Обговорити процеси','mobile','','Щоденні процеси готелю')}</div>`;
}

export function renderContent({featureVisual,preProblems='',postIntegrations=''}) {
 return `${preProblems}${hotelProblems()}${integrations()}${directBookingModule()}${postIntegrations}${calendar()}${products(featureVisual)}${rolesAndFit()}${guestJourney()}${trustStrip()}${renderPricing()}${authorSection()}${uniqueApproach()}${onboardingAndConversion()}${trustAndFaq()}`;
}

// Reuse the complete product sections on the homepage without changing the
// content or behavior of the standalone product routes.
export function homepageSections(featureVisual) {
 return {problems:hotelProblems(),channels:integrations(),
  products:products(featureVisual),roles:rolesAndFit(),journey:guestJourney(),
  caseStudy:trustStrip(),founder:authorSection(),approach:uniqueApproach()};
}

export function renderFooter({showMerchantDetails=false}={}) {
 return `<footer class="footer footer-v2"><div class="wrap footer-v2-grid"><div class="footer-v2-brand"><a href="/" class="footer-brand" aria-label="VDALO, головна">${brand(180)}</a><p data-footer-copy>${e(defaultFooterCopy)}</p>${showMerchantDetails?renderMerchantDetails():''}</div><div class="footer-link-group"><strong>Продукт</strong><a href="/solutions">Огляд продукту</a><a href="/hotel-pms-modules">Усі функції PMS</a><a href="/hotel-booking-calendar">Календар бронювань</a><a href="/hotel-channel-manager">Channel Manager</a><a href="/hotel-guest-app">Guest App і QR</a><a href="/hotel-operations">Операції команди</a></div><div class="footer-link-group"><strong>Для бізнесу</strong><a href="/integrations">Інтеграції</a><a href="/pricing">Тарифи</a><a href="/sign-up">Самореєстрація</a><a href="${signupHref('footer')}">Створити обліковий запис</a><a href="/hotel-tourist-tax">Туристичний збір у PMS</a></div><div class="footer-link-group"><strong>Матеріали</strong><a href="/blog">Блог</a><a href="/cases">Кейси</a><a href="/tools/">Інструменти</a><a href="/tourist-tax/">Довідник туристичного збору</a></div><div class="footer-link-group"><strong>Компанія</strong><a href="/about">Команда</a><a href="/updates">Оновлення VDALO</a><a href="/authors">Автори</a><a href="/partners">Партнери та інтегратори</a><a href="/contact">Контакти</a></div></div><div class="wrap footer-bottom"><span>© ${new Date().getUTCFullYear()} VDALO</span><a href="/privacy">Конфіденційність</a><a href="/privacy#cookie-preferences" data-open-cookie-settings>Налаштування cookie</a><a href="/offer">Оферта й умови послуги</a><a href="/refunds">Повернення коштів</a><span>Україна / vdalo.tech</span><a href="#main">На початок</a></div></footer><div class="floating-contact" data-floating-contact hidden></div>`;
}

