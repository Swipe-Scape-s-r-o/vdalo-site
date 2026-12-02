import {assetUrl,assetVersion} from './assets.mjs';
import {escapeHtml as e} from './content-revisions/html-fragments.mjs';
import {propertyTypes} from './property-types.mjs';
import {pricingPropertyTypes,pricingQuantityLimit,pricing2027FreeCopy,pricing2027Groups,pricing2027Modules,pricing2027Presets,pricing2027Terms,pricingModuleListRate} from './public/pricing-2027-model.js';
import {signupHref} from './signup-links.mjs';

export const pricingSelectionStyles = `<link rel="stylesheet" href="/v1/pricing-selection.css?v=${assetVersion('pricing-selection.css')}">`;
export const pricingSelectionAssets = `${pricingSelectionStyles}<script type="module" src="/v1/pricing-selection.js?v=${assetVersion('pricing-selection.js')}"></script>`;

function renderPropertyOptions(types, sizes) {
 return types.map(type=>{
  const {label}=propertyTypes.find(property=>property.key===type.key);
  const image=width=>`/v1${assetUrl(`home-property-${type.key}-${width}.webp`)}`;
  return `<label class="price-property-card">
    <input type="radio" name="property" value="${type.id}" required>
    <span class="price-property-media"><img src="${image(480)}" srcset="${image(480)} 480w, ${image(768)} 768w" sizes="${sizes}" width="768" height="512" alt="" loading="lazy" decoding="async"></span>
    <span class="price-property-name">${e(label)}</span><span class="price-property-indicator" aria-hidden="true"></span>
   </label>`;
 }).join('');
}

function renderQuantityInput(id,name,hidden=false) {
 return `<div class="price-quantity-row"${hidden?' id="price-extra-row" hidden':''}>
   <label for="${id}" data-price-quantity-label>${hidden?'Інші одиниці розміщення':'Кількість'}</label>
   <div class="price-stepper">
    <button type="button" data-price-step="-1" aria-controls="${id}" aria-label="Зменшити кількість" disabled>−</button>
    <input id="${id}" name="${name}" type="number" min="1" max="${pricingQuantityLimit}" step="1" inputmode="numeric" aria-describedby="price-quantity-note" disabled required>
    <button type="button" data-price-step="1" aria-controls="${id}" aria-label="Збільшити кількість" disabled>+</button>
   </div>
  </div>`;
}

export function renderPricingSelection({home=false}={}) {
 const title=home?'Великі можливості. Доступний початок.':'Розрахуйте вартість VDALO';
 const heading=home?'h2':'h1';
 return `<${heading} id="price-selection-title">${title}</${heading}>
  <p class="price-selection-intro">${e(pricing2027FreeCopy)}</p>
  <form class="price-selection" action="/pricing#pricing-modules" method="get" data-price-selection>
   <fieldset class="price-property-picker">
    <legend>Яким об’єктом ви керуєте?</legend>
    <div class="price-properties-primary">${renderPropertyOptions(pricingPropertyTypes.slice(0,4),'(max-width: 640px) 42vw, 260px')}</div>
    <details class="price-properties-more">
     <summary><span class="price-more-open">Ще 6 типів</span><span class="price-more-close">Згорнути додаткові типи</span><span class="price-chevron" aria-hidden="true"></span></summary>
     <div class="price-properties-compact">${renderPropertyOptions(pricingPropertyTypes.slice(4),'(max-width: 640px) 42vw, 126px')}</div>
    </details>
   </fieldset>
   <div class="price-selection-footer">
    <div class="price-quantities">
     <strong class="price-selected-property" data-price-selected hidden></strong>
     ${renderQuantityInput('price-unit-count','quantity')}
     ${renderQuantityInput('price-extra-count','extraQuantity',true)}
     <button type="button" class="price-link-control" data-price-mixed aria-expanded="false" aria-controls="price-extra-row" hidden>Додати інший тип житла</button>
     <p id="price-quantity-note">Спочатку оберіть тип об’єкта.</p>
    </div>
    <div class="price-base">
     <span>Базова PMS</span>
     <output data-price-base for="price-unit-count price-extra-count" aria-live="polite">Вкажіть кількість</output>
     <small>Попередній розрахунок за моделлю 2027</small>
    </div>
    <div class="price-selection-actions">
     <a class="button" data-price-free href="${e(signupHref(home?'home_pricing_free':'pricing_free'))}" hidden>Почати безкоштовно</a>
     <button type="submit" class="button" data-price-next disabled>Далі до модулів <span aria-hidden="true">→</span></button>
     <a class="button outline" data-price-consult href="/contact" hidden>Уточнити розрахунок</a>
     <a class="price-link-control" data-price-large href="/contact" hidden>Обговорити впровадження</a>
    </div>
   </div>
   <noscript><p>Для розрахунку увімкніть JavaScript або <a href="/contact">зверніться до нас</a>.</p></noscript>
  </form>`;
}

function renderModuleOption(module) {
 return `<div class="price-module-option">
  <label><input type="checkbox" data-quote-module value="${module.id}"${module.status?' disabled':''}><span><strong>${e(module.name)}</strong>${module.status?`<small>${e(module.status)}</small>`:''}</span><span class="price-module-rate" data-module-rate="${module.id}">${e(pricingModuleListRate(module))}</span></label>
  ${module.count && !module.status?`<label class="price-module-count" data-quote-count-row hidden>${e(module.count)} <input type="number" min="1" step="1" max="${pricingQuantityLimit}" inputmode="numeric" value="1" data-quote-count="${module.id}" disabled></label>`:''}
 </div>`;
}

export function renderPricingModulesHandoff() {
 return `<section class="price-module-handoff" id="pricing-modules" tabindex="-1" aria-labelledby="price-modules-title">
  <h2 id="price-modules-title">Оберіть набір для свого об’єкта</h2>
  <p data-price-handoff hidden></p>
  <p data-price-setup-hint>Оберіть тип і вкажіть кількість у калькуляторі, щоб налаштувати модулі.</p>
  <div class="price-module-layout" data-price-config hidden>
   <div>
    <fieldset class="price-presets"><legend>Готові набори</legend>${pricing2027Presets.map((preset,i)=>`<label><input type="radio" name="price-preset" value="${preset.id}"${i===0?' checked':''}><span><strong>${e(preset.name)}</strong><small>${e(preset.description)}</small></span><strong data-preset-rate="${preset.id}"></strong></label>`).join('')}</fieldset>
    <details class="price-custom-modules">
     <summary>Зібрати свій набір</summary>
     ${Object.entries(pricing2027Groups).map(([group,label])=>`<fieldset class="price-module-group"><legend>${e(label)}</legend>${pricing2027Modules.filter(item=>item.group===group).map(renderModuleOption).join('')}</fieldset>`).join('')}
    </details>
   </div>
   <aside class="price-quote" aria-labelledby="price-quote-title">
    <h3 id="price-quote-title">Ваш розрахунок</h3>
    <label class="price-period">Період оплати
     <select data-quote-period><option value="1">Щомісяця</option><option value="6">6 місяців · знижка на PMS ${pricing2027Terms.periodDiscounts[6]}%</option><option value="12">12 місяців · знижка на PMS ${pricing2027Terms.periodDiscounts[12]}%</option></select>
    </label>
    <dl data-quote-lines></dl>
    <div class="price-quote-total" aria-live="polite">
     <span data-quote-total-label>Разом за місяць</span>
     <strong data-quote-total></strong>
     <small data-quote-equivalent hidden></small>
     <small data-quote-usd hidden>Доларову частину Channel Manager показано окремо.</small>
    </div>
    <p class="price-quote-note">Комісії провайдерів і додаткові роботи узгоджуються окремо.</p>
    <a class="button" href="/contact">Узгодити підключення</a>
   </aside>
  </div>
  <a class="price-link-control" href="#pricing-calculator">Змінити об’єкт або кількість</a>
 </section>`;
}

export function render2027ModuleCatalog() {
 return `<div class="price-public-catalog" id="catalog-pricing-2027">
  <p>${e(pricing2027FreeCopy)}</p>
  ${Object.entries(pricing2027Groups).map(([group,label])=>`<h3>${e(label)}</h3><dl>${pricing2027Modules.filter(item=>item.group===group).map(module=>`<div><dt><a href="${module.href}">${e(module.name)}</a></dt><dd>${e(pricingModuleListRate(module))}${module.status?`<small>${e(module.status)}</small>`:''}</dd></div>`).join('')}</dl>`).join('')}
  <p><a class="button" href="/pricing#pricing-calculator">Розрахувати вартість для свого об’єкта</a></p>
 </div>`;
}
