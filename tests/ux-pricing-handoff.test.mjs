import test from 'node:test';
import assert from 'node:assert/strict';
import {pricingSharePath, readSharedModules, pricing2027Quote} from '../versions/v1/public/pricing-2027-model.js';
import {renderRouteForReview} from '../scripts/review-render.mjs';

test('quotes transfer configuration only, including mixed properties, discounts, counts and period',()=>{
 for (const [type,quantity,extraQuantity,selection,months,expected] of [
  ['hotel',12,null,{booking:1,website:1,domain:1},12,2434800],
  ['cabins',1,null,{},1,0],
  ['cabins',1,null,{dynamic:1},1,49000],
  ['resort',8,6,{kiosk:2,channels:1,spa:3,halls:1},6],
  ['hostel',0,3,{'guest-page':1},1],
 ]) {
  const link=pricingSharePath({type,quantity,extraQuantity,contact:'private'},selection,months);
  const {pathname,hash,searchParams:q}=new URL(link,'https://www.vdalo.tech');
  assert.equal(pathname,'/pricing');
  assert.equal(hash,'#pricing-modules');
  assert.equal(q.get('property'),type);
  assert.equal(q.get('quantity'),String(quantity));
  assert.equal(q.get('extraQuantity'),extraQuantity===null ? null : String(extraQuantity));
  assert.deepEqual(readSharedModules(q),{selection,months});
  assert.doesNotMatch(link,/contact|private|total|lead|name|email|utm/);
  const units=Number(q.get('quantity'))+Number(q.get('extraQuantity'));
  const restored=pricing2027Quote({units,type,...readSharedModules(q)});
  if(expected!==undefined)assert.equal(restored.totalCents,expected);
  assert.deepEqual(restored,pricing2027Quote({units:quantity+(extraQuantity||0),type,selection,months}));
 }
});
test('invalid, discontinued or unavailable modules cannot produce a silent partial quote',()=>{
 for(const query of ['modules=minibar','modules=booking,booking','modules=kiosk:0','months=4','modules=booking:3','modules=__proto__','modules=halls:10000','modules=unknown','modules=spa:2:4']) {
  assert.equal(readSharedModules(new URLSearchParams(query)),null,query);
 }
 assert.deepEqual(readSharedModules(new URLSearchParams('quantity=3&property=hotel')),{selection:{},months:1});
});
test('main-content links to the three landing pages are discoverable and target indexable canonical documents',async()=>{
 for(const [from,to] of [['/help','/blog'],['/hotel-automation','/cases'],['/hotel-pms','/hotel-pms-migration']]) {
  const source=(await renderRouteForReview(from)).html.split('<main')[1].split('</main>')[0];
  assert.ok(source.includes('href="'+to+'"'),from);
  const {status,html}=await renderRouteForReview(to);
  assert.equal(status,200);
  assert.ok(html.includes('href="https://www.vdalo.tech'+to+'"'));
  assert.doesNotMatch(html,/<meta name="robots"[^>]+noindex/);
  assert.equal(html.match(/<h1\b/g).length,1);
 }
});
