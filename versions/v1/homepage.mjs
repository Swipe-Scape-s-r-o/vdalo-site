import {renderCalendarPlanner,homepageSections} from './experience.mjs';
import {renderPricing} from './pricing.mjs';
import {icon} from './ui.mjs';
import {assetUrl} from './assets.mjs';
import {designIcon} from './page-design.mjs';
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
 ['Для яких об’єктів підходить VDALO?','Від одного будиночка до мережі готелів. VDALO підходить готелям, апартаментам, котеджам, глемпінгам, кемпінгам і базам відпочинку. На демо візьмемо приклад з роботи вашого об’єкта.'],
 ['Як почати користуватися?','Створіть обліковий запис онлайн для тестування або зверніться до команди, щоб обговорити задачу й демонстрацію. Потрібні налаштування та підключення погоджуються окремо.'],
 ['Чи можна спочатку спробувати?','Так. Створіть обліковий запис і підтвердьте email. Тоді автоматично почнуться 14 днів тестування без банківської картки. Після тестового періоду для продовження роботи потрібно обрати й оплатити тариф.'],
 ['Чи перенесете майбутні бронювання?','Допоможемо погодити перенесення з попередньої системи або таблиці. Перед запуском визначимо склад даних, доступний спосіб імпорту й перевіримо майбутні заїзди. Обсяг і умови робіт погоджуються окремо.'],
  ['Чи працюватимуть мої канали продажу?','Channel Manager VDALO передає ціни, доступність і підтримувані правила продажу на сумісні канали та отримує звідти бронювання, зміни й скасування. Серед платформ для перевірки є Booking.com, Airbnb, Expedia, Agoda, Google Hotels & Vacation Rentals і Trip.com. Перед підключенням перевіримо сумісність і дані для вашого об’єкта. Модуль можна підключити окремо до базового платного тарифу.'],
 ['Що з туристичним збором і локальними інструментами?','VDALO розраховує туристичний збір за налаштованими ставками та правилами об’єкта. ПРРО та інтеграція з Дією перебувають у розробці. Подання звітності до ДПС залишається окремою дією відповідального працівника. Статуси інших модулів зазначені в каталозі функцій.'],
];

function homeCalendar(){
 return `<section class="home-section home-calendar" id="pms" aria-labelledby="home-calendar-title" tabindex="-1">
  <div class="home-wrap home-calendar-layout">
   <div class="home-calendar-copy">
    <h2 id="home-calendar-title">Календар бронювань</h2>
    <p>Плануйте вдало. Коли гість запитує про вільний номер, відповідь уже в календарі.</p>
    <ul class="home-calendar-benefits">
     <li>${icon('calendar')}<span><strong>Перевіряйте вільні дати.</strong> Прямі бронювання та записи з підключених каналів в одному календарі.</span></li>
     <li>${icon('key')}<span><strong>Готуйтеся до заїздів.</strong> Відкрийте бронювання, щоб звірити номер, дати й статус гостя.</span></li>
    </ul>
    <a class="home-text-link" href="/hotel-booking-calendar#pms">Як працює шахматка ${icon('arrow')}</a>
    ${renderDemoNextStep('home_calendar_demo','Створіть своє тестове бронювання','Додайте номер або будиночок у тестовому кабінеті й перевірте свою бронь у календарі.')}
   </div>
   <div class="home-calendar-demo">
    <p class="home-calendar-instruction">Натисніть на бронювання, змініть тиждень або оберіть статус.</p>
    ${renderCalendarPlanner({compact:true})}
    <p class="home-calendar-sample">Демо з вигаданими бронюваннями</p>
   </div>
  </div>
 </section>`;
}

function start(){
 return `<section class="home-section home-start" id="onboarding" aria-labelledby="home-start-title"><div class="home-wrap"><div class="home-start-picture">${picture('problem-housekeeping-status-768.jpg','Підготовка номера та робота готельної команди','width="768" height="1024"')}</div><div class="home-start-copy"><span id="next-step" class="home-anchor" aria-hidden="true"></span><h2 id="home-start-title">Переходьте на VDALO</h2><p>Ви приймаєте гостей. Ми допомагаємо з переходом. Після заявки менеджер уточнить, як у вас організовані бронювання, підготовка номера та робота команди. На цій основі покажемо потрібні сценарії й погодимо наступні кроки до запуску.</p><ol class="home-start-steps"><li><strong>Покажемо на ваших задачах</strong><p>Коротка розмова й демонстрація потрібних сценаріїв.</p></li><li><strong>Підготуємо об’єкт</strong><p>Номери, тарифи, майбутні бронювання та погоджені підключення.</p></li><li><strong>Допоможемо команді</strong><p>Розберемо щоденні дії та перевіримо перші робочі сценарії.</p></li></ol><div class="home-start-actions" id="demo" tabindex="-1">${request('demo')}<a class="home-text-link" href="/partners">Партнери та інтегратори</a></div></div></div></section>`;
}

function pricing(){
 // The existing calculator and checkout keep their IDs and handlers. Only the
 // outer section ID changes because the compact summary owns the public anchor.
 let detail=renderPricing().replace('id="pricing"','id="home-pricing-detail"');
 detail=editElements(detail,n=>hasClass(n,'eyebrow'),()=> '');
 detail=detail.replaceAll('Підключення без оплати','Умови підключення погодимо окремо');
 return `<section class="home-section home-pricing" id="pricing" aria-labelledby="home-price-title"><div class="home-wrap"><div class="home-price-summary"><div><h2 id="home-price-title">Великі можливості. Доступний початок.</h2><p>Кількість номерів і потрібні модулі визначають вартість. Почніть із базових процесів і додавайте решту за потреби.</p><a class="home-text-link" href="/pricing">Усі тарифи та умови</a></div><div class="home-price-figure"><p>Start, до 8 номерів</p><p class="home-price-number">${globalThis.VDALO_PRICING.plans.start.monthly.toLocaleString('uk-UA')} <span>грн/міс</span></p><p>Календар, гості, тарифи, прибирання та віджет бронювання. Channel Manager VDALO підключається окремо як платний модуль.</p></div></div><details class="home-price-details"><summary>Розрахувати вартість для мого об’єкта ${icon('arrow')}</summary><div class="home-price-content" data-ui>${detail}</div></details></div></section>`;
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
 const titles=['Броні в різних кабінетах','Документи й збір вручну','Кожен заїзд із нуля','Ті самі запитання','Готовність номера в чатах'];
 const links=['#integrations','/hotel-tourist-tax','/hotel-check-in','/guest-communication','#roles'];
 const actions=['Об’єднати канали','Автоматизувати облік','Підготувати заїзд','Зібрати інформацію гостя','Узгодити роботу команди'];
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
    <p>У Channel Manager VDALO керуйте цінами, доступністю та правилами продажу. Нові бронювання, зміни й скасування з підключених каналів надходять у той самий календар, де команда веде прямі записи.</p>
    <p>Для готелю почніть із Booking.com. Для апартаментів, котеджів і глемпінгів перевірте також Airbnb. У каталозі є ${salesChannelCount} каналів і платформ дистрибуції. Сумісність та обсяг обміну погоджуємо для вашого об’єкта. Для продажів в Україні можна підключити <a href="/hotel-channel-manager#channel-hotels24-ua">Hotels24.ua</a>.</p>
    <p>У VDALO є <a href="/integrations#data-export">експорт у CSV і DATEV та посилання на календар iCal</a>. Для власної інтеграції <a href="/integrations#developer-api">запитайте про доступ до API</a>.</p>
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
    <p class="large-copy">Гість побачив ваші номери в Instagram або написав у Telegram? Дайте йому посилання на бронювання в профілі, дописі чи чаті. На власному сайті додайте модуль бронювання, щоб гість міг сам обрати житло й дати.</p>
    <p class="home-direct-value"><strong>Приймайте 100% вартості прямого бронювання без комісії майданчика-посередника.</strong> Вартість модуля й комісія за приймання оплати враховуються окремо.</p>
    <div class="direct-booking-actions">
     <a class="home-button" href="/hotel-direct-booking">Переглянути модуль бронювання ${icon('arrow')}</a>
     <a class="home-text-link" href="/hotel-site-builder">Створити сайт для об’єкта</a>
    </div>
   </div>
   <ol class="direct-booking-flow" role="list" aria-label="Шлях прямого бронювання">
    <li class="home-direct-source-step">
     <strong>Де гість знаходить посилання</strong>
     <ul class="home-direct-platforms" role="list">
      <li>${icon('building')}<span>Власний сайт</span></li>
      ${directBookingBrands.map(([name,slug])=>`<li>${picture(`direct-booking-${slug}.svg`,'','width="24" height="24"')}<span>${name}</span></li>`).join('')}
     </ul>
    </li>
    <li>
     <span class="direct-booking-arrows" aria-hidden="true">↓</span>
     <div class="direct-booking-engine"><strong>Модуль бронювання VDALO</strong><small>Гість обирає житло й дати та бронює напряму</small></div>
    </li>
    <li>
     <span class="direct-booking-arrows" aria-hidden="true">↓</span>
     <div class="direct-booking-engine home-direct-destination"><strong>Операційна система VDALO</strong><small>Бронювання автоматично з’являється в календарі, де ним керує команда</small></div>
    </li>
   </ol>
  </div>
 </section>`;
}

function renderHomeSystems(night){
 const cards=hotelSystems.map(({path,name,summary})=>`
  <article class="home-system-card">
   <h3>${name}</h3>
   <p>${summary}</p>
   <a class="home-text-link" href="${path}">Переглянути ${name.split(' ')[0]} ${icon('arrow')}</a>
  </article>`).join('');
 return `<section class="home-section home-systems" aria-labelledby="home-systems-title" id="hotel-systems" tabindex="-1">
  <div class="home-wrap">
   <div class="home-section-head"><h2 id="home-systems-title">Одна система. Можливості для вашого бізнесу</h2><p>VDALO поєднує можливості PMS, ERP та HMS. Ведіть бронювання, узгоджуйте роботу команди й облік та готуйте сервіс для гостя.</p></div>
   <div class="home-system-grid">${cards}</div>
   <article class="home-night-preview" id="night-demo">
    ${picture('hotel-evening-self-check-in-case.webp','','class="home-night-cover" width="1536" height="1024"')}
    <div class="home-night-preview-copy">
     <h3 id="home-night-title">Ніч без системи. Встигнете все?</h3>
     <p>Пройдіть нічну зміну: зустріньте пізнього гостя, відреагуйте на подвійне бронювання й подивіться, як змінюється робота після ввімкнення VDALO.</p>
     <button class="home-button home-night-play" type="button" data-night-demo-open aria-haspopup="dialog" aria-controls="home-night-dialog" hidden>
      <span class="home-night-play-icon" aria-hidden="true"></span>Запустити демонстрацію
     </button>
    </div>
   </article>
   <dialog class="home-night-dialog" id="home-night-dialog" aria-label="Демонстрація нічної зміни" aria-describedby="home-night-note">
    <div class="home-night-toolbar">
     <p class="home-simulation-note" id="home-night-note">Навчальний сценарій із демонстраційними даними.</p>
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
 {id:'home-cases',label:'Кейси',url:'/cases',all:'Усі кейси',image:'case-direct-booking-natural.jpg',alt:'Адміністраторка з нотатником розмовляє з гостею на рецепції',width:1200,height:800,items:[
  ['/cases/direct-bookings-calendar','Як глемпінг збирав прямі бронювання в одному календарі','Що перевірила команда від заявки на сайті до запису в календарі.'],
  ['/cases/night-self-checkin-germany','Як готель організував пізні заїзди','Як гості отримували інструкції після закриття рецепції.']
 ]},
 {id:'home-articles',label:'Статті',url:'/blog',all:'Усі статті',image:'hotel-management-blog.webp',alt:'Робочий стіл у готелі з нотатником і ключ-карткою',width:1536,height:1024,items:[
  ['/blog/pryami-bronyuvannya-ta-vidzhet-gotelyu','Як приймати прямі бронювання із власного сайту','Що перевірити у віджеті, оплаті та підтвердженні бронювання.'],
  ['/blog/pidhotovka-zaselennya-gostya','Як підготувати заселення гостя','Які дані, інструкції та статуси потрібні команді до заїзду.']
 ]}
];

function homeExperience(){
 return `<section class="home-section home-experience" aria-labelledby="case-proof-title">
  <div class="home-wrap">
   <div class="home-section-head"><h2 id="case-proof-title">Реальний досвід готельєрів</h2><p>Подивіться, як об’єкти вирішують щоденні задачі, і знайдіть інструкцію, яку можна застосувати у своєму.</p></div>
   <div class="home-experience-grid">
    ${homeStories.map(({id,label,url,all,image,alt,width,height,items})=>`<section class="home-experience-group" aria-labelledby="${id}">
     <header><h3 id="${id}">${label}</h3><a class="home-text-link" href="${url}">${all} ${icon('arrow')}</a></header>
     ${picture(image,alt,`class="home-experience-cover" width="${width}" height="${height}"`)}
     <div class="home-experience-items">
      ${items.map(([href,title,description])=>`<article><h4><a href="${href}">${title} ${icon('arrow')}</a></h4><p>${description}</p></article>`).join('')}
     </div>
    </section>`).join('')}
   </div>
  </div>
 </section>`;
}

const propertyDirectoryOrder=[
 'hotels','aparthotels','apartments','hostels','guesthouses',
 'holiday-parks','resorts','cottages','glamping','camping',
];

function homePropertyDirectory(){
 const links=propertyDirectoryOrder.map(key=>propertyTypes.find(property=>property.key===key)).map(({label,href,icon:propertyIcon})=>`
  <li><a href="${href}"><span class="home-property-icon">${designIcon(propertyIcon,{lazy:true})}</span><span>${label}</span></a></li>`).join('');
 return `<section class="home-section home-property-directory" id="audience" aria-labelledby="home-audience-title">
  <div class="home-wrap">
   <div class="home-section-head">
    <h2 id="home-audience-title">Для якого бізнесу ви обираєте VDALO?</h2>
    <p>Від одного будиночка до мережі готелів. Знайдіть свій формат і подивіться приклад щоденної роботи.</p>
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
    <p class="home-lead">Ведіть бронювання, відстежуйте оплати й готуйтеся до заїздів в одному місці. Для готелів, апартаментів, глемпінгів і будиночків.</p>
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
 ${homePropertyDirectory()}
 ${renderHomeSystems(night)}
 ${problems(blocks.problems)}
 ${restoreSection(blocks.roles,'Коли все працює разом')}
 ${homeCalendar()}
 ${pricing()}
 ${start()}
 ${restoreSection(blocks.founder,'Усе почалося з одного будиночка')}
 ${homeExperience()}
 <section class="home-section home-faq" id="faq" aria-labelledby="home-faq-title"><div class="home-wrap"><div><h2 id="home-faq-title">Відповідаємо на ваші запитання</h2>${picture('hero-hotel.webp','Затишний готельний номер у вечірньому світлі','width="1122" height="1402"')}</div><div class="home-faq-list">${questions.map(([q,a])=>`<details data-faq><summary>${q}${icon('arrow')}</summary><p>${a}</p></details>`).join('')}</div></div></section>
 ${renderHomepageGuide(request)}
 <section class="home-close" id="audit" aria-labelledby="home-close-title"><div class="home-wrap"><div><h2 id="home-close-title">Почніть роботу у VDALO</h2><p>Створіть обліковий запис і підтвердьте email. У тестовий період перевірте одну типову задачу вашого об’єкта.</p></div><div class="home-close-actions"><a class="home-button" href="${signupHref('home_final')}">Спробувати на 14 днів ${icon('arrow')}</a>${request('final','home-close-demo')}</div></div></section>
</div>`;
}
