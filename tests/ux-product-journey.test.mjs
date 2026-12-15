import test from 'node:test';
import assert from 'node:assert/strict';
import {renderRouteForReview} from '../scripts/review-render.mjs';
import {pricing2027Modules,propertyContext,readSharedModules} from '../versions/v1/public/pricing-2027-model.js';

test('product previews preload their actual image and lead to the relevant evidence and quote', async()=>{
 for(const [path,modules,target,evidence] of [
  ['/hotel-site-builder','booking,website','site-widget-example','/cases/booking-widget-study-2118'],
  ['/hotel-direct-booking','booking','direct-booking-in-pms','/cases/direct-bookings-calendar'],
  ['/hotel-guest-app','guest-page','guest-options','/cases/guest-services-glamping'],
  ['/hotel-channel-manager','channels','sales-channel-catalog','/integrations/booking-com'],
 ]){
  const {html}=await renderRouteForReview(path);
  const main=html.split('<main')[1].split('</main>')[0];
  assert.ok(html.includes('/v1/assets/product-journey.css?v='),path);
  assert.ok(main.includes('id="'+target+'" tabindex="-1"'),path);
  assert.ok(main.includes('href="'+evidence+'"'),path);
  const link=main.match(/data-module-link="([^"]+)" href="([^"]+)"/);
  assert.equal(link[1],modules);
  const url=new URL(link[2],'https://www.vdalo.tech');
  assert.equal(url.pathname,'/pricing');
  assert.equal(url.hash,'#pricing-calculator');
  assert.equal(Object.keys(readSharedModules(url.searchParams).selection).join(','),modules);
  if(modules==='channels')continue;
  const hero=main.split('</section>')[0];
  const image=hero.match(/<img [^>]*src="([^"]+)"[^>]*fetchpriority="high"[^>]*>/);
  assert.match(image[0],/alt="[^"]+"/);
  assert.ok(html.includes('as="image" href="'+image[1]+'"'),path);
  if(modules==='guest-page')assert.ok(hero.includes('href="'+image[1]+'"'));
  else assert.ok(hero.includes('href="#'+target+'"'));
 }
 const {html}=await renderRouteForReview('/');
 assert.doesNotMatch(html,/product-journey\.css|data-module-link=/);
});

test('each module has a price, a description and a status-aware action',async()=>{
 const {html}=await renderRouteForReview('/hotel-pms-modules');
 const cards=html.split('<article class="module-choice"').slice(1).map(part=>part.split('</article>')[0]);
 assert.equal(cards.length,pricing2027Modules.length);
 for(const module of pricing2027Modules){
  const card=cards.find(s=>s.includes('id="option-'+module.id+'"'));
  assert.ok(card?.includes(module.name),module.id);
  assert.match(card,/<p>[^<]+<\/p>/);
  assert.match(card,/грн/);
  assert.equal(card.includes('data-add-module'),!module.status);
  assert.equal(card.includes('data-catalog-count'),!!module.count&&!module.status);
  if(module.status)assert.ok(card.includes(module.status)&&card.includes('data-open="audit"'));
 }
 const link=cards.find(s=>s.includes('id="option-guest-app"')).match(/href="([^"]+)"/)[1];
 assert.equal(new URL(link,'https://www.vdalo.tech/hotel-pms-modules').href,'https://www.vdalo.tech/hotel-guest-app#guest-options');
 assert.match(html,/data-catalog-summary hidden/);
 assert.match(html,/data-catalog-fallback/);
});

test('only validated inventory is carried between pages',()=>{
 const context=q=>Object.fromEntries(propertyContext(new URLSearchParams(q)));
 assert.deepEqual(context('property=hotel&quantity=8&extraQuantity=4&modules=website&phone=private&total=1'),
  {property:'hotel',quantity:'8',extraQuantity:'4'});
 assert.deepEqual(context('property=camping&quantity=7&extraQuantity=3'),{property:'camping',quantity:'7'});
 assert.deepEqual(context('property=unknown&quantity=9'),{});
 assert.deepEqual(context('property=hostel&quantity=-1&extraQuantity=10000'),{property:'hostel'});
 assert.deepEqual(context('property=resort&quantity=0&extraQuantity=12'),{property:'resort',quantity:'0',extraQuantity:'12'});
});

test('channel answers and the missing-channel action precede general advice',async()=>{
 const {html}=await renderRouteForReview('/hotel-channel-manager');
 const query=html.indexOf('id="sales-channel-query"');
 const hits=html.indexOf('id="channel-search-matches"');
 const missing=html.indexOf('class="channel-missing"');
 assert.ok(query>0&&query<hits&&hits<missing&&missing<html.indexOf('data-channel-advice'));
 assert.match(html.slice(missing,html.indexOf('data-channel-advice')), /data-location="channel-search" data-form-context="channels"/);
 assert.match(html,/Обмін перевірено/);
 assert.match(html,/підключення Agoda у VDALO наразі на паузі/);
 assert.equal((html.match(/data-sales-channel data-search-aliases/g)||[]).length,(html.match(/class="channel-exchange"/g)||[]).length);
});
