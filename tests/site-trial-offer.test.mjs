import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderRouteForReview} from '../scripts/review-render.mjs';
import {withSiteTrialOffer,renderTrialOffer} from '../versions/v1/trial-offer.mjs';
import {offers} from '../microlandings/content.mjs';
import {robotFunnelRoutes,robotFunnelLegacyRoutes} from '../microlandings/robot-funnels.mjs';
import {formContract} from '../versions/v1/content-revisions/form-contract.mjs';
import {renderTouristTaxHub} from '../versions/v1/tourist-tax.mjs';
import {validateLead} from '../versions/v1/server.mjs';
import {touristTaxPlaces} from '../versions/v1/tourist-tax-data.mjs';

test('every published ordinary route receives exactly one offer, form and controller',async()=>{
 const sitemap=await renderRouteForReview('/sitemap.xml');
 const routes=[...sitemap.html.matchAll(/<loc>https:\/\/www\.vdalo\.tech([^<]*)<\/loc>/g)].map(m=>m[1]);
 assert.ok(routes.length>80);
 for(const route of [...routes.filter(route=>route!=='/tourist-tax/start'&&route!=='/sign-up'),'/v1/','/v1/privacy','/tools/qr-studio/index.html']){
  const response=await renderRouteForReview(route);
  assert.equal(response.status,200,route);
  assert.equal((response.html.match(/\bdata-site-trial-offer\b/g)||[]).length,1,route);
  assert.equal((response.html.match(/id="home-offer-name"/g)||[]).length,1,route);
  assert.equal((response.html.match(/id="home-offer-phone"/g)||[]).length,1,route);
  assert.ok((response.html.match(/id="audit-dialog"/g)||[]).length<=1,route);
  assert.equal((response.html.match(/src="\/v1\/app\.js\?/g)||[]).length,1,route);
  assert.equal((response.html.match(/src="\/v1\/trial-offer\.js\?/g)||[]).length,1,route);
  if(route.startsWith('/blog/') && response.html.includes('article-reader')){
   assert.match(response.html,/<\/main><div class="reader-gift-slot"><div class="site-contact-widget" data-site-contact hidden>[\s\S]*?<\/details>\s*<\/div><\/div>\s*<footer\b/,route);
   assert.equal((response.html.match(/\bdata-site-contact\b/g)||[]).length,1,route);
   assert.equal((response.html.match(/id="site-gift-wheel"/g)||[]).length,1,route);
  }
 }
});

test('all marketing funnel families exclude offer markup, scripts and styles',async()=>{
 const routes=[...robotFunnelRoutes.keys()].map(code=>'/'+code);
 routes.push('/q','/go','/go/trial','/funnel','/funnel/privacy','/tourist-tax/start',...offers.map(o=>o.route),'/k','/k/',...Array.from({length:5},(_,i)=>`/k${i+1}`),'/k/index.html','/go/index.html');
 for(let n=1;n<=59;n++)routes.push('/'+n,'/go/'+n);
 for(const route of routes){
  const response=await renderRouteForReview(route+'?utm_source=qa');
  assert.equal(response.status,200,route);
  assert.doesNotMatch(response.html,/data-site-trial-offer|home-trial-offer|\/trial-offer\.(?:js|css)/,route);
 }
});

test('the newly released Odesa city page opts into the site offer and indexation',async()=>{
 const place=touristTaxPlaces.find(item=>item.slug==='odesa');
 const response=await renderRouteForReview(place.route);
 assert.equal(response.status,200,place.route);
 assert.match(response.html,/data-site-trial-offer/);
 assert.match(response.html,/name="robots" content="index,follow"/);
});

test('legacy funnel redirects preserve campaign parameters without an offer',async()=>{
 for(const [old,current] of robotFunnelLegacyRoutes){
  const response=await renderRouteForReview(`/${old}?utm_source=qa&t=test`);
  assert.equal(response.status,308,old);
  assert.equal(response.headers.Location,`/${current}?utm_source=qa&t=test`,old);
  assert.doesNotMatch(response.html,/data-site-trial-offer/);
 }
});

test('standalone pages add one inline contact form without changing their own forms',()=>{
 const before=renderTouristTaxHub(),after=withSiteTrialOffer(before,true);
 const contracts=formContract(after);
 assert.deepEqual(contracts.slice(0,-1),formContract(before));
 assert.deepEqual(contracts.at(-1),formContract(renderTrialOffer())[0]);
 assert.match(after,/action="\/api\/leads\/audit"/);
 assert.doesNotMatch(after,/id="audit-dialog"/);
 assert.equal(withSiteTrialOffer(after,true),after,'idempotent decoration');
 assert.equal(withSiteTrialOffer(before,false),before,'disabled renderer unchanged');
 assert.match(withSiteTrialOffer(before,true,'/tourist-tax/'),/Команда погодить початок тесту/);
 const offer=withSiteTrialOffer(before,true,'/pricing');
 assert.match(offer,/14 днів безкоштовно/);
 assert.match(offer,/Зателефонуємо й покажемо/);
 assert.match(offer,/data-label="Замовити дзвінок">Замовити дзвінок/);
 assert.match(offer,/Банківська картка не потрібна/);
});

test('ordinary pages share one initially hidden gift widget with the Telegram contact',async()=>{
 for(const route of ['/','/pricing','/blog','/contact']){
  const {html}=await renderRouteForReview(route);
  assert.doesNotMatch(html,/reader-gift-slot/,route);
  assert.equal((html.match(/\bdata-site-contact\b/g)||[]).length,1,route);
  assert.doesNotMatch(html,/data-floating-contact/,route);
  assert.match(html,/data-site-contact hidden/);
  assert.match(html,/data-contact-holiday aria-hidden="true" hidden/);
  assert.equal((html.match(/data-holiday-sprite="(?:arrival|reach|wag)"/g)||[]).length,3,route);
  assert.match(html,/data-holiday-sprite="arrival" data-src="[^"]+vdalo-holiday-reach\.webp\?/);
  assert.match(html,/data-holiday-sprite="wag" data-src="[^"]+vdalo-holiday-wag\.webp\?/);
  assert.match(html,/Заберіть свій подарунок/);
  assert.match(html,/href="https:\/\/t\.me\/vdalo_support"[^>]*>Написати в Telegram/);
 }
 for(const route of ['/tourist-tax/','/hotel-tourist-tax','/sign-up','/tourist-tax/start']){
  const {html}=await renderRouteForReview(route);
  assert.doesNotMatch(html,/data-site-contact|site-gift-wheel|vdalo-holiday-/,route);
 }
});

test('gift wheel names all six prizes without exposing draw probabilities',async()=>{
 const {html}=await renderRouteForReview('/');
 const wheel=html.match(/<dialog id="site-gift-wheel"[\s\S]*?<\/dialog>/)?.[0]??'';
 assert.equal((wheel.match(/class="gift-wheel-segment"/g)||[]).length,6);
 assert.match(wheel,/data-kind="contact" data-form-variant="gift-wheel"[^>]*action="\/api\/gifts\/claim"/);
 assert.match(wheel,/name="consent" required/);
 const labels=[...wheel.matchAll(/class="gift-wheel-segment">[\s\S]*?<strong>([^<]+)<\/strong><small>([^<]+)<\/small>/g)];
 assert.deepEqual(labels.map(([,title,detail])=>[title,detail]),[
  ['Базова PMS','1 місяць'],['Сайт + бронювання','1 місяць'],['Гостьова сторінка','1 місяць'],
  ['Консультація','Шлях гостя'],['−7%','Базова PMS'],['−16%','Базова PMS']
 ]);
 assert.match(wheel,/role="img" aria-label="Можливі подарунки\./);
 assert.doesNotMatch(wheel,/Що може випасти|Крутити ще раз|gift-prize-list|data-gift-id|data-gift-respin/);
 assert.match(wheel,/href="\/gift-rules"/);
 const rules=await renderRouteForReview('/gift-rules');
 assert.equal(rules.status,200);
 assert.doesNotMatch(rules.html,/Що може випасти|gift-prize-list|gift-prizes-heading/);
 assert.match(rules.html,/<ul class="gift-rules">[\s\S]*12 місяців/);
 assert.match(rules.html,/протягом одного календарного місяця від дати подання заявки/);
 assert.match(rules.html,/<a class="gift-action" href="\/">Повернутися до сайту<\/a>/);
 for(const html of [wheel,rules.html]){
  assert.doesNotMatch(html,/gift-odds|Шанс|\b2 місяці|два місяці|\b(?:3|6|9|17|25|40)%/iu);
 }
});

test('self-registration does not interrupt the signup path with another trial invitation',async()=>{
 const page=await renderRouteForReview('/sign-up');
 assert.equal(page.status,200);
 assert.match(page.html,/href="https:\/\/app\.vdalo\.tech\/signup\?/);
 assert.doesNotMatch(page.html,/data-site-trial-offer|home-trial-offer|\/trial-offer\.(?:js|css)/);
});

test('static assets and 404 pages do not receive the invitation',async()=>{
 const missing=await renderRouteForReview('/not-a-real-landing');assert.equal(missing.status,404);assert.doesNotMatch(missing.html,/data-site-trial-offer/);
 for(const ext of ['js','css']){
  const asset=await renderRouteForReview(`/v1/trial-offer.${ext}`);assert.equal(asset.status,200);
  assert.doesNotMatch(asset.html,/<dialog/);
 }
});

test('standalone form styles stay scoped and controller safely supports a page without the main header',()=>{
 const css=readFileSync(new URL('../versions/v1/public/trial-offer.css',import.meta.url),'utf8');
 const app=readFileSync(new URL('../versions/v1/public/app.js',import.meta.url),'utf8');
 assert.match(css,/\.home-trial-offer \[hidden\]/);
 assert.match(css,/\.home-trial-offer :is\(button,a,input\):focus-visible/);
 assert.match(css,/padding:64px 0 0/);
 assert.match(css,/\.home-trial-offer \.home-offer-scroll\{[^}]*padding:12px 36px 20px;overflow:auto/);
 assert.match(css,/\.home-trial-offer h2\{[^}]*text-align:center/);
 assert.match(app,/querySelector\('\.header'\)\?\.classList/);
});

test('inline trial request needs only name, phone and unchecked consent, with replay masking',()=>{
 const html=renderTrialOffer();
 assert.match(html,/data-clarity-mask="true"/);
 assert.match(html,/name="consent" required/);
 assert.doesNotMatch(html,/name="consent"[^>]*checked|name="(?:email|property|city)"/);
 const accepted=validateLead('audit',{form_kind:'contact',name:'Тест VDALO',contact:'+380501234567',pain:'Заявка на 14-денний тест VDALO з попапу',consent:true});
 assert.deepEqual(accepted.errors,{});assert.match(accepted.data.pain,/14-денний тест/);
 const rejected=validateLead('audit',{form_kind:'contact',name:'Тест',contact:'test@example.com',consent:true});
 assert.ok(rejected.errors.contact);
});

test('narrow tax directory rows wrap instead of widening the viewport behind the popup',async()=>{
 const css=readFileSync(new URL('../versions/v1/public/tourist-tax-interactions.css',import.meta.url),'utf8');
 assert.match(css,/@media\(max-width:760px\)\{\.tt-place-list\{grid-template-columns:minmax\(0,1fr\)\}/);
 assert.match(css,/\.tt-place-row a\{white-space:normal;overflow-wrap:anywhere\}/);
 const page=await renderRouteForReview('/tourist-tax/');
 assert.match(page.html,/tourist-tax-interactions\.css\?v=[a-f0-9]{12}/);
});
