import {renderCalendarPlanner,homepageSections} from './experience.mjs';
import {renderPricing} from './pricing.mjs';
import {renderPricingSelection} from './pricing-selection.mjs';
import {icon} from './ui.mjs';
import {assetUrl} from './assets.mjs';
import {renderHomepageGuide} from './homepage-guide.mjs';
import {renderDemoNextStep} from './demo-next-step.mjs';
import {elements,hasClass,replaceInner,editElements} from './content-revisions/html-fragments.mjs';
import {signupHref} from './signup-links.mjs';

import {renderHomePropertyTypes} from './home-property-types.mjs';
import {propertyDirectoryPath,propertyTypes} from './property-types.mjs';
import {hotelSystems} from './hotel-systems.mjs';
import {renderHomeChannelMarks,salesChannelCount} from './channel-directory.mjs';

const request=(location,className='home-button')=>`<button type="button" class="${className}" data-open="audit" data-location="home-${location}" data-interest="Демонстрація VDALO для мого об’єкта">Замовити демо ${icon('arrow')}</button>`;
const picture=(file,alt,extra='')=>`<img src="${assetUrl(file)}" alt="${alt}" loading="lazy" decoding="async" ${extra}>`;
const questions=[
 ['Для яких об’єктів підходить VDALO?','VDALO підходить готелям, апартаментам, будиночкам, хостелам та іншим об’єктам розміщення. Для одного будиночка може вистачити календаря. Для кількох адрес варто перевірити, як розподілити доступ між командами.'],
 ['Чи можна експортувати дані або підключити власний сервіс?','У VDALO доступні <a href="/integrations#data-export">експорт у CSV і DATEV та посилання на календар iCal</a>. Про <a href="/integrations#developer-api">доступ до API</a> для власного підключення можна запитати нашу команду.'],
 ['Чи можна спочатку спробувати?','Так. Підтвердьте електронну пошту після реєстрації, і почнуться 14 днів тестування. Банківська картка не потрібна.'],
 ['Що входить у VDALO Free?','Для 1–2 номерів, будиночків або інших окремих одиниць розміщення базова PMS з календарем і бронюваннями коштує 0 грн/міс без обмеження строку. З трьох одиниць база платна. Додаткові модулі, зокрема онлайн-бронювання й Channel Manager, оплачуються окремо навіть для одного будиночка.'],
 ['Чи перенесете майбутні бронювання?','Допоможемо перенести майбутні бронювання з попередньої системи чи таблиці. Спершу перевіримо, які дані можна імпортувати, й погодимо обсяг та умови. Перед переходом звіримо дати, номери й найближчі заїзди.'],
 ['Чи працюватимуть мої канали продажу?','Назвіть сервіси, якими вже користуєтеся. Перед підключенням перевіримо, які дані кожен канал приймає й передає для вашого об’єкта. Якщо для вас важливе конкретне правило, наприклад бронювання від двох ночей, уточніть його під час перевірки.'],
 ['Що з туристичним збором і локальними інструментами?','VDALO розраховує туристичний збір за ставками й правилами, які налаштував ваш об’єкт. Звітність до ДПС подає відповідальний працівник. ПРРО та інтеграція з Дією в розробці. Статуси інших функцій є в <a href="/hotel-pms-modules">каталозі модулів</a>.'],
];

function homeFaq(){
 return `<section class="home-section home-faq" id="faq" aria-labelledby="home-faq-title">
 <div class="home-wrap">
  <div class="home-faq-intro">
   <h2 id="home-faq-title">Відповідаємо на ваші запитання</h2>
   ${picture('hero-hotel.webp','Затишний готельний номер у вечірньому світлі','width="1122" height="1402"')}
  </div>
  <div class="home-faq-content">
   <div class="home-faq-list">${questions.map(([question,answer])=>`<details data-faq><summary>${question}<span class="home-faq-toggle" aria-hidden="true"></span></summary><p>${answer}</p></details>`).join('')}</div>
   <details class="home-faq-question" id="ask-vdalo">
    <summary>
     <span class="home-faq-question-copy"><strong>Не знайшли відповіді?</strong><span>Напишіть, що хочете уточнити. Відповімо телефоном.</span></span>
     <span class="home-faq-question-action"><span>Поставити запитання</span>${icon('arrow')}</span>
    </summary>
    <div class="home-faq-question-body">
     <form data-kind="contact" data-form-variant="homepage-faq" data-location="home-faq" method="post" action="/api/leads/audit" data-clarity-mask="true" novalidate>
      <div class="field"><label for="home-faq-pain">Ваше запитання</label><textarea id="home-faq-pain" name="pain" rows="3" maxlength="970" required aria-describedby="home-faq-pain-error"></textarea><span class="field-error" id="home-faq-pain-error"></span></div>
      <div class="home-faq-fields">
       <div class="field"><label for="home-faq-name">Ім’я</label><input id="home-faq-name" name="name" autocomplete="name" required minlength="2" maxlength="100" aria-describedby="home-faq-name-error"><span class="field-error" id="home-faq-name-error"></span></div>
       <div class="field"><label for="home-faq-phone">Телефон</label><input id="home-faq-phone" name="contact" type="tel" autocomplete="tel" maxlength="40" placeholder="+380 00 000 00 00" required aria-describedby="home-faq-contact-error"><span class="field-error" id="home-faq-contact-error"></span></div>
      </div>
      <div class="honey" aria-hidden="true"><label for="home-faq-website">Вебсайт</label><input id="home-faq-website" name="website" tabindex="-1" autocomplete="off"></div>
      <div class="consent-field"><label><input type="checkbox" name="consent" required aria-describedby="home-faq-consent-error"><span>Погоджуюся на обробку контактів для відповіді на запитання. <a href="/privacy" target="_blank" rel="noopener">Політика конфіденційності</a>.</span></label><span class="field-error" id="home-faq-consent-error"></span></div>
      <p class="form-status" role="status"></p>
      <button type="submit" class="home-button" data-label="Надіслати запитання">Надіслати запитання</button>
     </form>
     <div class="form-success" hidden tabindex="-1"><strong>Запитання отримали</strong><p>Зателефонуємо на вказаний номер і відповімо.</p></div>
    </div>
   </details>
  </div>
 </div>
 </section>`;
}

function homeCalendar(){
 return `<section class="home-section home-calendar" id="pms" aria-labelledby="home-calendar-title" tabindex="-1">
  <div class="home-wrap home-calendar-layout">
   <div class="home-calendar-copy">
    <h2 id="home-calendar-title">Календар бронювань</h2>
    <p>Гість хоче заїхати на день раніше чи залишитися ще на ніч? Відкрийте шахматку й одразу побачите, чи вільний його номер на потрібні дати.</p>
    <ul class="home-calendar-benefits">
     <li>${icon('calendar')}<span><strong>Плануйте завантаження.</strong> Звіряйте зайняті ночі й вільні проміжки в кожному номері.</span></li>
     <li>${icon('key')}<span><strong>Звіряйте деталі заїзду.</strong> Натисніть на бронювання, щоб побачити номер, дати й статус.</span></li>
    </ul>
    <a class="home-text-link" href="/hotel-booking-calendar#pms">Як працює шахматка ${icon('arrow')}</a>
    ${renderDemoNextStep('home_calendar_demo','Створіть своє тестове бронювання','Додайте номер або будиночок і звірте свій запис у календарі.')}
   </div>
   <div class="home-calendar-demo">
    <p class="home-calendar-instruction">Відкрийте бронювання, перейдіть на інший тиждень або відфільтруйте записи за статусом.</p>
    ${renderCalendarPlanner({compact:true})}
    <p class="home-calendar-sample">Демо з вигаданими бронюваннями</p>
   </div>
  </div>
 </section>`;
}

function start(){
 const onboardingImage = 'home-onboarding-natalia-orysia';
 const srcset = [480,768,1200].map(width=>`/v1${assetUrl(`${onboardingImage}-${width}.webp`)} ${width}w`).join(', ');
 const sizes = '(max-width: 700px) calc(100vw - 40px), (max-width: 1000px) calc(50vw - 42px), (max-width: 1320px) calc(50vw - 78px), 582px';
 return `<section class="home-section home-start" id="onboarding" aria-labelledby="home-start-title"><div class="home-wrap"><div class="home-start-picture">${picture(`${onboardingImage}-768.webp`,'Покоївка Наталя перевіряє готовність номера на телефоні, а Орися працює біля стійки рецепції',`width="768" height="512" srcset="${srcset}" sizes="${sizes}"`)}</div><div class="home-start-copy"><span id="next-step" class="home-anchor" aria-hidden="true"></span><h2 id="home-start-title">Переходьте на VDALO</h2><p>Ви приймаєте гостей. Ми допомагаємо з переходом. Разом визначимо, що потрібно перенести, з чого почати й коли команді зручно перейти до роботи у VDALO.</p><ol class="home-start-steps"><li><strong>Покажемо VDALO на вашому прикладі</strong><p>Розберемо ситуацію, яка забирає час саме у вашої команди.</p></li><li><strong>Звіримо дані перед переходом</strong><p>Погодимо перенесення номерів, тарифів і майбутніх бронювань.</p></li><li><strong>Допоможемо команді освоїтися</strong><p>Пройдемо звичні дії від нового бронювання до передачі зміни.</p></li></ol><div class="home-start-actions" id="demo" tabindex="-1">${request('demo')}<a class="home-text-link" href="/partners">Партнери та інтегратори</a></div></div></div></section>`;
}

function pricing(){
 // The existing calculator and checkout keep their IDs and handlers. Only the
 // outer section ID changes because the compact summary owns the public anchor.
 let detail=renderPricing().replace('id="pricing"','id="home-pricing-detail"');
 detail=editElements(detail,n=>hasClass(n,'eyebrow'),()=> '');
 detail=detail.replaceAll('Підключення без оплати','Умови підключення погодимо окремо');
 return `<section class="home-section home-pricing" id="pricing" aria-labelledby="price-selection-title"><div class="home-wrap"><div class="price-home-panel">${renderPricingSelection({home:true})}</div><details class="home-price-details" data-pricing-current><summary>Переглянути чинні тарифи й оплату ${icon('arrow')}</summary><div class="home-price-content" data-ui>${detail}</div></details></div></section>`;
}

function restoreSection(html,heading,lead){
 // The legacy founder fragment has an extra closing div. Keep it from closing
 // the homepage scope before the remaining sections and guide.
 if(html.includes('id="author"'))html=html.replace('</div></div></div></section>','</div></div></section>')
  .replace(/(<a class="author-link"[\s\S]*?<\/a>)(<a class="button outline"[\s\S]*?<\/a>)/,'<div class="home-author-actions">$1$2</div>');
 html=editElements(html,n=>hasClass(n,'fit-strip'),()=> '');
 html=editElements(html,n=>hasClass(n,'eyebrow'),()=> '');
 html=editElements(html,n=>hasClass(n,'integration-hub-label'),()=> '');
 if(heading){const h=elements(html).find(n=>n.tag==='h2');if(h)html=replaceInner(html,h,heading);}
 if(lead){const p=elements(html).find(n=>hasClass(n,'large-copy'));if(p)html=replaceInner(html,p,lead);}
 html=html.replace(/Понад 60 сервісів уже підключені й працюють із VDALO\. Набір даних може відрізнятися між інтеграціями\./g,'Channel Manager VDALO обмінюється даними з сумісними OTA-каналами; доступність і поля перевіряємо для кожного підключення окремо.')
 .replace(/Понад 60 інтегрованих сервісів VDALO/g,'Канали бронювання у VDALO')
 .replace(/Понад 60 сервісів/g,'Канали бронювання у VDALO').replace(/понад 60 сервісів/gi,'канали бронювання у VDALO')
 .replace(/ПІДКЛЮЧЕНІ СЕРВІСИ/g,'ПРИКЛАДИ КАНАЛІВ')
 .replace('Повідомлення та чат-помічник','Повідомлення гостям')
 .replace('Усе під контролем, поки ви займаєтесь іншим.','Важливі й нестандартні ситуації контролює команда.');
 return html.replace('class="section ', 'class="home-restored section ').replaceAll('data-reveal','data-ui');
}

function problems(html){
 const titles=['Бронювання в різних кабінетах','Туристичний збір вручну','Гість приїжджає пізно','Ті самі запитання','Готовність номера в чатах'];
 const links=['#integrations','/hotel-tourist-tax','/hotel-check-in','/guest-communication','/hotel-housekeeping'];
 const actions=['Об’єднати канали','Переглянути розрахунок збору','Підготувати пізній заїзд','Зібрати відповіді для гостей','Звірити готовність номера'];
 const icons=['channels','receipt','key','message','housekeeping'];
 const restored=restoreSection(html,'З чого почати впорядкування роботи');
 const cards=elements(restored).filter(n=>hasClass(n,'problem-card-copy'));
 return editElements(restored,n=>hasClass(n,'problem-card-copy'),(body,node)=>{
  const i=cards.findIndex(card=>card.start===node.start);
  const p=elements(body).filter(n=>n.tag==='p').at(-1);
  return '<div class="problem-card-copy"><div class="home-problem-title">'+icon(icons[i])+'<h3>'+titles[i]+'</h3></div>'+ (p?body.slice(p.start,p.end):'')+'<a class="home-text-link" href="'+links[i]+'">'+actions[i]+'</a></div>';
 });
}


function renderHomeChannels(){
 return `<section id="integrations" class="home-section home-connections home-sales-channels" aria-labelledby="integrations-title">
  <div class="home-wrap">
   <div>
    <h2 id="integrations-title">Канали бронювання в одному календарі</h2>
    <p>Гість змінив дати на підключеному майданчику? Рецепція побачить нові дати в календарі VDALO. Нові бронювання й скасування теж надходять без ручного перенесення. У Channel Manager змінюйте ціни, доступність і правила продажу для підключених каналів, наприклад мінімальну тривалість проживання, якщо канал це підтримує.</p>
    <p>Знайдіть свій майданчик серед ${salesChannelCount} каналів і платформ у каталозі. Там є Booking.com, Airbnb і <a href="/hotel-channel-manager#channel-hotels24-ua">Hotels24.ua</a>. Перед підключенням звіримо, що саме можна синхронізувати для вашого об’єкта.</p>
    <div class="home-channel-actions"><a class="home-text-link" href="/hotel-channel-manager#sales-channel-catalog">Переглянути каталог каналів</a><button class="home-button" type="button" data-open="audit" data-location="integrations" data-interest="Інтеграції каналів бронювання" data-form-context="channels">Обговорити підключення ${icon('arrow')}</button></div>
   </div>
   ${renderHomeChannelMarks()}
  </div>
 </section>`;
}

const directBookingBrands=[
 ['Telegram','telegram'],['Viber','viber'],['WhatsApp','whatsapp'],
 ['Facebook','facebook'],['Instagram','instagram'],['Threads','threads'],['TikTok','tiktok'],
];

function homeDirectBooking(){
 return `<section class="section home-restored direct-booking-section" id="direct-booking" aria-labelledby="direct-booking-title">
  <div class="wrap direct-booking-layout">
   <div>
    <h2 id="direct-booking-title">Більше можливостей заробляти</h2>
    <p class="large-copy">Гість уже запитує в Instagram, чи вільний будиночок на вихідні? Поділіться посиланням на бронювання в чаті чи профілі або додайте модуль на свій сайт. Гість сам перевірить дати й забронює, поки ви зайняті іншими заїздами.</p>
    <p class="home-direct-value"><strong>Приймайте прямі бронювання без комісії майданчика-посередника.</strong> Вартість модуля й комісія за приймання онлайн-оплати враховуються окремо.</p>
    <div class="direct-booking-actions">
     <a class="home-button" href="/hotel-direct-booking">Переглянути модуль бронювання ${icon('arrow')}</a>
     <a class="home-text-link" href="/hotel-site-builder">Створити сайт для об’єкта</a>
    </div>
   </div>
   <ol class="direct-booking-flow" role="list" aria-label="Шлях прямого бронювання">
    <li class="home-direct-source-step">
     <strong>Поділіться посиланням на бронювання</strong>
     <ul class="home-direct-platforms" role="list">
      <li>${icon('building')}<span>Власний сайт</span></li>
      ${directBookingBrands.map(([name,slug])=>`<li>${picture(`direct-booking-${slug}.svg`,'','width="24" height="24"')}<span>${name}</span></li>`).join('')}
     </ul>
    </li>
    <li>
     <span class="direct-booking-arrows" aria-hidden="true">↓</span>
     <div class="direct-booking-engine"><strong>Модуль бронювання VDALO</strong><small>Гість обирає дати й бронює житло</small></div>
    </li>
    <li>
     <span class="direct-booking-arrows" aria-hidden="true">↓</span>
     <div class="direct-booking-engine home-direct-destination"><strong>Операційна система VDALO</strong><small>Бронювання автоматично з’являється в календарі команди</small></div>
    </li>
   </ol>
  </div>
 </section>`;
}

function renderHomeSystems(night){
 const cards=hotelSystems.map(({path,name,homeSummary})=>`
  <article class="home-system-card">
   <h3>${name}</h3>
   <p>${homeSummary}</p>
   <a class="home-text-link" href="${path}">Переглянути ${name.split(' ')[0]} ${icon('arrow')}</a>
  </article>`).join('');
 return `<section class="home-section home-systems" aria-labelledby="home-systems-title" id="hotel-systems" tabindex="-1">
  <div class="home-wrap">
   <div class="home-section-head"><h2 id="home-systems-title">Одна система. Можливості для вашого бізнесу</h2><p>VDALO поєднує PMS, ERP та HMS. Коли гість змінює дати, рецепція оновлює бронювання й надсилає нові інструкції, а команда бачить, до якої дати готувати житло.</p></div>
   <div class="home-system-grid">${cards}</div>
   <article class="home-night-preview" id="night-demo">
    ${picture('hotel-evening-self-check-in-case.webp','','class="home-night-cover" width="1536" height="1024"')}
    <div class="home-night-preview-copy">
     <h3 id="home-night-title">Ніч без системи. Встигнете все?</h3>
     <p>Рецепція вже зачинена, гість приїхав, а на один номер є дві броні. Пройдіть інтерактивну нічну зміну й подивіться, у яких діях допомагає VDALO.</p>
     <button class="home-button home-night-play" type="button" data-night-demo-open aria-haspopup="dialog" aria-controls="home-night-dialog" hidden>
      <span class="home-night-play-icon" aria-hidden="true"></span>Запустити демонстрацію
     </button>
    </div>
   </article>
   <dialog class="home-night-dialog" id="home-night-dialog" aria-label="Демонстрація нічної зміни" aria-describedby="home-night-note">
    <div class="home-night-toolbar">
     <p class="home-simulation-note" id="home-night-note">Інтерактивне демо з вигаданими даними.</p>
     <button class="home-night-close" type="button" data-night-demo-close autofocus>Згорнути <span aria-hidden="true">×</span></button>
    </div>
    ${night}
   </dialog>
   <nav class="home-systems-links" aria-label="Інші можливості VDALO">
    <a class="home-text-link" id="features" href="/hotel-pms-modules">Каталог модулів</a>
    <a class="home-text-link" id="ai" href="/hotel-ai-assistant">Внутрішній AI-помічник</a>
    <a class="home-text-link" id="growth" href="/hotel-multi-property">Робота з кількома об’єктами</a>
   </nav>
   <p class="home-systems-note"><a href="/hotel-housekeeping">Мінібар тестується в бета-режимі</a>. <a href="/hotel-check-in">Доступність зчитування документів уточнюйте для свого об’єкта</a>.</p>
  </div>
 </section>`;
}

const homeStories=[
 {kind:'case',href:'/cases/direct-bookings-calendar',image:'home-story-direct-bookings.webp',
  alt:'Орися розмовляє з Яриною біля стійки рецепції',
  title:'Як глемпінг збирав прямі бронювання в одному календарі',
  description:'Як бронювання з віджета потрапляє в робочий календар без ручного перенесення.'},
 {kind:'article',href:'/blog/pryami-bronyuvannya-ta-vidzhet-gotelyu',image:'home-story-booking-widget.webp',
  alt:'Орися переглядає прямі бронювання у VDALO',
  title:'Як приймати прямі бронювання із власного сайту',
  description:'Що перевірити у віджеті від вибору номера до підтвердження оплати.'},
 {kind:'case',href:'/cases/night-self-checkin-germany',image:'home-story-late-checkin.webp',
  alt:'Данило з валізою читає інструкцію для пізнього заїзду в телефоні',
  title:'Як готель організував пізні заїзди',
  description:'Що підготувала команда, аби гості могли заселитися після закриття рецепції.'},
 {kind:'article',href:'/blog/pidhotovka-zaselennya-gostya',image:'home-story-guest-arrival.webp',
  alt:'Орися звіряє запис про заїзд і готує ключ-картку',
  title:'Як підготувати заселення гостя',
  description:'Які дані, інструкції та контакти підготувати до приїзду гостя.'},
 {kind:'case',href:'/cases/guest-services-glamping',image:'home-story-guest-services.webp',
  alt:'Ярині подають сніданок на терасі глемпінгу',
  title:'Як глемпінг спростив замовлення додаткових послуг',
  description:'Як гості обирають сніданок, чан чи сауну через персональну сторінку.'},
 {kind:'article',href:'/blog/channel-manager-perevirky-pered-sezonom',image:'home-story-channel-manager.webp',height:405,
  alt:'Дарина й Орися звіряють дати в календарі VDALO',
  title:'Що перевірити в Channel Manager перед сезоном',
  description:'20 перевірок доступності, тарифів і правил продажу, щоб зменшити ризик подвійних бронювань.'}
];

function homeExperience(){
 return `<section class="home-section home-experience" aria-labelledby="case-proof-title" data-home-stories>
  <div class="home-wrap">
   <div class="home-section-head"><h2 id="case-proof-title">Реальний досвід готельєрів</h2><p>Як готельні команди приймають бронювання, готують заїзди й працюють із каналами продажу. Знайдіть кейс або інструкцію для свого об’єкта.</p></div>
   <div class="home-experience-tools" data-story-tools hidden>
    <div class="home-experience-filters" role="group" aria-label="Тип матеріалу">
     <button type="button" aria-controls="home-story-track" aria-pressed="true" data-story-filter="all">Усі матеріали</button>
     <button type="button" aria-controls="home-story-track" aria-pressed="false" data-story-filter="case">Кейси</button>
     <button type="button" aria-controls="home-story-track" aria-pressed="false" data-story-filter="article">Статті</button>
    </div>
    <div class="home-experience-controls" data-story-controls role="group" aria-label="Гортання матеріалів">
     <button type="button" aria-controls="home-story-track" aria-label="Попередній матеріал" aria-disabled="true" data-story-step="-1">${icon('arrow')}</button>
     <button type="button" aria-controls="home-story-track" aria-label="Наступний матеріал" data-story-step="1">${icon('arrow')}</button>
    </div>
   </div>
   <ul id="home-story-track" class="home-experience-track" role="list" aria-label="Кейси та статті" tabindex="0" data-story-track>
    ${homeStories.map(({kind,href,image,alt,height=480,title,description})=>`
     <li data-story-kind="${kind}">
      <a class="home-experience-card" href="${href}">
       ${picture(image,alt,`class="home-experience-cover" width="720" height="${height}"`)}
       <div class="home-experience-copy">
        <span class="home-experience-kind">${kind==='case'?'Кейс':'Стаття'}</span>
        <h3>${title}</h3><p>${description}</p>
        ${icon('arrow','home-experience-arrow')}
       </div>
      </a>
     </li>`).join('')}
   </ul>
   <nav class="home-experience-more" aria-label="Бібліотека матеріалів VDALO">
    <a class="home-text-link" href="/cases">Усі кейси ${icon('arrow')}</a>
    <a class="home-text-link" href="/blog">Усі статті ${icon('arrow')}</a>
   </nav>
  </div>
 </section>`;
}

function homePropertyDirectory(){
 const links=propertyTypes.map(({key,singularLabel,href})=>`
  <li><a href="${href}"><span class="home-property-icon">${icon(`property-${key}`)}</span><span>${singularLabel}</span></a></li>`).join('');
 return `<section class="home-section home-property-directory" id="audience" aria-labelledby="home-audience-title">
  <div class="home-wrap">
   <div class="home-section-head">
    <h2 id="home-audience-title">Для якого бізнесу ви обираєте VDALO?</h2>
    <p>У хостелі важливо бачити вільні ліжка, в апартаментах – заїзди за різними адресами. Оберіть свій формат і подивіться, як VDALO допомагає в щоденній роботі.</p>
   </div>
   <ul class="home-property-links" role="list">${links}</ul>
  </div>
 </section>`;
}

export function renderHomepage({featureVisual,night}){
 const blocks=homepageSections(featureVisual);
 return `<div class="homepage-2026" data-homepage="compact-v1" data-home-revision="property-types-v1">
 <section class="home-hero" aria-labelledby="home-title">
  <div class="home-wrap home-hero-grid">
   <div class="home-hero-copy">
    <p class="home-hero-tagline">Керуйте гостинністю вдало</p>
    <h1 id="home-title">Операційна система на базі AI для сфери гостинності</h1>
    <p class="home-lead">Знайте, хто заїжджає, що вже оплачено й яке житло готове до заселення. Від одного будиночка до мережі готелів.</p>
    <div class="home-hero-actions">
     <a class="home-button" href="${signupHref('home_hero')}">Спробувати на 14 днів безкоштовно ${icon('arrow')}</a>
     <a class="home-text-link" href="${propertyDirectoryPath}">Знайти свій тип об’єкта</a>
    </div>
   </div>
   ${renderHomePropertyTypes()}
  </div>
  <div class="home-wrap">
   <div class="home-system-bridge">
    <span>PMS <span aria-hidden="true">·</span> ERP <span aria-hidden="true">·</span> HMS</span>
    <a class="home-text-link" href="#hotel-systems">Як працює VDALO ${icon('arrow')}</a>
   </div>
  </div>
 </section>
 <div class="home-cookie-slot" data-home-cookie-banner></div>
 ${renderHomeChannels()}
 ${homeDirectBooking()}
 ${homeCalendar()}
 ${homePropertyDirectory()}
 ${renderHomeSystems(night)}
 ${problems(blocks.problems)}
 ${restoreSection(blocks.roles,'Коли все працює разом')}
 ${pricing()}
 ${start()}
 ${restoreSection(blocks.founder,'Усе почалося з одного будиночка')}
 ${homeExperience()}
 ${homeFaq()}
 ${renderHomepageGuide(request)}
 <section class="home-close" id="audit" aria-labelledby="home-close-title"><div class="home-wrap"><div><h2 id="home-close-title">Почніть роботу у VDALO</h2><p>Перевірте VDALO на сценарії з вашого найзавантаженішого дня. Наприклад, змініть час заїзду в тестовому бронюванні й подивіться, що побачить наступна зміна.</p></div><div class="home-close-actions"><a class="home-button" href="${signupHref('home_final')}">Спробувати на 14 днів безкоштовно ${icon('arrow')}</a>${request('final','home-close-demo')}</div></div></section>
</div>`;
}
