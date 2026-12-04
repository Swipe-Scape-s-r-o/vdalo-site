import {icon} from '../ui.mjs';
import {seller} from '../legal.mjs';
import {escapeHtml as e} from './html-fragments.mjs';

export const telegramSupportUrl = 'https://t.me/vdalo_support';
const channels = [
 {name:'Telegram', glyph:'message', detail:'Для коротких запитань і допомоги з PMS.', href:telegramSupportUrl, action:'Написати в Telegram'},
 {name:'Телефон', glyph:'phone', detail:'Для питань, які зручніше обговорити голосом.', href:`tel:${seller.phoneLink}`, action:seller.phone},
 {name:'Електронна пошта', glyph:'mail', detail:'Для деталей щодо підключення, підписки чи замовлення.', href:'mailto:info@vdalo.tech', action:'info@vdalo.tech'},
];

const topics = [
 {name:'Початок 14-денного тесту', detail:'Створіть обліковий запис і підтвердьте email. Тест почнеться автоматично, картка не потрібна.', href:'/sign-up', action:'Як зареєструвати об’єкт'},
 {name:'Підключення й демо', detail:'Розкажіть, який процес хочете побачити в роботі. Наприклад, як бронювання із сайту потрапляє в календар.', href:'#contact-request', action:'Обговорити задачу'},
 {name:'Тариф і модулі', detail:'Укажіть кількість номерів або будинків та потрібні модулі, щоб уточнити вартість.', href:'/pricing', action:'Переглянути тарифи'},
 {name:'Допомога з PMS', detail:'Якщо вже користуєтеся VDALO, почніть із довідки про календар, бронювання й роботу на рецепції.', href:'/help', action:'Відкрити довідковий центр'},
];

export function renderContactBody() {
 return `<div class="prepared-copy service-layout contact-layout">
 <section id="підтримка-vdalo" class="service-section contact-channels" tabindex="-1">
  <h2>Підтримка VDALO</h2>
  <p>Оберіть зручний спосіб зв’язку з командою.</p>
  <ul class="service-card-grid" role="list">${channels.map(({name,glyph,detail,href,action})=>`
   <li class="service-card">
    <span class="service-card-icon">${icon(glyph)}</span>
    <h3>${e(name)}</h3><p>${e(detail)}</p>
    <a class="service-card-link" href="${e(href)}">${e(action)}${icon('arrow')}</a>
   </li>`).join('')}</ul>
 </section>
 <section id="оберіть-тему" class="service-section contact-topics" tabindex="-1">
  <h2>З чим можна звернутися</h2>
  <ul class="service-card-grid" role="list">${topics.map(({name,detail,href,action})=>`
   <li class="service-card">
    <h3>${e(name)}</h3><p>${e(detail)}</p>
    <a class="service-card-link" href="${e(href)}">${e(action)}${icon('arrow')}</a>
   </li>`).join('')}</ul>
 </section>
 <div class="contact-details-grid">
  <section id="що-вказати-в-першому-зверненні" class="service-panel" tabindex="-1">
   <h2>Що вказати в першому зверненні</h2>
   <ul class="contact-checklist" role="list">
    <li>${icon('check')}<span>Назву, місто й формат об’єкта, кількість номерів або будинків.</span></li>
    <li>${icon('check')}<span>Задачу, яку хочете вирішити, та зручний спосіб зв’язку.</span></li>
    <li>${icon('check')}<span>Назву чинної PMS, каналу продажу чи модель обладнання, якщо питання стосується підключення.</span></li>
   </ul>
   <div id="приклад-короткого-звернення" class="contact-example" tabindex="-1">
    <h3>Приклад короткого звернення</h3>
    <p>«Керуємо готелем на 18 номерів. Хочемо, щоб рецепція бачила в PMS, які номери готові до заїзду. Зручно отримати відповідь у Telegram».</p>
   </div>
  </section>
  <section id="якщо-питання-стосується-чинного-замовлення" class="service-panel" tabindex="-1">
   <h2>Якщо вже є замовлення або стався збій</h2>
   <p>Для замовлення вкажіть дату, номер за наявності й адресу електронної пошти, використану під час оформлення. Якщо стався збій, додайте час, очікувану дію та фактичний результат.</p>
   <p class="contact-safety">${icon('shield')}<span>Приховайте дані гостей на знімках екрана. Не надсилайте паролі, дані карток або коди доступу.</span></p>
   <ul class="contact-order-links" role="list">
    <li><a href="/refunds">Порядок повернення коштів</a></li>
    <li><a href="/offer">Умови надання доступу</a></li>
   </ul>
  </section>
 </div>
 <section id="contact-request" class="prepared-request contact-request" tabindex="-1">
  <div id="що-буде-після-запиту" tabindex="-1"><h2>Надішліть запит команді VDALO</h2><p>Залиште контакти, якщо потрібна допомога з тестом або підключенням. Команда зв’яжеться з вами й погодить наступний крок.</p></div>
  <button class="button button-primary" type="button" data-open="audit">Надіслати запит ${icon('arrow')}</button>
 </section>
 </div>`;
}
