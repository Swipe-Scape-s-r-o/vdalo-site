const filter=document.querySelector('[data-tool-filter]');
if(filter){
 const input=filter.querySelector('input');
 const reset=filter.querySelector('button');
 const status=filter.querySelector('[role="status"]');
 const catalog=filter.closest('.tool-catalog');
 const groups=[...catalog.querySelectorAll('.tool-group')];
 const nav=catalog.querySelector('.tool-group-nav');
 const tags={
  'housekeeping-workload-calculator':'покоївки персонал прибиральниці',
  'hotel-admin-time-calculator':'хвилини робота на рецепції',
  'housekeeping-checklist':'перевірити готовність прибирання',
  'qr-studio':'вайфай пароль wifi інтернет',
  'guest-message-builder':'написати повідомлення заселення заїзд',
  'hotel-review-response':'написати відповідь відгук',
  'hotel-profitability-calculator':'дохід прибуток виручка',
  'direct-booking-cost-calculator':'комісія ota бронювання напряму'
 };
 const normalize=s=>s.toLowerCase().replace(/пмс/g,'pms').replace(/wi[\s-]?fi/g,'wifi').replace(/['’ʼ]/g,'').replace(/[^\p{L}\d]+/gu,' ').trim();
 const items=[...catalog.querySelectorAll('.tool-card')].map(card=>{
  const id=card.querySelector('a').pathname.split('/').filter(Boolean).pop();
  const group=card.closest('.tool-group')?.querySelector('h2').textContent||'';
  return {card,text:normalize([card.innerText,group,tags[id]].join(' '))};
 });
 function filterItems(){
  const words=normalize(input.value).split(' ').filter(w=>w&&!['як','для','на','у','в','й','і','з'].includes(w))
   .map(w=>w.length>=5?w.replace(/(ити|ати|ня|а|и|у|я|ю|і)$/u,''):w);
  let count=0;
  for(const {card,text} of items){
   card.hidden=!words.every(w=>text.includes(w));
   if(!card.hidden)count++;
  }
  for(const group of groups)group.hidden=!group.querySelector('.tool-card:not([hidden])');
  nav.hidden=words.length>0;
  reset.hidden=!input.value;
  status.textContent=!words.length?'':count?'Знайдено інструментів · '+count:'Нічого не знайдено. Спробуйте «витрати», «заїзд» або «QR».';
 }
 reset.addEventListener('click',()=>{input.value='';filterItems();input.focus()});
 input.addEventListener('input',filterItems);
 window.addEventListener('pageshow',filterItems);
 window.addEventListener('hashchange',()=>{
  if(groups.some(g=>'#'+g.id===location.hash&&g.hidden)){
   input.value='';
   filterItems();
   document.getElementById(location.hash.slice(1)).scrollIntoView();
  }
 });
 filter.hidden=false;
 filterItems();
}
