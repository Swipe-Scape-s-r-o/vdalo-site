const configElement = document.getElementById('tourist-tax-config');
let config = {};
try { config = JSON.parse(configElement?.textContent || '{}'); } catch {}

const ukrainianCount = (value, one, few, many) => {
  const count = Math.abs(Number(value));
  const lastTwo = count % 100;
  const last = count % 10;
  const form = lastTwo >= 11 && lastTwo <= 14 ? many
    : last === 1 ? one
      : last >= 2 && last <= 4 ? few
        : many;
  return `${value} ${form}`;
};
const formatPercent = value => `${new Intl.NumberFormat('uk-UA',{maximumFractionDigits:2}).format(Number(value))}%`;

const infographic = document.querySelector('.tt-infographic');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (infographic && !reduceMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('tt-motion-ready');
  const infographicObserver = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      infographic.classList.add('is-visible');
      infographicObserver.disconnect();
    }
  }, { threshold: 0.18 });
  infographicObserver.observe(infographic);
} else if (infographic) infographic.classList.add('is-visible');

const placesByRoute = new Map();
for (const place of [
  ...(Array.isArray(config.publicPlaces) ? config.publicPlaces : []),
  ...(Array.isArray(config.preliminaryPlaces) ? config.preliminaryPlaces : []),
  ...(Array.isArray(config.batchPlaces) ? config.batchPlaces : []),
]) {
  const previous = placesByRoute.get(place.route);
  placesByRoute.set(place.route, previous
    ? { ...previous, ...place, aliases: [previous.aliases, place.aliases].filter(Boolean).join(' ') }
    : place);
}
for (const alias of Array.isArray(config.identityAliases) ? config.identityAliases : []) {
  const place = placesByRoute.get(alias.route);
  if (place) place.aliases = [place.aliases, alias.aliases, alias.name].filter(Boolean).join(' ');
  else placesByRoute.set(alias.route, alias);
}
const places = [...placesByRoute.values()];
const calculatorPlaces = [...new Map([
  ...(Array.isArray(config.publicPlaces) ? config.publicPlaces : []),
  ...(Array.isArray(config.preliminaryPlaces) ? config.preliminaryPlaces.filter(place => place.calculatorAvailable) : []),
  ...(Array.isArray(config.batchPlaces) ? config.batchPlaces : []),
].map(place => [place.route, place])).values()];
const normalizePlaceQuery = value => value.trim().toLocaleLowerCase('uk-UA').replace(/[’'ʼ‘]/gu, '').replace(/\s+/g, ' ');
const matchPlaces = (list, query) => {
  const rank = name => name === query ? 0 : name.startsWith(query) ? 1 : 2;
  return list.filter(place => {
    const aliases = placesByRoute.get(place.route)?.aliases || '';
    return normalizePlaceQuery([place.name, aliases, place.katottg, place.community, place.region, place.district].filter(Boolean).join(' ')).includes(query);
  }).sort((a, b) => rank(normalizePlaceQuery(a.name)) - rank(normalizePlaceQuery(b.name)) || a.name.localeCompare(b.name, 'uk-UA'));
};
const directorySearchInput = document.getElementById('tt-place-search');
if (directorySearchInput) {
  const results = document.getElementById('tt-place-search-results');
  const status = document.getElementById('tt-place-search-status');
  let activeIndex = -1;
  const closeDirectoryResults = () => {
    results?.replaceChildren();
    if (results) { results.hidden = true; results.style.display = 'none'; }
    directorySearchInput.setAttribute('aria-expanded', 'false');
    directorySearchInput.removeAttribute('aria-activedescendant');
    activeIndex = -1;
  };
  const setActiveOption = index => {
    const options = [...(results?.querySelectorAll('[role="option"]') || [])];
    if (!options.length) return;
    activeIndex = (index + options.length) % options.length;
    options.forEach((option, optionIndex) => option.setAttribute('aria-selected', String(optionIndex === activeIndex)));
    directorySearchInput.setAttribute('aria-activedescendant', options[activeIndex].id);
  };
  directorySearchInput.addEventListener('input', () => {
    const query = normalizePlaceQuery(directorySearchInput.value);
    closeDirectoryResults();
    if (query.length < 2) {
      if (status) status.textContent = query ? 'Введіть ще одну літеру для пошуку.' : '';
      return;
    }
    const allMatches = matchPlaces(places, query);
    if (!allMatches.length) {
      if (status) status.textContent = `У довіднику з ${places.length} локацій збігів немає. Перегляньте повний реєстр нижче.`;
      return;
    }
    if (status) status.textContent = '';
    const matches = allMatches.slice(0, 6);
    for (const [index, place] of matches.entries()) {
      const option = document.createElement('button');
      option.type = 'button';
      option.tabIndex = -1;
      option.id = `tt-place-search-option-${index}`;
      option.className = 'tt-place-choice';
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      const title = document.createElement('strong');
      title.textContent = place.name;
      const detail = document.createElement('small');
      detail.textContent = `${place.community || place.region} · ${place.region}`;
      option.append(title, detail);
      option.addEventListener('mousedown', event => event.preventDefault());
      option.addEventListener('click', () => { window.location.assign(place.route); });
      results.append(option);
    }
    results.hidden = false;
    results.style.display = 'block';
    directorySearchInput.setAttribute('aria-expanded', 'true');
    if (status) status.textContent = `Знайдено ${allMatches.length}${allMatches.length > matches.length ? `, показано перші ${matches.length}` : ''}. Використайте стрілки та Enter, щоб відкрити сторінку.`;
  });
  directorySearchInput.addEventListener('keydown', event => {
    const options = [...(results?.querySelectorAll('[role="option"]') || [])];
    if (event.key === 'Escape') { closeDirectoryResults(); return; }
    if (!options.length) return;
    if (event.key === 'ArrowDown') { event.preventDefault(); setActiveOption(activeIndex + 1); }
    if (event.key === 'ArrowUp') { event.preventDefault(); setActiveOption(activeIndex < 0 ? options.length - 1 : activeIndex - 1); }
    if (event.key === 'Enter') {
      event.preventDefault();
      options[activeIndex < 0 ? 0 : activeIndex]?.click();
    }
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.tt-directory-quick-search')) closeDirectoryResults();
  });
}
const funnelLinks = [...document.querySelectorAll('[data-tax-funnel-cta]')].map(link => [link, link.href]);
const calculatorForm = document.getElementById('tourist-tax-calculator');
const calculationOutput = document.getElementById('tt-result');
const recalculationMessage = 'Дані змінено. Натисніть «Розрахувати збір» ще раз.';
let calculationRequest = null;
const resetCalculation = (message = '') => {
  calculationRequest?.abort();
  calculationRequest = null;
  calculationOutput?.removeAttribute('aria-busy');
  if (calculationOutput) calculationOutput.textContent = message;
};
const invalidateCalculation = () => {
  if (calculationRequest || calculationOutput?.querySelector('.tt-result-card')) resetCalculation(recalculationMessage);
  else if (calculationOutput?.textContent !== recalculationMessage) resetCalculation();
};
calculatorForm?.addEventListener('input', invalidateCalculation);
calculatorForm?.addEventListener('change', invalidateCalculation);
const syncFunnelCtaContext = () => {
  const selectedPlace = calculatorForm?.dataset.placeSlug
    ? calculatorPlaces.find(place => place.slug === calculatorForm.dataset.placeSlug)
    : null;
  for (const [link, originalHref] of funnelLinks) {
    const destination = new URL(originalHref, window.location.origin);
    destination.searchParams.set('entry_page', window.location.pathname);
    if (selectedPlace && link.dataset.taxEntrySource === 'tourist_tax_hub') {
      destination.searchParams.set('location', selectedPlace.name);
      destination.searchParams.set('utm_content', selectedPlace.slug);
    }
    link.href = `${destination.pathname}${destination.search}${destination.hash}`;
  }
};
syncFunnelCtaContext();
for (const [link] of funnelLinks) {
  link.addEventListener('click', () => {
    syncFunnelCtaContext();
    const destination = new URL(link.href, window.location.origin);
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'tourist_tax_entry_cta_click',
      funnel: 'tourist_tax',
      entry_source: link.dataset.taxEntrySource || '',
      cta_placement: link.dataset.taxFunnelCta || '',
      entry_page: window.location.pathname,
      location: destination.searchParams.get('location') || ''
    });
  });
}
const searchInputs = document.querySelectorAll('[role="combobox"][aria-controls]:not(#tt-place-search)');
const updateAccommodationInputs = (form, place) => {
  if (!form) return;
  const model = place?.rateModel || 'flat';
  form.dataset.rateModel = model;
  const priceField = form.querySelector('[data-accommodation-price-field]');
  const priceInput = form.elements.accommodationPricePerPersonPerDay;
  if (priceField) priceField.hidden = model !== 'banded';
  if (priceInput) { priceInput.required = model === 'banded'; priceInput.value = ''; }
  const typeField = form.querySelector('[data-accommodation-type-field]');
  const typeInput = form.elements.accommodationType;
  if (typeField && typeInput) {
    const canChoose = model === 'accommodation';
    typeField.hidden = !canChoose;
    typeInput.disabled = !canChoose;
    typeInput.required = canChoose;
    typeInput.replaceChildren(new Option('Оберіть тип житла', ''),
      ...(place?.accommodationTypes || []).map(([key,label]) => new Option(label, key)));
  }
};

for (const input of searchInputs) {
  const results = document.getElementById(input.getAttribute('aria-controls'));
  const statusId = input.id === 'tt-calc-place' ? 'tt-calc-place-status' : 'tt-search-status';
  const status = document.getElementById(statusId);
  const form = input.closest('form') || document.getElementById('tourist-tax-calculator');
  const setExpanded = expanded => input.setAttribute('aria-expanded', String(expanded));
  const close = () => { results?.replaceChildren(); if (results) results.style.display = 'none'; setExpanded(false); };

  input.addEventListener('input', () => {
    const query = normalizePlaceQuery(input.value);
    results?.replaceChildren();
    if (!query) { close(); if (status) status.textContent = ''; return; }
    const matches = matchPlaces(calculatorPlaces, query);
    if (!matches.length) {
      close();
      if (status) status.textContent = 'Перевірте написання або спробуйте інший населений пункт. Для локацій із попередніми даними калькулятор покаже лише орієнтовну суму.';
      return;
    }
    for (const place of matches.slice(0, 6)) {
      const option = document.createElement('button');
      option.type = 'button'; option.className = 'tt-place-choice'; option.setAttribute('role', 'option');
      option.textContent = `${place.name}${place.verified ? '' : '*'} · ${place.region}${place.community ? ` · ${place.community}` : ''}${place.verified ? ' · ставку підтверджено' : ' · дані ставки перевіряються'}`;
      option.addEventListener('click', () => {
        invalidateCalculation();
        input.value = place.name; input.readOnly = true;
        if (form) {
          form.dataset.placeSlug = place.slug;
          updateAccommodationInputs(form, place);
        }
        syncFunnelCtaContext();
        close();
        input.focus();
        if (status) {
          const calculatorStatus=place.calculatorAvailable
            ? '* Дані ще перебувають на стадії підтвердження. Результат буде орієнтовним. '
            : place.calculatorUnavailableReason==='GEO_REVIEW'
              ? '* Розрахунок для цієї локації поки недоступний до уточнення території. '
              : place.calculatorUnavailableReason==='RATE_STRUCTURE'
                ? '* Ставку не вдалося однозначно розкласти за категоріями. '
                : '* У базі немає числової ставки для розрахунку. ';
          status.replaceChildren(document.createTextNode(place.verified ? 'Місце обрано. ' : calculatorStatus));
          if (!place.verified && place.route) {
            const detail = document.createElement('a'); detail.href = place.route; detail.textContent = 'Переглянути сторінку населеного пункту'; status.append(detail);
            status.append(document.createTextNode(' '));
          }
          const change = document.createElement('button'); change.type = 'button'; change.className = 'tt-change-place'; change.textContent = 'Змінити населений пункт';
          change.addEventListener('click', () => {
            input.readOnly = false;
            input.value = '';
            if (form) {
              delete form.dataset.placeSlug;
              updateAccommodationInputs(form);
            }
            invalidateCalculation();
            syncFunnelCtaContext();
            status.textContent = '';
            input.focus();
          });
          status.append(change);
        }
      });
      results.append(option);
    }
    results.style.display = 'block'; setExpanded(true);
    if (status) status.textContent = '';
  });

  input.addEventListener('keydown', event => {
    if (event.key === 'Escape') { close(); return; }
    const options = [...(results?.querySelectorAll('[role="option"]') || [])];
    if (event.key === 'ArrowDown' && options.length) { event.preventDefault(); options[0].focus(); }
    if (event.key === 'Enter' && options.length) { event.preventDefault(); options[0].click(); }
  });
  results?.addEventListener('keydown', event => {
    const options = [...results.querySelectorAll('[role="option"]')];
    const index = options.indexOf(document.activeElement);
    if (event.key === 'ArrowDown' && index < options.length - 1) { event.preventDefault(); options[index + 1].focus(); }
    if (event.key === 'ArrowUp') { event.preventDefault(); index > 0 ? options[index - 1].focus() : input.focus(); }
    if (event.key === 'Escape') { close(); input.focus(); }
  });
  document.addEventListener('click', event => { if (!event.target.closest('.tt-search-wrap')) close(); });
}

if (calculatorForm && calculationOutput) {
  const form = calculatorForm;
  const output = calculationOutput;
  const trackCalculation = () => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'tourist_tax_calculation_success' });
  };
  form.addEventListener('submit', async event => {
    event.preventDefault();
    resetCalculation();
    const start = form.elements.start.value;
    if (start && !start.startsWith('2026-')) {
      output.textContent = 'Для архівного розрахунку виберіть дату 2026 року. ';
      const link = document.createElement('a');
      link.href = '/tourist-tax/#tt-calculator';
      link.textContent = 'Розрахувати збір за 2027 рік';
      output.append(link);
      return;
    }
    const days = Number(form.elements.days.value);
    const domesticGuests = Number(form.elements.domesticGuests.value);
    const inboundGuests = Number(form.elements.inboundGuests.value);
    const accommodationPricePerPersonPerDay=form.elements.accommodationPricePerPersonPerDay?.value;
    const accommodationType=form.elements.accommodationType?.value;
    const exemption = form.elements.exemption.value;
    const placeSlug = form.dataset.placeSlug || config.placeSlug;
    const compareOdesa = placeSlug === 'odesa' && Boolean(form.elements.odesaCompare?.checked);
    const guestGroups = [{ category: 'domestic', guests: domesticGuests }, { category: 'inbound', guests: inboundGuests }];
    if (!start || !Number.isInteger(days) || days < 1 || days > 366 || guestGroups.some(group => !Number.isInteger(group.guests) || group.guests < 0 || group.guests > 1000) || guestGroups.every(group => group.guests === 0)) {
      output.textContent = 'Перевірте дату, розрахункові доби та кількість гостей. Вкажіть щонайменше одного гостя.';
      return;
    }
    if(form.dataset.rateModel==='banded'&&(!accommodationPricePerPersonPerDay||!Number.isFinite(Number(accommodationPricePerPersonPerDay))||Number(accommodationPricePerPersonPerDay)<=0)){
      output.textContent='Для цього населеного пункту введіть вартість проживання на одну особу за добу.';
      return;
    }
    if(form.dataset.rateModel==='accommodation'&&!accommodationType){
      output.textContent='Оберіть тип місця проживання за категоріями місцевого рішення.';
      return;
    }
    if (!placeSlug) { output.textContent = 'Спершу оберіть населений пункт зі списку.'; return; }
    output.textContent = 'Перевіряємо чинність ставки для цього періоду…';
    const request = new AbortController();
    calculationRequest = request;
    output.setAttribute('aria-busy','true');
    try {
      const requestCalculation = async scenario => {
        const response = await fetch('/api/tourist-tax/calculate', { method: 'POST', credentials: 'same-origin', signal: request.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ placeSlug, start, days, guestGroups, accommodationPricePerPersonPerDay, accommodationType, exemption, ...(scenario ? { scenario } : {}) }) });
        const result = await response.json();
        if (!response.ok) throw new Error('Request failed');
        return result;
      };
      const [result, comparisonResult] = compareOdesa
        ? await Promise.all([requestCalculation(), requestCalculation('odesa-inbound-1-percent')])
        : [await requestCalculation(), null];
      if (calculationRequest !== request) return;
      const messages = {
        AMBIGUOUS_PLACE: 'Оберіть населений пункт зі списку, щоб використати його місцеві дані.',
        EXCLUDED_LOCATION: 'Для цього місця калькулятор не публікує розрахунок.',
        RATE_UNVERIFIED: 'Точну суму не показуємо, бо місцеву ставку ще не підтверджено.',
        RATE_OUT_OF_PERIOD: 'Для вказаного періоду немає повністю підтвердженого правила або річної бази.',
        EXEMPTION_NEEDS_EVIDENCE: 'Можливе звільнення. Перевірте підставу й документи з податковим агентом. Не надсилайте документи в калькулятор.',
        SOURCE_CONFLICT: 'У джерелах є розбіжність. Точну суму тимчасово не показуємо.',
        INVALID_INPUT: 'Перевірте дату, розрахункові доби та кількість гостей.'
      };
      if (result.state === 'PLACE_UNAVAILABLE') {
        output.textContent = 'Для цього населеного пункту розрахунок поки недоступний. Спробуйте обрати інше місто з підтвердженою ставкою.';
        return;
      }
      if (result.state === 'VERIFIED_RESULT' || result.state === 'PRELIMINARY_RESULT') {
        if(compareOdesa&&comparisonResult?.state!=='VERIFIED_RESULT'){
          output.textContent=comparisonResult?.reason||messages[comparisonResult?.state]||'Не вдалося побудувати порівняльний сценарій. Перевірте дату проживання.';
          return;
        }
        output.replaceChildren();
        const renderResultCard=(value,title,isScenario=false)=>{
          const card=document.createElement('section');card.className=`tt-result-card${isScenario?' tt-result-card-scenario':''}`;
          const heading=document.createElement('h3');heading.textContent=`${title}${value.verificationStatus==='PRELIMINARY'?' *':''}`;
          const amount=document.createElement('strong');amount.className='tt-result-amount';amount.textContent=new Intl.NumberFormat('uk-UA',{style:'currency',currency:'UAH'}).format(Number(value.totalCents)/100);
          const groupsText=value.guestGroups.map(group=>{
            const rateText=Array.isArray(group.ratePeriods)
              ?group.ratePeriods.map(period=>`${formatPercent(period.ratePercent)} × ${ukrainianCount(period.days,'добу','доби','діб')}`).join(' + ')
              :formatPercent(group.ratePercent);
            return `${group.guests} ${group.category==='domestic'?'внутрішнього':'в’їзного'} туризму · ${rateText}${group.accommodationTypeLabel?` · ${group.accommodationTypeLabel}`:''}`;
          });
          const breakdown=document.createElement('ul');breakdown.className='tt-result-breakdown';
          for(const groupText of groupsText){const item=document.createElement('li');item.textContent=groupText;breakdown.append(item);}
          const detail=document.createElement('p');detail.className='tt-result-detail';detail.textContent=`${ukrainianCount(value.days,'розрахункова доба','розрахункові доби','розрахункових діб')}. Інформаційний розрахунок${value.exemptionReviewRequired?' до перевірки можливої пільги':''}.`;
          card.append(heading,amount,breakdown,detail);
          if(value.sourceUrl){const source=document.createElement('a');source.href=value.sourceUrl;source.rel='noopener';source.textContent=value.verificationStatus==='PRELIMINARY'?'Джерело попередніх значень':value.scenarioOnly?'Повідомлення ДПС про ставку 1%':'Першоджерело місцевої ставки';card.append(source);}
          const checked=document.createElement('small');checked.textContent=value.verificationStatus==='PRELIMINARY'?'* Дані ще перебувають на стадії підтвердження.':`Перевірено ${value.checkedAt}`;card.append(checked);
          if(value.warning){const warning=document.createElement('p');warning.className='tt-scenario-warning';warning.textContent=value.warning;card.append(warning);}
          if(isScenario){const note=document.createElement('p');note.className='tt-scenario-warning';note.textContent='Умовний сценарій за повідомленою ставкою 1% для іноземців. Дату її застосування ще потрібно звірити з повним рішенням; не використовуйте цю суму як підтверджене нарахування за 2026 рік.';card.append(note);}
          return card;
        };
        if(compareOdesa){
          const comparison=document.createElement('div');comparison.className='tt-result-comparison';
          comparison.append(renderResultCard(result,'Підтверджені ставки 2026 року'),renderResultCard(comparisonResult,'Порівняльний сценарій: 1% для іноземців',true));
          output.append(comparison);
          const difference=document.createElement('p');difference.className='tt-result-difference';difference.textContent=`Різниця між сценаріями: ${new Intl.NumberFormat('uk-UA',{style:'currency',currency:'UAH'}).format((Number(comparisonResult.totalCents)-Number(result.totalCents))/100)}.`;output.append(difference);
        }else output.append(renderResultCard(result,result.state==='PRELIMINARY_RESULT'?'Орієнтовний розрахунок за попередніми даними':'Розрахунок за підтвердженими ставками'));
        trackCalculation();
      } else if(result.state==='RATE_THRESHOLD_AMBIGUOUS') output.textContent=`Місцеве рішення не дає однозначно визначити ставку для ціни рівно ${new Intl.NumberFormat('uk-UA').format(result.thresholdUah)} грн. Уточніть тариф у міській раді або податкового агента.`;
      else output.textContent = result.reason || messages[result.state] || 'Не вдалося виконати перевірку. Спробуйте пізніше.';
    } catch {
      if (calculationRequest === request) output.textContent = 'Не вдалося зв’язатися з калькулятором. Спробуйте ще раз пізніше.';
    } finally {
      if (calculationRequest === request) {
        calculationRequest = null;
        output.removeAttribute('aria-busy');
      }
    }
  });
}

const currentForm = document.getElementById('tt-current-form');
if (currentForm) {
  const result = document.getElementById('tt-current-result');
  let pending;
  const {city, lodging, rate, category} = currentForm.elements;
  const source = document.getElementById('tt-dps');
  const hint = document.getElementById('tt-hint');
  const night = document.getElementById('tt-night');
  const box = document.getElementById('tt-price-box');
  // A prior year's annex is not evidence that the same schedule applies in 2027.
  const unconfirmed = new Map([
    [["bryukhovychi","vynnyky","volya-homuletska","dublyany","zarudtsi","zashkiv","malekhiv","mali-hrybovychi","ryasne-ruske","lviv"], 'Львівська громада. Ставки на 2027 рік не підтверджено. Уточніть у міській раді, чи діє ухвала №6373 та яку ставку застосувати за добу на одну особу, особливо для вартості 750 або 1 200 грн. Введіть перевірену ставку вручну.'],
    [["volosyanka","tukhlya","khashchovanya","yalynkuvate","verkhnya-rozhanka","holovetsko","hrabovets","kalne","lavochne","lybokhora","nyzhnya-rozhanka","oporets","pshonets","ternavka","khitar","slavsko"], 'Славська громада. Ставку на 2027 рік не підтверджено. Уточніть у селищній раді, чи діє рішення №1805 для вашої адреси й типу житла. Введіть перевірену ставку вручну.'],
  ].flatMap(([slugs, note]) => slugs.map(slug => [slug, note])));
  function setRate() {
    pending?.abort();
    result.textContent = '';
    const option = city.selectedOptions[0];
    const row = JSON.parse(option.dataset.tax || 'null');
    let pair = row?.all ?? row?.[lodging.value];
    source.textContent = row?.label || 'Додаток ДПС за 2027 рік (PDF)';
    box.hidden = night.disabled = !row?.bands;
    night.required = !night.disabled;
    night.setCustomValidity('');
    if (row?.bands) {
      const value = night.value.trim();
      const cents = /^\d{1,7}(?:[.,]\d{1,2})?$/.test(value) ? Math.round(Number(value.replace(',','.')) * 100) : 0;
      const warning = row.ambiguous?.includes(cents)
        ? 'На цій межі діапазони перетинаються. Уточніть ставку в раді й оберіть ручне введення.'
        : !cents ? 'Введіть додатну ціну за одну особу за добу. Допускається до двох знаків після коми.' : '';
      night.setCustomValidity(warning);
      if (!warning) pair = row.bands.find(([max])=>cents<=max)?.slice(1);
    }
    const notice = row?.label?.startsWith('Кутська рада') && category.value === 'inbound'
      ? 'У Кутській громаді дані ради й ДПС про в’їзний туризм різняться. Уточніть ставку для свого типу житла й введіть її вручну.'
      : !row && unconfirmed.get(city.value);
    source.hidden = !row && !notice;
    if (!row && notice) source.textContent = 'Зведення ДПС для Львівської області на 2027 рік';
    if (row) source.href = row.url;
    else if (notice) source.href = 'https://tax.gov.ua/zakonodavstvo/podatki-ta-zbori/stavki-mistsevih-podatkiv-ta-zboriv/lvivska-oblast/zvedena-informatsiya-2027/';
    else source.removeAttribute('href');
    const points = pair?.[category.value === 'domestic' ? 0 : 1];
    rate.readOnly = points != null || Boolean(row?.bands);
    rate.value = points != null ? String(points/100).replace('.', ',') : '';
    hint.textContent = night.validationMessage || notice || (points != null
      ? 'Ставку визначено за місцевим рішенням. Для іншої ставки оберіть ручне введення.'
      : city.value ? 'Для цього місця, типу житла й виду туризму ставку не підтверджено. Введіть її з рішення ради. Відсутність даних не означає нульову ставку.'
        : 'Введіть ставку з чинного рішення місцевої ради.');
  }
  for (const field of [lodging,category]) field.addEventListener('change',setRate);
  night.addEventListener('input',setRate);
  city.addEventListener('change',()=>{night.value=''; setRate();});
  const options = Array.from(city.options);
  const normalize = value => value.toLocaleLowerCase('uk').replace(/['’ʼ]/g,'').trim();
  document.getElementById('tt-filter').addEventListener('input', event => {
    const term = normalize(event.target.value);
    const matches = options.slice(1).filter(option => normalize(option.text).includes(term));
    night.value='';
    city.replaceChildren(options[0], ...matches);
    city.selectedIndex = matches.length === 1 ? 1 : 0;
    setRate();
    if (!matches.length) hint.textContent = 'Нічого не знайдено. Уточніть назву або введіть ставку вручну.';
    else if (term && matches.length > 1) hint.textContent = 'Знайдено варіантів: ' + matches.length + '. Виберіть населений пункт зі списку.';
  });
  const citySlug = new URLSearchParams(location.search).get('city');
  if (citySlug) {
    city.value = citySlug;
    if (city.selectedIndex < 0) city.selectedIndex = 0;
  }
  setRate();

  currentForm.addEventListener('input', () => {
    pending?.abort();
    result.textContent = '';
  });
  currentForm.addEventListener('submit', async event => {
    event.preventDefault();
    pending?.abort();
    const request = pending = new AbortController();
    const fields = currentForm.elements;
    const category = fields.category.value;
    const rate = fields.rate.value.trim();
    const guests = Number(fields.guests.value);
    const days = Number(fields.days.value);
    result.textContent = 'Розраховуємо…';
    try {
      const response = await fetch('/api/tourist-tax/calculate', {
        method:'POST', headers:{'Content-Type':'application/json'}, signal:request.signal,
        body:JSON.stringify({category, guests, days, ...(fields.rate.readOnly
          ? {scenario:'city-2027', placeSlug:fields.city.value, lodging:fields.lodging.value, price:night.value.trim()}
          : {scenario:'manual-2027', rate})}),
      });
      if (!response.ok) throw Error();
      const data = await response.json();
      if (request.signal.aborted) return;
      if (data.state !== (fields.rate.readOnly ? 'CITY_ESTIMATE' : 'MANUAL_ESTIMATE')) {
        result.textContent = 'Введіть ставку від 0 до ' + (category === 'domestic' ? '0,5' : '5') + '% з точністю до двох знаків після коми.';
        return;
      }
      const amount = new Intl.NumberFormat('uk-UA',{minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(data.totalCents)/100);
      if (data.state === 'CITY_ESTIMATE') {
        const unit = {one:'доба', few:'доби', many:'діб'}[new Intl.PluralRules('uk-UA').select(days)];
        const base = new Intl.NumberFormat('uk-UA').format(data.minimumWage);
        result.textContent = 'Орієнтовно ' + amount + ' грн за 2027 рік. ' + data.name + ', ' + base + ' грн × ' + data.rate + '% × ' + guests + ' ос. × ' + days + ' ' + unit + '.';
        return;
      }
      result.textContent = 'Орієнтовна сума за 2027 рік за введеною ставкою: ' + amount + ' грн. Ставку громади не перевірено автоматично.';
    } catch {
      if (!request.signal.aborted) result.textContent = 'Розрахунок недоступний. Спробуйте ще раз.';
    }
  });
}
