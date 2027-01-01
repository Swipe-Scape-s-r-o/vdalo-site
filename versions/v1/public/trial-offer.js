(() => {
 const contact = document.querySelector('[data-site-contact]');
 const wheel = document.querySelector('#site-gift-wheel');
 const calendar = document.querySelector('.calendar-shell');
 const contactMenu = contact?.querySelector('details');
 const launcher = contactMenu?.querySelector('summary');
 const holiday = contact?.querySelector('[data-contact-holiday]');
 const reducedMotion = holiday ? matchMedia('(prefers-reduced-motion: reduce)') : null;
 const session = {
  get(key) { try { return sessionStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { sessionStorage.setItem(key, value); } catch {} }
 };
 if (contactMenu && wheel && typeof wheel.showModal === 'function') {
  const spin = wheel.querySelector('[data-gift-spin]');
  const disc = wheel.querySelector('.gift-wheel');
  const segments = disc.querySelectorAll('.gift-wheel-segment').length;
  const form = wheel.querySelector('form');
  const result = wheel.querySelector('[data-gift-result]');
  const heading = wheel.querySelector('#site-gift-title');
  const initialHeading = heading.textContent;
  const status = wheel.querySelector('[data-gift-status]');
  const confirmationPath = '/gift-confirmation';
  const spinDuration = 4500;
  const prizePause = 2000;
  let selected = null;

  function reveal(focus = false) {
   if (!selected) return;
   wheel.querySelector('[data-gift-stage]').hidden = true;
   wheel.querySelector('#site-gift-intro').hidden = true;
   heading.textContent = 'Ваш подарунок';
   wheel.removeAttribute('aria-describedby');
   wheel.setAttribute('data-gift-result-state', '');
   result.closest('.gift-result').hidden = false;
   result.textContent = selected.title;
   form.elements.gift_prize_id.value = selected.prizeId;
   form.elements.gift_draw_id.value = selected.drawId;
   wheel.querySelector('[data-gift-result-detail]').textContent = selected.detail;
   if (wheel.open) {
    wheel.querySelector('.home-offer-scroll').scrollTop = 0;
    if (focus) result.focus();
    form.dispatchEvent(new Event('vdalo:lead-open'));
   }
  }

  for (const control of contactMenu.querySelectorAll('[data-gift-open]')) control.hidden = false;
  contact.addEventListener('click', event => {
   if (!event.target.closest('[data-gift-open]')) return;
   contactMenu.open = false;
   wheel.showModal();
   if (selected !== null && !spin.disabled) reveal();
  });
  document.addEventListener('click', event => { if (!contact.contains(event.target)) contactMenu.open = false; });
  contactMenu.addEventListener('keydown', event => {
   if (event.key !== 'Escape' || !contactMenu.open) return;
   event.preventDefault();
   contactMenu.open = false;
   launcher.focus();
  });
  async function spinWheel() {
   if (spin.disabled || selected) return;
   spin.disabled = true;
   wheel.dataset.giftSpinning = '';
   spin.textContent = 'Визначаємо подарунок…';
   status.textContent = '';
   try {
    const response = await fetch('/api/gifts/draw', { method: 'POST', signal: AbortSignal.timeout(8000) });
    const draw = await response.json();
    if (!response.ok || draw.ok !== true) throw new Error(draw.message || 'Не вдалося прокрутити колесо. Спробуйте ще раз.');
    const index = draw.segment;
    if (!Number.isInteger(index) || index < 0 || index >= segments || !draw.drawId || !draw.prizeId || !draw.title || !draw.detail) {
     throw new Error('Подарунок не вдалося визначити. Спробуйте ще раз.');
    }
    selected = draw;
    if (wheel.open) {
     const segmentAngle = index * 360 / segments;
     const rotation = `rotate(${1800 - segmentAngle}deg)`;
     if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      disc.style.transform = rotation;
     } else {
      spin.textContent = 'Колесо крутиться…';
      await disc.animate([{ transform: 'rotate(0deg)' }, { transform: rotation }],
       { duration: spinDuration, easing: 'cubic-bezier(.18,.60,.21,1)', fill: 'forwards' }).finished;
     }
     disc.style.setProperty('--gift-caption-turn', `${segmentAngle}deg`);
    }
    if (wheel.open) {
     spin.textContent = 'Ваш подарунок';
     status.dataset.giftOutcome = '';
     status.textContent = draw.title;
     await new Promise(resolve => setTimeout(resolve, prizePause));
    }
    reveal(true);
   } catch (error) {
    status.textContent = error.name === 'TimeoutError' || error instanceof TypeError
     ? 'Не вдалося з’єднатися із сайтом. Спробуйте ще раз.'
     : error.message;
   } finally {
    delete wheel.dataset.giftSpinning;
    spin.disabled = false;
    spin.textContent = 'Крутити колесо';
   }
  }
  spin.addEventListener('click', spinWheel);
  wheel.querySelector('[data-gift-close]').addEventListener('click', () => wheel.close());
  wheel.addEventListener('close', () => { if (launcher.getClientRects().length) launcher.focus(); });
  wheel.addEventListener('vdalo:lead-success', () => {
   window.location.assign(confirmationPath);
  });
  function resetWheel() {
   selected = null;
   for (const animation of disc.getAnimations()) animation.cancel();
   disc.style.removeProperty('transform');
   disc.style.removeProperty('--gift-caption-turn');
   delete status.dataset.giftOutcome;
   wheel.removeAttribute('data-gift-result-state');
   wheel.setAttribute('aria-describedby', 'site-gift-intro');
   wheel.querySelector('.gift-result').hidden = true;
   heading.textContent = initialHeading;
   wheel.querySelector('#site-gift-intro').hidden = false;
   wheel.querySelector('[data-gift-stage]').hidden = false;
   wheel.querySelector('.home-offer-scroll').scrollTop = 0;
  }
  wheel.addEventListener('vdalo:gift-refresh', event => {
   resetWheel();
   status.textContent = event.detail;
   spin.focus();
  });

  if (calendar && 'IntersectionObserver' in window) {
   new IntersectionObserver(([entry]) => {
    document.body.toggleAttribute('data-contact-calendar-visible', entry.isIntersecting);
   }).observe(calendar);
  }
 }

 const offer=document.querySelector('#home-trial-offer');
 const invite=document.querySelector('#trial-invite');
 if(!invite||!offer||typeof offer.showModal!=='function'){
  if(contact)contact.hidden=false;
  return;
 }
 const pricing=['[data-price-selection]','#pricing-modules','#catalog-pricing-2027','.product-path','#channel-search-matches','.channel-missing'].map(selector=>document.querySelector(selector)).filter(Boolean);
 const interactive=calendar ? [calendar,...pricing] : pricing;
 // Cover the whole catalog, including shortcuts before the first search.
 // Keep these display-only guards separate from the invitation timers.
 const protectedAreas=[...pricing,document.querySelector('.product-peek')].filter(Boolean);
 const blogList=document.querySelector('.blog-page #blog-categories')||document.querySelector('.blog-page .result-list');
 if(contact&&blogList&&'IntersectionObserver' in window){
  // Only watch the lower strip occupied by the launcher and its animated hand.
  let listObserver;
  const watchList=()=>{
   listObserver?.disconnect();
   const inset=Math.max(0,window.innerHeight-180);
   listObserver=new IntersectionObserver(([entry])=>{
    document.body.toggleAttribute('data-contact-blog-visible',entry.isIntersecting);
   },{rootMargin:`-${inset}px 0px 0px 0px`});
   listObserver.observe(blogList);
  };
  watchList();
  addEventListener('resize',watchList);
 }
 const forms=new Set();
 if(window.location?.pathname && window.location.pathname!=='/'){
  for(const area of document.querySelectorAll?.('main form, main [role="search"], main [data-tool-filter], main #site-options')||[]){
   if(!area.closest('dialog'))forms.add(area);
  }
  protectedAreas.push(...forms);
 }
 if(document.querySelector('#sales-channel-catalog')||document.querySelector('#catalog-pricing-2027')){
  for(const selector of ['.seo-hero','#channel-sync-example','#sales-channel-catalog','#module-daily-work','#module-beta','#module-roadmap']){
   const section=document.querySelector(selector);
   if(section)protectedAreas.push(section);
  }
 }
 if(contact&&protectedAreas.length&&'IntersectionObserver' in window){
  const visible=new Set();
  const observer=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
    if(isIntersecting)visible.add(target);
    else visible.delete(target);
   }
   document.body.toggleAttribute('data-contact-pricing-visible',visible.size>0);
   document.body.toggleAttribute('data-contact-form-visible',[...visible].some(area=>forms.has(area)));
  });
  protectedAreas.forEach(element=>observer.observe(element));
 }
 // These areas delay only the invitation, independently of the gift launcher.
 const trialAreas=[...new Set([...interactive,...protectedAreas,
  ...document.querySelectorAll('main .service-case,main .hx-box,main [data-hx-zoom],main details')])];
 const hash=window.location?.hash;
 const entryTarget=hash ? document.getElementById(hash.slice(1)) : null;
 const entersInteractive=entryTarget && trialAreas.some(element=>element.contains(entryTarget)||entryTarget.contains(element));
 // An expired timer can run before the browser finishes scrolling to the entry anchor.
 const entryUntil=entersInteractive ? performance.now()+2500 : 0;
 const sessionKey='vdalo-home-trial-offer-v1',elapsedKey='vdalo-site-trial-active-ms-v1',contactKey='vdalo-site-contact-visible-v1';
 const contactDelay=15000,trialDelay=50000,promptGap=10000;
 const seen=()=>session.get(sessionKey)==='seen';
 const savedTime=()=>{
  const time=Number(session.get(elapsedKey));
  return Number.isFinite(time)?Math.max(0,Math.min(trialDelay,time)):0;
 };
 let contactReady=!contact||session.get(contactKey)==='seen';
 if(contactReady&&contact)contact.hidden=false;
 let finished=seen(),elapsed=savedTime(),activeFrom=document.hidden?null:performance.now(),timer,contactTimer;
 let contactShownAt=-Infinity;
 let holidayTimer,hoverTimer,holidayRequest=0,nearGift=false;
 const activeTime=()=>Math.min(trialDelay,elapsed+(activeFrom===null?0:performance.now()-activeFrom));
 let quietUntil=0;
 const checkpoint=()=>{
  // Carry any remaining quiet time into the next page, even after the timer expired.
  elapsed=Math.min(activeTime(),trialDelay-Math.max(0,quietUntil-performance.now()));
  activeFrom=null;
  if(!finished||!contactReady)session.set(elapsedKey,String(elapsed));
  clearTimeout(timer);
  clearTimeout(contactTimer);
  clearTimeout(holidayTimer);
  nearGift=false;
  stopHoliday();
 };
 const stop=()=>{invite.hidden=true;finished=true;clearTimeout(timer);session.set(sessionKey,'seen');};
 const dismiss=()=>{stop();if(offer.open)offer.close();};
 const hasOpenLayer=()=>document.querySelector('dialog[open],#navigation.open,#navigation details[open],.modal.open,.modal.is-open,.cookie-consent:not([hidden])');
 const isBlocked=()=>{
  const editing=document.activeElement?.matches('input,textarea,select,[contenteditable="true"]');
  const blocked=hasOpenLayer()||document.querySelector('body[data-contact-faq-visible],#ask-vdalo[open]:focus-within');
  const interactiveVisible=interactive.some(element=>{
   const rect=element.getBoundingClientRect();
   return rect.height>0&&rect.bottom>0&&rect.top<window.innerHeight;
  });
  return editing||blocked||contactMenu?.open||interactiveVisible||performance.now()<entryUntil;
 };
 // Leave the reader in control. A visible invitation yields to the next page interaction.
 const pauseTrial=event=>{
  if(invite.contains(event.target))return;
  if(!invite.hidden){
   if(event.type==='scroll'&&invite.contains(document.activeElement))return;
   stop();
  }
  if(!finished)quietUntil=performance.now()+15000;
 };
 for(const type of ['scroll','pointerdown','keydown','input','focusin']){
  document.addEventListener(type,pauseTrial,{capture:true,passive:true});
 }
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!invite.hidden)stop();
 });
 invite.querySelector('.trial-invite-close').addEventListener('click',stop);
 invite.querySelector('.trial-invite-start').addEventListener('click',()=>{
  if(invite.hidden||hasOpenLayer())return;
  stop();
  offer.showModal();
  offer.querySelector('form')?.dispatchEvent(new Event('vdalo:lead-open'));
 });
 const trialBusy=()=>performance.now()<quietUntil||isBlocked()||
  document.querySelector('main details[open]:focus-within')||
  trialAreas.some(area=>{
   if(area.matches?.('details:not([open])'))return false;
   const rect=area.getBoundingClientRect();
   return rect.height>0&&rect.bottom>0&&rect.top<window.innerHeight;
  });
 const stopHoliday=()=>{
  if(!holiday)return;
  clearTimeout(hoverTimer);
  holidayRequest++;
  delete contact.dataset.holidayMotion;
  holiday.hidden=true;
  for(const sprite of holiday.querySelectorAll('[data-holiday-sprite]'))sprite.hidden=true;
 };
 const canAnimateHoliday=pose=>holiday&&!reducedMotion.matches&&!contact.hidden&&!document.hidden
  &&contact.getClientRects().length&&(pose==='wag'
   ?nearGift&&!contactMenu.open&&!hasOpenLayer()
   :!nearGift&&!isBlocked()&&!contact.contains(document.activeElement)&&!contact.matches(':hover'));
 const playHoliday=async pose=>{
  if(!canAnimateHoliday(pose))return;
  stopHoliday();
  const request=holidayRequest;
  const sprite=holiday.querySelector(`[data-holiday-sprite="${pose}"]`);
  sprite.src ||= sprite.dataset.src;
  try{await sprite.decode();}catch{return;}
  if(request!==holidayRequest||!canAnimateHoliday(pose))return;
  sprite.hidden=false;
  holiday.hidden=false;
  contact.dataset.holidayMotion=pose;
 };
 if(holiday){
  holiday.addEventListener('animationend',event=>{
   const pose=event.target.dataset.holidaySprite;
   if(pose&&pose===contact.dataset.holidayMotion)stopHoliday();
  });
  const updateGiftProximity=near=>{
   if(near===nearGift)return;
   nearGift=near;
   clearTimeout(hoverTimer);
   if(!near){
    if(!contact.dataset.holidayMotion)holidayRequest++;
    return;
   }
   if(!canAnimateHoliday('wag')||contact.dataset.holidayMotion==='wag')return;
   hoverTimer=setTimeout(()=>{
    if(!canAnimateHoliday('wag'))return;
    clearTimeout(holidayTimer);
    void playHoliday('wag');
   },120);
  };
  document.addEventListener('pointermove',event=>{
   if(event.pointerType!=='mouse'||contact.hidden||reducedMotion.matches)return;
   const margin=14;
   const {left,right,top,bottom,width}=launcher.getBoundingClientRect();
   updateGiftProximity(width>0&&event.clientX>=left-margin&&event.clientX<=right+margin
    &&event.clientY>=top-margin&&event.clientY<=bottom+margin);
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>updateGiftProximity(false));
  contact.addEventListener('focusin',()=>{
   clearTimeout(holidayTimer);
   stopHoliday();
  });
  reducedMotion.addEventListener('change',()=>{
   updateGiftProximity(false);
   stopHoliday();
  });
 }
 const faqForm=document.querySelector('#ask-vdalo .home-faq-question-body');
 if(contactMenu&&faqForm&&'IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{
   const visible=entry.isIntersecting&&entry.intersectionRect.height>0;
   document.body.toggleAttribute('data-contact-faq-visible',visible);
   if(visible){
    contactMenu.open=false;
    clearTimeout(holidayTimer);
    nearGift=false;
    stopHoliday();
   }
  }).observe(faqForm);
 }
 const attempt=()=>{
  if(finished||document.hidden)return;
  if(seen()){stop();return;}
  if(trialBusy()){timer=setTimeout(attempt,1000);return;}
  if(!contactReady)showContact();
  const remainingGap=promptGap-(performance.now()-contactShownAt);
  if(remainingGap>0){timer=setTimeout(attempt,remainingGap);return;}
  stopHoliday();stop();invite.hidden=false;
 };
 const showContact=()=>{
  if(contactReady||document.hidden)return;
  if(isBlocked()){contactTimer=setTimeout(showContact,1000);return;}
  contact.hidden=false;
  contactReady=true;
  contactShownAt=performance.now();
  session.set(contactKey,'seen');
  if(holiday&&!reducedMotion.matches){
   if(matchMedia('(any-hover: hover)').matches){
    const wag=holiday.querySelector('[data-holiday-sprite="wag"]');
    wag.src ||= wag.dataset.src;
   }
   void playHoliday('arrival');
   holidayTimer=setTimeout(()=>void playHoliday('reach'),13000);
  }
 };
 const arm=()=>{
  clearTimeout(timer);
  clearTimeout(contactTimer);
  if(document.hidden)return;
  if(!contactReady)contactTimer=setTimeout(showContact,Math.max(0,contactDelay-activeTime()));
  if(!finished)timer=setTimeout(attempt,Math.max(0,trialDelay-activeTime()));
 };
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)checkpoint();
  else{activeFrom=performance.now();arm();}
 });
 // Keep active time between ordinary pages. Marketing pages load no controller
 // and contribute no time. Respect session dismissal after back/forward restore.
 addEventListener('pagehide',checkpoint);
 addEventListener('pageshow',event=>{
  if(!event.persisted)return;
  if(seen()){stop();if(offer.open)offer.close();}
  if(contact&&session.get(contactKey)==='seen'){contactReady=true;contact.hidden=false;}
  elapsed=Math.max(elapsed,savedTime());activeFrom=document.hidden?null:performance.now();arm();
 });
 document.addEventListener('click',event=>{
  if(event.target.closest('[data-site-contact]')){clearTimeout(holidayTimer);stopHoliday();}
  if(event.target.closest('[data-open],[data-contact-dialog-trigger],[data-site-contact] summary,[data-site-contact] a,[data-gift-open]'))stop();
 },{capture:true});
 for(const type of ['input','submit'])document.addEventListener(type,event=>{
  if(event.target.closest('form[data-kind],form[data-partner-request]'))stop();
 },{capture:true});
 offer.querySelectorAll('[data-home-offer-dismiss]').forEach(control=>control.addEventListener('click',dismiss));
 // app.js emits this local UI event only after the existing receiver confirms
 // success. Keep confirmation in this dialog and never expose contact data.
 offer.addEventListener('vdalo:lead-success',()=>{
  offer.querySelector('#home-trial-offer-title').textContent='Заявку отримано';
  offer.querySelector('#home-trial-offer-copy').hidden=true;
  offer.querySelector('.home-offer-later').hidden=true;
  offer.setAttribute('aria-describedby','home-offer-success-copy');
 });
 offer.addEventListener('cancel',event=>{event.preventDefault();dismiss();});
 offer.addEventListener('click',event=>{
  if(event.target!==offer)return;
  const rect=offer.getBoundingClientRect();
  if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dismiss();
 });
 arm();
})();
