const modelUrl = new URL('./pricing-2027-model.js', import.meta.url);
const modelVersion = new URL(import.meta.url).searchParams.get('model');
if (modelVersion) modelUrl.searchParams.set('v', modelVersion);
const {pricingPropertyTypes, pricingQuantityLimit, pricingEstimate, readPricingQuantity, pricing2027Presets, pricing2027Quote, pricingMoney, pricing2027Modules, pricingSharePath, readSharedModules,rememberProperty,propertyContext} = await import(modelUrl.href);

const form = globalThis.document?.querySelector('[data-price-selection]');
if (form) initPricingSelection(form);

if(globalThis.document?.querySelector('[data-module-link]')){
 const updateLinks=()=>{
  const context=propertyContext(new URLSearchParams(location.search));
  const type=pricingPropertyTypes.find(t=>t.id===context.get('property'));
  const estimate=type && pricingEstimate(type,readPricingQuantity(context.get('quantity')),readPricingQuantity(context.get('extraQuantity')??'0'));
  const rate=document.querySelector('[data-channel-rate]');
  if(rate){
   const quote=estimate&&!estimate.personal&&pricing2027Quote({units:estimate.units,type:type.id,selection:{channels:1}});
   const module=pricing2027Modules.find(m=>m.id==='channels');
   rate.querySelector('p').textContent=quote
    ? `Одиниць розміщення · ${estimate.units}. Базова PMS ${pricingMoney(quote.baseCents)} + Channel Manager ${pricingMoney(quote.lines[0].cents)}.`
    : estimate?.personal?'Для цього формату вартість уточнюємо індивідуально.'
    : `Channel Manager · ${pricingMoney(module.price*100)} + ${pricingMoney(module.perUnitCents)} за одиницю розміщення на місяць. Базова PMS окремо.`;
   if(quote){
    const total=document.createElement('strong');
    total.textContent=`Разом ${pricingMoney(quote.monthlyCents)}/міс`;
    rate.querySelector('p').append(total);
   }
   rate.querySelector('a').textContent=quote?'Переглянути розрахунок':estimate?.personal?'Запросити розрахунок':'Вказати кількість і порахувати';
   rate.hidden=false;
  }
  for(const a of document.querySelectorAll('[data-module-link]')){
   const params=new URLSearchParams(context);
   params.set('modules',a.dataset.moduleLink);
   a.href='/pricing?'+params+(estimate&&!estimate.personal?'#pricing-modules':'#pricing-calculator');
  }
 };
 updateLinks();
 window.addEventListener('pageshow',updateLinks);
}

function initPricingSelection(form) {
 const primary = form.elements.namedItem('quantity');
 const extra = form.elements.namedItem('extraQuantity');
 const mixed = form.querySelector('[data-price-mixed]');
 const note = form.querySelector('#price-quantity-note');
 const selected = form.querySelector('[data-price-selected]');
 const summary = form.querySelector('.price-selection-summary');
 const picker = form.querySelector('#price-picker');
 const changeType = form.querySelector('[data-change-property]');
 const price = form.querySelector('[data-price-base]');
 const next = form.querySelector('[data-price-next]');
 const free = form.querySelector('[data-price-free]');
 const consult = form.querySelector('[data-price-consult]');
 const large = form.querySelector('[data-price-large]');
 const handoff = document.querySelector('[data-price-handoff]');
 const legacy = document.querySelector('[data-pricing-current]');
 const modules = document.getElementById('pricing-modules');
 const params = new URLSearchParams(location.search);
 const quotePanel = modules ? initPricingModules(modules,params) : null;
 const incoming=form.querySelector('[data-incoming-modules]');
 if(incoming && params.has('modules')){
  const shared=readSharedModules(params);
  const items=pricing2027Modules.filter(m=>shared?.selection[m.id]).map(m=>m.name);
  if(items.length){
   incoming.hidden=false;
   incoming.textContent='У розрахунку · '+items.join(' + ');
  }
 }
 const radios = [...form.querySelectorAll('input[name="property"]')];
 const stepButtons = [...form.querySelectorAll('[data-price-step]')];
 const number = new Intl.NumberFormat('uk-UA');
 const amount = value => `${number.format(value)} грн/міс`;
 const unitsLabel = value => `${number.format(value)} ${value % 10 === 1 && value % 100 !== 11 ? 'одиниця' : value % 10 >= 2 && value % 10 <= 4 && (value % 100 < 12 || value % 100 > 14) ? 'одиниці' : 'одиниць'}`;
 const setText = (element, value) => {
  if (element.textContent !== value) element.textContent = value;
 };
 let type, addExtra = false;
 const seenPrices = new Set();
 const observePrice = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
  for (const entry of entries) {
   if (!entry.isIntersecting || !type) continue;
   const step = entry.target===price ? 'base' : 'total';
   if (seenPrices.has(step)) continue;
   seenPrices.add(step);
   window.vdaloConsent?.measure?.('pricing_view',{price_step:step,property_type:type.id});
  }
 }) : null;

 function quantity(input) {
  return input.validity.badInput || input.validity.rangeUnderflow ? null : readPricingQuantity(input.value);
 }

 function update() {
  const hasExtra = Boolean(type?.extra || addExtra);
  primary.disabled = !type;
  primary.min = hasExtra ? '0' : '1';
  extra.disabled = !hasExtra;
  extra.min = '0';
  extra.closest('.price-quantity-row').hidden = !hasExtra;
  mixed.hidden = !type?.optional;
  mixed.setAttribute('aria-expanded', String(addExtra));
  setText(mixed, addExtra ? 'Прибрати додаткове поле' : 'Додати інший тип житла');
  setText(primary.labels[0], type?.quantity || 'Кількість');
  if (hasExtra) setText(extra.labels[0], type.extra || type.optional);

  const first = quantity(primary);
  const second = hasExtra ? quantity(extra) : 0;
  const estimate = type ? pricingEstimate(type, first, second) : null;
  if(type)rememberProperty(type.id,first,hasExtra?second:null);
  if(incoming)incoming.hidden=Boolean(estimate)||!incoming.textContent;
  observePrice?.disconnect();
  if (estimate && !estimate.personal) {
   observePrice?.observe(price);
   if (modules) observePrice?.observe(modules.querySelector('[data-quote-total]'));
  }
  const invalid = (input, value) => !input.disabled && value === null && (input.value !== '' || input.validity.badInput);
  primary.setAttribute('aria-invalid', String(invalid(primary, first)));
  extra.setAttribute('aria-invalid', String(invalid(extra, second)));
  for (const button of stepButtons) {
   const input = button.getAttribute('aria-controls') === primary.id ? primary : extra;
   const value = quantity(input);
   button.disabled = input.disabled || (button.dataset.priceStep === '-1' ? value === null || value <= Number(input.min) : value === pricingQuantityLimit);
  }
  setText(selected, type ? radios.find(radio=>radio.checked).labels[0].querySelector('.price-property-name').textContent : '');
  const invalidQuantity = invalid(primary, first) || invalid(extra, second) || (first !== null && second !== null && first + second > pricingQuantityLimit);
  setText(note, !type ? 'Спочатку оберіть тип об’єкта.'
   : invalidQuantity ? 'Вкажіть цілу кількість. Загалом до 9 999 одиниць.'
   : type.id === 'hostel' ? 'Кімнату, яку можна забронювати цілком або по ліжках, враховуйте лише один раз.'
   : hasExtra ? 'Вкажіть кількість місць розміщення, які гість може забронювати окремо.'
   : '');
  setText(price, !estimate ? 'Вкажіть кількість' : estimate.personal ? 'Індивідуальний розрахунок' : amount(estimate.monthly));
  const isFree = estimate?.monthly === 0;
  next.hidden = Boolean(estimate?.personal);
  next.disabled = !estimate || estimate.personal;
  next.firstChild.textContent = isFree ? 'Додати модулі ' : 'Далі до модулів ';
  next.classList.toggle('outline', isFree);
  free.hidden = !isFree;
  consult.hidden = !estimate?.personal;
  large.hidden = !estimate || estimate.personal || estimate.units <= 150;
  for (const link of [consult, large]) {
   if (!link.hidden) {
    const quantities = [`${type.quantity}: ${first}`];
    if (hasExtra) quantities.push(`${type.extra || type.optional}: ${second}`);
    link.dataset.interest = `Розрахунок VDALO для «${selected.textContent}». ${quantities.join(', ')}.`;
   } else delete link.dataset.interest;
  }
  if (handoff) {
   quotePanel.update(estimate && !estimate.personal ? {
    units:estimate.units,type:type.id,propertyLabel:selected.textContent,quantity:first,extraQuantity:hasExtra ? second : null
   } : null);
   handoff.hidden = !estimate || estimate.personal;
   if (!handoff.hidden) setText(handoff, `${selected.textContent} · ${unitsLabel(estimate.units)} · Базова PMS ${amount(estimate.monthly)}`);
  }
 }

 function choose(radio, state={}) {
  type = pricingPropertyTypes.find(property=>property.id === radio?.value);
  if (!type) return;
  radio.checked = true;
  addExtra = Boolean(type.optional && state.extraQuantity !== undefined);
  const hasExtra = Boolean(type.extra || addExtra);
  primary.value = readPricingQuantity(state.quantity) ?? (hasExtra ? '0' : '');
  extra.value = hasExtra ? readPricingQuantity(state.extraQuantity) ?? '0' : '';
  update();
 }

 function collapsePicker(focus) {
  picker.hidden = true;
  summary.hidden = false;
  if (focus) {
   primary.focus({preventScroll:true});
   primary.select();
   form.scrollIntoView({block:'start',behavior:'instant'});
  }
 }
 changeType.addEventListener('click',()=>{
  summary.hidden = true;
  picker.hidden = false;
  const current = radios.find(radio=>radio.checked);
  current.focus({preventScroll:true});
  current.closest('label').scrollIntoView({block:'center',behavior:'instant'});
 });
 // Arrow keys explore the native radio group. Enter or Space confirms the focused option.
 let arrowKey = false;
 picker.addEventListener('keydown',event=>{
  arrowKey = event.key.startsWith('Arrow');
  if (event.key==='Enter') {
   event.preventDefault();
   event.target.click();
  }
 });
 picker.addEventListener('keyup',()=>{arrowKey=false;});
 picker.addEventListener('click',event=>{
  const radio = event.target;
  if (radio.name!=='property' || (arrowKey && !event.detail)) return;
  if (radio.value!==type?.id) choose(radio);
  collapsePicker(true);
 });
 primary.addEventListener('focus',()=>{if(type && !picker.hidden) collapsePicker(false);});
 const saved = history.state?.vdaloPricingSelection;
 const startProperty = params.get('property') ?? saved?.property;
 const initialRadio = radios.find(radio=>radio.value === startProperty);
 if (initialRadio) {
  const fromQuery = params.has('property');
  choose(initialRadio, fromQuery ? {
   quantity:params.get('quantity'),
   extraQuantity:params.has('extraQuantity') ? params.get('extraQuantity') : undefined
  } : saved);
  collapsePicker(false);
 }

 form.addEventListener('change', event=>{
  if (event.target.name === 'property') {
   if (event.target.value !== type?.id) choose(event.target);
  } else if (event.target === primary || event.target === extra) update();
 });
 form.addEventListener('input', event=>{
  if (event.target === primary || event.target === extra) update();
 });
 mixed.addEventListener('click', ()=>{
  addExtra = !addExtra;
  extra.value = addExtra ? '0' : '';
  update();
  if (addExtra) extra.focus();
 });
 for (const button of stepButtons) button.addEventListener('click', ()=>{
  const input = button.getAttribute('aria-controls') === primary.id ? primary : extra;
  const previous = quantity(input) ?? 0;
  input.value = Math.max(Number(input.min), Math.min(pricingQuantityLimit, previous + Number(button.dataset.priceStep)));
  update();
 });
 form.addEventListener('submit', event=>{
  if (next.disabled) {
   event.preventDefault();
   return;
  }
  const configuration = Object.fromEntries(new FormData(form));
  if (modules) {
   event.preventDefault();
   quotePanel.sync(true);
   modules.focus({preventScroll:true});
   modules.scrollIntoView();
  } else history.replaceState({...history.state, vdaloPricingSelection:configuration}, '');
 });

 if (legacy) {
  const openLegacyTarget = ()=>{
   const hash = location.hash.slice(1);
   const target = document.getElementById(hash);
   if (!target || !legacy.contains(target)) return;
   legacy.open = true;
   requestAnimationFrame(()=>target.scrollIntoView());
  };
  window.addEventListener('hashchange', openLegacyTarget);
  openLegacyTarget();
 }
}

function initPricingModules(section,params) {
 const config = section.querySelector('[data-price-config]');
 const hint = section.querySelector('[data-price-setup-hint]');
 const period = section.querySelector('[data-quote-period]');
 const options = [...section.querySelectorAll('[data-quote-module]')].filter(input=>!input.disabled);
 const presets = [...section.querySelectorAll('[name="price-preset"]')];
 const counts = new Map([...section.querySelectorAll('[data-quote-count]')].map(input=>[input.dataset.quoteCount,input]));
 const lines = section.querySelector('[data-quote-lines]');
 const total = section.querySelector('[data-quote-total]');
 const totalLabel = section.querySelector('[data-quote-total-label]');
 const request = section.querySelector('[data-price-request]');
 const requestFields = request.querySelector('fieldset');
 const share = section.querySelector('[data-share-quote]');
 const copy = section.querySelector('[data-share-link]');
 const feedback = section.querySelector('[data-share-status]');
 const compact = section.querySelector('[data-compact-total]');
 const custom = section.querySelector('.price-custom-modules');
 const shared = readSharedModules(params);
 let path = '', restoreFailed = !shared;
 if (shared) {
  period.value = String(shared.months);
  for (const option of options) {
   option.checked = Object.hasOwn(shared.selection,option.value);
   if (option.checked && counts.has(option.value)) counts.get(option.value).value = String(shared.selection[option.value]);
  }
  matchPreset();
  if (!presets.some(r=>r.checked)) custom.open = true;
 }
 section.querySelector('[data-price-date]').textContent = 'Розраховано на '+new Date().toLocaleDateString('uk-UA',{timeZone:'Europe/Kyiv'})+'.';
 function matchPreset(){
  const selected = options.filter(option=>option.checked).map(option=>option.value);
  for (const radio of presets) {
   const preset = pricing2027Presets.find(item=>item.id===radio.value);
   radio.checked = selected.length===preset.modules.length && selected.every(id=>preset.modules.includes(id));
  }
 }
 function sync(jump=false) {
  if (!path) return;
  const url = new URL(location.href);
  const clean = new URL(path,url);
  for (const key of ['property','quantity','extraQuantity','modules','months']) {
   if (clean.searchParams.has(key)) url.searchParams.set(key,clean.searchParams.get(key));
   else url.searchParams.delete(key);
  }
  if (jump) url.hash = clean.hash;
  if (url.href!==location.href) history.replaceState(history.state,'',url);
 }
 share.addEventListener('click',async()=>{
  if (!path) return;
  const current = path;
  const sharedUrl = new URL(path,location.origin);
  sharedUrl.hash = 'price-quote';
  const url = sharedUrl.href;
  try {
   await navigator.clipboard.writeText(url);
   window.vdaloConsent?.measure?.('pricing_share',{period_months:period.value});
   if (path===current) feedback.textContent = 'Посилання скопійовано. Надішліть його колезі.';
  } catch {
   if (path!==current) return;
   copy.value = url;
   copy.hidden = false;
   copy.focus();
   copy.select();
   feedback.textContent = 'Скопіюйте виділене посилання.';
  }
 });
 let context;

 function updateQuote() {
  const selection = {};
  for (const option of options) {
   const count = counts.get(option.value);
   if (count) {
    count.disabled = !option.checked;
    count.closest('[data-quote-count-row]').hidden = !option.checked;
    const valid = !option.checked || (count.validity.valid && readPricingQuantity(count.value)>0);
    count.setAttribute('aria-invalid', String(!valid));
   }
   if (option.checked) selection[option.value] = count ? readPricingQuantity(count.value) : 1;
  }
  path = '';
  feedback.textContent = '';
  copy.hidden = true;
  copy.value = '';
  if (!context) {
   requestFields.disabled = true;
   return;
  }
  const months = Number(period.value);
  const periodSuffix = months===1 ? '/міс' : ` за ${months} міс.`;
  const quote = restoreFailed ? null : pricing2027Quote({...context,selection,months});
  share.disabled = !quote;
  if (quote) {
   path = pricingSharePath(context,selection,months);
   sync();
  }
  const preset = pricing2027Presets.find(item=>item.id===presets.find(radio=>radio.checked)?.value);
  request.elements.property_type.value = context.propertyLabel;
  request.elements.units.value = context.units;
  request.elements.pain.value = quote ? pricingRequestSummary(context,selection,preset,quote) : '';
  requestFields.disabled = !quote;
  for (const preset of pricing2027Presets) {
   const presetQuote = pricing2027Quote({...context,selection:Object.fromEntries(preset.modules.map(id=>[id,1])),months});
   section.querySelector(`[data-preset-rate="${preset.id}"]`).textContent = pricingMoney(presetQuote.totalCents)+periodSuffix;
  }
  const descriptions = quote ? [
   ['Базова PMS'+(quote.periodDiscount && quote.baseCents ? ` · знижка ${quote.periodDiscount}%` : ''), pricingMoney(quote.baseCents*months)],
   ...quote.lines.map(line=>[line.name,pricingMoney(line.cents*months)]),
   ...(quote.moduleDiscountCents ? [[`Знижка на модулі ${quote.modulePercent}%`,'−'+pricingMoney(quote.moduleDiscountCents*months)]] : [])
  ] : [];
  lines.replaceChildren(...descriptions.map(([label,price])=>{
   const row = document.createElement('div');
   const name = document.createElement('dt');
   const value = document.createElement('dd');
   name.textContent = label;
   value.textContent = price;
   row.append(name,value);
   return row;
  }));
  totalLabel.textContent = months===1 ? 'Разом за місяць' : `Разом за ${months} місяців`;
  total.textContent = quote ? pricingMoney(quote.totalCents) : restoreFailed
   ? 'Набір за посиланням недоступний. Оберіть модулі заново.'
   : 'Вкажіть цілу кількість для вибраних модулів';
  compact.textContent = quote ? total.textContent+periodSuffix : 'Перевірте вибір';
 }

 section.addEventListener('change',event=>{
  const target = event.target;
  if (target.name==='price-preset') {
   const preset = pricing2027Presets.find(item=>item.id===target.value);
   for (const option of options) option.checked = preset.modules.includes(option.value);
  } else if (target.matches('[data-quote-module]')) {
   matchPreset();
  } else if (target !== period && !target.matches('[data-quote-count]')) return;
  restoreFailed = false;
  updateQuote();
  if (path && !target.matches('[data-quote-count]')) {
   const details = {period_months:period.value,preset:presets.find(item=>item.checked)?.value || 'custom'};
   if (target.matches('[data-quote-module]')) {
    details.module_id = target.value;
    details.selected = target.checked ? 'yes' : 'no';
   }
   window.vdaloConsent?.measure?.('pricing_select',details);
  }
 });
 section.addEventListener('input',event=>{
  if (event.target.matches('[data-quote-count]')) updateQuote();
 });

 function update(value){
  context = value;
  config.hidden = !context;
  hint.hidden = !!context;
  if (!context) {
   // A previous valid quote must not survive in the address bar after a type change.
   const url = new URL(location.href);
   const current = form.elements.namedItem('property').value;
   if (current) url.searchParams.set('property',current);
   for (const key of ['quantity','extraQuantity']) url.searchParams.delete(key);
   if (url.hash==='#pricing-modules' || url.hash==='#price-quote') url.hash='pricing-calculator';
   if (url.href!==location.href) history.replaceState(history.state,'',url);
  }
  updateQuote();
 }
 return {update,sync};
}

export function pricingRequestSummary({type,propertyLabel,quantity,extraQuantity}, selection, preset, quote) {
 const property = pricingPropertyTypes.find(item=>item.id===type);
 const modules = quote.lines.map(({id,name})=>{
  const count = pricing2027Modules.find(item=>item.id===id).count;
  return count ? `${name} × ${selection[id]}` : name;
 });
 return [
  'Заявка на підключення з калькулятора тарифів VDALO',
  `Об’єкт: ${propertyLabel}`,
  `${property.quantity}: ${quantity}`,
  extraQuantity===null ? '' : `${property.extra || property.optional}: ${extraQuantity}`,
  `Набір: ${preset?.name || 'Свій набір'}`,
  `Модулі: ${modules.join(', ') || 'Лише базова PMS'}`,
  `Період оплати: ${quote.months} міс.`,
  `Попередня вартість за період: ${pricingMoney(quote.totalCents)}`,
 ].filter(Boolean).join('\n');
}
