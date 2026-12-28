import {pmsLaunchGuides} from '../versions/v1/pms-launch-guides.mjs';
import {preopeningGuides} from '../versions/v1/preopening-guides.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {stat} from 'node:fs/promises';
import {renderRouteForReview as render} from '../scripts/review-render.mjs';
import {blogSourceImages,prepareBlogPage} from '../versions/v1/blog.mjs';
import {blogImageFiles} from '../versions/v1/blog-images.mjs';
import {occupancyGuides} from '../versions/v1/occupancy-guides.mjs';
import {bookingUaGuides} from '../versions/v1/booking-ua-guides.mjs';
import {publishedGuide} from '../versions/v1/article-publications.mjs';

const graph=html=>[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
 .flatMap(m=>JSON.parse(m[1])['@graph']||[]);
const main=html=>html.split('<main')[1].split('</main>')[0];

test('back to top keeps the current blog category, page and search query',async()=>{
 for(const path of ['/blog','/blog?topic=booking-pms&page=2','/blog?q=PMS']){
  const {html}=await render(path);
  assert.match(html,/<main id="main"/);
  assert.match(html,/<footer\b[\s\S]*?href="#main">На початок<\/a>/);
 }
});

test('task search works as GET, offers recovery and keeps search responses out of the index',async()=>{
 const root=(await render('/blog')).html;
 assert.match(root,/role="search" method="get" action="\/blog"/);
 assert.ok((root.match(/class="blog-featured"/g)||[]).length<=21);
 assert.match(root,/srcset="\/v1\/assets\/thumb-[^"]+240w,[^"]+480w,[^"]+800w"/);
 for(const [q,slug] of [['передати зміну','yak-pryiniaty-zminu'],['вайфай','qr-wifi'],['обрати пмс','yak-obraty-pms'],['вартість сайту','vartist-stvorennia']]){
  const {status,html}=await render('/blog?q='+encodeURIComponent(q));
  assert.equal(status,200);
  assert.match(html,/name="robots" content="noindex,follow"/);
  assert.ok(main(html).includes('href="/blog/'+slug),q);
 }
 const empty=await render('/blog?q='+encodeURIComponent('«Порожньо» <слово>'));
 assert.match(empty.html,/Спробуйте коротший запит/);
 assert.doesNotMatch(empty.html,/<слово>/);
});

test('search terms stay outside the metadata pipeline and are encoded once for their destination',async()=>{
 const q='PMS & "номер" <дім> $&';
 const query=new URLSearchParams({q});
 const page=prepareBlogPage({query});
 assert.doesNotMatch(page.html,/номер&quot;|&lt;дім&gt;/);
 const {html}=await render('/blog?'+query);
 assert.ok(html.includes('value="PMS &amp; &quot;номер&quot; &lt;дім&gt; $&amp;"'));
 assert.doesNotMatch(html,/<дім>|vdalo-search|application\/ld\+json/);
 assert.doesNotMatch(html.split('</head>')[0],/дім/);
 const results=await render('/blog?'+new URLSearchParams({q:'PMS &'}));
 assert.ok(results.html.includes('href="/blog?q=PMS+%26&amp;page=2"'));
 assert.match(results.html,/src="\/v1\/assets\//);
 assert.doesNotMatch(results.html,/vdalo-search/);
});

test('topic pages keep self-canonical links and structured URLs, invalid states are genuine 404s',async()=>{
 const route='/blog?topic=booking-pms&page=2';
 const {html}=await render(route);
 const canonical='https://www.vdalo.tech'+route;
 assert.ok(html.includes(`<link rel="canonical" href="${canonical.replaceAll('&','&amp;')}">`));
 const filtered=await render(route+'&q=PMS');
 assert.equal(filtered.status,200);
 assert.ok(filtered.html.includes('<link rel="canonical" href="https://www.vdalo.tech/blog?topic=booking-pms">'));
 assert.doesNotMatch(filtered.html,/application\/ld\+json/);
 assert.equal(graph(html).find(n=>n['@type']==='CollectionPage').url,'https://www.vdalo.tech'+route);
 assert.equal((main(html).match(/class="blog-featured"/g)||[]).length,9);
 assert.match(html,/aria-current="page">2/);
 for(const query of ['page=2','topic=missing','topic=booking-pms&page=100','topic=automation&page=0']){
  const missing=await render('/blog?'+query);
  assert.equal(missing.status,404);
  assert.match(missing.html,/noindex/);
  assert.doesNotMatch(missing.html,/class="blog-page"/);
 }
});

test('the first booking topic page keeps its featured trio and all six Booking.com guides in order',async()=>{
 const route='/blog?topic=booking-pms';
 const cards=html=>[...main(html).matchAll(/class="blog-featured" href="([^"]+)"/g)].map(m=>m[1]);
 const first=(await render(route)).html;
 const expected=bookingUaGuides.map(g=>g.slug);
 assert.deepEqual(cards(first),[
  '/blog/yak-obraty-pms-dlya-gotelyu','/blog/yak-stvoryty-sait-hoteliu-z-broniuvanniam','/blog/overbuking-u-goteli',
  ...expected
 ]);
 const pages=new Set([...first.matchAll(/topic=booking-pms&amp;page=(\d+)/g)].map(m=>m[1]));
 assert.ok(pages.size>0);
 const listed=cards(first);
 for(const page of pages)listed.push(...cards((await render(route+'&page='+page)).html));
 assert.equal(new Set(listed).size,listed.length);
});

test('every local cover has distinct optimized variants at card sizes',async()=>{
 for(const src of blogSourceImages){
  const {file,variants}=blogImageFiles(src);
  const bytes=async name=>(await stat(new URL('../versions/v1/public/assets/'+name,import.meta.url))).size;
  const full=await bytes(file);
  assert.deepEqual(variants.map(x=>x.width),[240,480,800]);
  for(const {name,width} of variants){
   const size=await bytes(name);
   assert.ok(size>250,name);
   if(width===240)assert.ok(size<full,name);
  }
 }
});

test('published dates agree for all listed posts and do not default to a deployment date for new posts',async()=>{
 assert.equal(publishedGuide({slug:'/blog/future'}).publishedDate,undefined);
 const root=main((await render('/blog')).html);
 const urls=new Set([...root.matchAll(/href="(\/blog\/[a-z0-9-]+)"/g)].map(m=>m[1]));
 assert.equal(urls.size,85+bookingUaGuides.length+occupancyGuides.length+preopeningGuides.length+pmsLaunchGuides.length);
 for(const url of urls){
  const {html,status}=await render(url);
  assert.equal(status,200,url);
  const post=graph(html).find(n=>['Article','BlogPosting'].includes(n['@type']));
  if(occupancyGuides.some(record=>record.slug===url)){
   assert.equal(post?.['@type'],'BlogPosting',url);
   assert.equal(post.datePublished,'2026-12-21',url);
   assert.match(main(html),/<time datetime="2026-12-21">Опубліковано 21 грудня 2026/u,url);
  }
  if(bookingUaGuides.some(record=>record.slug===url)){
   assert.equal(post?.datePublished,'2026-12-17',url);
   assert.match(main(html),/<time datetime="2026-12-17">Опубліковано 17 грудня 2026/u,url);
  }
  assert.match(post?.datePublished||'',/^\d{4}-\d\d-\d\d/,url);
  assert.ok(main(html).includes('<time datetime="'+post.datePublished.slice(0,10)+'">Опубліковано'),url);
 }
});

test('new reading paths link to the task once, not only via navigation',async()=>{
 for(const [slug,href] of Object.entries({
  'yak-obraty-pms-dlya-gotelyu':'/hotel-pms',
  'qr-wifi-dlya-gotelyu':'/hotel-guest-app',
  'vartist-stvorennia-saitu-hoteliu':'/hotel-site-builder#site-options'
 })){
  const content=main((await render('/blog/'+slug)).html);
  assert.equal(content.split('href="'+href+'"').length,2,slug);
  const [route,id]=href.split('#');
  const target=await render(route);
  assert.equal(target.status,200);
  if(id)assert.ok(target.html.includes('id="'+id+'"'));
 }
});

test('channel and account actions preserve the destination and request context',async()=>{
 for(const [slug,service] of Object.entries({'booking-com':'Booking.com',airbnb:'Airbnb',vrbo:'Vrbo',hotels24:'Hotels24.ua','google-hotels':'Google Hotels'})){
  const content=main((await render('/integrations/'+slug)).html);
  const links=content.match(/<a [^>]+href="\/contact"[^>]+>/g)||[];
  assert.ok(links.length>=2,slug);
  for(const a of links)assert.ok(a.includes('data-interest="Підключення '+service+'" data-form-context="channels"'),a);
 }
 for(const route of ['/sign-up','/pricing']){
  const content=main((await render(route)).html);
  assert.match(content,/class="prepared-start"><a class="button" href="https:\/\/app\.vdalo\.tech\/signup\?/);
  assert.match(content,/data-form-context="test-help"[^>]*>Попросити допомогу з тестом/);
 }
});

test('examples distinguish module prices, base PMS and time spent on checks',async()=>{
 const site=main((await render('/hotel-site-builder')).html).replace(/\s/g,' ');
 assert.match(site,/550 грн\/міс/);
 assert.match(site,/988 грн\/міс/);
 assert.match(site,/490 грн\/міс/);
 assert.match(site,/1 138 грн\/міс/);
 assert.match(site,/modules=booking%2Cwebsite%2Cdomain/);
 const auto=main((await render('/hotel-automation')).html);
 assert.match(auto,/12 виїздів[\s\S]+24 хв[\s\S]+14 хв/);
 assert.match(auto,/id="yak-otsinyty-rezultat"/);
});
