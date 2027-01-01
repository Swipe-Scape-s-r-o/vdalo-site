import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {renderTrialOffer} from '../versions/v1/trial-offer.mjs';

const source=readFileSync(new URL('../versions/v1/public/trial-offer.js',import.meta.url),'utf8');
const markup=renderTrialOffer();
function setup({values=new Map(),blockedStorage=false,withCalendar=false,withContact=false,anchor=false,pricing=null,areas=[]}={}){
 let now=0,nextId=0,editing=false,blocked=false,calendarRect;
 const jobs=new Map(),listeners={};
 class Node{
  constructor(){this.events={};this.open=false;this.opens=0;}
  addEventListener(type,handler){(this.events[type]??=[]).push(handler);}
  fire(type,event={}){for(const handler of this.events[type]||[])handler(event);}
  dispatchEvent(event){this.fire(event.type,event);}
  setAttribute(name,value){this[name]=value;}
 }
 const close=new Node(),later=new Node(),form=new Node(),title=new Node(),copy=new Node(),offer=new Node();
 offer.querySelectorAll=()=>[close,later];offer.querySelector=selector=>({'form':form,'#home-trial-offer-title':title,'#home-trial-offer-copy':copy,'.home-offer-later':later}[selector]??null);
 offer.showModal=()=>{offer.open=true;offer.opens++;};offer.close=()=>{offer.open=false;};
 offer.getBoundingClientRect=()=>({left:10,right:400,top:100,bottom:600});
 const invite=new Node(),start=new Node(),skip=new Node();
 invite.hidden=true;invite.contains=el=>el===start||el===skip;
 invite.querySelector=selector=>selector==='.trial-invite-start'?start:skip;

 const calendar={getBoundingClientRect:()=>calendarRect,contains:element=>element===calendar};
 const contact={hidden:true,querySelector:()=>null};
 const document={hidden:false,querySelectorAll:selector=>selector.includes(".hx-box")?areas:[],getElementById:()=>calendar,activeElement:{matches:()=>editing},querySelector:selector=>selector==='#trial-invite'?invite:selector==='#home-trial-offer'?offer:selector==='.calendar-shell'?(withCalendar?calendar:null):selector==='[data-site-contact]'?(withContact?contact:null):blocked?{}:null,
  addEventListener:(type,handler)=>{(listeners[type]??=[]).push(handler);}};
 const dispatch=(type,event={})=>{for(const fn of listeners[type]||[])fn(event);};
 const context={document,Event,window:{innerHeight:800,location:{hash:anchor?'#pms':''}},addEventListener:(type,handler)=>{(listeners[type]??=[]).push(handler);},performance:{now:()=>now},sessionStorage:{getItem:key=>{if(blockedStorage)throw Error('blocked');return values.get(key);},setItem:(key,value)=>{if(blockedStorage)throw Error('blocked');values.set(key,value);}},
  setTimeout:(fn,delay)=>{const id=++nextId;jobs.set(id,{fn,at:now+delay});return id;},clearTimeout:id=>jobs.delete(id)};
 if(pricing){
  const query=document.querySelector;
  document.querySelector=selector=>pricing.elements.get(selector)??query(selector);
  document.body={toggleAttribute:(name,on)=>{pricing.attributes.set(name,on);}};
  context.IntersectionObserver=context.window.IntersectionObserver=class {
   constructor(callback,options){pricing.notify=callback;pricing.options=options;}
   disconnect(){pricing.observed.length=0;}
   observe(target){pricing.observed.push(target);}
  };
 }
 runInNewContext(source,context);
 const advance=ms=>{const target=now+ms;while(true){const job=[...jobs].sort((a,b)=>a[1].at-b[1].at)[0];if(!job||job[1].at>target)break;now=job[1].at;jobs.delete(job[0]);job[1].fn();}now=target;};
 return {invite,start,skip,offer,close,later,form,title,copy,contact,values,advance,dispatch,setBlocked:value=>{blocked=value;},setCalendarRect:(top,bottom)=>{calendarRect={top,bottom,height:bottom-top};},setEditing:value=>{editing=value;},setHidden:value=>{document.hidden=value;dispatch('visibilitychange');},requestContact:()=>dispatch('click',{target:{closest:()=>({})}})};
}

test('gift launcher appears after 15 active seconds and stays available across pages',()=>{
 const app=setup({withContact:true});
 app.advance(7000);app.setHidden(true);app.advance(90000);
 assert.equal(app.contact.hidden,true);
 app.setHidden(false);app.advance(7999);assert.equal(app.contact.hidden,true);
 app.advance(1);assert.equal(app.contact.hidden,false);assert.equal(app.invite.hidden,true);
 const next=setup({withContact:true,values:app.values});
 assert.equal(next.contact.hidden,false);assert.equal(next.invite.hidden,true);
});
test('a returning gift stays clear until both the property picker and quote leave view',()=>{
 const picker={},modules={};
 const pricing={elements:new Map([['[data-price-selection]',picker],['#pricing-modules',modules]]),attributes:new Map(),observed:[]};
 const values=new Map([['vdalo-site-contact-visible-v1','seen']]);
 const app=setup({withContact:true,pricing,values});
 assert.equal(app.contact.hidden,false);
 assert.deepEqual(pricing.observed,[picker,modules]);
 const active=()=>pricing.attributes.get('data-contact-pricing-visible');
 pricing.notify([{target:picker,isIntersecting:false},{target:modules,isIntersecting:true}]);
 assert.equal(active(),true);
 pricing.notify([{target:picker,isIntersecting:true}]);
 pricing.notify([{target:modules,isIntersecting:false}]);
 assert.equal(active(),true);
 pricing.notify([{target:picker,isIntersecting:false}]);
 assert.equal(active(),false);
});
test('gift clearance covers the preview and remains active through the pricing link',()=>{
 const demo={},link={};
 const pricing={elements:new Map([['.product-peek',demo],['.product-path',link]]),attributes:new Map(),observed:[]};
 setup({withContact:true,pricing,values:new Map([['vdalo-site-contact-visible-v1','seen']])});
 const active=()=>pricing.attributes.get('data-contact-pricing-visible');
 assert.deepEqual(pricing.observed,[link,demo]);
 pricing.notify([{target:demo,isIntersecting:true}]);
 assert.equal(active(),true);
 pricing.notify([{target:demo,isIntersecting:false},{target:link,isIntersecting:true}]);
 assert.equal(active(),true);
 pricing.notify([{target:link,isIntersecting:false}]);
 assert.equal(active(),false);
});
test('a returning gift clears both blog listings and reappears beyond them',()=>{
 for(const selector of ['.blog-page #blog-categories','.blog-page .result-list']){
  const listing={};
  const pricing={elements:new Map([[selector,listing]]),attributes:new Map(),observed:[]};
  const app=setup({withContact:true,pricing,values:new Map([['vdalo-site-contact-visible-v1','seen']])});
  assert.deepEqual(pricing.observed,[listing]);
  assert.equal(pricing.options.rootMargin,'-620px 0px 0px 0px');
  pricing.notify([{target:listing,isIntersecting:true}]);
  assert.equal(pricing.attributes.get('data-contact-blog-visible'),true);
  app.dispatch('resize');
  assert.deepEqual(pricing.observed,[listing]);
  pricing.notify([{target:listing,isIntersecting:false}]);
  assert.equal(pricing.attributes.get('data-contact-blog-visible'),false);
  assert.equal(app.contact.hidden,false);
 }
});
test('the gift clears catalog shortcuts before search and while results are cleared',()=>{
 const hero={},example={},catalog={},matches={};
 const pricing={elements:new Map([['.seo-hero',hero],['#channel-sync-example',example],['#sales-channel-catalog',catalog],['#channel-search-matches',matches]]),attributes:new Map(),observed:[]};
 setup({withContact:true,pricing,values:new Map([['vdalo-site-contact-visible-v1','seen']])});
 assert.deepEqual(pricing.observed,[matches,hero,example,catalog]);
 const active=()=>pricing.attributes.get('data-contact-pricing-visible');
 pricing.notify([{target:catalog,isIntersecting:true}]);
 assert.equal(active(),true);
 pricing.notify([{target:matches,isIntersecting:true}]);
 pricing.notify([{target:matches,isIntersecting:false}]);
 assert.equal(active(),true);
 pricing.notify([{target:catalog,isIntersecting:false}]);
 assert.equal(active(),false);
});
test('the module catalog protects its intro and feature cards, not unrelated page headers',()=>{
 const areas=['.seo-hero','#catalog-pricing-2027','#module-daily-work','#module-beta','#module-roadmap'];
 for(const modules of [true,false]){
  const elements=new Map(areas.filter(s=>modules||s==='.seo-hero').map(s=>[s,{}]));
  const pricing={elements,attributes:new Map(),observed:[]};
  setup({withContact:true,pricing});
  assert.deepEqual(new Set(pricing.observed),modules?new Set(elements.values()):new Set());
 }
});
test('a visible calendar defers the first appearance of the gift launcher',()=>{
 const app=setup({withContact:true,withCalendar:true});
 app.setCalendarRect(50,450);
 app.advance(51000);assert.equal(app.contact.hidden,true);
 app.setCalendarRect(-450,0);
 app.advance(1000);assert.equal(app.contact.hidden,false);
 assert.equal(app.invite.hidden,true);
 app.advance(9999);assert.equal(app.invite.hidden,true);
 app.advance(1);assert.equal(app.invite.hidden,false);
});

test('offer waits for 50 seconds and does not repeat after dismissal',()=>{
 const app=setup();app.advance(49999);assert.equal(app.invite.hidden,true);app.advance(1);assert.equal(app.invite.hidden,false);
 app.skip.fire('click');app.advance(120000);assert.equal(app.invite.hidden,true);assert.equal(app.offer.opens,0);
});
test('hidden-tab time does not count towards the invitation',()=>{
 const app=setup();app.advance(20000);app.setHidden(true);app.advance(120000);assert.equal(app.invite.hidden,true);
 app.setHidden(false);app.advance(29999);assert.equal(app.invite.hidden,true);app.advance(1);assert.equal(app.invite.hidden,false);
});
test('privacy, menu or another dialog defers the offer until the blocker closes',()=>{
 const app=setup();app.setBlocked(true);app.advance(55000);assert.equal(app.invite.hidden,true);
 app.setBlocked(false);app.advance(1000);assert.equal(app.invite.hidden,false);
});
test('visible planner holds the timed offer until the visitor scrolls past it',()=>{
 const app=setup({withCalendar:true});
 app.setCalendarRect(799,1100);
 app.advance(50000);assert.equal(app.invite.hidden,true);
 app.setCalendarRect(-200,200);
 app.advance(30000);assert.equal(app.invite.hidden,true);
 app.setCalendarRect(-400,0);
 app.advance(1000);assert.equal(app.invite.hidden,false);
});
test('planner below the viewport allows the timed offer',()=>{
 const app=setup({withCalendar:true});
 app.setCalendarRect(800,1200);
 app.advance(50000);assert.equal(app.invite.hidden,false);
});
test('expired offer waits for the browser to reach an interactive deep link',()=>{
 const values=new Map([['vdalo-site-trial-active-ms-v1','50000']]);
 const app=setup({values,withCalendar:true,anchor:true});
 app.setCalendarRect(1200,1600);
 app.advance(1000);assert.equal(app.invite.hidden,true);
 app.setCalendarRect(0,400);
 app.advance(4000);assert.equal(app.invite.hidden,true);
 app.setCalendarRect(-400,0);
 app.advance(1000);assert.equal(app.invite.hidden,false);
});
test('editing a field defers the offer',()=>{
 const app=setup();app.setEditing(true);app.advance(55000);assert.equal(app.invite.hidden,true);
 app.setEditing(false);app.advance(1000);assert.equal(app.invite.hidden,false);
});
test('manual contact suppresses the offer for the session',()=>{
 const app=setup();app.advance(20000);app.requestContact();app.advance(120000);assert.equal(app.offer.opens,0);
 const returning=setup({values:app.values});returning.advance(120000);assert.equal(returning.offer.opens,0);
});
test('close, Escape and backdrop each dismiss the offer',()=>{
 for(const method of ['close','escape','backdrop']){const app=setup();app.advance(50000);
  app.start.fire('click');if(method==='close')app.close.fire('click');
  if(method==='escape')app.offer.fire('cancel',{preventDefault(){}});
  if(method==='backdrop')app.offer.fire('click',{target:app.offer,clientX:0,clientY:0});
  assert.equal(app.offer.open,false,method);app.advance(60000);assert.equal(app.offer.opens,1,method);
 }
});
test('invitation contains an inline phone form and never opens a second request dialog',()=>{
 assert.match(markup,/data-kind="contact" data-form-variant="timed-trial"/);assert.match(markup,/data-location="site-timed-trial"/);
 assert.match(markup,/type="tel" autocomplete="tel" inputmode="tel" required/);
 assert.doesNotMatch(markup,/data-home-offer-start|data-open="audit"/);
 assert.doesNotMatch(markup,/home-mobile-action/);
});

test('acknowledged success updates this same dialog and remains dismissible',()=>{
 const app=setup();app.advance(50000);app.start.fire('click');app.offer.fire('vdalo:lead-success');
 assert.equal(app.offer.open,true);assert.equal(app.title.textContent,'Заявку отримано');
 assert.equal(app.copy.hidden,true);assert.equal(app.later.hidden,true);assert.equal(app.offer['aria-describedby'],'home-offer-success-copy');
 app.close.fire('click');assert.equal(app.offer.open,false);
});

test('opening emits a local form-open event without contact data',()=>{
 const app=setup();let opened=0;app.form.addEventListener('vdalo:lead-open',event=>{opened++;assert.equal(event.detail,undefined);});
 app.advance(50000);assert.equal(opened,0);app.start.fire('click');assert.equal(opened,1);
});
test('unavailable session storage still permits one dismissible invitation per load',()=>{
 const app=setup({blockedStorage:true});app.advance(50000);app.start.fire('click');assert.equal(app.offer.open,true);app.close.fire('click');app.advance(100000);assert.equal(app.offer.opens,1);
});

test('active time survives navigation between ordinary pages',()=>{
 const first=setup();first.advance(20000);first.dispatch('pagehide');
 const next=setup({values:first.values});next.advance(29999);assert.equal(next.invite.hidden,true);
 next.advance(1);assert.equal(next.invite.hidden,false);
});

test('time on an excluded page contributes nothing to the next ordinary page',()=>{
 const first=setup();first.advance(15000);first.dispatch('pagehide');first.advance(200000);
 const next=setup({values:first.values});next.advance(34999);assert.equal(next.invite.hidden,true);
 next.advance(1);assert.equal(next.invite.hidden,false);
});

test('back-forward cache restore respects a dismissal from a later page',()=>{
 const first=setup();first.advance(10000);first.dispatch('pagehide');
 const next=setup({values:first.values});next.advance(40000);next.skip.fire('click');
 first.dispatch('pageshow',{persisted:true});first.advance(120000);assert.equal(first.offer.opens,0);
});

test('starting or submitting a lead form suppresses the invitation',()=>{
 for(const type of ['input','submit']){
  const app=setup();app.dispatch(type,{target:{closest:()=>({})}});app.advance(120000);assert.equal(app.offer.opens,0,type);
 }
});

test('malformed saved elapsed time cannot bypass the delay',()=>{
 for(const value of ['NaN','Infinity','-9000']){
  const app=setup({values:new Map([['vdalo-site-trial-active-ms-v1',value]])});
  app.advance(49999);assert.equal(app.offer.open,false,value);app.advance(1);assert.equal(app.invite.hidden,false,value);
 }
});

test('quiet period restarts on interaction and the card never opens the form automatically',()=>{
 const app=setup();
 app.advance(49000);app.dispatch('scroll');app.advance(14000);app.dispatch('pointerdown');
 app.advance(14999);assert.equal(app.invite.hidden,true);
 app.advance(1);assert.equal(app.invite.hidden,false);assert.equal(app.offer.opens,0);
 app.dispatch('scroll');assert.equal(app.invite.hidden,true);
 const next=setup({values:app.values});next.advance(90000);assert.equal(next.invite.hidden,true);
});
test('Escape dismisses the card and the start button alone opens the form',()=>{
 const app=setup();app.advance(50000);app.dispatch('keydown',{key:'Escape'});
 assert.equal(app.invite.hidden,true);assert.equal(app.offer.opens,0);
 const second=setup();second.advance(50000);second.dispatch('pointerdown',{target:second.start});
 second.start.fire('click');assert.equal(second.invite.hidden,true);assert.equal(second.offer.opens,1);
});

test('a visible example or screenshot keeps the card away until 15 seconds after scrolling out',()=>{
 let top=200;
 const area={getBoundingClientRect:()=>({top,height:180,bottom:top+180})};
 const app=setup({areas:[area]});
 app.advance(60000);assert.equal(app.invite.hidden,true);assert.equal(app.offer.opens,0);
 top=-200;app.dispatch('scroll');app.advance(14999);assert.equal(app.invite.hidden,true);
 app.advance(1);assert.equal(app.invite.hidden,false);assert.equal(app.offer.opens,0);
});

test('a navigation during the quiet period carries the remaining delay across pages',()=>{
 const first=setup();first.advance(48000);first.dispatch('pointerdown');first.advance(3000);first.dispatch('pagehide');
 const next=setup({values:first.values});next.advance(11999);assert.equal(next.invite.hidden,true);
 next.advance(1);assert.equal(next.invite.hidden,false);assert.equal(next.offer.open,false);
});
