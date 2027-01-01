import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {seoRoutes} from '../versions/v1/seo-pages.mjs';
import {serviceCheck} from '../versions/v1/service-checks.mjs';
import {renderRouteForReview} from '../scripts/review-render.mjs';

test('practical examples survive final content revisions, including service pages', async()=>{
 const routes=seoRoutes().filter(path=>serviceCheck(path));
 for(const path of ['/pricing','/contact','/sign-up','/hotel-automation','/hotel-channel-manager','/hotel-upsell','/hotel-telegram-bot','/hotel-loyalty','/hotel-offline-mode'])assert.ok(routes.includes(path),path);
 for(const path of routes){
  const {status,html}=await renderRouteForReview(path);
  assert.equal(status,200,path);
  const main=html.match(/<main[\s\S]*?<\/main>/)[0];
  assert.equal((main.match(/class="service-case"/g)||[]).length,1,path);
  assert.equal((main.match(/<h1\b/g)||[]).length,1,path);
  const example=serviceCheck(path);
  assert.ok(!example.includes('\u2014'),path);
  if(example.includes('data-hx-zoom')){
   assert.equal(html.split('assets/hotel-examples.js').length,2,path);
   for(const [,file,alt] of example.matchAll(/<img src="\/v1\/assets\/([^"]+)"[^>]*alt="([^"]*)"/g)){
    assert.ok(alt.length>15,path);
    assert.ok(existsSync(new URL('../versions/v1/public/assets/'+file,import.meta.url)),file);
   }
  }
 }
});
