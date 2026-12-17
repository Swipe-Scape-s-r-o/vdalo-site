import test from 'node:test';
import assert from 'node:assert/strict';
import {renderRouteForReview as render} from '../scripts/review-render.mjs';
import {bookingUaGuides as guides} from '../versions/v1/booking-ua-guides.mjs';
import {pricing2027Modules} from '../versions/v1/public/pricing-2027-model.js';
import {assetVersion} from '../versions/v1/assets.mjs';

test('all six Booking.com guides load their versioned stylesheet through the site router',async()=>{
 const href='/v1/booking-ua.css?v='+assetVersion('booking-ua.css');
 for(const guide of guides){
  const {html}=await render(guide.slug);
  assert.ok(html.includes('rel="stylesheet" href="'+href+'"'),guide.slug);
 }
 const css=await render(href);
 assert.equal(css.status,200);
 assert.match(css.headers['Content-Type'],/^text\/css/);
 assert.ok(css.html.includes('.reader-hero'));
 assert.ok(css.html.includes('.booking-offer'));
});

test('autopilot is available as dynamic pricing in the catalog, quote and release notes',async()=>{
 const item=pricing2027Modules.find(m=>m.id==='dynamic');
 assert.equal(item.status,undefined);
 assert.equal(item.href,'/hotel-price-autopilot');
 const {html}=await render(item.href);
 assert.match(html,/Обговорити підключення автопілота/);
 assert.doesNotMatch(html,/бета/iu);
 const catalog=(await render('/hotel-pms-modules')).html;
 const card=catalog.match(/<article class="module-choice" id="option-dynamic"[^>]*>[\s\S]*?<\/article>/)?.[0]||'';
 assert.match(card,/data-option-controls/);
 assert.doesNotMatch(card,/is-pending|бета/iu);
 const updates=(await render('/updates')).html.split('<main')[1].split('</main>')[0];
 assert.match(updates.split('id="product-roadmap"')[0],/Доступно зараз[\s\S]*?Автопілот ціни/);
 assert.doesNotMatch(updates.split('id="product-roadmap"')[1],/Автопілот ціни/);
});

test('Booking.com articles link the cluster and have contextual requests with a working fallback',async()=>{
 assert.equal(guides.length,6);
 const {html:sitemap}=await render('/sitemap.xml');
 const locations=new Set();
 const destinations=new Set();
 for(const [index,guide] of guides.entries()){
  const {html,status}=await render(guide.slug);
  assert.equal(status,200);
  assert.ok(sitemap.includes('<loc>https://www.vdalo.tech'+guide.slug+'</loc>'));
  assert.ok(html.includes('rel="canonical" href="https://www.vdalo.tech'+guide.slug+'"'));
  const article=html.match(/<article class="article-body">([\s\S]*?)<\/article>/)?.[1];
  assert.ok(article);
  assert.equal((article.match(/class="booking-zoom"/g)||[]).length,index===0?2:1);
  for(const [src,figure] of Object.entries(guide.figures)){
   assert.ok(article.includes('href="/v1'+src+'"'),src);
   assert.ok(article.includes('width="'+figure.width+'" height="'+figure.height+'" alt="'));
   assert.ok(article.includes(figure.caption));
   assert.equal((await render('/v1'+src)).status,200,src);
  }
  assert.ok(!article.includes('\u2014'));
  for(const other of index?[guides[0]]:guides.slice(1))assert.ok(article.includes('href="'+other.slug+'"'));
  for(const [,path] of article.matchAll(/<a [^>]*?href="(\/[^"]+)"/g)) destinations.add(path);
  const links=Array.from(article.matchAll(/<a [^>]*data-open="audit"[^>]*>/g),m=>m[0]);
  assert.equal(links.length,guide.inlineOffer?2:1);
  for(const item of [guide.inlineOffer,guide.nextAction].filter(Boolean)){
   const link=links.find(l=>l.includes('data-location="'+item.location+'"'));
   assert.ok(link?.includes('href="/contact#contact-request"'));
   assert.ok(link.includes('data-interest="'+item.interest+'"'));
   assert.ok(link.includes('data-form-context="'+item.context+'"'));
   locations.add(item.location);
  }
 }
 assert.equal(locations.size,8);
 for(const target of destinations){
  const [path,id]=target.split('#');
  const response=await render(path);
  assert.equal(response.status,200,target);
  if(id)assert.ok(response.html.includes('id="'+id+'"'),target);
 }
});
