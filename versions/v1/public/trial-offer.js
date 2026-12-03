(() => {
 const contact = document.querySelector('[data-site-contact]');
 const wheel = document.querySelector('#site-gift-wheel');
 const calendar = document.querySelector('.calendar-shell');
 const teaser = contact?.querySelector('[data-gift-hint]');
 const contactMenu = contact?.querySelector('details');
 const launcher = contactMenu?.querySelector('summary');
 const session = {
  get(key) { try { return sessionStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { sessionStorage.setItem(key, value); } catch {} }
 };
 let teaserTimer;
 const hideTeaser = () => {
  clearTimeout(teaserTimer);
  if (teaser) teaser.hidden = true;
 };

 if (contactMenu && wheel && typeof wheel.showModal === 'function') {
  const spin = wheel.querySelector('[data-gift-spin]');
  const disc = wheel.querySelector('.gift-wheel');
  const wheelPrizes = [...disc.querySelectorAll('[data-gift-id]')];
  const prizeRows = [...wheel.querySelectorAll('[data-prize]')];
  const form = wheel.querySelector('form');
  const result = wheel.querySelector('[data-gift-result]');
  const status = wheel.querySelector('[data-gift-status]');
  const prizeList = wheel.querySelector('[data-gift-prizes]');
  const wide = matchMedia('(min-width: 760px)');
  const setPrizeList = () => { prizeList.open = wide.matches; };
  wide.addEventListener('change', setPrizeList);
  setPrizeList();
  const confirmationPath = '/gift-confirmation';
  let selected = null;

  function reveal(focus = false) {
   const prize = prizeRows.find(row => row.dataset.prize === selected?.prizeId);
   if (!prize) return;
   wheel.querySelector('[data-gift-stage]').hidden = true;
   wheel.querySelector('#site-gift-intro').hidden = true;
   wheel.querySelector('#site-gift-title').textContent = 'Ваш подарунок';
   wheel.removeAttribute('aria-describedby');
   wheel.setAttribute('data-gift-result-state', '');
   result.closest('.gift-result').hidden = false;
   result.textContent = prize.querySelector('[data-prize-title]').textContent;
   form.elements.gift_prize_id.value = selected.prizeId;
   form.elements.gift_draw_id.value = selected.drawId;
   wheel.querySelector('[data-gift-result-detail]').textContent = prize.querySelector('[data-prize-detail]').textContent;
   wheel.querySelector('[data-gift-result-icon]').replaceChildren(prize.querySelector('.gift-prize-icon').cloneNode(true));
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
   hideTeaser();
   if (selected !== null && !spin.disabled) reveal();
  });
  contactMenu.addEventListener('toggle', () => { if (contactMenu.open) hideTeaser(); });
  document.addEventListener('click', event => { if (!contact.contains(event.target)) contactMenu.open = false; });
  contactMenu.addEventListener('keydown', event => {
   if (event.key !== 'Escape' || !contactMenu.open) return;
   event.preventDefault();
   contactMenu.open = false;
   launcher.focus();
  });
  async function spinWheel() {
   spin.disabled = true;
   spin.textContent = 'Визначаємо подарунок…';
   status.textContent = '';
   try {
    const response = await fetch('/api/gifts/draw', { method: 'POST', signal: AbortSignal.timeout(8000) });
    const draw = await response.json();
    if (!response.ok || draw.ok !== true) throw new Error(draw.message || 'Не вдалося прокрутити колесо. Спробуйте ще раз.');
    const index = wheelPrizes.findIndex(prize => prize.dataset.giftId === draw.prizeId);
    if (index < 0 || !draw.drawId) throw new Error('Подарунок не вдалося визначити. Спробуйте ще раз.');
    selected = draw;
    if (wheel.open && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
     spin.textContent = 'Колесо крутиться…';
     await disc.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${1440 - index * 60}deg)` }],
      { duration: 1800, easing: 'cubic-bezier(.16,.76,.2,1)', fill: 'forwards' }).finished;
    }
    reveal(true);
   } catch (error) {
    status.textContent = error.name === 'TimeoutError' || error instanceof TypeError
     ? 'Не вдалося з’єднатися із сайтом. Спробуйте ще раз.'
     : error.message;
   } finally {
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
   wheel.removeAttribute('data-gift-result-state');
   wheel.setAttribute('aria-describedby', 'site-gift-intro');
   wheel.querySelector('.gift-result').hidden = true;
   wheel.querySelector('#site-gift-title').textContent = 'Подарунок для вашого об’єкта';
   wheel.querySelector('#site-gift-intro').hidden = false;
   wheel.querySelector('[data-gift-stage]').hidden = false;
   wheel.querySelector('.home-offer-scroll').scrollTop = 0;
  }
  wheel.querySelector('[data-gift-respin]').addEventListener('click', () => {
   if (form.hasAttribute('aria-busy')) return;
   resetWheel();
   spin.focus();
   spinWheel();
  });
  wheel.addEventListener('vdalo:gift-refresh', event => {
   resetWheel();
   status.textContent = event.detail;
   spin.focus();
  });

  if (calendar && 'IntersectionObserver' in window) {
   new IntersectionObserver(([entry]) => {
    document.body.toggleAttribute('data-contact-calendar-visible', entry.isIntersecting);
    if (entry.isIntersecting) hideTeaser();
   }).observe(calendar);
  }
 }

 const offer=document.querySelector('#home-trial-offer');
 if(!offer||typeof offer.showModal!=='function')return;
 const interactive=[calendar,document.querySelector('[data-price-selection]'),document.querySelector('#pricing-modules')].filter(Boolean);
 const hash=window.location?.hash;
 const entryTarget=hash ? document.getElementById(hash.slice(1)) : null;
 const entersInteractive=entryTarget && interactive.some(element=>element.contains(entryTarget)||entryTarget.contains(element));
 // An expired timer can run before the browser finishes scrolling to the entry anchor.
 const entryUntil=entersInteractive ? performance.now()+2500 : 0;
 const sessionKey='vdalo-home-trial-offer-v1',elapsedKey='vdalo-site-trial-active-ms-v1',teaserKey='vdalo-site-gift-teaser-v1';
 const firstHint=30000,trialDelay=50000,fallback=75000,lastAttempt=90000;
 const withTeaser=contact?.hasAttribute('data-gift-teaser') && typeof wheel?.showModal === 'function';
 const seen=()=>session.get(sessionKey)==='seen';
 const savedTime=()=>{
  const time=Number(session.get(elapsedKey));
  return Number.isFinite(time)?Math.max(0,Math.min(lastAttempt,time)):0;
 };
 let hinted=session.get(teaserKey)==='seen';
 let finished=seen(),elapsed=savedTime(),activeFrom=document.hidden?null:performance.now(),timer;
 const activeTime=()=>elapsed+(activeFrom===null?0:performance.now()-activeFrom);
 const checkpoint=()=>{
  elapsed=activeTime();activeFrom=null;
  if(!finished)session.set(elapsedKey,String(elapsed));
  hideTeaser();
 };
 const stop=()=>{finished=true;clearTimeout(timer);hideTeaser();session.set(sessionKey,'seen');};
 const dismiss=()=>{stop();if(offer.open)offer.close();};
 const showTeaser=()=>{
  hinted=true;
  session.set(teaserKey,'seen');
  teaser.hidden=false;
  teaserTimer=setTimeout(hideTeaser,8000);
 };
 const isBlocked=()=>{
  const editing=document.activeElement?.matches('input,textarea,select,[contenteditable="true"]');
  const blocked=document.querySelector('dialog[open],#navigation.open,#navigation details[open],.modal.open,.modal.is-open,.cookie-consent:not([hidden])');
  const interactiveVisible=interactive.some(element=>{
   const rect=element.getBoundingClientRect();
   return rect.height>0&&rect.bottom>0&&rect.top<window.innerHeight;
  });
  return editing||blocked||contactMenu?.open||interactiveVisible||performance.now()<entryUntil;
 };
 const attempt=()=>{
  if(finished||document.hidden)return;
  if(seen()){stop();return;}
  const time=activeTime();
  if(withTeaser && time>=fallback){
   if(!hinted && time<lastAttempt && isBlocked()){
    timer=setTimeout(attempt,1000);
    return;
   }
   stop();
   if(!hinted && time<lastAttempt)showTeaser();
   return;
  }
  if(time<trialDelay){
   if(withTeaser && !hinted && time>=firstHint && !isBlocked())showTeaser();
   timer=setTimeout(attempt,Math.max(0,trialDelay-time));
   return;
  }
  if(isBlocked()){timer=setTimeout(attempt,1000);return;}
  stop();offer.showModal();
  offer.querySelector('form')?.dispatchEvent(new Event('vdalo:lead-open'));
 };
 const arm=()=>{
  clearTimeout(timer);
  if(finished||document.hidden)return;
  const next=withTeaser&&!hinted ? firstHint : trialDelay;
  timer=setTimeout(attempt,Math.max(0,next-activeTime()));
 };
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){checkpoint();clearTimeout(timer);}
  else{activeFrom=performance.now();arm();}
 });
 // Keep active time between ordinary pages. Marketing pages load no controller
 // and contribute no time. Respect session dismissal after back/forward restore.
 addEventListener('pagehide',()=>{checkpoint();clearTimeout(timer);});
 addEventListener('pageshow',event=>{
  if(!event.persisted)return;
  if(seen()){stop();if(offer.open)offer.close();return;}
  elapsed=Math.max(elapsed,savedTime());activeFrom=document.hidden?null:performance.now();arm();
 });
 document.addEventListener('click',event=>{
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
