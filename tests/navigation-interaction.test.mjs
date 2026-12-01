import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {renderPage} from '../versions/v1/render.mjs';
import {renderRouteForReview} from '../scripts/review-render.mjs';

const css=readFileSync(fileURLToPath(new URL('../versions/v1/public/design-system-2.css',import.meta.url)),'utf8');
const js=readFileSync(fileURLToPath(new URL('../versions/v1/public/app.js',import.meta.url)),'utf8');

test('navigation groups use native disclosure and omit the decorative chevrons',()=>{
  const html=renderPage({origin:'https://www.vdalo.tech'});
  assert.match(html,/<details class="nav-disclosure" data-nav-level="1"/);
  assert.doesNotMatch(html,/class="nav-chevron"/);
  assert.match(css,/\.nav-disclosure>summary::marker\{content:""\}/);
  assert.match(html,/<button class="menu-toggle"[^>]*aria-expanded="false"[^>]*aria-controls="navigation"/);
});

test('the property menu, slider and directory link to the same ten scenarios in order',async()=>{
  const expected=[
    ['/solutions#property-types','Усі типи об’єктів',/Для яких об’єктів підходить VDALO/],
    ['/solutions/apartments#aparthotel-workflow','Для апарт-готелів',/апарт-готел/i],
    ['/solutions#independent-hotel-workflow','Для готелів',/Як готель готує номер/],
    ['/solutions#holiday-parks','Для баз відпочинку',/Як підготувати номери й будиночки/],
    ['/solutions/glamping#cottage-complex-workflow','Для котеджів і будиночків',/котедж/i],
    ['/solutions#guesthouses','Для садиб і гостьових будинків',/Як почати з двох кімнат у садибі/],
    ['/solutions/apartments','Для апартаментів',/апартамент/i],
    ['/solutions/glamping','Для глемпінгів',/глемпінг/i],
    ['/solutions#camping','Для кемпінгів',/Як підготувати місце для автодому/],
    ['/solutions#resorts','Для курортних комплексів',/Як узгодити проживання та додаткову послугу/],
    ['/solutions#hostels','Для хостелів',/Як звірити ліжка й приватну кімнату/]
  ];
  const publicHost={host:'www.vdalo.tech'};
  const home=await renderRouteForReview('/');
  const destinations=expected.slice(1).map(([url])=>url);
  const slides=JSON.parse(home.html.match(/<script type="application\/json" data-property-slides>([\s\S]*?)<\/script>/)[1]);
  assert.deepEqual(slides.map(({href})=>href),destinations);
  const panel=home.html.match(/data-nav-panel="property-types"[^>]*>[\s\S]*?<\/details>/)?.[0]||'';
  const actual=[...panel.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map(([,url,label])=>[url,label]);
  assert.deepEqual(actual,expected.map(([url,label])=>[url,label]));
  const pages=new Map();
  const propertyInquiries={
    camping:'Кемпінг · місця й заїзд автодому',
    resorts:'Курорт · проживання й додаткові послуги',
    hostels:'Хостел · ліжка й приватні кімнати'
  };
  for(const [url,,heading] of expected){
    const [route,fragment]=url.split('#');
    if(!pages.has(route))pages.set(route,await renderRouteForReview(route,undefined,publicHost));
    const {status,html}=pages.get(route);
    assert.equal(status,200,url);
    const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1]||'';
    if(fragment){
      const target=main.match(new RegExp(`<(section|article|div)\\b[^>]* id="${fragment}"[^>]*>([\\s\\S]*?)</\\1>`));
      assert.ok(target,url);
      assert.match(target[2],heading,url);
      if(fragment==='property-types'){
        const directory=target[2].match(/<ul class="property-directory"[^>]*>([\s\S]*?)<\/ul>/)?.[1]||'';
        const links=[...directory.matchAll(/<li><a href="([^"]+)"/g)].map(([,href])=>href.startsWith('#')?'/solutions'+href:href);
        assert.deepEqual(links,destinations);
        assert.ok(main.indexOf(target[0])<main.indexOf('PMS, ERP та HMS у VDALO</h2>'));
      }else if(route==='/solutions'){
        assert.match(target[2],/class="property-workflow-back" href="#property-types"/,url);
      }
      if (['camping','holiday-parks','guesthouses','resorts','hostels'].includes(fragment)) {
        assert.match(target[0], /tabindex="-1"/, url);
        assert.equal(target[2].match(/<li><strong>/g)?.length,3,url);
        const action=target[2].match(/class="property-workflow-next"[\s\S]*?(<a class="button"[^>]+>)/)?.[1];
        assert.ok(action,url);
        const interest=propertyInquiries[fragment];
        if(interest){
          assert.match(action,/href="\/contact" data-open="audit"/,url);
          assert.ok(action.includes(`data-interest="${interest}" data-form-context="property-workflow"`),url);
          assert.match(html,/<dialog id="audit-dialog"/,url);
        }else{
          assert.match(action,/href="\/hotel-booking-calendar#pms"/,url);
          assert.doesNotMatch(action,/data-open=/,url);
        }
      }
    }else{
      assert.match(main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]||'',heading,url);
      assert.match(main,/<a href="\/solutions#property-types">Типи об’єктів<\/a>/,url);
    }
  }
});

test('only the primary desktop panels open on pointer hover',()=>{
  assert.match(js,/\(min-width: 901px\) and \(hover: hover\) and \(pointer: fine\)/);
  assert.match(js,/querySelectorAll\('\.nav-disclosure\[data-nav-level="1"\]'\)[\s\S]*?detail\.addEventListener\('pointerenter'/);
  assert.doesNotMatch(css,/\.nav-disclosure:(hover|focus-within)>\.nav-submenu/);
});

test('feature groups have one ordered list shared by desktop and mobile',()=>{
  const html=renderPage({origin:'https://www.vdalo.tech'});
  const nav=html.match(/<nav id="navigation"[\s\S]*?<\/nav>/)?.[0]||'';
  const groups=[...nav.matchAll(/<details class="nav-disclosure" data-nav-level="2" name="navigation-2"><summary>([^<]+)<\/summary>/g)].map(([,title])=>title);
  assert.deepEqual(groups,['Бронювання та продажі','Робота з гостями','Операції готелю','Фінанси та облік','Автоматизація та розвиток']);
  assert.equal((nav.match(/href="\/hotel-channel-manager"/g)||[]).length,1);
  assert.doesNotMatch(nav,/nav-mega-columns|nav-mega-mobile-list/);
});

test('desktop dropdowns share a gap and fit within the viewport',()=>{
  assert.match(css,/\.nav-disclosure\[open\]>.nav-submenu\{\s*box-sizing:border-box;[^}]*top:calc\(100% \+ var\(--nav-panel-gap\)\)[^}]*max-height:calc\(100dvh - 88px\);overflow-y:auto/);
  assert.match(css,/\.nav-disclosure\[open\]::after\{[^}]*height:var\(--nav-panel-gap\)/);
  assert.match(css,/nth-last-child\(-n\+3\)[^\{]*\{inset-inline-start:auto;inset-inline-end:0\}/);
});

test('homepage first and second sections have a tighter responsive gap',()=>{
  assert.match(css,/\.ds2 \.hero-v3\{padding-bottom:40px\}/);
  assert.match(css,/\.ds2 \.section\.pms-section\{padding-top:64px\}/);
  assert.match(css,/@media\(max-width:767px\)\{\.ds2 \.hero-v3\{padding-bottom:36px\}\.ds2 \.section\.pms-section\{padding-top:48px\}\}/);
});

test('mobile disclosure remains keyboard-operable and Escape closes navigation',()=>{
  assert.match(css,/@media\(max-width:900px\)[\s\S]*?\.nav-disclosure\[open\]>\.nav-submenu/);
  assert.match(css,/\.nav-submenu \.nav-submenu \.nav-item a\{min-height:44px;font-size:12px\}/);
  assert.match(js,/expanded && event\.detail === 0[\s\S]*?'summary, a\[href\]'\)\?\.focus\(\)/);
  assert.match(js,/event\.key!=='Escape'/);
  assert.match(js,/last\.open=false/);
  assert.match(js,/closeNavigation\(\)/);
});
