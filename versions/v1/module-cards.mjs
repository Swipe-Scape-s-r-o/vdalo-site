import {escapeHtml as e} from './content-revisions/html-fragments.mjs';
import {propertyTypes} from './property-types.mjs';
import {pricingPropertyTypes, pricing2027Groups, pricing2027Modules, pricingModuleListRate, pricingQuantityLimit} from './public/pricing-2027-model.js';

const terms={
 booking:'Гість обирає дати й бронює на сайті. Для оплати карткою підключіть WayForPay окремо.',
 website:'Для сайту з розширеними можливостями. Базова вітрина входить у PMS, бронювання оплачується окремо.',
 domain:'Для власної адреси сайту. Умови реєстрації та продовження домену уточніть окремо.',
 channels:'Вартість залежить від кількості одиниць розміщення. Спочатку звірте сумісність своїх каналів.',
 dynamic:'Автопілот ціни змінює тариф у заданих вами межах. Ручну ціну контролює команда.',
 'guest-page':'Гість відкриває інструкції та послуги за посиланням або QR-кодом. Тариф залежить від кількості одиниць розміщення.',
 'guest-app':'Окремий модуль із власним тарифом. Перед підключенням уточніть функції застосунку для вашого об’єкта.',
 kiosk:'Вкажіть, скільки кіосків потрібно для заселення. Вартість обладнання узгоджується окремо.',
 pins:'Потрібно перевірити строк дії PIN-коду та резервний спосіб входу.',
 locks:'Спершу погодьте модель замка й спосіб підключення.',
 messaging:'Для листування з гостями. Тариф залежить від типу об’єкта та кількості одиниць розміщення.',
 telegram:'Працівники бачать заїзди, виїзди й запити гостей, беруть завдання в роботу та позначають їх виконаними.',
 whatsapp:'Спосіб підключення та додаткові витрати залежать від використання.',
 spa:'Порахуйте ресурси, які можна забронювати на певну годину окремо один від одного.',
 halls:'Вкажіть кількість залів, для яких потрібне окреме бронювання.',
 tasks:'Призначайте виконавця й термін для кожного завдання. Статус готовності номера можна вести в базовій PMS.',
 minibar:'Додавання позицій до рахунку за проживання проходить тестування.',
 finance:'Для обліку та звітів понад базові операції з нарахуваннями й оплатами.',
 analytics:'Для детальнішого аналізу продажів. Базові тарифи на проживання налаштовуються в PMS.'
};

function card(m) {
 const status=m.status || 'Окремий модуль';
 const details=m.id==='guest-app'?'/hotel-guest-app#guest-options':m.href;
 const unit=m.tiers?'До 20, від 21 до 50, від 51 одиниці відповідно.':m.rule==='progressive'?'Сума залежить від кількості.':'';
 return `<article class="module-choice" id="option-${m.id}" data-option="${m.id}">
  <span class="module-condition${m.status?' is-pending':''}">${e(status)}</span>
  <h4><a href="${details}">${e(m.name)}</a></h4>
  <p>${e(terms[m.id])}</p>
  <div class="module-rate"><strong>${e(pricingModuleListRate(m))}</strong>${unit?`<small>${e(unit)}</small>`:''}</div>
  ${m.status?`<a href="/contact" data-location="module-catalog" data-open="audit" data-interest="${e(m.name)}" class="module-ask">Уточнити умови ↗</a>`:
   `<div data-option-controls hidden>
    ${m.count?`<label class="module-count">${e(m.count)}<input type="number" min="1" max="${pricingQuantityLimit}" value="1" inputmode="numeric" data-catalog-count></label>`:''}
    <span data-option-amount></span>
    <button type="button" aria-pressed="false" aria-label="Додати до розрахунку · ${e(m.name)}" data-add-module>Додати до розрахунку</button>
   </div>`}
 </article>`;
}

export function moduleCards(){
 const groups=Object.entries(pricing2027Groups);
 return `<div class="module-controls" data-catalog-controls hidden>
  <label>Тип об’єкта<select data-catalog-type>${propertyTypes.flatMap(({key,singularLabel})=>{
   const type=pricingPropertyTypes.find(item=>item.key===key);
   return type?[`<option value="${type.id}">${e(singularLabel)}</option>`]:[];
  }).join('')}</select></label>
  <label><span data-catalog-label>Кількість номерів</span><input type="number" data-catalog-quantity required min="1" max="${pricingQuantityLimit}" inputmode="numeric"></label>
  <label hidden><span data-catalog-extra-label></span><input type="number" data-catalog-extra min="0" max="${pricingQuantityLimit}" inputmode="numeric"></label>
  <p data-catalog-note></p>
 </div>
 <div class="module-summary" data-catalog-summary hidden>
  <span role="status" aria-atomic="true"></span>
  <a href="/pricing#pricing-calculator" data-catalog-next>Перейти до розрахунку ↗</a>
 </div>
 <nav class="module-jump" aria-label="Групи модулів">${groups.map(([group,label])=>`<a href="#modules-${group}">${e(label)}</a>`).join('')}</nav>
 ${groups.map(([group,label])=>`<h3 id="modules-${group}">${e(label)}</h3><div class="module-choices">${pricing2027Modules.filter(m=>m.group===group).map(card).join('')}</div>`).join('')}`;
}
