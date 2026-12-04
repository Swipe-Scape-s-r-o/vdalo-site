import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { renderPage } from '../versions/v1/render.mjs';
import { renderRouteForReview } from '../scripts/review-render.mjs';
import { elements, inner, textOf } from '../versions/v1/content-revisions/html-fragments.mjs';

const staticHero = html => html.match(/data-property-frame>\s*(<img\b[^>]*>)/)?.[1];
const slidesFrom = html => JSON.parse(html.match(/<script type="application\/json" data-property-slides>([\s\S]*?)<\/script>/)?.[1]);
const sources = srcset => srcset.split(',').map(entry => entry.trim().split(/\s+/)[0]);

test('homepage social cards share the new public cover and current preview copy', async () => {
 const {html}=await renderRouteForReview('/');
 const tags=elements(html).filter(node=>node.tag==='meta');
 const content=key=>{
  const matching=tags.filter(({attrs})=>(attrs.property||attrs.name)===key);
  assert.equal(matching.length,1,key);
  return matching[0].attrs.content;
 };
 const image=content('og:image');
 assert.match(image,/^https:\/\/www\.vdalo\.tech\/v1\/assets\/vdalo-social-hospitality-v2\.jpg\?v=[0-9a-f]{12}$/);
 assert.equal(content('twitter:image'),image);
 assert.equal(content('og:image:type'),'image/jpeg');
 assert.equal(content('og:image:width'),'1200');
 assert.equal(content('og:image:height'),'630');
 assert.equal(content('og:image:alt'),content('twitter:image:alt'));
 assert.equal(content('og:title'),'VDALO · Операційна система для гостинності');
 assert.equal(content('twitter:title'),content('og:title'));
 assert.match(content('og:description'),/^Бронювання, оплати й готовність номерів/);
 assert.equal(content('twitter:description'),content('og:description'));
 assert.equal(content('og:url'),'https://www.vdalo.tech/');
 const {pathname,search}=new URL(image);
 const cover=await renderRouteForReview(pathname+search);
 assert.equal(cover.status,200);
 assert.equal(cover.headers['Content-Type'],'image/jpeg');
 assert.match(cover.headers['Cache-Control'],/immutable/);
 const legacy=await renderRouteForReview('/v1/');
 assert.equal(legacy.status,200);
 const legacyTags=elements(legacy.html).filter(node=>node.tag==='meta');
 for(const key of ['og:image','twitter:image']) {
  const values=legacyTags.filter(({attrs})=>(attrs.property||attrs.name)===key).map(({attrs})=>attrs.content);
  assert.deepEqual(values,[image],key);
 }
 assert.equal(legacyTags.find(({attrs})=>attrs.name==='robots')?.attrs.content,'noindex,nofollow');
 const stagingHost='staging.vdalo.tech';
 const stagingImage=`https://${stagingHost}${pathname}${search}`;
 for(const route of ['/','/v1/']) {
  const staging=await renderRouteForReview(route,undefined,{host:stagingHost});
  assert.equal(staging.status,200);
  assert.equal(staging.headers['X-Robots-Tag'],'noindex, nofollow');
  const stagingTags=elements(staging.html).filter(node=>node.tag==='meta');
  for(const key of ['og:image','twitter:image']) {
   const values=stagingTags.filter(({attrs})=>(attrs.property||attrs.name)===key).map(({attrs})=>attrs.content);
   assert.deepEqual(values,[stagingImage],key);
  }
 }
 const stagingCover=await renderRouteForReview(pathname+search,undefined,{host:stagingHost});
 assert.equal(stagingCover.status,200);
 assert.equal(stagingCover.headers['Content-Type'],'image/jpeg');
});

test('homepage preloads only the displayed responsive property illustration',()=>{
 const html=renderPage({origin:'https://www.vdalo.tech',full:true,homepage:true});
 const preloads=[...html.matchAll(/<link\b[^>]*rel="preload"[^>]*as="image"[^>]*>/g)].map(match=>match[0]);
 assert.equal(preloads.length,1);
 assert.match(html,/<link rel="stylesheet" href="\/home\.css\?v=[^"]+" fetchpriority="high">/,
  'shared homepage styles apply before the first painted layout');
 const image=staticHero(html);
 assert.ok(image);
 const srcset=image.match(/\bsrcset="([^"]+)"/)?.[1];
 const sizes=image.match(/\bsizes="([^"]+)"/)?.[1];
 assert.ok(srcset&&sizes);
 assert.ok(preloads[0].includes(`imagesrcset="${srcset}"`));
 assert.ok(preloads[0].includes(`imagesizes="${sizes}"`));
 assert.match(image,/src="\/v1\/assets\/home-property-aparthotels-vdalo-768\.webp\?/);
 assert.match(image,/width="1200" height="800"/);
 assert.match(image,/fetchpriority="high"/);
 assert.doesNotMatch(image,/loading="lazy"/);
 assert.match(html,/data-property-controls hidden/,'controls appear only once JavaScript initializes them');

 const slides=slidesFrom(html);
 assert.deepEqual(slides.map(slide=>slide.label),[
  'Апарт-готель','Готель','База відпочинку','Котедж або будиночок','Садиба',
  'Апартамент','Глемпінг','Кемпінг','Курортний комплекс','Хостел'
 ]);
 assert.equal(new Set(slides.map(slide=>slide.label)).size,10);
 assert.equal(slides.find(slide=>slide.label==='Садиба').href,'/solutions#guesthouses');
 assert.match(slides.find(slide=>slide.label==='База відпочинку').src,/home-property-holiday-park-forest-768\.webp\?/);
 assert.match(slides.find(slide=>slide.label==='Хостел').src,/home-property-hostel-reception-768\.webp\?/);
 assert.equal(new Set(slides.map(slide=>slide.alt)).size,10);
 for(const slide of slides){
  const sizes=sources(slide.srcset).map(url=>statSync(new URL(`../versions/v1/public${url.slice('/v1'.length).split('?')[0]}`,import.meta.url)).size);
  assert.equal(sizes.length,3);
  assert.ok(sizes[0]<sizes[1]&&sizes[1]<sizes[2],slide.label);
  assert.equal((html.match(new RegExp(`\\bsrc="${slide.src.split('?')[0]}\\?`,'g'))||[]).length,slide===slides[0]?1:0);
 }
});

test('all responsive candidates and slide destinations are served by the real router',async()=>{
 const {status,html}=await renderRouteForReview('/');
 assert.equal(status,200);
 const slides=slidesFrom(html);
 const directory=html.match(/<section class="home-section home-property-directory"[\s\S]*?<\/section>/)?.[0]??'';
 const icons=[...directory.matchAll(/<span class="home-property-icon"><svg\b[^>]*aria-hidden="true"[^>]*>([\s\S]*?)<\/svg>/g)].map(([,glyph])=>glyph);
 assert.match(directory,/<h2 id="home-audience-title">[^<]+<\/h2>\s*<p>[^<]+<\/p>/);
 assert.equal(icons.length,slides.length);
 assert.equal(new Set(icons).size,slides.length);
 const propertyLinks=elements(directory).filter(node=>node.tag==='a');
 assert.deepEqual(propertyLinks.map(node=>textOf(inner(directory,node))),slides.map(slide=>slide.label));
 assert.deepEqual(propertyLinks.map(node=>node.attrs.href),slides.map(slide=>slide.href));
 for(const slide of slides){
  for(const url of sources(slide.srcset)){
   const result=await renderRouteForReview(url);
   assert.equal(result.status,200,url);
   assert.match(String(result.headers['Content-Type']||result.headers['content-type']),/^image\/webp/i,url);
  }
  assert.ok(slide.href,slide.label);
  const [path,fragment]=slide.href.split('#');
  const result=await renderRouteForReview(path);
  assert.equal(result.status,200,slide.href);
  if(fragment)assert.ok(result.html.includes(`id="${fragment}"`),slide.href);
 }
});

test('unrelated editorial and product routes keep homepage imagery out of their preloads',async()=>{
 for(const route of ['/solutions','/cases/guest-services-glamping','/blog/shcho-take-pms-dlya-gotelyu']){
  const {status,html}=await renderRouteForReview(route);
  assert.equal(status,200,route);
  const preloads=[...html.matchAll(/<link\b[^>]*rel="preload"[^>]*>/g)].map(match=>match[0]);
  assert.ok(!preloads.some(tag=>/hero-hotel\.webp|\/home-property-/.test(tag)),route);
 }
});

test('homepage follows the requested section order and places its night demo under the systems section',async()=>{
 const {html}=await renderRouteForReview('/');
 const nodes=elements(html);
 const main=nodes.find(node=>node.tag==='main');
 const dialog=nodes.find(node=>node.tag==='dialog'&&node.attrs.id==='home-night-dialog');
 assert.ok(dialog&&!Object.hasOwn(dialog.attrs,'open'));
 const collapsed=nodes.filter(node=>['details','dialog'].includes(node.tag)&&!Object.hasOwn(node.attrs,'open'));
 const headings=nodes.filter(node=>node.tag==='h2'&&node.start>main.start&&node.end<main.end
  &&!collapsed.some(panel=>panel.start<node.start&&node.end<panel.end));
 assert.deepEqual(headings.map(node=>textOf(inner(html,node))),[
  'Канали бронювання в одному календарі','Більше можливостей заробляти','Календар бронювань',
  'Для якого бізнесу ви обираєте VDALO?','Одна система. Можливості для вашого бізнесу',
  'З чого почати впорядкування роботи','Коли все працює разом',
  'Великі можливості. Доступний початок.',
  'Переходьте на VDALO','Усе почалося з одного будиночка','Реальний досвід готельєрів',
  'Відповідаємо на ваші запитання','Які модулі VDALO потрібні вашому об’єкту','Почніть роботу у VDALO',
 ]);
 const systems=nodes.find(node=>node.tag==='section'&&node.attrs.id==='hotel-systems');
 const launch=nodes.find(node=>node.tag==='button'&&Object.hasOwn(node.attrs,'data-night-demo-open'));
 assert.equal(launch.attrs['aria-controls'],dialog.attrs.id);
 assert.ok(systems.start<launch.start&&dialog.end<systems.end);
 const stories=nodes.find(node=>node.tag==='section'&&node.attrs['aria-labelledby']==='case-proof-title');
 assert.match(inner(html,stories),/<h2 id="case-proof-title">[^<]+<\/h2><p>[^<]+<\/p>/);
 const storyImages=nodes.filter(node=>node.tag==='img'&&node.start>stories.start&&node.end<stories.end);
 assert.equal(storyImages.length,6);
 for(const {attrs:{src,alt}} of storyImages){
  assert.ok(alt,src);
  assert.equal((await renderRouteForReview(src)).status,200,src);
 }
 const storyLinks=nodes.filter(node=>node.tag==='a'&&node.start>stories.start&&node.end<stories.end);
 assert.equal(storyLinks.filter(node=>node.attrs.href.startsWith('/cases/')).length,3);
 assert.equal(storyLinks.filter(node=>node.attrs.href.startsWith('/blog/')).length,3);
 for(const {attrs:{href}} of storyLinks)assert.equal((await renderRouteForReview(href)).status,200,href);
});

test('homepage planner shows four sample rooms and exposes its date and status controls',async()=>{
 const {html}=await renderRouteForReview('/');
 const planner=html.match(/<section class="home-section home-calendar"[^>]+>[\s\S]*?<\/section>/)?.[0]??'';
 const demo=JSON.parse(planner.match(/<script type="application\/json" id="calendar-data">([^<]+)<\/script>/)?.[1]);
 assert.equal(demo.compact,true);
 assert.equal(demo.rooms.length,4);
 assert.equal((planner.match(/class="grid-room"/g)||[]).length,demo.rooms.length);
 assert.ok(demo.weeks.every(week=>week.every(item=>item.room<demo.rooms.length)));
 assert.match(planner,/data-week="today">Сьогодні/);
 assert.match(planner,/data-calendar-status/);
 assert.match(planner,/Демо з вигаданими бронюваннями/);
 const full=(await renderRouteForReview('/hotel-booking-calendar')).html;
 assert.match(full,/data-filter="direct"/);
 assert.doesNotMatch(full,/data-calendar-status/);
});

test('homepage shows how a shared booking link reaches the VDALO calendar',async()=>{
 const {html}=await renderRouteForReview('/');
 const nodes=elements(html);
 const flow=nodes.find(node=>node.tag==='ol'&&node.attrs.class==='direct-booking-flow');
 const flowText=textOf(inner(html,flow));
 assert.match(flowText,/Власний сайт.*Telegram.*Viber.*WhatsApp.*Facebook.*Instagram.*Threads.*TikTok.*Модуль бронювання VDALO.*Операційна система VDALO.*з’являється в календарі/);
 const logos=nodes.filter(node=>node.tag==='img'&&flow.start<node.start&&node.end<flow.end);
 assert.equal(logos.length,7);
 for(const {attrs:{src}} of logos){
  const result=await renderRouteForReview(src);
  assert.equal(result.status,200,src);
  assert.match(String(result.headers['Content-Type']||result.headers['content-type']),/^image\/svg\+xml/i,src);
 }
});

test('homepage guide starts folded and serves all topics and product links in the page', async()=>{
 const home=await renderRouteForReview('/');
 const nodes=elements(home.html);
 const guide=nodes.find(node=>node.attrs.id==='guide');
 const panel=nodes.find(node=>node.attrs.id==='home-guide-content');
 assert.ok(guide && panel);
 const disclosure=panel.parent;
 assert.equal(disclosure.tag,'details');
 assert.ok(!Object.hasOwn(disclosure.attrs,'open'));
 assert.ok(guide.start<disclosure.start && disclosure.end<guide.end);
 const summary=nodes.find(node=>node.tag==='summary'&&node.parent===disclosure);
 assert.equal(summary?.attrs['aria-controls'],panel.attrs.id);
 assert.match(textOf(inner(home.html,summary)),/Розгорнути огляд/);

 const content=nodes.filter(node=>panel.start<node.start&&node.end<panel.end);
 const topics=content.filter(node=>node.tag==='section'&&node.attrs.id?.startsWith('home-guide-'));
 const hrefs=new Set(content.filter(node=>node.tag==='a').map(node=>node.attrs.href));
 assert.equal(topics.length,13);
 for(const topic of topics)assert.ok(hrefs.has('#'+topic.attrs.id),topic.attrs.id);
 for(const href of ['/hotel-pms','/hotel-erp','/hotel-hms','/hotel-pms-modules','/hotel-booking-calendar',
  '/hotel-direct-booking','/hotel-site-builder','/hotel-online-payments','/hotel-channel-manager',
  '/hotel-front-desk','/hotel-housekeeping','/hotel-check-in','/hotel-guest-app','/hotel-finance',
  '/hotel-ai-assistant','/hotel-multi-property','/hotel-pms-migration','/pricing']){
  assert.ok(hrefs.has(href),href);
 }
 for(const href of hrefs){
  if(!href.startsWith('/'))continue;
  const [route,fragment]=href.split('#');
  const result=await renderRouteForReview(route);
  assert.equal(result.status,200,href);
  if(fragment)assert.ok(elements(result.html).some(node=>node.attrs.id===fragment),href);
 }
});
