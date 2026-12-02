(() => {
 const offer=document.querySelector('#home-trial-offer');
 if(!offer||typeof offer.showModal!=='function')return;
 const interactive=[document.querySelector('.calendar-shell'),document.querySelector('[data-price-selection]'),document.querySelector('#pricing-modules')].filter(Boolean);
 const hash=window.location?.hash;
 const entryTarget=hash ? document.getElementById(hash.slice(1)) : null;
 const entersInteractive=entryTarget && interactive.some(element=>element.contains(entryTarget)||entryTarget.contains(element));
 // An expired timer can run before the browser finishes scrolling to the entry anchor.
 const entryUntil=entersInteractive ? performance.now()+2500 : 0;
 const sessionKey='vdalo-home-trial-offer-v1',elapsedKey='vdalo-site-trial-active-ms-v1',delay=50000;
 const seen=()=>{try{return sessionStorage.getItem(sessionKey)==='seen';}catch{return false;}};
 const savedTime=()=>{try{const n=Number(sessionStorage.getItem(elapsedKey));return Number.isFinite(n)?Math.max(0,Math.min(delay,n)):0;}catch{return 0;}};
 let finished=seen(),elapsed=savedTime(),activeFrom=document.hidden?null:performance.now(),timer;
 const activeTime=()=>Math.min(delay,elapsed+(activeFrom===null?0:performance.now()-activeFrom));
 const checkpoint=()=>{
  elapsed=activeTime();activeFrom=null;
  if(!finished)try{sessionStorage.setItem(elapsedKey,String(elapsed));}catch{}
 };
 const stop=()=>{finished=true;clearTimeout(timer);try{sessionStorage.setItem(sessionKey,'seen');}catch{}};
 const dismiss=()=>{stop();if(offer.open)offer.close();};
 const attempt=()=>{
  if(finished||document.hidden)return;
  if(seen()){stop();return;}
  const editing=document.activeElement?.matches('input,textarea,select,[contenteditable="true"]');
  const blocked=document.querySelector('dialog[open],#navigation.open,#navigation details[open],.modal.open,.modal.is-open,.cookie-consent:not([hidden])');
  const interactiveVisible=interactive.some(element=>{
   const rect=element.getBoundingClientRect();
   return rect.height>0&&rect.bottom>0&&rect.top<window.innerHeight;
  });
  if(editing||blocked||interactiveVisible||performance.now()<entryUntil){timer=setTimeout(attempt,1000);return;}
  stop();offer.showModal();
  offer.querySelector('form')?.dispatchEvent(new Event('vdalo:lead-open'));
 };
 const arm=()=>{clearTimeout(timer);if(!finished&&!document.hidden)timer=setTimeout(attempt,Math.max(0,delay-activeTime()));};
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
 document.addEventListener('click',event=>{if(event.target.closest('[data-open],[data-contact-dialog-trigger]'))stop();},{capture:true});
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
