import test from 'node:test';
import assert from 'node:assert/strict';
import {renderSeoPage} from '../versions/v1/seo-pages.mjs';
import {renderPage} from '../versions/v1/render.mjs';
import {renderHomepage} from '../versions/v1/homepage.mjs';
import {renderRouteForReview} from '../scripts/review-render.mjs';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import '../versions/v1/public/pricing-core.js';
import {signupHref,loginHref} from '../versions/v1/signup-links.mjs';

test('self-registration links include source UTM tags and login uses the product route',()=>{
  const url=new URL(signupHref('home_hero'));
  assert.equal(url.origin,'https://app.vdalo.tech');
  assert.equal(url.pathname,'/signup');
  assert.equal(url.searchParams.get('utm_source'),'site');
  assert.equal(url.searchParams.get('utm_medium'),'cta');
  assert.equal(url.searchParams.get('utm_campaign'),'self_registration');
  assert.equal(url.searchParams.get('utm_content'),'home_hero');
  assert.equal(loginHref,'https://app.vdalo.tech/app/login');
});

test('site header keeps login and removes contact and trial actions from desktop and mobile navigation',()=>{
  const html=renderPage({full:true});
  const header=html.match(/<header class="header">[\s\S]*?<\/header>/)?.[0]||'';
  assert.ok(header);
  assert.match(header,/class="header-login" href="https:\/\/app\.vdalo\.tech\/app\/login"/);
  assert.match(header,/class="mobile-login" href="https:\/\/app\.vdalo\.tech\/app\/login"/);
  assert.doesNotMatch(header,/utm_content=header_(?:desktop|mobile)|mobile-audit|Спробувати безкоштовно|Зв’язатися/);
  const css=readFileSync(fileURLToPath(new URL('../versions/v1/public/design-system-2.css',import.meta.url)),'utf8');
  assert.ok(css.includes('.ds2 .header-actions>.header-login{display:none}'));
  assert.match(css,/\.ds2 \.header-login\{[^}]*color:inherit/);
  assert.match(header,/class="mobile-login"/);
  assert.match(header,/href="\/sign-up">Самореєстрація/);
  assert.match(header,/href="\/help">Довідковий центр/);
});

test('the shared menu marks the current page or its nearest section',async()=>{
  for(const [path,link,marker] of [
    ['/pricing','/pricing','aria-current="page"'],
    ['/solutions','/solutions','aria-current="page"'],
    ['/integrations/booking-com','/integrations/booking-com','aria-current="page"'],
    ['/blog/hotel-no-show','/blog','data-current-section'],
    ['/tools/pms-cost-calculator/','/tools/','data-current-section']
  ]) {
    const {status,html}=await renderRouteForReview(path);
    const menu=html.match(/<nav id="navigation"[^>]*>[\s\S]*?<\/nav>/)?.[0]||'';
    assert.equal(status,200,path);
    assert.ok(menu.includes(`href="${link}" ${marker}>`),path);
    if(path==='/solutions'){
      assert.match(menu, /href="\/solutions" aria-current="page">Огляд можливостей/);
      assert.match(menu, /href="\/solutions#property-types" data-nav-shortcut>Усі типи об’єктів/);
    }
  }
});

test('homepage hero begins direct self-registration and keeps demo as a separate CTA',()=>{
  const html=renderHomepage({featureVisual:()=>'',night:''});
  const hero=html.match(/<section class="home-hero"[\s\S]*?<\/section>/)?.[0]||'';
  assert.match(hero,/href="https:\/\/app\.vdalo\.tech\/signup\?[^\"]*utm_content=home_hero/);
  assert.match(hero,/Спробувати на 14 днів безкоштовно/);
  assert.match(hero,/href="\/solutions#property-types">Знайти свій тип об’єкта/);
  assert.doesNotMatch(hero,/Тест починається після підтвердження email|Гостьовий AI у розробці|Спробувати календар/);
  assert.match(hero,/<p class="home-hero-tagline">Керуйте гостинністю вдало<\/p>\s*<h1 id="home-title">Операційна система на базі AI для сфери гостинності<\/h1>/);
  assert.match(html,/<div class="home-system-bridge">[\s\S]*?<a class="home-text-link" href="#hotel-systems">Як працює VDALO/);
  assert.match(html,/id="hotel-systems" tabindex="-1"/);
  assert.match(html,/id="demo" tabindex="-1"/);
  assert.match(html,/href="\/hotel-booking-calendar#pms">Спробувати навчальний календар/);
  assert.doesNotMatch(hero,/data-open="audit"/);
  const directBooking=html.match(/<section[^>]*id="direct-booking"[\s\S]*?<\/section>/)?.[0]||'';
  assert.match(directBooking,/бронювання через модуль автоматично потрапляє в календар VDALO/);
  assert.match(directBooking,/href="\/hotel-direct-booking"/);
  assert.match(directBooking,/href="\/hotel-site-builder"/);
});

test('demo next steps open the app signup with the referring scenario identified',async()=>{
  for(const [route,anchor,source,nextAction] of [
    ['/','pms','home_calendar_demo',/Створіть своє тестове бронювання/],
    ['/hotel-booking-calendar','pms','booking_calendar_demo',/Створіть своє тестове бронювання/],
    ['/hotel-site-builder','booking-journey-demo','site_builder_booking_demo',/модуль бронювання.*WayForPay/]
  ]){
    const {html,status}=await renderRouteForReview(route);
    assert.equal(status,200,route);
    const demo=html.match(new RegExp(`<section[^>]*id="${anchor}"[^>]*>([\\s\\S]*?)</section>`))?.[1]||'';
    const action=demo.match(/class="demo-next-step-action"><a class="button" href="([^"]+)">Спробувати VDALO на 14 днів<\/a>/);
    assert.ok(action,route);
    assert.equal(action[1].replaceAll('&amp;','&'),signupHref(source),route);
    assert.match(demo,nextAction,route);
    assert.match(demo,/підтвердження email. Картка не потрібна/,route);
  }
});

test('sign-up page explains direct registration and keeps demo contact separate',()=>{
  const html=renderSeoPage('/sign-up');
  assert.match(html,/<title>Реєстрація об’єкта розміщення у VDALO<\/title>/);
  assert.match(html,/href="https:\/\/app\.vdalo\.tech\/signup\?[^"]*"/);
  assert.match(html,/підтвердження email автоматично починається 14-денний тест без банківської картки/);
  assert.match(html,/href="https:\/\/app\.vdalo\.tech\/app\/login"/);
  assert.match(html,/href="\/contact"/);
  assert.doesNotMatch(html,/не створює обліковий запис автоматично|надішле посилання на реєстрацію PMS/i);
});

test('pricing trial CTA starts self-registration and does not open a lead form',()=>{
  const html=renderSeoPage('/pricing');
  assert.match(html,/href="https:\/\/app\.vdalo\.tech\/signup\?[^\"]*utm_content=pricing_trial/);
  assert.ok(html.indexOf('class="checkout-trial"')<html.indexOf('id="checkout-form"'));
  assert.match(html,/Спробувати безкоштовно/);
  assert.doesNotMatch(html,/<button[^>]*data-open="trial"/);
});

test('prepared content keeps sign-up as an explainer page and sends its registration CTA to the app',async()=>{
  const {html,status}=await renderRouteForReview('/sign-up');
  assert.equal(status,200);
  assert.match(html,/<h1>Створіть обліковий запис для свого об’єкта у VDALO<\/h1>/);
  assert.match(html,/href="https:\/\/app\.vdalo\.tech\/signup\?[^\"]*utm_content=seo_page"[^>]*>Створити обліковий запис/);
  assert.match(html,/class="prepared-request"[\s\S]*?href="https:\/\/app\.vdalo\.tech\/signup\?[^\"]*utm_content=prepared_content"[^>]*>Створити обліковий запис/);
  assert.match(html,/href="https:\/\/app\.vdalo\.tech\/app\/login"/);
  assert.doesNotMatch(html,/data-open="trial"|не створює кабінет автоматично|надішле інструкції для входу/);
});

test('prepared pricing content uses the same direct registration path for its test CTA',async()=>{
  const {html,status}=await renderRouteForReview('/pricing');
  assert.equal(status,200);
  assert.match(html,/class="prepared-request"[\s\S]*?href="https:\/\/app\.vdalo\.tech\/signup\?[^\"]*utm_content=prepared_content"[^>]*>Створити обліковий запис/);
  assert.doesNotMatch(html,/<button[^>]*data-open="trial"/);
});
