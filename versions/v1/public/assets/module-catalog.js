const model=new URL('../pricing-2027-model.js',import.meta.url);
model.searchParams.set('v',new URL(import.meta.url).searchParams.get('model'));
const {pricingPropertyTypes,pricingEstimate,pricing2027Modules,pricing2027Quote,pricingMoney,pricingSharePath,readPricingQuantity,readSharedModules,propertyContext,rememberProperty}=await import(model.href);
const root=document.querySelector('#catalog-pricing-2027');
const find=selector=>root.querySelector(selector);
const property=find('[data-catalog-type]');
const quantity=find('[data-catalog-quantity]');
const extra=find('[data-catalog-extra]');
const summary=find('[data-catalog-summary]');
const next=find('[data-catalog-next]');
const cards=pricing2027Modules.filter(m=>!m.status).map(module=>{
 const el=find(`[data-option="${module.id}"]`);
 return {module, el, button:el.querySelector('[data-add-module]'),count:el.querySelector('[data-catalog-count]')};
});
const params=new URLSearchParams(location.search);
const saved=readSharedModules(params);
let type;
function configure(){
 type=pricingPropertyTypes.find(t=>t.id===property.value);
 find('[data-catalog-label]').textContent=type.quantity;
 find('[data-catalog-extra-label]').textContent=type.extra || type.optional || '';
 extra.parentElement.hidden=!(type.extra||type.optional);
 extra.disabled=extra.parentElement.hidden;
 quantity.min=type.extra || type.optional ? '0':'1';
 extra.value='0';
}
function update(event){
 const first=readPricingQuantity(quantity.value);
 const second=extra.disabled || (type.optional && !extra.value && !extra.validity.badInput) ? 0 : readPricingQuantity(extra.value);
 const estimate=pricingEstimate(type,first,second);
 const valid=estimate&&!estimate.personal;
 const extraQuantity=(second||type.extra)?second:null;
 if(event)rememberProperty(type.id,first,extraQuantity);
 const context={type:type.id,quantity:first,extraQuantity,units:estimate?.units};
 const selection={};
 const note=find('[data-catalog-note]');
 note.textContent=!estimate?'Вкажіть цілу кількість від 1 до 9 999 загалом.':estimate.personal?
 'Для такого формату потрібен індивідуальний розрахунок.':
 (!initial && !event?'Приклад для 12 номерів. ':'')+'Базова PMS · '+pricingMoney(estimate.monthly*100)+'/міс';
 for(const {module,el,button,count} of cards){
  const n=count ? readPricingQuantity(count.value):1;
  const selected=button.getAttribute('aria-pressed')==='true';
  const subtotal=valid&&n ? pricing2027Quote({...context,selection:{[module.id]:n}}):null;
  if(count)count.setAttribute('aria-invalid',String(!n));
  const amount=el.querySelector('[data-option-amount]');
  amount.textContent=count&&!n?'Вкажіть кількість від 1 до 9 999':subtotal&&(module.tiers||module.smallPerUnit||module.perUnitCents||count)
   ? 'Для вас · '+pricingMoney(subtotal.lines[0].cents)+'/міс':'';
  button.disabled=!selected&&!subtotal;
  if(selected)selection[module.id]=n;
 }
 const quote=valid?pricing2027Quote({...context,selection}):null;
 const n=Object.keys(selection).length;
 summary.querySelector('[role=status]').textContent=quote?
  (n?'PMS + модулі ('+n+')':'Базова PMS')+' · '+pricingMoney(quote.totalCents)+'/міс':
  estimate?.personal?'Індивідуальна ціна':estimate?'Перевірте кількість у модулях':'Перевірте кількість житла';
 next.hidden=!quote&&!estimate?.personal;
 if(!next.hidden){
  next.href=pricingSharePath(context,estimate.personal?{}:selection,1).replace('#pricing-modules',estimate.personal?'#pricing-calculator':'#price-quote');
  next.textContent=estimate.personal?'Уточнити ціну ↗':'Перейти до розрахунку ↗';
 }
}
function toggle(card,selected){
 const {button,module}=card;
 button.setAttribute('aria-pressed',String(selected));
 button.textContent=selected?'✓ Додано · прибрати':'Додати до розрахунку';
 button.setAttribute('aria-label',button.textContent+' · '+module.name);
}
const inventory=propertyContext(params);
const initial=pricingPropertyTypes.find(t=>t.id===inventory.get('property'));
property.value=initial?.id||'hotel';
configure();
quantity.value=(initial&&readPricingQuantity(inventory.get('quantity'))!==null)?inventory.get('quantity'):(initial?'':'12');
if(initial&&!extra.disabled)extra.value=readPricingQuantity(inventory.get('extraQuantity'))??0;
for(const card of cards){
 const preselected=saved?.selection[card.module.id];
 if(preselected){
  toggle(card,true);
  if(card.count)card.count.value=preselected;
 }
 card.el.querySelector('[data-option-controls]').hidden=false;
 card.button.addEventListener('click',()=>{
  const selected=card.button.getAttribute('aria-pressed')!=='true';
  toggle(card,selected);
  update(true);
  window.vdaloConsent?.measure?.('pricing_select',{module_id:card.module.id,selected:selected?'yes':'no',preset:'custom'});
 });
 card.count?.addEventListener('input',update);
}
property.addEventListener('change',()=>{configure();update(true)});
for(const input of [quantity,extra])input.addEventListener('input',update);
find('[data-catalog-controls]').hidden=summary.hidden=false;
update();
find('[data-catalog-fallback]').hidden=true;
