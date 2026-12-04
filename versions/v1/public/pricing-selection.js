const modelUrl = new URL('./pricing-2027-model.js', import.meta.url);
const modelVersion = new URL(import.meta.url).searchParams.get('model');
if (modelVersion) modelUrl.searchParams.set('v', modelVersion);
const {pricingPropertyTypes, pricingQuantityLimit, pricingEstimate, readPricingQuantity, pricing2027Presets, pricing2027Quote, pricingMoney, pricing2027Modules} = await import(modelUrl.href);

const form = globalThis.document?.querySelector('[data-price-selection]');
if (form) initPricingSelection(form);

function initPricingSelection(form) {
 const primary = form.elements.namedItem('quantity');
 const extra = form.elements.namedItem('extraQuantity');
 const mixed = form.querySelector('[data-price-mixed]');
 const note = form.querySelector('#price-quantity-note');
 const selected = form.querySelector('[data-price-selected]');
 const price = form.querySelector('[data-price-base]');
 const next = form.querySelector('[data-price-next]');
 const free = form.querySelector('[data-price-free]');
 const consult = form.querySelector('[data-price-consult]');
 const large = form.querySelector('[data-price-large]');
 const handoff = document.querySelector('[data-price-handoff]');
 const legacy = document.querySelector('[data-pricing-current]');
 const modules = document.getElementById('pricing-modules');
 const updateModules = modules ? initPricingModules(modules) : null;
 const radios = [...form.querySelectorAll('input[name="property"]')];
 const stepButtons = [...form.querySelectorAll('[data-price-step]')];
 const number = new Intl.NumberFormat('uk-UA');
 const amount = value => `${number.format(value)} грн/міс`;
 const unitsLabel = value => `${number.format(value)} ${value % 10 === 1 && value % 100 !== 11 ? 'одиниця' : value % 10 >= 2 && value % 10 <= 4 && (value % 100 < 12 || value % 100 > 14) ? 'одиниці' : 'одиниць'}`;
 const setText = (element, value) => {
  if (element.textContent !== value) element.textContent = value;
 };
 let type, addExtra = false;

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
  const invalid = (input, value) => !input.disabled && value === null && (input.value !== '' || input.validity.badInput);
  primary.setAttribute('aria-invalid', String(invalid(primary, first)));
  extra.setAttribute('aria-invalid', String(invalid(extra, second)));
  for (const button of stepButtons) {
   const input = button.getAttribute('aria-controls') === primary.id ? primary : extra;
   const value = quantity(input);
   button.disabled = input.disabled || (button.dataset.priceStep === '-1' ? value === null || value <= Number(input.min) : value === pricingQuantityLimit);
  }
  selected.hidden = !type;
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
   updateModules(estimate && !estimate.personal ? {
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

 const params = new URLSearchParams(location.search);
 const saved = history.state?.vdaloPricingSelection;
 const startProperty = params.get('property') ?? saved?.property;
 const initialRadio = radios.find(radio=>radio.value === startProperty);
 if (initialRadio) {
  const fromQuery = params.has('property');
  choose(initialRadio, fromQuery ? {
   quantity:params.get('quantity'),
   extraQuantity:params.has('extraQuantity') ? params.get('extraQuantity') : undefined
  } : saved);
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
   const url = new URL(form.action);
   url.search = new URLSearchParams(configuration);
   history.replaceState({...history.state, vdaloPricingSelection:configuration}, '', url);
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

function initPricingModules(section) {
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
  if (!context) {
   requestFields.disabled = true;
   return;
  }
  const months = Number(period.value);
  const periodSuffix = months===1 ? '/міс' : ` за ${months} міс.`;
  const quote = pricing2027Quote({...context,selection,months});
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
  total.textContent = quote ? pricingMoney(quote.totalCents) : 'Вкажіть цілу кількість для вибраних модулів';
 }

 section.addEventListener('change',event=>{
  const target = event.target;
  if (target.name==='price-preset') {
   const preset = pricing2027Presets.find(item=>item.id===target.value);
   for (const option of options) option.checked = preset.modules.includes(option.value);
  } else if (target.matches('[data-quote-module]')) {
   const selected = options.filter(option=>option.checked).map(option=>option.value);
   for (const radio of presets) {
    const preset = pricing2027Presets.find(item=>item.id===radio.value);
    radio.checked = selected.length===preset.modules.length && selected.every(id=>preset.modules.includes(id));
   }
  } else if (target !== period && !target.matches('[data-quote-count]')) return;
  updateQuote();
 });
 section.addEventListener('input',event=>{
  if (event.target.matches('[data-quote-count]')) updateQuote();
 });

 return value=>{
  context = value;
  config.hidden = !context;
  hint.hidden = !!context;
  updateQuote();
 };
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
