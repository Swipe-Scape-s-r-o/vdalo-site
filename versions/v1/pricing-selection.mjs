import {assetVersion} from './assets.mjs';
import {escapeHtml as e} from './content-revisions/html-fragments.mjs';
import {propertyArtworkUrl,propertyTypes} from './property-types.mjs';
import {pricingPropertyTypes,pricingQuantityLimit,pricing2027FreeCopy,pricing2027Groups,pricing2027Modules,pricing2027Presets,pricing2027Terms,pricingModuleListRate} from './public/pricing-2027-model.js';
import {signupHref} from './signup-links.mjs';

export const pricingSelectionStyles = `<link rel="stylesheet" href="/v1/pricing-selection.css?v=${assetVersion('pricing-selection.css')}">`;
export const pricingSelectionAssets = `${pricingSelectionStyles}<script type="module" src="/v1/pricing-selection.js?v=${assetVersion('pricing-selection.js')}&amp;model=${assetVersion('pricing-2027-model.js')}"></script>`;

const pricingTypesByKey = new Map(pricingPropertyTypes.map(type=>[type.key,type]));
const fixedPricePeriod = `до ${pricing2027Terms.fixedUntil} включно`;

function renderPriceGuarantee() {
 return `<p class="price-guarantee"><strong>Гарантія ціни ${fixedPricePeriod}.</strong> Ціни на базову PMS і платні модулі за моделлю 2027 залишаються фіксованими.</p>`;
}

function renderPropertyOptions() {
 return propertyTypes.filter(({key})=>pricingTypesByKey.has(key)).map(({key,singularLabel,artwork})=>{
  const {id}=pricingTypesByKey.get(key);
  const smallImage=propertyArtworkUrl(artwork,480);
  const largeImage=propertyArtworkUrl(artwork,768);
  return `<label class="price-property-card">
    <input type="radio" name="property" value="${id}" required>
    <span class="price-property-media"><img src="${smallImage}" srcset="${smallImage} 480w, ${largeImage} 768w" sizes="(max-width: 640px) 44vw, (max-width: 999px) 30vw, 238px" width="768" height="512" alt="" loading="lazy" decoding="async"></span>
    <span class="price-property-name">${e(singularLabel)}</span><span class="price-property-indicator" aria-hidden="true"></span>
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
  <p class="price-selection-intro">${e(home ? 'Оберіть тип об’єкта й кількість, щоб побачити базову ціну. Для 1–2 одиниць розміщення базова PMS безкоштовна. Потрібні платні модулі можна вибрати далі.' : pricing2027FreeCopy)}</p>
  ${renderPriceGuarantee()}
  <form class="price-selection" action="/pricing#pricing-modules" method="get" data-price-selection>
   <div class="price-selection-summary" hidden>
    <strong data-price-selected></strong>
    <button type="button" class="price-link-control" data-change-property aria-controls="price-picker">Змінити тип</button>
   </div>
   <fieldset class="price-property-picker" id="price-picker">
    <legend>Оберіть тип об’єкта</legend>
    <div class="price-properties-grid">${renderPropertyOptions()}</div>
   </fieldset>
   <div class="price-selection-footer">
    <div class="price-quantities">
     ${renderQuantityInput('price-unit-count','quantity')}
     ${renderQuantityInput('price-extra-count','extraQuantity',true)}
     <button type="button" class="price-link-control" data-price-mixed aria-expanded="false" aria-controls="price-extra-row" hidden>Додати інший тип житла</button>
     <p id="price-quantity-note">Спочатку оберіть тип об’єкта.</p>
    </div>
    <div class="price-base">
     <span>Базова PMS</span>
     <output data-price-base for="price-unit-count price-extra-count" aria-live="polite">Вкажіть кількість</output>
     <small>Оцінка за моделлю 2027</small>
    </div>
    <div class="price-selection-actions">
     <a class="button" data-price-free href="${e(signupHref(home?'home_pricing_free':'pricing_free'))}" hidden>Зареєструвати об’єкт безкоштовно</a>
     <button type="submit" class="button" data-price-next disabled>Далі до модулів <span aria-hidden="true">→</span></button>
     <a class="button outline" data-price-consult data-open="audit" data-location="pricing-individual" href="/contact#contact-request" hidden>Уточнити розрахунок</a>
     <a class="price-link-control" data-price-large data-open="audit" data-location="pricing-large" href="/contact#contact-request" hidden>Обговорити впровадження</a>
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
    <div class="price-compact-total">
     <span data-compact-total></span>
     <a href="#price-quote">До підсумку ↓</a>
    </div>
    <details class="price-custom-modules">
     <summary>Зібрати свій набір</summary>
     ${Object.entries(pricing2027Groups).map(([group,label])=>`<fieldset class="price-module-group"><legend>${e(label)}</legend>${pricing2027Modules.filter(item=>item.group===group).map(renderModuleOption).join('')}</fieldset>`).join('')}
    </details>
   </div>
   <aside class="price-quote" id="price-quote" tabindex="-1" aria-labelledby="price-quote-title">
    <h3 id="price-quote-title">Ваш розрахунок</h3>
    <label class="price-period">Період оплати
     <select data-quote-period><option value="1">Щомісяця</option><option value="6">6 місяців · знижка на PMS ${pricing2027Terms.periodDiscounts[6]}%</option><option value="12">12 місяців · знижка на PMS ${pricing2027Terms.periodDiscounts[12]}%</option></select>
    </label>
    <dl data-quote-lines></dl>
    <div class="price-quote-total" aria-live="polite">
     <span data-quote-total-label>Разом за місяць</span>
     <strong data-quote-total></strong>
    </div>
    <div class="price-share">
     <button type="button" class="button" data-share-quote>Поділитися розрахунком</button>
     <input aria-label="Посилання на розрахунок" data-share-link hidden readonly>
     <span role="status" data-share-status></span>
    </div>
    <p class="price-quote-note"><span data-price-date></span> <strong>Ціни VDALO зафіксовано ${fixedPricePeriod}.</strong> Комісії провайдерів і додаткові роботи узгоджуються окремо.</p>
    <div class="price-quote-request">
     <form data-price-request data-kind="contact" data-form-variant="pricing-connection" data-clarity-mask="true" method="post" action="/api/leads/audit" novalidate>
      <input type="hidden" name="property_type">
      <input type="hidden" name="units">
      <input type="hidden" name="pain">
      <div class="honey" aria-hidden="true"><label for="price-request-website">Вебсайт</label><input id="price-request-website" name="website" tabindex="-1" autocomplete="off"></div>
      <fieldset disabled>
       <legend>Заявка на підключення</legend>
       <p>Передамо ваш розрахунок команді. Вам зателефонують, щоб узгодити умови підключення.</p>
       <div class="field">
        <label for="price-request-name">Ваше ім’я</label>
        <input id="price-request-name" name="name" autocomplete="name" required minlength="2" maxlength="100" aria-describedby="price-request-name-error">
        <span class="field-error" id="price-request-name-error"></span>
       </div>
       <div class="field">
        <label for="price-request-phone">Номер телефону</label>
        <input id="price-request-phone" name="contact" type="tel" inputmode="tel" autocomplete="tel" required maxlength="40" aria-describedby="price-request-phone-error">
        <span class="field-error" id="price-request-phone-error"></span>
       </div>
       <div class="price-quote-consent">
        <label><input type="checkbox" name="consent" required aria-describedby="price-request-consent-error"><span>Погоджуюся на обробку контактів для відповіді на заявку.</span></label>
        <a href="/privacy" target="_blank" rel="noopener">Політика конфіденційності</a>
        <span class="field-error" id="price-request-consent-error"></span>
       </div>
       <p class="form-status" role="status" aria-live="polite"></p>
       <button class="button form-submit" type="submit" data-label="Надіслати заявку">Надіслати заявку</button>
      </fieldset>
     </form>
     <div class="form-success" hidden tabindex="-1">
      <h4>Заявку отримано</h4>
      <p>Зателефонуємо за вказаним номером, щоб обговорити підключення обраного набору.</p>
     </div>
    </div>
   </aside>
  </div>
  <a class="price-link-control" href="#pricing-calculator">Змінити об’єкт або кількість</a>
 </section>`;
}

export function render2027ModuleCatalog() {
 return `<div class="price-public-catalog" id="catalog-pricing-2027">
  <p>${e(pricing2027FreeCopy)}</p>
  ${renderPriceGuarantee()}
  ${Object.entries(pricing2027Groups).map(([group,label])=>`<h3>${e(label)}</h3><dl>${pricing2027Modules.filter(item=>item.group===group).map(module=>`<div><dt><a href="${module.href}">${e(module.name)}</a></dt><dd>${e(pricingModuleListRate(module))}${module.status?`<small>${e(module.status)}</small>`:''}</dd></div>`).join('')}</dl>`).join('')}
  <p><a class="button" href="/pricing#pricing-calculator">Розрахувати вартість для свого об’єкта</a></p>
 </div>`;
}
