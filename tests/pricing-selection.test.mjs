import test from 'node:test';
import assert from 'node:assert/strict';
import {basePmsMonthly, pricingEstimate, pricingPropertyTypes, readPricingQuantity, pricing2027Quote} from '../versions/v1/public/pricing-2027-model.js';
import {propertyTypes} from '../versions/v1/property-types.mjs';
import {elements,hasClass} from '../versions/v1/content-revisions/html-fragments.mjs';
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
   assert.ok(nodes.some(node=>node.attrs.id==='pricing-modules'));
  }
 }
});

test('2027 quotes charge addons for a single Free unit and keep dollars separate', ()=>{
 const quote=(units,type,selection,months=1)=>pricing2027Quote({units,type,selection,months});
 const one=quote(1,'cabins',{booking:1});
 assert.equal(one.baseCents,0);
 assert.equal(one.totalCents,49000);
 assert.equal(quote(2,'cabins',{'guest-app':1}).totalCents,10000);
 const direct=quote(6,'cabins',{booking:1,website:1});
 assert.equal(direct.totalCents,167800);
 assert.equal(direct.moduleDiscountCents,5200);
 const channels=quote(6,'cabins',{booking:1,website:1,channels:1});
 assert.equal(channels.totalCents,216800);
 assert.equal(channels.totalUsd,6);
 assert.equal(channels.moduleDiscountCents,direct.moduleDiscountCents);
 const config={booking:1,website:1};
 assert.equal(quote(15,'hotel',config,6).totalCents,1242600);
 assert.equal(quote(15,'hotel',config,12).totalCents,2416800);
 assert.equal(quote(6,'cabins',{channels:1},6).totalUsd,36);
 assert.equal(quote(3,'hotel',{spa:3}).lines[0].uah,539);
 assert.equal(quote(3,'hotel',{halls:21}).lines[0].uah,1275);
 assert.equal(quote(3,'hotel',{kiosk:2}).lines[0].uah,1380);
 assert.equal(quote(6,'cabins',{messaging:1}).lines[0].uah,500);
 assert.equal(quote(6,'hotel',{messaging:1}).lines[0].uah,690);
 for (const [rooms,rate] of [[20,449],[21,699],[50,699],[51,999]]) assert.equal(quote(rooms,'hotel',{'guest-page':1}).lines[0].uah,rate);
 assert.equal(quote(6,'cabins',{dynamic:1}).lines.length,0);
 assert.equal(quote(6,'cabins',{spa:0}),null);
});

test('public pricing surfaces expose the 2027 rule while the old payment contract remains isolated', async()=>{
 const [home, pricing, catalog, free] = await Promise.all(['/', '/pricing','/hotel-pms-modules','/free?v=d'].map(path=>renderRouteForReview(path)));
 for (const {html} of [home, pricing, catalog, free]) assert.match(html,/навіть для одного будиночка/);
 assert.match(pricing.html,/data-quote-module value="booking"/);
 assert.match(pricing.html,/data-quote-module value="dynamic" disabled/);
 assert.match(pricing.html,/data-quote-period/);
 assert.match(catalog.html,/id="catalog-pricing-2027"/);
 assert.match(catalog.html,/490 грн \+ \$1 за одиницю/);
 assert.doesNotMatch(free.html,/до 10 номерів|Віджет входить до Free|590 грн\/місяць/);
});
