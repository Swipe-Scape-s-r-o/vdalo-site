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

test('the property type menu points to all ten public destinations',async()=>{
  const expected=[
    ['/solutions#property-types','Усі типи об’єктів',/Для яких об’єктів підходить VDALO/],
    ['/solutions#independent-hotel-workflow','Для готелів',/Як готель готує номер/],
    ['/solutions/glamping#cottage-complex-workflow','Для котеджів',/котедж/i],
    ['/solutions/glamping','Для глемпінгів',/глемпінг/i],
    ['/solutions#camping','Для кемпінгів',/<h3>Кемпінги<\/h3>/],
    ['/solutions/apartments','Для апартаментів',/апартамент/i],
    ['/solutions#holiday-parks','Для баз відпочинку',/<h3>Бази відпочинку<\/h3>/],
    ['/solutions/apartments#aparthotel-workflow','Для апарт-готелів',/апарт-готел/i],
    ['/solutions#guesthouses','Для садиб і гостьових будинків',/<h3>Садиби й гостьові будинки<\/h3>/],
    ['/solutions#resorts','Для курортів',/<h3>Курорти<\/h3>/],
    ['/solutions#hostels','Для хостелів',/<h3>Хостели<\/h3>/]
  ];
  const publicHost={host:'www.vdalo.tech'};
  const home=await renderRouteForReview('/',undefined,publicHost);
  const panel=home.html.match(/data-nav-panel="property-types"[^>]*>[\s\S]*?<\/details>/)?.[0]||'';
  const actual=[...panel.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map(([,url,label])=>[url,label]);
  assert.deepEqual(actual,expected.map(([url,label])=>[url,label]));
  const pages=new Map();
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
    }else{
      assert.match(main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]||'',heading,url);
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
