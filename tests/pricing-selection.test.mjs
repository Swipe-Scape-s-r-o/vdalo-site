import test from 'node:test';
import assert from 'node:assert/strict';
import {basePmsMonthly, pricingEstimate, pricingPropertyTypes, readPricingQuantity, pricing2027Quote, pricingHryvnias, pricingMoney, pricingQuoteRows} from '../versions/v1/public/pricing-2027-model.js';
import {propertyTypes} from '../versions/v1/property-types.mjs';
import {elements,hasClass,inner,textOf} from '../versions/v1/content-revisions/html-fragments.mjs';
import {renderRouteForReview} from '../scripts/review-render.mjs';

test('2027 base PMS uses the free threshold and applies progressive pricing at each tier', ()=>{
 for (const [count,price] of [[1,0],[2,0],[3,540],[6,690],[14,1090],[20,1390],[21,1425],[50,2440],[51,2465]]) {
  assert.equal(basePmsMonthly(count),price,String(count));
 }
 for (const value of [0,-1,1.5,NaN,10000]) assert.equal(basePmsMonthly(value),null);
 for (const value of ['','-1','1.5','2e1','10000']) assert.equal(readPricingQuantity(value),null);
 assert.equal(readPricingQuantity('0'),0);
 assert.equal(readPricingQuantity('9999'),9999);
});

test('mixed allocations and individual estimates use the correct unit counts', ()=>{
 const type=id=>pricingPropertyTypes.find(property=>property.id===id);
 assert.deepEqual(pricingEstimate(type('holiday-park'),8,6),{units:14,monthly:1090,personal:false});
 assert.deepEqual(pricingEstimate(type('hostel'),16,3),{units:19,monthly:null,personal:true});
 assert.deepEqual(pricingEstimate(type('hostel'),0,3),{units:3,monthly:540,personal:false});
 assert.deepEqual(pricingEstimate(type('camping'),20,0),{units:20,monthly:null,personal:true});
 assert.equal(pricingEstimate(type('holiday-park'),9999,1),null);
 assert.equal(pricingEstimate(type('holiday-park'),-1,4),null);
});

test('home and pricing expose one photo-based selector and keep the live checkout outside it', async()=>{
 const labels=['Апарт-готель','Готель','База відпочинку','Котедж або будиночок','Садиба',
  'Апартамент','Глемпінг','Кемпінг','Курортний комплекс','Хостел'];
 let carouselSources;
 for (const route of ['/','/pricing']){
  const {status,html}=await renderRouteForReview(route);
  assert.equal(status,200);
  const nodes=elements(html);
  const [form,...duplicates]=nodes.filter(node=>node.tag==='form'&&Object.hasOwn(node.attrs,'data-price-selection'));
  assert.ok(form,route);
  assert.equal(duplicates.length,0);
  assert.equal(form.attrs.action,'/pricing#pricing-modules');
  const types=nodes.filter(node=>node.start>form.start&&node.end<form.end&&node.attrs.type==='radio').map(node=>node.attrs.value);
  assert.deepEqual(types,propertyTypes.map(property=>pricingPropertyTypes.find(type=>type.key===property.key)?.id),route);
  const grid=nodes.find(node=>hasClass(node,'price-properties-grid'));
  assert.ok(grid,route);
  const cards=nodes.filter(node=>hasClass(node,'price-property-card'));
  assert.equal(cards.length,10,route);
  assert.ok(cards.every(card=>card.parent===grid),route);
  const names=nodes.filter(node=>node.start>grid.start&&node.end<grid.end&&hasClass(node,'price-property-name'));
  assert.deepEqual(names.map(node=>textOf(inner(html,node))),labels,route);
  if(route==='/'){
   const slides=JSON.parse(html.match(/<script type="application\/json" data-property-slides>([\s\S]*?)<\/script>/)[1]);
   carouselSources=slides.map(slide=>slide.srcset.split(', ').slice(0,2).join(', '));
  }
  const images=nodes.filter(node=>node.start>grid.start&&node.end<grid.end&&node.tag==='img');
  assert.deepEqual(images.map(image=>image.attrs.srcset),carouselSources,route);
  assert.ok(!nodes.some(node=>node.tag==='details'&&node.start>form.start&&node.end<form.end),route);
  const checkout=nodes.find(node=>node.tag==='form'&&node.attrs.id==='checkout-form');
  assert.ok(checkout.start>form.end,route);
  assert.match(checkout.attrs.action,/^\/(?:v1\/)?api\/payments\/checkout$/);
  for (const asset of ['pricing-selection.js','pricing-selection.css','pricing-2027-model.js']) {
   assert.equal((await renderRouteForReview('/v1/'+asset)).status,200,asset);
  }
  assert.match(html,/pricing-selection\.js\?v=/);
  if (route==='/pricing') {
   assert.match(html,/<h1 id="price-selection-title">Розрахуйте вартість VDALO<\/h1>/);
   const modules=nodes.find(node=>node.attrs.id==='pricing-modules');
   const request=nodes.find(node=>node.tag==='form'&&Object.hasOwn(node.attrs,'data-price-request'));
   assert.ok(modules && request && modules.start<request.start && request.end<modules.end);
   assert.ok(checkout.end<=request.start || request.end<=checkout.start);
   assert.equal(request.attrs.method,'post');
   assert.match(request.attrs.action,/^\/(?:v1\/)?api\/leads\/audit$/);
   assert.equal(request.attrs['data-kind'],'contact');
   const fields=nodes.filter(node=>node.tag==='input'&&request.start<node.start&&node.end<request.end);
   assert.deepEqual(fields.filter(node=>Object.hasOwn(node.attrs,'required')).map(node=>node.attrs.name),['name','contact','consent']);
   assert.deepEqual(fields.filter(node=>node.attrs.type==='hidden').map(node=>node.attrs.name),['property_type','units','pain']);
  }
 }
});

test('2027 quotes charge addons for a single Free unit and include Channel Manager in the UAH total', ()=>{
 const quote=(units,type,selection,months=1)=>pricing2027Quote({units,type,selection,months});
 const one=quote(1,'cabins',{booking:1});
 assert.equal(one.baseCents,0);
 assert.equal(one.totalCents,49000);
 assert.equal(quote(2,'cabins',{'guest-app':1}).totalCents,10000);
 assert.equal(quote(1,'cabins',{channels:1}).totalCents,53528);
 const direct=quote(6,'cabins',{booking:1,website:1});
 assert.equal(direct.totalCents,167800);
 assert.equal(direct.moduleDiscountCents,5200);
 const channels=quote(6,'cabins',{booking:1,website:1,channels:1});
 assert.equal(channels.totalCents,243968);
 assert.equal(channels.moduleDiscountCents,direct.moduleDiscountCents);
 const config={booking:1,website:1};
 assert.equal(quote(15,'hotel',config,6).totalCents,1242600);
 assert.equal(quote(15,'hotel',config,12).totalCents,2416800);
 for (const [months,total] of [[1,329720],[6,1944120],[12,3819840]]) {
  const resort=quote(15,'resort',{...config,channels:1},months);
  assert.equal(resort.lines.find(line=>line.id==='channels').cents,116920);
  assert.equal(resort.totalCents,total);
 }
 assert.equal(quote(3,'hotel',{spa:3}).lines[0].cents,53900);
 assert.equal(quote(3,'hotel',{halls:21}).lines[0].cents,127500);
 assert.equal(quote(3,'hotel',{kiosk:2}).lines[0].cents,138000);
 assert.equal(quote(6,'cabins',{messaging:1}).lines[0].cents,50000);
 assert.equal(quote(6,'hotel',{messaging:1}).lines[0].cents,69000);
 for (const [rooms,rate] of [[20,44900],[21,69900],[50,69900],[51,99900]]) assert.equal(quote(rooms,'hotel',{'guest-page':1}).lines[0].cents,rate);
 assert.equal(quote(6,'cabins',{dynamic:1}).lines[0].cents,49000);
 assert.equal(quote(6,'cabins',{spa:0}),null);
});

test('public pricing surfaces expose the 2027 rule while the old payment contract remains isolated', async()=>{
 const [home, pricing, catalog, free] = await Promise.all(['/', '/pricing','/hotel-pms-modules','/free?v=d'].map(path=>renderRouteForReview(path)));
 for (const {html} of [home, pricing, catalog, free]) assert.match(html,/навіть для одного будиночка/);
 for (const {html} of [home, pricing, catalog]) assert.match(html,/Гарантія ціни до 31\.12\.2027 включно/);
 assert.match(pricing.html,/data-quote-module value="booking"/);
 assert.match(pricing.html,/data-quote-module value="dynamic"/);
 assert.doesNotMatch(pricing.html,/data-quote-module value="dynamic"[^>]*disabled/);
 assert.match(pricing.html,/data-quote-period/);
 assert.match(catalog.html,/id="catalog-pricing-2027"/);
 for(const {html} of [pricing,catalog]){
  assert.match(html,/Від 535 грн\/міс залежно від кількості одиниць/);
  assert.doesNotMatch(html,/45,28 грн/);
 }
 for (const {html} of [pricing,catalog]) assert.doesNotMatch(html,/\$1 за одиницю|Доларову частину/);
 assert.doesNotMatch(pricing.html,/data-quote-equivalent/);
 assert.doesNotMatch(free.html,/до 10 номерів|Віджет входить до Free|590 грн\/місяць/);
});
test('VDALO prices round up from 40 kopecks including the boundary',()=>{
 for(const [cents,uah] of [[0,0],[1,0],[39,0],[40,1],[41,1],[99,1],[100,1],[139,1],[140,2],[202336,2023],[202340,2024],[-139,-1],[-140,-2]]){
  assert.equal(pricingHryvnias(cents),uah);
 }
 for(const [units,amount] of [[12,'2 023 грн'],[5,'1 357 грн']]){
  const quote=pricing2027Quote({units,type:'hotel',selection:{channels:1}});
  assert.equal(pricingMoney(quote.totalCents).replace(/\s/g,' '),amount);
 }
});

test('round the full period after discounts, keeping displayed prices and quote totals consistent',()=>{
 let adjustments=0;
 for(const months of [1,6,12]){
  for(let units=1;units<=120;units++){
   const quote=pricing2027Quote({units,type:'hotel',selection:{channels:1,booking:1,website:1},months});
   const expected=Math.floor((quote.totalCents+60)/100);
   const amounts=pricingQuoteRows(quote).map(([name,value])=>{
    assert.match(value,/^−?[\d\s]+ грн$/);
    if(name==='Округлення за період')adjustments++;
    return Number(value.replace('−','-').replace(/[\sгрн]/g,''));
   });
   assert.equal(amounts.reduce((sum,n)=>sum+n,0),expected,units+' rooms / '+months+' months');
   assert.equal(pricingMoney(quote.totalCents).replace(/\s/g,''),expected+'грн');
  }
 }
 assert.ok(adjustments>0);
});
