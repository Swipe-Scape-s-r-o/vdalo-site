import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {seoRoutes,renderSeoPage} from '../versions/v1/seo-pages.mjs';
import {qrArticles} from '../versions/v1/qr-articles.mjs';
import {bookingGuides} from '../versions/v1/overbooking-articles.mjs';
import {touristTaxCityRoutes,canIndexTouristTaxPlace,getTouristTaxPlace} from '../versions/v1/tourist-tax-data.mjs';
import {renderTouristTaxCity} from '../versions/v1/tourist-tax.mjs';
import {renderRouteForReview} from '../scripts/review-render.mjs';
import {getPreparedPage,preparedPages} from '../versions/v1/content-revisions/content.mjs';

const internalHrefs=html=>[...html.matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)].map(match=>match[1]).filter(href=>href.startsWith('/')||/^[a-z][a-z0-9-]*$/.test(href)).map(href=>href.startsWith('/')?href:'/'+href);

test('homepage qualifies document scanning and keeps minibar status aligned with the feature page',async()=>{
 const home=await renderRouteForReview('/');
 const features=await renderRouteForReview('/hotel-housekeeping');
 assert.equal(home.status,200);
 assert.equal(features.status,200);
 assert.match(home.html,/Мінібар тестується в бета-режимі/);
 assert.match(features.html,/Мінібар із прив’язкою до проживання/);
 assert.doesNotMatch(home.html,/Розширений облік пральні, мінібару й (?:запасів|витратних матеріалів) - у розробці/);
 assert.match(home.html,/Доступність зчитування документів уточнюйте для свого об’єкта/);
});

test('solutions hero leads to feature statuses and supports a pricing comparison',async()=>{
 const {status,html}=await renderRouteForReview('/solutions');
 assert.equal(status,200);
 const hero=html.match(/<section class="seo-hero">[\s\S]*?<\/section>/)?.[0]??'';
 assert.match(hero,/href="\/hotel-pms-modules"[^>]*>Статуси функцій і ціни/);
 assert.match(hero,/href="#property-types"[^>]*>За типом об’єкта/);
 assert.match(hero,/href="#workflow-tasks"[^>]*>За задачею/);
 assert.match(html,/id="workflow-tasks" tabindex="-1"/);
 assert.doesNotMatch(hero,/<a class="seo-secondary" href="\/solutions"/);
 assert.match(html,/бета-сценарії та розробку/);
 for(const route of ['/hotel-pms-modules','/pricing'])assert.equal((await renderRouteForReview(route)).status,200,route);
});

test('author article cards agree with their rendered article title, reading time and byline',async()=>{
 const displayed=[];
 for(const [profile,name] of [['/authors/oleh-stepeniev','Олег Степенєв'],['/authors/kostiantyn-tripailo','Костянтин Тріпайло']]){
  const author=await renderRouteForReview(profile);
  assert.equal(author.status,200,profile);
  const cards=[...author.html.matchAll(/<a class="author-article-card" href="([^"]+)">([\s\S]*?)<\/a>/g)];
  assert.ok(cards.length>0,profile);
  for(const [,route,card] of cards){
   displayed.push(route);
   const article=await renderRouteForReview(route);
   assert.equal(article.status,200,route);
   const title=article.html.match(/<h1[^>]*>([^<]+)<\/h1>/)?.[1];
   const source=getPreparedPage(route)??bookingGuides.find(item=>item.slug===route);
   assert.ok(source,route);
   const duration=`${source.minutes} хв читання`;
   const displayedDuration=article.html.match(/class="reader-duration"[^>]*>(\d+ хв читання)/)?.[1];
   assert.ok(title,route);
   if(displayedDuration)assert.equal(displayedDuration,duration,route);
   assert.ok(card.includes(`<strong>${title}</strong>`),route);
   assert.ok(card.includes(duration),route);
   assert.match(article.html,new RegExp(`href="${profile}"[^>]*>${name}<`),route);
   const schema=[...article.html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(m=>{const value=JSON.parse(m[1]);return value['@graph']??[value];});
   const item=schema.find(node=>['Article','BlogPosting'].includes(node['@type']));
   assert.equal(item?.author?.name,name,route);
   assert.equal(item?.author?.url,`https://www.vdalo.tech${profile}`,route);
  }
 }
 assert.deepEqual(displayed.sort(),[...preparedPages.map(page=>page.route).filter(route=>route.startsWith('/blog/')),...bookingGuides.filter(article=>!article.column&&article.authorSlug!=='redaktsiia-vdalo').map(article=>article.slug)].sort());
});

test('fiscalization guidance distinguishes payment methods and links to tax authority explanations',async()=>{
 const {status,html}=await renderRouteForReview('/hotel-prro');
 assert.equal(status,200);
 assert.doesNotMatch(html,/Для кожної оплати перевіряйте фіскальний чек/);
 assert.match(html,/Коли для конкретної операції потрібен фіскальний чек/);
 assert.match(html,/https:\/\/zir\.tax\.gov\.ua\/main\/bz\/view\/\?id=42313&amp;src=ques/);
 assert.match(html,/https:\/\/ck\.tax\.gov\.ua\/media-ark\/news-ark\/1011194\.html/);
 assert.match(html,/Модуль ПРРО й інтеграція з Дією розробляються/);
});

test('booking guides distinguish source-specific calendar limits and hypothetical card payments',async()=>{
 const channels=await renderRouteForReview('/blog/channel-manager-ical-gotelyu');
 const direct=await renderRouteForReview('/blog/pryami-bronyuvannya-ta-vidzhet-gotelyu');
 assert.equal(channels.status,200);assert.equal(direct.status,200);
 assert.match(channels.html,/Кількість запитів на ручне оновлення обмежена/u);
 assert.match(channels.html,/із п’яти однакових номерів два продані, а один закритий на ремонт/iu);
 assert.match(channels.html,/це загальне пояснення платформи, а не підтвердження роботи певного підключення VDALO/iu);
 assert.ok(channels.html.includes('https://developers.booking.com/connectivity/docs/ari'));
 assert.match(direct.html,/Порядок підключення оплати через WayForPay та комісію потрібно перевіряти окремо/u);
});

test('housekeeping and arrival articles connect timing and access guidance to relevant tools',async()=>{
 const cleaning=await renderRouteForReview('/blog/status-gotovnosti-nomera-housekeeping');
 const arrival=await renderRouteForReview('/blog/pidhotovka-zaselennya-gostya');
 assert.equal(cleaning.status,200);assert.equal(arrival.status,200);
 assert.match(cleaning.html,/виконання тривало 25 хвилин, очікування огляду – 15 хвилин, а сам огляд – 15 хвилин/u);
 assert.match(cleaning.html,/не доводить, що кожен номер встигнуть підготувати/u);
 assert.ok(internalHrefs(cleaning.html).includes('/tools/housekeeping-workload-calculator/'));
 assert.match(arrival.html,/не припускайте, що всі коди автоматично перестають діяти/u);
 assert.ok(internalHrefs(arrival.html).includes('/hotel-access-control'));
 for(const route of ['/tools/housekeeping-workload-calculator/','/hotel-access-control'])assert.equal((await renderRouteForReview(route)).status,200,route);
});

test('migration, website and automation guidance reaches the relevant practical resources',async()=>{
 const expected={
  '/hotel-pms-migration':['/blog/perehid-na-pms-bez-vtraty-danyh','/resources'],
  '/hotel-site-builder':['/tools/hotel-website-checklist/'],
  '/hotel-automation':['/tools/hotel-admin-time-calculator/'],
 };
 for(const [route,links] of Object.entries(expected)){
  const {status,html}=await renderRouteForReview(route);
  assert.equal(status,200,route);
  for(const link of links){assert.ok(internalHrefs(html).includes(link),`${route}: ${link}`);assert.equal((await renderRouteForReview(link)).status,200,link);}
 }
 const migration=(await renderRouteForReview('/hotel-pms-migration')).html;
 assert.match(migration,/iCal може використовуватися для обміну календарною доступністю, але не гарантує перенесення всієї історії чи фінансових даних/);
 assert.doesNotMatch(migration,/У коді VDALO передбачені окремі сценарії/);
 const automation=(await renderRouteForReview('/hotel-automation')).html;
 const measurement=automation.match(/<h2 id="yak-otsinyty-rezultat"[\s\S]*?<\/section>/)?.[0]??'';
 const rows=[...measurement.matchAll(/<td>(\d+) хв<\/td><td>(\d+) хв<\/td><td>(\d+) хв<\/td>/g)]
  .map(([,setup,verification,total])=>[Number(setup),Number(verification),Number(total)]);
 assert.deepEqual(rows,[[18,4,22],[7,9,16],[7,12,19]]);
 assert.ok(rows.every(([setup,verification,total])=>setup+verification===total));
 assert.match(measurement,/вивільнити шість активних хвилин/);
 assert.equal(rows[0][2]-rows[1][2],6);
 const roles=(await renderRouteForReview('/hotel-multi-property')).html;
 assert.match(roles,/тестовий акаунт рецепції/);
 assert.match(roles,/Фактичні дозволи залежать від конфігурації/);
});

test('guest and access pages qualify unverified product details and link related guides',async()=>{
 const expected={
  '/hotel-guest-app':['/blog/qr-wifi-dlya-gotelyu','/blog/qr-kartka-v-nomer-gotelyu'],
  '/hotel-access-control':['/blog/pidhotovka-zaselennya-gostya'],
  '/hotel-ai-assistant':['/blog/shcho-avtomatyzuvaty-v-goteli-pershym'],
 };
 for(const [route,links] of Object.entries(expected)){
  const {status,html}=await renderRouteForReview(route);
  assert.equal(status,200,route);
  for(const link of links){assert.ok(internalHrefs(html).includes(link),`${route}: ${link}`);assert.equal((await renderRouteForReview(link)).status,200,link);}
 }
 for(const route of ['/hotel-guest-profile','/hotel-pms-modules']){
  const {status,html}=await renderRouteForReview(route);
  assert.equal(status,200,route);
  assert.doesNotMatch(html,/MRZ зчитується локально|зображення документа не зберігається/iu,route);
  assert.match(html,/умови обробки документа|місце обробки та зберігання зображень/iu,route);
 }
 const access=(await renderRouteForReview('/hotel-access-control')).html;
 assert.doesNotMatch(access,/код доступу з’являється на сторінці гостя в ніч заїзду/u);
 assert.match(access,/час його видачі та доступність гостьової сторінки потрібно перевірити/u);
});

test('check-in and housekeeping pages connect to tools for their actual tasks',async()=>{
 const expected={
  '/hotel-check-in':['/tools/guest-message-builder/'],
  '/guest-communication':['/tools/guest-message-builder/','/tools/hotel-review-response/'],
  '/hotel-operations':['/tools/housekeeping-workload-calculator/'],
  '/hotel-housekeeping':['/tools/housekeeping-checklist/','/tools/housekeeping-workload-calculator/'],
 };
 for(const [route,links] of Object.entries(expected)){
  const {status,html}=await renderRouteForReview(route);
  assert.equal(status,200,route);
  for(const link of links){assert.ok(internalHrefs(html).includes(link),`${route}: ${link}`);assert.equal((await renderRouteForReview(link)).status,200,link);}
 }
});

test('finance pages distinguish local tax guidance and link practical calculation tools',async()=>{
 const expected={
  '/hotel-finance':['/tools/hotel-room-cost-calculator/'],
  '/hotel-revenue-management':['/tools/hotel-profitability-calculator/'],
 };
 for(const [route,links] of Object.entries(expected)){
  const {status,html}=await renderRouteForReview(route);
  assert.equal(status,200,route);
  for(const link of links){
   assert.ok(internalHrefs(html).includes(link),`${route} should link to ${link}`);
   assert.equal((await renderRouteForReview(link)).status,200,link);
  }
 }
 const finance=(await renderRouteForReview('/hotel-finance')).html;
 assert.match(finance,/4 000 грн[\s\S]*1 000 грн[\s\S]*3 000 грн/);
 assert.equal(4000-1000,3000);
 const revenue=(await renderRouteForReview('/hotel-revenue-management')).html;
 assert.match(revenue,/300 доступних номероночей[\s\S]*180 номероночей[\s\S]*60%[\s\S]*270 000 грн[\s\S]*1 500 грн[\s\S]*900 грн/);
 assert.equal(10*30,300);
 assert.equal(180/300,0.6);
 assert.equal(270000/180,1500);
 assert.equal(270000/300,900);
});

test('booking and integration pages connect to relevant guides and qualify channel availability',async()=>{
 const targets={
  '/hotel-direct-booking':['/tools/hotel-website-checklist/','/blog/pryami-bronyuvannya-ta-vidzhet-gotelyu'],
  '/hotel-channel-manager':['/blog/channel-manager-ical-gotelyu'],
 };
 for(const [route,links] of Object.entries(targets)){
  const page=await renderRouteForReview(route);
  assert.equal(page.status,200,route);
  for(const link of links){
   assert.ok(internalHrefs(page.html).includes(link),`${route} should link to ${link}`);
   assert.equal((await renderRouteForReview(link)).status,200,link);
  }
 }
 const integrations=await renderRouteForReview('/integrations');
 assert.equal(integrations.status,200);
 assert.doesNotMatch(integrations.html,/підключає понад 60 каналів|доступність без імен гостей/iu);
 assert.match(integrations.html,/Склад даних, зокрема наявність імен чи контактів, залежить від джерела та налаштувань/);
});

test('every SEO landing page ends with contextual internal links',async()=>{
  for(const route of seoRoutes()){
    const isProduct=route!=='/hotel-tourist-tax'&&/^\/(?:hotel-|solutions(?:\/|$)|integrations(?:\/|$)|guest-communication$)/.test(route);
    const html=isProduct?(await renderRouteForReview(route)).html:renderSeoPage(route);
    const navigation=html.match(/<nav class="seo-section seo-related"[\s\S]*?<\/nav>/)?.[0];
    let related=navigation||'';
    if(isProduct){
      assert.equal(navigation,undefined,`${route} should consolidate the legacy related navigation`);
      const guides=[...html.matchAll(/<section class="related-guide"[\s\S]*?<\/section>/g)];
      assert.equal(guides.length,1,`${route} should have one editorial guide`);
      related=guides[0][0];
      assert.match(related,/id="seo-related-title"/,`${route} should keep the old related section link`);
      if(route==='/hotel-front-desk'){
        assert.match(related,/id="reading-next"/);
        assert.match(related,/id="reading-next-title"/);
      }
      if(route==='/hotel-automation')assert.match(related,/id="далі-за-темою"/);
      assert.doesNotMatch(html,/class="(?:seo-section seo-article-bridge|page-context-panel)"|ПРАКТИЧНИЙ ЧЕКЛІСТ/,`${route} should fold other editorial blocks into the guide`);
      const visualIndex=html.indexOf('id="pms-visual-example"');
      if(visualIndex>=0)assert.ok(visualIndex<guides[0].index,`${route} should show the product example before the guide`);
      const action=[...html.matchAll(/class="(?:seo-cta|prepared-request|product-release-action)"/g)].at(-1);
      if(action)assert.ok(action.index>guides[0].index,`${route} should show its next action after the guide`);
    }
    const hrefs=internalHrefs(related);
    assert.ok(hrefs.length>=2,`${route} should have at least two related internal links`);
    assert.equal(new Set(hrefs).size,hrefs.length,`${route} should not repeat links in its related section`);
  }
});

test('QR articles link their topic cluster and QR Studio from the lower related section',async()=>{
  for(const article of qrArticles){
    const {html}=await renderRouteForReview(article.slug);
    const related=html.match(/<section class="related-guide"[^>]*>[\s\S]*?<\/section>/)?.[0]||'';
    const hrefs=internalHrefs(related);
    const topicLinks=article.links.map(([href])=>href).filter(href=>href.startsWith('/blog/')||href.startsWith('/tools/'));
    for(const href of topicLinks)assert.ok(hrefs.includes(href),`${article.slug} should link to ${href}`);
  }
});

test('published guides, cases and tools have a single contextual panel within the reading flow',async()=>{
  const {html:sitemap}=await renderRouteForReview('/sitemap.xml');
  const paths=[...sitemap.matchAll(/<loc>https:\/\/www\.vdalo\.tech(\/(?:blog|cases|tools)\/[^<]+)<\/loc>/g)]
    .map(([,path])=>path)
    .filter(path=>!['/blog/turystychnyi-zbir-gotel-ukraina','/blog/rozrakhunok-turystychnoho-zboru-2026'].includes(path));
  const legacyFragments={
    '/blog/night-front-desk':['запис-про-заїзд-який-ще-не-завершено','запис-про-заїзд-який-ще-не-завершено-title'],
    '/tools/hotel-cash-flow-budget/':['reading-next','reading-next-title']
  };
  assert.ok(paths.length>100,'covers the published editorial and tool catalog');
  for(const path of paths){
    const {html,status}=await renderRouteForReview(path);
    assert.equal(status,200,path);
    const main=html.match(/<main\b[^>]*>[\s\S]*?<\/main>/)?.[0]||'';
    const guides=[...main.matchAll(/<section class="related-guide"[^>]*>[\s\S]*?<\/section>/g)];
    assert.equal(guides.length,1,`${path}: one related guide`);
    for(const id of legacyFragments[path]??[]){
      assert.ok(guides[0][0].includes(`id="${id}"`),`${path}: missing #${id}`);
      assert.equal(main.split(`id="${id}"`).length,2,`${path}: duplicate #${id}`);
    }
    assert.doesNotMatch(main,/class="(?:article-related-links|page-context-panel|tool-sources)\b|<h2>Далі за темою<\/h2>/,path);
    assert.ok(internalHrefs(guides[0][0]).length>0,path);
    const caseAction=main.indexOf('id="case-next-step"');
    if(caseAction>=0)assert.ok(guides[0].index<caseAction,`${path}: the case action stays after the context`);
  }
});

test('QR Studio connects to the pillar guide and both supporting QR articles',()=>{
  const html=readFileSync(new URL('../qr-lab/index.html',import.meta.url),'utf8');
  const related=html.match(/<div class="seo-related">[\s\S]*?<\/div>/)?.[0]||'';
  for(const href of qrArticles.map(article=>article.slug)){
    assert.ok(internalHrefs(related).includes(href),`QR Studio should link to ${href}`);
  }
});

test('every published city SEO block links to the city directory and both tax guides',()=>{
  for(const route of touristTaxCityRoutes()){
    const slug=route.split('/').filter(Boolean).at(-1);
    const place=getTouristTaxPlace(slug);
    if(!canIndexTouristTaxPlace(place))continue;
    const html=renderTouristTaxCity(slug);
    const seo=html.match(/<section class="tt-seo-content"[\s\S]*?<\/section>/)?.[0]||'';
    assert.ok(seo,`${route} should render its SEO block`);
    for(const href of ['/tourist-tax/','/blog/turystychnyi-zbir-gotel-ukraina','/blog/rozrakhunok-turystychnoho-zboru-2026']){
      assert.ok(internalHrefs(seo).includes(href),`${route} SEO block should link to ${href}`);
    }
    const related=seo.match(/<aside class="tt-city-related"[\s\S]*?<\/aside>/)?.[0]||'';
    const cityLinks=internalHrefs(related).filter(href=>href.startsWith('/tourist-tax/')&&href!=='/tourist-tax/');
    assert.ok(cityLinks.length>0,`${route} should cross-link to at least one other published city`);
    assert.ok(!cityLinks.some(href=>href===route),`${route} should not link to itself`);
  }
});

test('WEF guides are discoverable and their in-article handoffs resolve',async()=>{
 const admin='/blog/oboviazky-administratora-hoteliu';
 const trends='/blog/trendy-gotelnoho-biznesu';
 const audit='/hotel-automation';
 const measure='yak-otsinyty-rezultat';
 const ai='/blog/yak-pereviryty-ai-pomichnyka-hoteliu';
 const shift='/blog/yak-pryiniaty-zminu-na-retseptsii';
 const routes=[admin,trends,audit,ai,shift,'/blog','/sitemap.xml'];
 const [adminHtml,trendsHtml,auditHtml,aiHtml,shiftHtml,blog,sitemap]=await Promise.all(routes.map(async route=>{
  const page=await renderRouteForReview(route);
  assert.equal(page.status,200,route);
  return page.html;
 }));
 for(const route of routes.slice(0,5))assert.ok(sitemap.includes('https://www.vdalo.tech'+route+'</loc>'),route);
 for(const route of [admin,trends])assert.equal(blog.split('class="blog-featured" href="'+route+'"').length,2,route);
 assert.ok(internalHrefs(adminHtml).includes(trends));
 assert.ok(internalHrefs(trendsHtml).includes(admin));
 assert.ok(internalHrefs(trendsHtml).includes(audit+'#'+measure));
 assert.ok(internalHrefs(aiHtml).includes(audit+'#'+measure));
 assert.ok(internalHrefs(shiftHtml).includes(admin));
 assert.equal(auditHtml.split('<h2 id="'+measure+'"').length,2);
 assert.ok(auditHtml.includes('id="як-оцінювати-малий-тест"'));
 for(const html of [adminHtml,trendsHtml])assert.match(html,/class="reader-author" href="\/authors"[\s\S]*?<strong>Редакція VDALO<\/strong>/);
});

test('WEF data figures use local images, descriptive alternatives and page-level citations',async()=>{
 const cases=[
  ['/blog/oboviazky-administratora-hoteliu',[
   ['tourism-training',760,302,['37%','31%','19%','13%']],
  ]],
  ['/blog/trendy-gotelnoho-biznesu',[
   ['tourism-workforce',706,301,['57%','42%','72%']],
   ['ukraine-workforce',650,220,['91%','71%']],
  ]],
 ];
 for(const [route,expected] of cases){
  const {status,html}=await renderRouteForReview(route);
  assert.equal(status,200,route);
  const body=html.match(/<article class="article-body">[\s\S]*?<\/article>/)?.[0]??'';
  const figures=[...body.matchAll(/<figure class="article-figure article-data-figure">([\s\S]*?)<\/figure>/g)];
  assert.equal(figures.length,expected.length,route);
  for(const [index,[name,height,page,values]] of expected.entries()){
   const figure=figures[index][1];
   const image='/v1/assets/wef-2027-'+name+'-vdalo.webp';
   assert.ok(figure.includes('src="'+image+'" width="1000" height="'+height+'"'),image);
   assert.ok(figure.includes('loading="lazy" decoding="async"'),image);
   const alt=figure.match(/alt="([^"]+)"/)?.[1]??'';
   for(const value of values)assert.ok(alt.includes(value),image+' alt includes '+value);
   assert.ok(figure.includes('<figcaption>')&&figure.includes('.pdf#page='+page+'"'),image);
   const response=await renderRouteForReview(image);
   assert.equal(response.status,200,image);
   assert.equal(response.headers['Content-Type']??response.headers['content-type'],'image/webp',image);
  }
 }
});

test('Airbnb hotel guide qualifies official sources and links to the channel setup form',async()=>{
 const route='/blog/airbnb-hotels-2026-yak-dodaty-gotel';
 const {status,html}=await renderRouteForReview(route);
 assert.equal(status,200);
 const body=html.match(/<article class="article-body">[\s\S]*?<\/article>/)?.[0]??'';
 const anchors=[...body.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)];
 const sources=anchors.filter(([,href])=>/^https:\/\/(?:www|news)\.airbnb\.com\//.test(href));
 assert.ok(sources.length>=3,route);
 assert.ok(sources.every(([tag])=>/rel="nofollow noopener noreferrer"/.test(tag)));
 assert.ok(anchors.filter(([,href])=>href.startsWith('/')).every(([tag])=>!tag.includes('nofollow')));
 assert.match(body,/href="\/integrations\/airbnb"/);
 assert.match(body,/<a class="button" href="\/contact#contact-request">Обговорити підключення каналів<\/a>/);
 assert.match((await renderRouteForReview('/contact')).html,/id="contact-request"/);
});
