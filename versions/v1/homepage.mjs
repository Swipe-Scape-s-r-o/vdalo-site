import {calendar,homepageSections} from './experience.mjs';
import {renderPricing} from './pricing.mjs';
import {icon} from './ui.mjs';
import {assetUrl} from './assets.mjs';
import {renderHomepageGuide} from './homepage-guide.mjs';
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
 let html=calendar({signupSource:'home_calendar_demo'});
 const intro=elements(html).find(n=>hasClass(n,'pms-intro'));
 html=replaceInner(html,intro,`<div><h2>Календар бронювань</h2></div><div><p>Оберіть бронь, змініть тиждень або відфільтруйте канал. Спробуйте календар просто тут.</p><p class="home-note">Демонстраційні дані. Ваші бронювання не змінюються.</p></div>`);
 html=editElements(html,n=>hasClass(n,'pms-benefits'),()=> '');
 return html.replace('section pms-section','home-section home-calendar').replace('calendar-shell" data-reveal','calendar-shell" data-ui');
}

function start(){
 return `<section class="home-section home-start" id="onboarding" aria-labelledby="home-start-title"><div class="home-wrap"><div class="home-start-picture">${picture('problem-housekeeping-status-768.jpg','Підготовка номера та робота готельної команди','width="768" height="1024"')}</div><div class="home-start-copy"><h2 id="home-start-title">Переходьте на VDALO</h2><p>Ви приймаєте гостей. Ми допомагаємо з переходом. Після заявки менеджер уточнить, як у вас організовані бронювання, підготовка номера та робота команди. На цій основі покажемо потрібні сценарії й погодимо наступні кроки до запуску.</p><ol class="home-start-steps"><li><strong>Покажемо на ваших задачах</strong><p>Коротка розмова й демонстрація потрібних сценаріїв.</p></li><li><strong>Підготуємо об’єкт</strong><p>Номери, тарифи, майбутні бронювання та погоджені підключення.</p></li><li><strong>Допоможемо команді</strong><p>Розберемо щоденні дії та перевіримо перші робочі сценарії.</p></li></ol><a class="home-text-link" href="/partners">Партнери та інтегратори</a></div></div></section>`;
}

function pricing(){
 // The existing calculator and checkout keep their IDs and handlers. Only the
 // outer section ID changes because the compact summary owns the public anchor.
 let detail=renderPricing().replace('id="pricing"','id="home-pricing-detail"');
 detail=editElements(detail,n=>hasClass(n,'eyebrow'),()=> '');
 detail=detail.replaceAll('Підключення без оплати','Умови підключення погодимо окремо');
 return `<section class="home-section home-pricing" id="pricing" aria-labelledby="home-price-title"><div class="home-wrap"><div class="home-price-summary"><div><h2 id="home-price-title">Великі можливості. Доступний початок.</h2><p>Кількість номерів і потрібні модулі визначають вартість. Почніть із базових процесів і додавайте решту за потреби.</p><a class="home-text-link" href="/pricing">Усі тарифи та умови</a></div><div class="home-price-figure"><p>Start, до 8 номерів</p><p class="home-price-number">${globalThis.VDALO_PRICING.plans.start.monthly.toLocaleString('uk-UA')} <span>грн/міс</span></p><p>Календар, гості, тарифи, прибирання та віджет бронювання. Channel Manager VDALO підключається окремо як платний модуль.</p></div></div><details class="home-price-details"><summary>Розрахувати вартість для мого об’єкта ${icon('arrow')}</summary><div class="home-price-content" data-ui>${detail}</div></details></div></section>`;
}

function demonstration(){
 return `<section class="home-section home-demo" id="demo" tabindex="-1" aria-labelledby="home-demo-title"><div class="home-wrap"><div class="home-demo-copy"><h2 id="home-demo-title">Ваш бізнес у VDALO</h2><p>Згадайте свою найзавантаженішу п’ятницю. Виберіть одну задачу, наприклад ранній заїзд або зміну дат. Покажемо, як виконати її в системі.</p>${request('demo')}<p class="home-note">Залиште контакт у формі. Менеджер погодить із вами демонстрацію.</p><a class="home-text-link" href="/hotel-booking-calendar#pms">Спробувати навчальний календар</a></div><div class="home-demo-agenda"><h3>Що перевіримо разом</h3><ul><li>${icon('calendar')}<span><strong>Бронювання</strong>Додамо запис, змінимо дати й перевіримо доступність.</span></li><li>${icon('room-ready')}<span><strong>Готовність номера</strong>Пройдемо дії рецепції та команди перед заїздом.</span></li><li>${icon('channels')}<span><strong>Ваші підключення</strong>Уточнимо канали продажу й потрібний спосіб обміну.</span></li><li>${icon('receipt')}<span><strong>Вартість запуску</strong>Підберемо тариф і погодимо склад налаштувань.</span></li></ul></div><div class="home-trial"><strong>14 днів тестування без картки</strong><p>Створіть обліковий запис онлайн. Після підтвердження email тест починається автоматично. Далі можна перейти до кабінету свого готелю.</p><a class="home-text-link" href="${signupHref('home_demo_trial')}">Спробувати на 14 днів</a></div></div></section>`;
}

function restoreSection(html,heading,lead){
 // The legacy founder fragment has an extra closing div. Keep it from closing
 // the homepage scope before the remaining sections and guide.
 if(html.includes('id="author"'))html=html.replace('</div></div></div></section>','</div></div></section>')
  .replace(/(<a class="author-link"[\s\S]*?<\/a>)(<a class="button outline"[\s\S]*?<\/a>)/,'<div class="home-author-actions">$1$2</div>');
 html=editElements(html,n=>hasClass(n,'fit-strip'),()=> '');
 html=editElements(html,n=>hasClass(n,'eyebrow'),()=> '');
 html=editElements(html,n=>hasClass(n,'integration-hub-label')||(n.tag==='span'&&hasClass(n.parent??{attrs:{}},'direct-booking-engine')),()=> '');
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
 const links=['#integrations','/hotel-tourist-tax','#journey','/guest-communication','#roles'];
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
    <div class="home-channel-actions"><a class="home-text-link" href="/hotel-channel-manager#sales-channel-catalog">Переглянути каталог каналів</a><button class="home-button" type="button" data-open="audit" data-location="integrations" data-interest="Інтеграції каналів бронювання" data-form-context="channels">Обговорити підключення ${icon('arrow')}</button></div>
   </div>
   ${renderHomeChannelMarks()}
  </div>
 </section>`;
}

function renderHomeSystems(){
 const cards=hotelSystems.map(({path,name,summary})=>`
  <article class="home-system-card">
   <h3>${name}</h3>
   <p>${summary}</p>
   <a class="home-text-link" href="${path}">Переглянути ${name.split(' ')[0]} ${icon('arrow')}</a>
  </article>`).join('');
 return `<section class="home-section home-systems" aria-labelledby="home-systems-title" id="hotel-systems">
  <div class="home-wrap">
   <div class="home-section-head"><h2 id="home-systems-title">Одна система. Можливості для вашого бізнесу</h2><p>VDALO поєднує можливості PMS, ERP та HMS. Ведіть бронювання, узгоджуйте роботу команди й облік та готуйте сервіс для гостя.</p></div>
   <div class="home-system-grid">${cards}</div>
  </div>
 </section>`;
}

function homePropertyDirectory(){
 return `<section class="home-section home-property-directory" id="audience" aria-labelledby="home-audience-title"><div class="home-wrap"><div class="home-section-head"><h2 id="home-audience-title">Для якого бізнесу ви обираєте VDALO?</h2><p>Від одного будиночка до мережі готелів. Знайдіть свій формат і подивіться приклад щоденної роботи.</p></div><ul class="home-property-links" role="list">${propertyTypes.map(({label,href})=>`<li><a href="${href}">${label} ${icon('arrow')}</a></li>`).join('')}</ul></div></section>`;
}

function homeFeatureBand(id,heading,copy,href,action){
 return `<section class="home-section home-feature-band" id="${id}" aria-labelledby="${id}-title"><div class="home-wrap"><h2 id="${id}-title">${heading}</h2><div><p>${copy}</p><a class="home-text-link" href="${href}">${action} ${icon('arrow')}</a></div></div></section>`;
}

export function renderHomepage({featureVisual,night}){
 const blocks=homepageSections(featureVisual);
 return `<div class="homepage-2026" data-homepage="compact-v1" data-home-revision="property-types-v1"><section class="home-hero" aria-labelledby="home-title"><div class="home-wrap home-hero-grid"><div class="home-hero-copy"><h1 id="home-title">Операційна система на базі AI для сфери гостинності</h1><p class="home-lead">Керуйте бронюваннями, послугами, роботою команди й оплатами в одному місці. Від першого бронювання до розрахунку видно, що ви пообіцяли гостю та що вже готове.</p><div class="home-hero-actions"><div class="home-hero-trial-action"><a class="home-button" href="${signupHref('home_hero')}">Спробувати на 14 днів ${icon('arrow')}</a><p class="home-note home-hero-trial">Тест починається після підтвердження email. Картка не потрібна.</p></div><div class="home-hero-secondary"><a class="home-text-link" href="${propertyDirectoryPath}">Знайти свій тип об’єкта</a><a class="home-text-link" href="#pms">Спробувати календар</a></div></div><p class="home-note home-hero-ai"><a href="/hotel-ai-assistant">Внутрішній AI</a> доступний клієнтам в Україні. Гостьовий AI у розробці.</p></div>${renderHomePropertyTypes()}</div><nav class="home-quicklinks home-wrap" aria-label="Основні можливості"><a href="#pms">${icon('calendar')}Бронювання</a><a href="#features">${icon('handoff')}Можливості</a><a href="#integrations">${icon('channels')}Канали продажу</a><a href="#pricing">${icon('receipt')}Тарифи</a></nav></section>
 <div class="home-cookie-slot" data-home-cookie-banner></div>
 ${renderHomeSystems()}
 ${homePropertyDirectory()}
 ${restoreSection(blocks.approach,'Ваш бізнес. Ваші правила. Ваш VDALO.','Почніть із процесу, який займає найбільше часу. Наприклад, узгодьте, хто підтверджує заїзд, хто перевіряє готовність номера та де команда бачить обидва статуси.')}
 ${restoreSection(blocks.products,'Створіть свою конфігурацію','Почніть із того, чим керуєте сьогодні. Оберіть модулі для щоденної роботи й додайте інші, коли відкриється нова адреса або послуга.')}
 ${restoreSection(blocks.direct,'Більше можливостей заробляти','Гість уже на вашому сайті. Дайте йому забронювати. Гість обирає житло й дати, а бронювання через модуль автоматично потрапляє в календар VDALO.')}
 ${renderHomeChannels()}
 ${restoreSection(blocks.roles,'Коли все працює разом')}
 ${homeFeatureBand('ai','Керуйте бізнесом. Не кожною дрібницею.','Внутрішній AI-помічник доступний клієнтам в Україні окремо від базового тарифу. З його допомогою команда може знайти потрібну інформацію та підготувати наступну дію. Гостьовий AI у розробці.','/hotel-ai-assistant','Перевірити можливості внутрішнього AI')}
 ${restoreSection(blocks.journey,'Виконуйте обіцянки вдало')}
 ${homeFeatureBand('growth','Зростаєте ви. Зростає ваш VDALO.','Додали будиночок чи відкрили другу адресу? Додайте нову адресу до організації й надайте працівникам доступ відповідно до їхніх ролей. Підключайте потрібні модулі в міру зростання.','/hotel-multi-property','Переглянути сценарій для кількох адрес')}
 ${pricing()}
 <span id="next-step" class="home-anchor" aria-hidden="true"></span>${demonstration()} ${homeCalendar()}
 <div class="home-night" data-ui><p class="home-simulation-note">Інтерактивний приклад процесу. Події та суми наведені для демонстрації.</p> ${night}</div>
 ${restoreSection(blocks.founder,'Усе почалося з одного будиночка')}
 ${restoreSection(blocks.caseStudy,'Реальний досвід готельєрів')}
 ${start()} ${problems(blocks.problems)}
 <section class="home-section home-faq" id="faq" aria-labelledby="home-faq-title"><div class="home-wrap"><div><h2 id="home-faq-title">Відповідаємо на ваші запитання</h2>${picture('hero-hotel.webp','Затишний готельний номер у вечірньому світлі','width="1122" height="1402"')}</div><div class="home-faq-list">${questions.map(([q,a])=>`<details data-faq><summary>${q}${icon('arrow')}</summary><p>${a}</p></details>`).join('')}</div></div></section>
 ${renderHomepageGuide(request)}
 <section class="home-close" id="audit" aria-labelledby="home-close-title"><div class="home-wrap"><div><h2 id="home-close-title">Почніть роботу у VDALO</h2><p>Створіть обліковий запис і підтвердьте email. У тестовий період перевірте одну типову задачу вашого об’єкта.</p></div><div class="home-close-actions"><a class="home-button" href="${signupHref('home_final')}">Спробувати на 14 днів ${icon('arrow')}</a>${request('final','home-close-demo')}</div></div></section>
</div>`;
}
