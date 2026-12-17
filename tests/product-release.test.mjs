import assert from 'node:assert/strict';
import test from 'node:test';
import {renderRouteForReview} from '../scripts/review-render.mjs';
import {relatedGuides} from '../versions/v1/content/related-guides-ua.mjs';
import {productReleasePages} from '../versions/v1/product-release.mjs';

const release = [
  ['/hotel-self-check-in-kiosk', '/hotel-check-in', '/contact'],
  ['/hotel-front-desk', '/hotel-booking-calendar', '/sign-up'],
  ['/solutions/glamping', '/solutions', '/contact'],
  ['/solutions/apartments', '/hotel-multi-property', '/contact'],
  ['/integrations/booking-com', '/blog/yak-pidkliuchyty-booking-com-do-pms', '/contact'],
  ['/integrations/airbnb', '/hotel-channel-manager', '/contact'],
  ['/integrations/vrbo', '/integrations', '/contact'],
  ['/integrations/google-hotels', '/hotel-channel-manager', '/contact'],
  ['/hotel-channel-sales-alerts', '/hotel-channel-manager', '/contact'],
  ['/hotel-price-autopilot', '/hotel-pms-modules', '/contact']
];

test('related guides render unique editorial copy and keep contextual links reachable',async()=>{
  const results=new Map();
  const guides=new Map();
  const titles=new Set();
  const get=route=>{
    if(!results.has(route))results.set(route,renderRouteForReview(route));
    return results.get(route);
  };
  for(const [route,[title,,{action,groups}={}]] of Object.entries(relatedGuides)){
    const {status,html}=await get(route);
    assert.equal(status,200,route);
    assert.ok(!titles.has(title),route);
    titles.add(title);
    const blocks=[...html.matchAll(/<section class="related-guide" aria-labelledby="related-guide-title"[^>]*>([\s\S]*?)<\/section>/g)];
    assert.equal(blocks.length,1,route);
    const block=blocks[0][1];
    assert.match(block,/<h2 id="related-guide-title">[^<]+<\/h2><p>[^<]+/);
    assert.doesNotMatch(block,/<(?:ul|ol)>|\u2014/,route);
    assert.equal(block.includes('class="related-guide-groups"'),Boolean(groups),route);
    assert.equal(block.includes('class="related-guide-action"'),Boolean(action),route);
    if(action)assert.ok(block.includes(`class="related-guide-action" href="${action[0]}">${action[1]}`),route);
    const links=[...block.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([^<]+)/g)];
    const hrefs=new Set(links.map(([,href])=>href));
    assert.ok(hrefs.size>0,route);
    assert.equal(hrefs.size,links.length,route);
    for(const href of hrefs){
      const url=new URL(href,'https://www.vdalo.tech'+route);
      assert.equal(url.origin,'https://www.vdalo.tech',href);
      assert.ok(url.pathname!==route||url.hash,href);
      const destination=await get(url.pathname);
      assert.equal(destination.status,200,href);
      if(url.hash)assert.ok(destination.html.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`),href);
    }
    guides.set(route,hrefs);
  }
  const channelCatalogs=new Map();
  for(const [route,id] of [['/hotel-channel-manager','sales-channel-catalog'],['/integrations','integration-platforms']]){
    const {html}=await get(route);
    const catalog=html.match(new RegExp(`<section[^>]*id="${id}"[^>]*>[\\s\\S]*?<\\/section>`))?.[0]||'';
    channelCatalogs.set(route,catalog);
  }
  for(const [target,{sources}] of Object.entries(productReleasePages)){
    for(const source of sources){
      const inChannelCatalog=target.startsWith('/integrations/')&&channelCatalogs.get(source)?.includes(`href="${target}"`);
      assert.ok(guides.get(source)?.has(target)||inChannelCatalog,`${source} should link to ${target}`);
    }
  }
});

test('VDALO system pages are indexable, distinct and linked from the homepage', async () => {
  const routes = ['/hotel-pms', '/hotel-erp', '/hotel-hms'];
  const {html: homepage} = await renderRouteForReview('/');
  const {html: sitemap} = await renderRouteForReview('/sitemap.xml');
  const section = homepage.match(/<section[^>]*id="hotel-systems"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.match(section, /PMS, ERP та HMS/);
  const titles = new Set();
  for (const route of routes) {
    const {status, html} = await renderRouteForReview(route);
    const main = html.match(/<main\b[^>]*>[\s\S]*?<\/main>/)?.[0] ?? '';
    assert.equal(status, 200, route);
    assert.ok(section.includes(`href="${route}"`), route);
    assert.ok(html.includes(`rel="canonical" href="https://www.vdalo.tech${route}"`), route);
    assert.equal(sitemap.split(`<loc>https://www.vdalo.tech${route}</loc>`).length - 1, 1, route);
    assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/);
    assert.equal([...main.matchAll(/<h1\b/g)].length, 1, route);
    assert.match(main, /id="workflow-example"/);
    assert.match(main, /Поширені запитання/);
    assert.match(main, /data-open="audit"/);
    assert.doesNotMatch(main, /\bAHMS\b|\u2014/u);
    titles.add(html.match(/<title>([^<]+)<\/title>/)?.[1]);
    for (const related of routes.filter(other => other !== route)) {
      assert.ok(main.includes(`href="${related}"`)||main.includes(`href="${related}#`), `${route} -> ${related}`);
    }
  }
  assert.equal(titles.size, routes.length);
  assert.ok([...titles].every(title => title?.length <= 60));
});

test('product releases keep pages discoverable through their intended entry points', async () => {
  const {html: sitemap} = await renderRouteForReview('/sitemap.xml');
  const {status: styleStatus, headers} = await renderRouteForReview('/v1/page-design.css');
  assert.equal(styleStatus, 200);
  assert.match(headers['Content-Type'], /^text\/css/);
  for (const [route, source, cta] of release) {
    const {status, html} = await renderRouteForReview(route);
    assert.equal(status, 200, route);
    assert.ok(html.includes(`rel="canonical" href="https://www.vdalo.tech${route}"`), route);
    const entries = sitemap.split(`<loc>https://www.vdalo.tech${route}</loc>`).length - 1;
    assert.equal(entries, 1, route);
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1, route);
    assert.match(html, /Часті запитання/);
    assert.match(html, /<div class="product-release-faq"><details><summary>[^<]+<\/summary><p>[^<]+<\/p><\/details>/);
    assert.match(html, /href="\/v1\/page-design\.css\?v=/);
    const hero = html.match(/<section class="seo-hero product-release-hero">[\s\S]*?<\/section>/)?.[0];
    const visual = hero?.match(/<img class="design-(?:icon|property-art)" src="([^"]+)"/)?.[1];
    assert.ok(visual, route + ' is missing a hero visual');
    const image = await renderRouteForReview(visual);
    assert.equal(image.status, 200, visual);
    assert.equal(image.headers['Content-Type'], 'image/webp', visual);
    const heroHref = route === '/hotel-front-desk' ? '/hotel-booking-calendar#pms' : cta;
    assert.ok(html.includes(`class="button" href="${heroHref}" data-location="product-page" data-cta-placement="hero"`), route);
    assert.ok(html.includes(`class="button" href="${cta}" data-location="product-page" data-cta-placement="final"`), route);
    const contextualActions=[...html.matchAll(/<a\b[^>]+data-form-context="property-workflow"[^>]*>/g)];
    const contactInterest={
      '/solutions/glamping':'Глемпінг · бронювання й підготовка будиночків',
      '/solutions/apartments':'Апартаменти · бронювання та підготовка житла за різними адресами'
    }[route];
    assert.equal(contextualActions.length,contactInterest ? 2 : 0,route);
    for(const [action] of contextualActions){
      assert.ok(action.includes('href="/contact"'),route);
      assert.ok(action.includes(`data-open="audit" data-interest="${contactInterest}"`),route);
    }
    assert.doesNotMatch(html, /channex|\u2014/iu);

    const sourcePage = await renderRouteForReview(source);
    const main = sourcePage.html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0] ?? '';
    assert.equal(sourcePage.status, 200, source);
    assert.ok(main.includes(`href="${route}"`), `Missing contextual link from ${source} to ${route}`);

    const redirect = await renderRouteForReview(`${route}/?ref=example`);
    assert.equal(redirect.status, 308, route);
    assert.equal(redirect.headers.Location, `${route}?ref=example`, route);
  }
});

test('product copy explains payment and contact-field boundaries', async () => {
  const {html: kiosk} = await renderRouteForReview('/hotel-self-check-in-kiosk');
  const {html: airbnb} = await renderRouteForReview('/integrations/airbnb');
  const {html: currentCalendar} = await renderRouteForReview('/hotel-booking-calendar');
  assert.match(kiosk, /Оплата на кіоску запланована/);
  assert.match(airbnb, /електронна адреса гостя Airbnb не надходить/);
  assert.match(currentCalendar, /«Перейти до дати»[^<]*92 дні/);
  const {html: frontDesk} = await renderRouteForReview('/hotel-front-desk');
  assert.match(frontDesk, /href="\/hotel-guest-profile">Картка гостя та історія проживань/);
});

test('channel, Booking.com and front desk examples lead to the intended workflow', async () => {
  const {html: channel} = await renderRouteForReview('/hotel-channel-manager');
  const {html: booking} = await renderRouteForReview('/integrations/booking-com');
  const {html: frontDesk} = await renderRouteForReview('/hotel-front-desk');
  const {html: calendar} = await renderRouteForReview('/hotel-booking-calendar');
  assert.match(channel, /З VDALO на підключені канали[\s\S]*З каналів у календар VDALO/);
  assert.match(channel, /href="#channel-sync-example"[\s\S]*id="channel-sync-example"/);
  assert.match(booking, /href="#product-workflow-example"[\s\S]*id="product-workflow-example"/);
  assert.match(frontDesk, /href="\/hotel-booking-calendar#pms">Відкрити бронювання в демо календаря/);
  assert.match(calendar, /class="button" href="#pms"[^>]*>Спробувати демо календаря/);
  assert.match(calendar, /href="\/hotel-front-desk">Робоче місце рецепції/);
  assert.match(calendar, /href="\/blog\/pms-booking-rizna-dostupnist"/);
  const demo = calendar.match(/<section class="section pms-section seo-calendar-demo" id="pms" tabindex="-1">[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.match(demo, /Демонстраційні дані\. Ваші бронювання не змінюються\./);
  assert.match(demo, /id="calendar-data"/);
  assert.match(demo, /data-week="next"/);
  assert.match(demo, /data-filter="direct"/);
  assert.equal(calendar.split('id="calendar-data"').length, 2);
});

test('product overview connects the booking and guest workflows to their next steps', async () => {
  const {html: overview} = await renderRouteForReview('/solutions');
  const {html: direct} = await renderRouteForReview('/hotel-direct-booking');
  const {html: guest} = await renderRouteForReview('/guest-communication');
  assert.match(overview, /href="\/hotel-direct-booking">Переглянути віджет/);
  assert.match(overview, /href="\/guest-communication">Переглянути сценарії для гостей/);
  assert.match(direct, /href="#direct-booking-example"[\s\S]*id="direct-booking-example"/);
  assert.match(direct, /href="\/?hotel-booking-calendar#pms">Відкрити навчальний календар VDALO/);
  assert.match(direct, /у віджеті\. Підтримується часткова передоплата/);
  assert.match(direct, /Після успішної оплати через WayForPay бронювання підтверджується автоматично/);
  assert.match(guest, /href="#guest-arrival-message"[\s\S]*id="guest-arrival-message"/);
  assert.match(guest, /Приклад повідомлення<\/figcaption><blockquote>/);
  assert.match(guest, /href="\/hotel-guest-app">Переглянути сторінку гостя та QR/);
  assert.match(guest, /Гостьовий AI-помічник у розробці/);
});

test('integration and hotel operations pages keep their catalog and handoff paths', async () => {
  const {html: integrations} = await renderRouteForReview('/integrations');
  const {html: operations} = await renderRouteForReview('/hotel-operations');
  const {html: housekeeping} = await renderRouteForReview('/hotel-housekeeping');
  const {html: home} = await renderRouteForReview('/');
  const {html: partners} = await renderRouteForReview('/partners');
  const {html: modules} = await renderRouteForReview('/hotel-pms-modules');
  const {html: company} = await renderRouteForReview('/about');
  assert.match(integrations, /class="button" href="#integration-platforms"[^>]*>Знайти свій канал/);
  assert.match(integrations, /href="#integration-request"[^>]*>Уточнити сумісність/);
  const availableChannels = integrations.match(/<section class="seo-section" id="integration-platforms"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? '';
  for (const route of ['booking-com', 'airbnb', 'vrbo', 'google-hotels', 'hotels24']) {
    assert.ok(availableChannels.includes(`href="/integrations/${route}"`), route);
  }
  const catalog = integrations.match(/<details class="channel-catalog">([\s\S]*?)<\/details>/)?.[1] ?? '';
  assert.equal([...catalog.matchAll(/<li>/g)].length, 79);
  assert.match(integrations, /href="#integration-catalog"[\s\S]*id="integration-catalog"/);
  assert.match(integrations, /href="#data-export"[\s\S]*id="data-export"[\s\S]*Експорт у CSV, DATEV і календар iCal/);
  const api = integrations.match(/<section\b[^>]*\bid="developer-api"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? '';
  assert.match(api, /доступ до API VDALO надаємо за запитом/);
  assert.match(api, /Повністю відкритий API плануємо запустити орієнтовно наприкінці січня 2027 року/);
  assert.match(api, /href="\/contact">Запитати доступ до API/);
  for (const page of [integrations, home, partners]) {
    assert.doesNotMatch(page, /Looker Studio|Power BI|Zapier/i);
  }
  assert.match(home, /href="\/integrations#data-export"/);
  assert.match(partners, /href="\/integrations#data-export"/);
  assert.match(home, /href="\/integrations#developer-api"/);
  assert.match(partners, /href="\/integrations#developer-api">Доступ до API надаємо за запитом/);
  assert.match(partners, /30–50% з кожної оплати за VDALO[\s\S]*поки залучений вами клієнт користується системою/);
  assert.match(partners, /<time datetime="2027-12-31">31 грудня 2027 року<\/time> включно/);
  assert.match(partners, /Безкоштовне впровадження під ключ для ваших клієнтів[\s\S]*великих об’єктів зі складною структурою/);
  assert.match(partners, /Реклама послуг партнера[\s\S]*Контакти на сайті VDALO[\s\S]*Спільний контент[\s\S]*Спільні продукти/);
  assert.match(operations, /href="#operations-handoff"[\s\S]*id="operations-handoff"/);
  assert.match(operations, /id="downtime-reception-workflow"[\s\S]*Аварійний стіл[\s\S]*від учора до 14 днів наперед[\s\S]*найближчі 24 години[\s\S]*Зміна або скасування бронювання[\s\S]*Рішення приймає працівник/);
  assert.match(modules, /<h3>Незламність<\/h3><p>[^<]+<\/p><a href="\/?hotel-operations#downtime-reception-workflow"/);
  assert.match(company, /Застосунок і база даних VDALO працюють на серверах у Німеччині\. Резервні копії шифруємо на сервері перед передаванням і зберігаємо в ЄС/);
  assert.match(company, /можуть обробляти дані за межами Європейського економічного простору/);
  for (const document of ['dpa','toms','subprocessors','privacy']) {
    assert.ok(company.includes(`href="https://app.vdalo.tech/legal/${document}"`), document);
  }
  assert.match(operations, /href="\/blog\/hotel-downtime-plan">План роботи та звірки після збою/);
  assert.match(housekeeping, /href="\/?hotel-operations#operations-handoff">Побачити, як команда передає номер/);
  assert.match(housekeeping, /VDALO оновлює статус номера на «брудно»/);
  assert.match(housekeeping, /Задачі доступні в окремому платному модулі/);
});

test('mobile demo screenshot crops and their full-size links resolve to WebP assets', async () => {
  const {html}=await renderRouteForReview('/hotel-revenue-management');
  const mobile=html.match(/<source\b[^>]*srcset="([^"]*vdalo-pms-revenue-date-grid-detail\.webp\?[^"]+)"/)?.[1];
  const full=html.match(/href="([^"]*vdalo-pms-revenue-date-grid\.webp\?[^"]+)"/)?.[1];
  for(const url of [mobile,full]){
    assert.ok(url?.startsWith('/v1/assets/'),String(url));
    const image=await renderRouteForReview(url);
    assert.equal(image.status,200,url);
    assert.equal(image.headers['Content-Type'],'image/webp',url);
  }
});

test('commercial breadcrumbs connect the visible parent and current page to JSON-LD', async () => {
  for (const [route,parent] of [['/hotel-direct-booking','/solutions'],['/integrations/hotels24','/integrations'],['/integrations/airbnb','/integrations']]) {
    const {html}=await renderRouteForReview(route);
    const nav=html.match(/<nav\b[^>]*aria-label="Навігаційний ланцюжок"[^>]*>([\s\S]*?)<\/nav>/u)?.[1];
    assert.ok(nav?.includes(`href="${parent}"`),route);
    const title=nav.match(/aria-current="page">([^<]+)</)?.[1];
    const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1])['@graph'];
    const page=graph.find(node=>node['@type']==='WebPage');
    const breadcrumb=graph.find(node=>node['@type']==='BreadcrumbList');
    assert.equal(page.breadcrumb['@id'],breadcrumb['@id'],route);
    assert.equal(breadcrumb.itemListElement[1].item,'https://www.vdalo.tech'+parent,route);
    assert.equal(breadcrumb.itemListElement.at(-1).name,title,route);
  }
});

test('the channel manager explains all channels with local logos and reachable homepage links', async () => {
  const {html: home} = await renderRouteForReview('/');
  const {status, html} = await renderRouteForReview('/hotel-channel-manager');
  assert.equal(status, 200);
  const directory = html.match(/<section[^>]*id="sales-channel-catalog"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? '';
  const ids = [...directory.matchAll(/id="(channel-[^"]+)" data-sales-channel/g)].map(([,id]) => id);
  assert.equal(ids.length, 79);
  assert.equal(new Set(ids).size, 79);
  assert.match(directory, /id="channel-hotels24-ua"[^>]*data-search-aliases="[^"]*готелі24/);
  assert.match(directory, /Нові підключення Agoda у VDALO наразі на паузі/);
  assert.doesNotMatch(directory, /558 інтеграцій|Channex/i);
  const links = [...home.matchAll(/href="\/hotel-channel-manager#(channel-[^"]+)"/g)].map(([,id]) => id);
  assert.equal(links.length, 7);
  for (const id of links) assert.ok(ids.includes(id), id);
  const logos = [...directory.matchAll(/<img src="([^"]+)"/g)].map(([,src]) => src);
  assert.equal(logos.length, 76);
  for (const src of logos) {
    assert.match(src, /^\/v1\/assets\//);
    const image = await renderRouteForReview(src);
    assert.equal(image.status, 200, src);
    assert.match(image.headers['Content-Type'], /^image\/(?:webp|svg\+xml)/, src);
  }
});

test('property pages connect their examples and preserve the existing home carousel anchors', async () => {
  const cases = [
    ['/solutions/glamping', 'glamping-weekend', 'cottage-complex-workflow', '/hotel-booking-calendar#pms'],
    ['/solutions/apartments', 'apartments-addresses', 'aparthotel-workflow', '/hotel-booking-calendar#pms']
  ];
  const {html: home} = await renderRouteForReview('/');
  for (const [route, example, detail, detailLink] of cases) {
    const {html} = await renderRouteForReview(route);
    assert.ok(home.includes(`${route}#${detail}`), detail);
    assert.ok(html.includes(`href="#${example}"`), example);
    const exampleSection = html.match(new RegExp(`<section class="seo-section" id="${example}" tabindex="-1">([\\s\\S]*?)</section>`))?.[1] ?? '';
    assert.equal(exampleSection.match(/<li><strong>/g)?.length, 3, route);
    assert.ok(exampleSection.includes('href="/hotel-booking-calendar#pms"'), route);
    const detailSection = html.match(new RegExp(`id="${detail}">([\\s\\S]*?)</section>`))?.[1] ?? '';
    assert.ok(detailSection.includes('class="design-property-art"'), detail);
    assert.ok(detailSection.includes(`href="${detailLink}"`), detail);
  }
});

test('the apartment explanation and practice table use the same stay', async () => {
  const {html} = await renderRouteForReview('/solutions/apartments');
  const scenario = html.match(/id="aparthotel-workflow">([\s\S]*?)<\/section>/)?.[1] ?? '';
  const practice = html.match(/id="aparthotel-booking-check"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? '';
  for (const section of [scenario, practice]) {
    for (const value of ['А12', '11 грудня', '12 грудня', '14 грудня']) assert.ok(section.includes(value), value);
  }
  assert.match(practice, /12–14 грудня/);
});

test('channel checks and price modes keep their scope across the new and existing pages', async () => {
  const {html: vrbo} = await renderRouteForReview('/integrations/vrbo');
  const {html: google} = await renderRouteForReview('/integrations/google-hotels');
  const {html: signal} = await renderRouteForReview('/hotel-channel-sales-alerts');
  const {html: autopilot} = await renderRouteForReview('/hotel-price-autopilot');
  const {html: revenues} = await renderRouteForReview('/hotel-revenue-management');
  const {html: modules} = await renderRouteForReview('/hotel-pms-modules');
  const {html: integrations} = await renderRouteForReview('/integrations');
  assert.match(vrbo, /Контактні поля звіряйте в картці конкретного бронювання/);
  assert.doesNotMatch(google.match(/<main\b[\s\S]*?<\/main>/i)[0], /Google Hotel Ads|Free Booking Links/);
  assert.match(signal, /Адміністратор перевіряє пропозицію на майданчику/);
  assert.match(autopilot, /<th scope="row">Вручну<\/th><td>Працівник<\/td><td>Не застосовуються<\/td>/);
  assert.match(autopilot, /<th scope="row">Автопілот<\/th><td>Автоматичний режим<\/td><td>Застосовуються<\/td>/);
  for (const html of [revenues, modules]) {
    assert.match(html, /Автопілот ціни/);
    assert.doesNotMatch(html, /Автопілот ціни[^<.]{0,80}бета/iu);
    assert.match(html, /href="\/hotel-price-autopilot"/);
    assert.match(html, /БЕТА/);
  }
  assert.match(integrations, /Підключення Agoda наразі на паузі/);
  for (const href of ['/integrations/vrbo', '/integrations/google-hotels', '/hotel-channel-sales-alerts']) {
    assert.ok(integrations.match(/<main\b[\s\S]*?<\/main>/i)[0].includes(`href="${href}"`), href);
  }
});

test('help instructions link to the working calendar and contact routes', async () => {
  const {status, html} = await renderRouteForReview('/help');
  assert.equal(status, 200);
  assert.match(html, /href="\/hotel-booking-calendar">вебдемо календаря/);
  assert.match(html, /href="\/contact">зверніться до команди VDALO/);
  for (const id of ['help-open-booking', 'help-calendar-week']) {
    assert.ok(html.includes(`href="#${id}"`), id);
    assert.ok(html.includes(`id="${id}"`), id);
  }
});

test('product updates use the public route, dated releases and distinct roadmap sections', async () => {
  const {status, html} = await renderRouteForReview('/updates');
  assert.equal(status, 200);
  assert.match(html, /rel="canonical" href="https:\/\/www\.vdalo\.tech\/updates"/);
  assert.match(html, /<h1>Що нового у VDALO<\/h1>/);
  assert.doesNotMatch(html, /Внутрішній перегляд/);
  assert.deepEqual([...html.matchAll(/<time datetime="([^"]+)"/g)].map(([, date]) => date), [
    '2026-11-07', '2026-10-30'
  ]);
  assert.match(html, /id="product-roadmap"[\s\S]*?<h2>На бета-тестуванні<\/h2>/);
  assert.match(html, /id="in-development"[\s\S]*?<h2>У розробці<\/h2>/);
  assert.match(html, /id="planned"[\s\S]*?<h2>Заплановано<\/h2>/);
  assert.match((await renderRouteForReview('/about')).html, /href="\/updates">Оновлення VDALO/);
  assert.match((await renderRouteForReview('/sitemap.xml')).html, /<loc>https:\/\/www\.vdalo\.tech\/updates<\/loc>/);
  const staging = await renderRouteForReview('/updates', undefined, {host: 'staging.vdalo.tech'});
  assert.equal(staging.status, 200);
  assert.equal(staging.headers['X-Robots-Tag'], 'noindex, nofollow');
});

test('guest payment and Hotels24 have public canonical routes and links from relevant pages', async () => {
  const host = {host:'www.vdalo.tech',remoteAddress:'192.0.2.12'};
  const {html:sitemap} = await renderRouteForReview('/sitemap.xml',undefined,host);
  const routes = [
    ['/hotel-online-payments', 'website-payment-check', '/hotel-direct-booking', '#website-payment-check', /900 грн/],
    ['/integrations/hotels24', 'hotels24-connection-check', '/hotel-channel-manager', '', /ціни й доступність/i]
  ];
  for (const [path, anchor, source, fragment, scenario] of routes) {
    const {status,html} = await renderRouteForReview(path,undefined,host);
    assert.equal(status,200,path);
    assert.ok(html.includes(`<link rel="canonical" href="https://www.vdalo.tech${path}">`),path);
    assert.ok(sitemap.includes(`<loc>https://www.vdalo.tech${path}</loc>`),path);
    assert.ok(html.includes(`id="${anchor}" tabindex="-1"`),path);
    assert.match(html,scenario,path);
    if(path==='/hotel-online-payments'){
      assert.equal((html.match(/data-form-context="payments"/g)||[]).length,2);
    }
    assert.doesNotMatch(html,/Внутрішній перегляд|name="robots" content="noindex/);
    const landing = await renderRouteForReview(source,undefined,host);
    assert.ok([path, path.slice(1)].some(href => landing.html.includes(`href="${href}${fragment}"`)),source);
  }
});

test('content drafts require an explicitly enabled loopback request', async (context) => {
  const previews = [
    ['/multi-property-booking-page', /Потрібна жива перевірка/],
    ['/demo', /id="reservation-grid"/],
    ['/hotel-process-audit', /id="audit-example"/],
    ['/hotelier-interview', /id="interview-topics"/],
    ['/migration/spreadsheets', /id="migration-csv"/],
    ['/solutions/mini-hotel', /id="reservation-grid"/],
    ['/solutions/guest-house', /id="reservation-grid"/],
    ['/solutions/resort', /id="resort-handoff"/],
    ['/solutions/holiday-park', /id="holiday-park-weekend"/],
    ['/solutions/camping', /id="camping-pitch-workflow"/],
    ['/solutions/cottage-complex', /id="cottage-group-weekend"/],
    ['/solutions/hostel', /home-property-hostel-reception-768\.webp[\s\S]*id="hostel-bed-workflow"/],
    ['/solutions/spa-hotel', /id="brief-example"/],
    ['/solutions/hotel-owner', /id="owner-week-decisions"/],
    ['/solutions/hotel-manager', /id="manager-delay"/],
    ['/hotel-room-inventory', /id="room-stock-scenario"/],
    ['/hotel-analytics', /id="hotel-analytics-week"/],
    ['/hotel-invoicing', /id="hotel-invoice-example"/],
    ['/hotel-upselling', /id="guest-service-order"/],
    ['/hotel-guest-crm', /id="repeat-guest-segment"/],
    ['/hotel-unified-inbox', /id="guest-message-handoff"/],
    ['/hotel-laundry-inventory', /id="linen-movement"/],
    ['/hotel-restaurant-management', /id="restaurant-room-charge"/],
    ['/hotel-group-bookings', /id="group-booking-changes"/],
    ['/hotel-guest-register', /id="guest-register-sample"/],
    ['/hotel-foreign-guest-registration', /id="foreign-guest-check"/],
    ['/hotel-passport-scanning', /id="document-reading-check"/],
    ['/hotel-rate-shopping', /id="brief-example"/],
    ['/blog/hotel-guest-data', /id="guest-data-review"/],
    ['/integrations/diia', /id="diia-handoff-check"/],
    ['/integrations/ttlock', /id="ttlock-acceptance"/],
    ['/integrations/expedia', /id="expedia-connection-check"/],
    ['/developers/api', /id="api-first-request"/],
    ['/security', /id="hotel-access-review"/],
    ['/help/export-hotel-data', /id="hotel-export-sample"/],
    ['/research/hotel-pms-ukraine', /id="results"/],
    ['/research/hotel-pms-support-topics', /id="pms-review-topics"/],
    ['/research/hotelier-pms-selection', /id="hotel-pms-selection-interviews"/],
    ['/cases/ukraine-direct-bookings', /id="direct-booking-case-check"/],
    ['/cases/ukraine-pms-migration', /id="brief-example"/],
    ['/cases/ukraine-hotel-pilot', /id="hotel-pilot-case-check"/],
    ['/cases/hotel-restaurant-order', /id="hotel-restaurant-case-check"/],
    ['/hotel-resource-booking', /id="spa-hotel-workflow"/],
    ['/tools/hotel-ota-payout-template/', /download="vdalo-ota-payout.csv"/],
    ['/hotel-pms-pilot', /id="pilot-checklist"/]
  ];
  const previous = process.env.VDALO_LOCAL_CONTENT_PREVIEW;
  context.after(() => {
    if (previous === undefined) delete process.env.VDALO_LOCAL_CONTENT_PREVIEW;
    else process.env.VDALO_LOCAL_CONTENT_PREVIEW = previous;
  });
  delete process.env.VDALO_LOCAL_CONTENT_PREVIEW;
  for (const [route] of previews) {
    assert.equal((await renderRouteForReview(route)).status, 404, route);
  }

  const workbookRoute = '/tools/hotel-ota-payout-template/download.xlsx';
  const exportRoute = '/help/export-hotel-data?download=csv';
  assert.equal((await renderRouteForReview(workbookRoute)).status, 404);
  assert.equal((await renderRouteForReview(exportRoute)).status, 404);
  process.env.VDALO_LOCAL_CONTENT_PREVIEW = '1';
  const deferredMigrationRoutes = ['/migration/servio-hms'];
  const {html: sitemap} = await renderRouteForReview('/sitemap.xml');
  for (const route of deferredMigrationRoutes) {
    assert.equal((await renderRouteForReview(route)).status, 404, route);
    assert.ok(!sitemap.includes(`<loc>https://www.vdalo.tech${route}</loc>`), route);
  }
  const workbook = await renderRouteForReview(workbookRoute);
  assert.equal(workbook.status, 200);
  assert.equal(workbook.headers['Cache-Control'], 'no-store');
  assert.equal(workbook.headers['X-Robots-Tag'], 'noindex, nofollow');
  assert.match(workbook.headers['Content-Type'], /spreadsheetml/);
  assert.match(workbook.html, /^PK/);
  const sample = await renderRouteForReview(exportRoute);
  assert.equal(sample.status, 200);
  assert.equal(sample.headers['Content-Type'], 'text/csv; charset=utf-8');
  assert.equal(sample.headers['Content-Disposition'], 'attachment; filename="vdalo-export-check-example.csv"');
  assert.equal(sample.headers['Cache-Control'], 'no-store');
  assert.equal(sample.headers['X-Robots-Tag'], 'noindex, nofollow');
  assert.equal(sample.html, '\uFEFFкод,дата,категорія,сума,валюта\r\nЕК-01,2026-12-07,Надходження,1250,UAH\r\nЕК-02,2026-12-09,Витрата,450,UAH\r\n');
  for (const opts of [{host: 'www.vdalo.tech'}, {host: 'staging.vdalo.tech'}, {remoteAddress: '192.0.2.10'}]) {
    assert.equal((await renderRouteForReview(workbookRoute, undefined, opts)).status, 404);
    assert.equal((await renderRouteForReview(exportRoute, undefined, opts)).status, 404);
  }
  for (const [route, marker] of previews) {
    assert.ok(!sitemap.includes(`<loc>https://www.vdalo.tech${route}</loc>`), route);
    for (const opts of [{host: 'www.vdalo.tech'}, {host: 'staging.vdalo.tech'}, {remoteAddress: '192.0.2.10'}]) {
      assert.equal((await renderRouteForReview(route, undefined, opts)).status, 404, route);
    }
    const {status, html, headers} = await renderRouteForReview(route);
    assert.equal(status, 200, route);
    assert.equal(headers['Cache-Control'], 'no-store');
    assert.equal(headers['X-Robots-Tag'], 'noindex, nofollow');
    assert.match(html, /name="robots" content="noindex,nofollow"/);
    assert.match(html, /Внутрішній перегляд/);
    assert.match(html, marker);
    assert.doesNotMatch(html, /rel="canonical"|application\/ld\+json/);
  }

  const solutions = await renderRouteForReview('/solutions');
  assert.match(solutions.html, /id="independent-hotel-workflow"/);
  assert.equal((await renderRouteForReview('/solutions/independent-hotel')).status, 404);
  const operations = await renderRouteForReview('/hotel-operations');
  assert.match(operations.html, /id="downtime-reception-workflow"/);
  const reserveGuide = await renderRouteForReview('/blog/hotel-downtime-plan');
  assert.equal(reserveGuide.status, 200);
  assert.match(reserveGuide.html, /id="reserve-log"/);
  for (const asset of ['/v1/reserve-log.css', '/v1/reserve-log.js']) {
    assert.equal((await renderRouteForReview(asset)).status, 200, asset);
  }
  assert.ok(operations.html.includes('href="/blog/hotel-downtime-plan"'));
  assert.ok(sitemap.includes('<loc>https://www.vdalo.tech/blog/hotel-downtime-plan</loc>'));
  assert.match((await renderRouteForReview('/integrations')).html, /id="hotels24-compatibility"/);
  assert.match((await renderRouteForReview('/hotel-revenue-management')).html, /id="market-price-comparison"/);
  assert.equal((await renderRouteForReview('/hotel-rate-shopping')).headers['X-Robots-Tag'], 'noindex, nofollow');

  for (const path of ['/', '/solutions', '/sign-up', '/hotel-direct-booking', '/integrations', '/privacy', '/help', '/hotel-access-control', '/hotel-multi-property', '/hotel-pms-migration', '/hotel-operations', '/hotel-housekeeping', '/hotel-booking-calendar', '/hotel-finance', '/hotel-guest-app', '/hotel-guest-profile', '/hotel-check-in', '/guest-communication', '/hotel-events', '/contact', '/resources', '/blog', '/cases', '/cases/direct-bookings-calendar', '/cases/hotel-data-migration', '/cases/booking-widget-study-2118', '/cases/hotel-booking-reconciliation', '/sitemap.xml']) {
    const publicPage = await renderRouteForReview(path);
    for (const [route] of previews) {
      assert.ok(!publicPage.html.includes(`href="${route}"`), path);
      assert.ok(!publicPage.html.includes(`https://www.vdalo.tech${route}</loc>`), path);
    }
  }
});
