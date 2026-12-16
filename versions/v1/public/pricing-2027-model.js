export const pricingQuantityLimit = 9999;

export function readPricingQuantity(raw) {
 if (typeof raw !== 'string' || !/^\d+$/.test(raw)) return null;
 const value = Number(raw);
 return Number.isInteger(value) && value <= pricingQuantityLimit ? value : null;
}

export function basePmsMonthly(units) {
 if (!Number.isInteger(units) || units < 1 || units > pricingQuantityLimit) return null;
 if (units <= pricing2027Terms.freeUnits) return 0;
 return 390 + 50 * Math.min(units, 20)
   + 35 * Math.max(0, Math.min(units, 50) - 20)
   + 25 * Math.max(0, units - 50);
}

export const pricingPropertyTypes = [
 {id:'hotel',key:'hotels',quantity:'Кількість номерів',optional:'Кількість будиночків'},
 {id:'cabins',key:'cottages',quantity:'Кількість будиночків',optional:'Кількість номерів'},
 {id:'glamping',key:'glamping',quantity:'Кількість наметів, куполів і будиночків',optional:'Інші одиниці розміщення'},
 {id:'apartments',key:'apartments',quantity:'Кількість апартаментів',optional:'Інші одиниці розміщення'},
 {id:'aparthotel',key:'aparthotels',quantity:'Кількість апартаментів',optional:'Інші одиниці розміщення'},
 {id:'hostel',key:'hostels',quantity:'Ліжка, що продаються окремо',extra:'Приватні кімнати'},
 {id:'guesthouse',key:'guesthouses',quantity:'Кількість кімнат і будинків, що здаються окремо',optional:'Інші одиниці розміщення'},
 {id:'holiday-park',key:'holiday-parks',quantity:'Кількість номерів',extra:'Кількість будиночків'},
 {id:'resort',key:'resorts',quantity:'Кількість номерів',extra:'Кількість вілл і будиночків'},
 {id:'camping',key:'camping',quantity:'Кількість місць, що бронюються окремо'},
];

export function pricingEstimate(type, quantity, extraQuantity) {
 if (!Number.isInteger(quantity) || quantity < 0 || !Number.isInteger(extraQuantity) || extraQuantity < 0) return null;
 const units = quantity + extraQuantity;
 const monthly = basePmsMonthly(units);
 if (monthly === null) return null;
 const personal = type.id === 'camping' || (type.id === 'hostel' && quantity > 0);
 return {units, monthly:personal ? null : monthly, personal};
}

export const pricing2027Terms = {
 freeUnits: 2,
 fixedUntil: '31.12.2027',
 periodDiscounts: {1:0,6:5,12:10},
 moduleDiscounts: [0,0,5,9,12,15],
};

export const pricing2027Modules = [
 {id:'booking',group:'sales',name:'Онлайн-бронювання',href:'/hotel-direct-booking',price:490,discount:true},
 {id:'website',group:'sales',name:'Преміумсайт',href:'/hotel-site-builder',price:550,discount:true},
 {id:'domain',group:'sales',name:'Власний домен',href:'/hotel-site-builder',price:150},
 {id:'channels',group:'sales',name:'Channel Manager',href:'/hotel-channel-manager',price:490,perUnitCents:4528},
 {id:'dynamic',group:'sales',name:'Динамічне ціноутворення',href:'/hotel-revenue-management',price:490,status:'Бета · уточніть доступність'},
 {id:'guest-page',group:'guest',name:'Персональна гостьова сторінка',href:'/hotel-guest-app',tiers:[449,699,999]},
 {id:'guest-app',group:'guest',name:'Гостьовий застосунок',href:'/hotel-guest-app',price:100},
 {id:'kiosk',group:'guest',name:'Кіоск самообслуговування',href:'/hotel-self-check-in-kiosk',price:690,count:'Кількість кіосків',rule:'each'},
 {id:'pins',group:'guest',name:'Ключі та PIN-коди',href:'/hotel-access-control',price:290,status:'Бета · уточніть доступність'},
 {id:'locks',group:'guest',name:'Розумні замки',href:'/hotel-access-control',price:190,perCount:30,count:'Кількість замків',status:'Уточніть сумісність і доступність'},
 {id:'messaging',group:'guest',name:'Єдине вікно листування',href:'/guest-communication',price:690,smallBase:290,smallPerUnit:35},
 {id:'telegram',group:'guest',name:'Telegram-бот',href:'/guest-communication',price:290},
 {id:'whatsapp',group:'guest',name:'WhatsApp',href:'/guest-communication',price:290,usage:true,status:'Уточніть доступність і тариф за використання'},
 {id:'spa',group:'operations',name:'SPA та погодинне бронювання',href:'/hotel-events',price:449,count:'Кількість SPA-ресурсів',rule:'progressive'},
 {id:'halls',group:'operations',name:'Зали та заходи',href:'/hotel-events',price:390,count:'Кількість залів',rule:'progressive'},
 {id:'tasks',group:'operations',name:'Задачі персоналу та чек-листи',href:'/hotel-operations',price:290},
 {id:'minibar',group:'operations',name:'Мінібар',href:'/hotel-housekeeping',price:190,status:'Бета · уточніть доступність'},
 {id:'finance',group:'operations',name:'Облік та фінанси',href:'/hotel-finance',price:490},
 {id:'analytics',group:'operations',name:'Розширена аналітика продажів',href:'/hotel-revenue-management',price:290},
];

export const pricing2027Presets = [
 {id:'base',name:'Лише PMS',description:'Календар, бронювання й база гостей',modules:[]},
 {id:'direct',name:'Сайт і прямі бронювання',description:'Онлайн-бронювання та преміумсайт',modules:['booking','website']},
 {id:'channels',name:'Сайт, бронювання й канали',description:'Онлайн-бронювання, преміумсайт і Channel Manager',modules:['booking','website','channels']},
];

// Only product identifiers and quantities are portable. Recalculate every price locally.
export function pricingSharePath({type,quantity,extraQuantity}, selection, months) {
 const query = new URLSearchParams({property:type,quantity:String(quantity)});
 if (extraQuantity != null) query.set('extraQuantity', String(extraQuantity));
 const items = pricing2027Modules.filter(m=>!m.status && Object.hasOwn(selection,m.id))
  .map(m=>m.count ? m.id+':'+selection[m.id] : m.id);
 if (items.length) query.set('modules',items.join(','));
 if (months !== 1) query.set('months',String(months));
 return '/pricing?'+query+'#pricing-modules';
}

export function readSharedModules(params) {
 const months = Number(params.get('months') ?? '1');
 const selection = {};
 const raw = params.get('modules');
 if (![1,6,12].includes(months)) return null;
 for (const token of raw ? raw.split(',') : []) {
  const [id,number,...rest] = token.split(':');
  const item = pricing2027Modules.find(m=>m.id===id && !m.status);
  if (!item || rest.length || Object.hasOwn(selection,id)) return null;
  const count = item.count ? readPricingQuantity(number) : number===undefined ? 1 : null;
  if (!count) return null;
  selection[id] = count;
 }
 return {months,selection};
}

export const pricing2027Groups = {sales:'Продажі',guest:'Гостьовий сервіс і зв’язок',operations:'Робота команди та фінанси'};
export const pricing2027FreeCopy = 'Базова PMS безкоштовна для 1–2 номерів, будиночків або інших окремих одиниць розміщення. З 3 одиниць база платна. Додаткові модулі оплачуються окремо навіть для одного будиночка.';

const reducedMessagingTypes = new Set(['cabins','apartments','aparthotel']);
function moduleRate(module, units, type, count) {
 if (module.tiers) return module.tiers[units <= 20 ? 0 : units <= 50 ? 1 : 2];
 if (module.smallPerUnit && reducedMessagingTypes.has(type)) return module.smallBase + units * module.smallPerUnit;
 if (module.rule === 'each') return module.price * count;
 if (module.rule === 'progressive') return module.price + (Math.min(count,20)-1)*45
  + Math.max(0,Math.min(count,50)-20)*30 + Math.max(0,count-50)*25;
 return module.price + (module.perCount || 0) * count;
}

export function pricing2027Quote({units,type,selection={},months=1}) {
 const base = basePmsMonthly(units);
 const periodDiscount = pricing2027Terms.periodDiscounts[months];
 if (base === null || periodDiscount === undefined || !pricingPropertyTypes.some(item=>item.id===type)) return null;
 const lines = [];
 for(const module of pricing2027Modules) {
  if (module.status || !Object.hasOwn(selection,module.id)) continue;
  const count = module.count ? selection[module.id] : 1;
  if (!Number.isInteger(count) || count < 1 || count > pricingQuantityLimit) return null;
  const cents = moduleRate(module,units,type,count)*100 + (module.perUnitCents || 0)*units;
  lines.push({id:module.id,name:module.name,cents,discount:!!module.discount});
 }
 const eligible=lines.filter(line=>line.discount);
 const modulePercent=pricing2027Terms.moduleDiscounts[Math.min(5,eligible.length)];
 const moduleDiscountCents=Math.round(eligible.reduce((sum,line)=>sum+line.cents,0)*modulePercent/100);
 const baseCents=base*(100-periodDiscount);
 const monthlyCents=baseCents+lines.reduce((sum,line)=>sum+line.cents,0)-moduleDiscountCents;
 return {lines,baseCents,periodDiscount,modulePercent,moduleDiscountCents,monthlyCents,totalCents:monthlyCents*months,months};
}

// Keep rates and discounts in kopecks until the whole period has been calculated.
const pricingNumber = new Intl.NumberFormat('uk-UA',{maximumFractionDigits:0});
export function pricingHryvnias(cents) {
 const amount=Math.abs(cents);
 const whole=Math.floor(amount/100)+(amount%100>=40?1:0);
 return cents<0 && whole ? -whole : whole;
}

export function pricingMoney(cents) {
 return `${pricingNumber.format(pricingHryvnias(cents))} грн`;
}

export function pricingQuoteRows(quote) {
 const {baseCents,periodDiscount,lines,months,moduleDiscountCents,modulePercent,totalCents}=quote;
 const amounts=[
  ['Базова PMS'+(periodDiscount && baseCents ? ` · знижка ${periodDiscount}%` : ''),baseCents*months],
  ...lines.map(line=>[line.name,line.cents*months]),
 ];
 if(moduleDiscountCents)amounts.push([`Знижка на модулі ${modulePercent}%`,-moduleDiscountCents*months]);
 const difference=pricingHryvnias(totalCents)-amounts.reduce((sum,[,cents])=>sum+pricingHryvnias(cents),0);
 if(difference)amounts.push(['Округлення за період',difference*100]);
 return amounts.map(([name,cents])=>[name,(cents<0?'−':'')+pricingMoney(Math.abs(cents))]);
}

export function pricingModuleListRate(module) {
 if(module.tiers) return module.tiers.map(value=>pricingNumber.format(value)).join(' / ')+' грн/міс';
 const price=pricingNumber.format(module.price);
 if(module.perUnitCents) return `Від ${pricingMoney(module.price*100+module.perUnitCents)}/міс залежно від кількості одиниць`;
 if(module.smallPerUnit) return `${price} грн/міс для готелю · ${module.smallBase} грн + ${module.smallPerUnit} грн за будиночок або апартамент/міс`;
 if(module.rule==='progressive') return `Від ${price} грн/міс`;
 if(module.rule==='each') return `${price} грн/міс за кожен кіоск`;
 if(module.perCount) return `${price} грн + ${module.perCount} грн за замок/міс`;
 return `${price} грн/міс${module.usage?' + оплата за використання':''}`;
}
const propertyKey='vdalo-pricing-property-v1';

// Carry only the property and its counts within the current tab.
export function rememberProperty(property,quantity,extraQuantity) {
 const params=new URLSearchParams({property});
 if(quantity!==null)params.set('quantity',quantity);
 if(extraQuantity!==null)params.set('extraQuantity',extraQuantity);
 try{sessionStorage.setItem(propertyKey,params.toString());}catch{}
}

export function propertyContext(query){
 let source=query;
 if(!query.has('property')){
  try{source=new URLSearchParams(sessionStorage.getItem(propertyKey)||'');}catch{}
 }
 const property=pricingPropertyTypes.find(t=>t.id===source.get('property'));
 const result=new URLSearchParams();
 if(!property)return result;
 result.set('property',property.id);
 const quantity=readPricingQuantity(source.get('quantity'));
 const extra=readPricingQuantity(source.get('extraQuantity'));
 if(quantity!==null)result.set('quantity',quantity);
 if(extra!==null&&(property.optional||property.extra))result.set('extraQuantity',extra);
 return result;
}
