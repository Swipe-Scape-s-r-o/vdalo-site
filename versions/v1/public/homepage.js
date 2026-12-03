(() => {
 const page=document.querySelector('.homepage-2026');
 if(!page)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const nightDemo=page.querySelector('#home-night-dialog');
 const nightLauncher=page.querySelector('[data-night-demo-open]');
 if(nightDemo&&nightLauncher&&typeof nightDemo.showModal==='function'){
  nightLauncher.addEventListener('click',()=>{
   if(nightDemo.open)return;
   nightDemo.showModal();
   nightDemo.dispatchEvent(new Event('home:simulation-open'));
  });
  nightDemo.querySelector('[data-night-demo-close]').addEventListener('click',()=>nightDemo.close());
  nightDemo.addEventListener('close',()=>nightLauncher.focus({preventScroll:true}));
  nightLauncher.hidden=false;
 }
 const guide=page.querySelector('.home-guide-disclosure');
 if(guide){
  const summary=guide.querySelector('summary');
  const close=guide.querySelector('[data-home-guide-collapse]');
  close.addEventListener('click',()=>{
   guide.open=false;
   summary.focus({preventScroll:true});
   summary.scrollIntoView({block:'center',behavior:'instant'});
  });
  close.hidden=false;

  const revealGuideTopic=()=>{
   if(guide.open||!location.hash.startsWith('#home-guide-'))return;
   const topic=document.getElementById(location.hash.slice(1));
   if(topic&&guide.contains(topic)){
    guide.open=true;
    topic.scrollIntoView({behavior:'instant'});
   }
  };
  revealGuideTopic();
  window.addEventListener('hashchange',revealGuideTopic);
 }
 const slider=page.querySelector('[data-home-properties]');
 if(slider){
  const slides=JSON.parse(slider.querySelector('[data-property-slides]').textContent);
  const frame=slider.querySelector('[data-property-frame]');
  const link=slider.querySelector('[data-property-link]');
  const label=slider.querySelector('[data-property-label]');
  const counter=slider.querySelector('[data-property-position]');
  const announcement=slider.querySelector('[data-property-announcement]');
  const toggle=slider.querySelector('[data-property-toggle]');
  const toggleIcon=toggle.querySelector('span');
  const sizes=frame.querySelector('img').sizes;
  let current=0;
  let requested=0;
  let timer;
  let pending=0;
  let paused=reduce.matches;
  let visible=!('IntersectionObserver' in window);
  let hovered=matchMedia('(hover: hover)').matches&&slider.matches(':hover');

  const canRotate=()=>!paused&&!reduce.matches&&visible&&!hovered&&!document.hidden&&!slider.contains(document.activeElement);
  const schedule=()=>{
   clearTimeout(timer);
   if(canRotate())timer=setTimeout(()=>show((current+1)%slides.length,false),4500);
  };
  const updateToggle=()=>{
   const text=paused?'Відновити автоматичне гортання':'Призупинити автоматичне гортання';
   toggle.setAttribute('aria-label',text);
   toggle.title=text;
   toggleIcon.textContent=paused?'▶':'Ⅱ';
   toggle.hidden=reduce.matches;
  };

  async function show(index,manual){
   const request=++pending;
   const slide=slides[index];
   const image=new Image(1200,800);
   image.alt=slide.alt;
   image.dataset.propertyType=slide.key;
   image.decoding='async';
   image.sizes=sizes;
   image.srcset=slide.srcset;
   image.src=slide.src;
   try{
    await image.decode();
    if(request!==pending||(!manual&&!canRotate()))return;
    frame.replaceChildren(image);
    link.hidden=!slide.href;
    label.hidden=Boolean(slide.href);
    if(slide.href){
     link.href=slide.href;
     link.querySelector('span').textContent=slide.label;
    }else{
     link.removeAttribute('href');
     label.textContent=slide.label;
    }
    current=index;
    requested=index;
    counter.textContent=`${index+1} / ${slides.length}`;
    if(manual)announcement.textContent=`${slide.label}, ${index+1} із ${slides.length}`;
   }catch{
    if(request===pending&&manual)announcement.textContent='Ілюстрація тимчасово недоступна. Спробуйте інший тип об’єкта.';
   }finally{
    if(request===pending)schedule();
   }
  }

  function step(direction){
   paused=true;
   updateToggle();
   clearTimeout(timer);
   requested=(requested+direction+slides.length)%slides.length;
   void show(requested,true);
  }

  slider.querySelectorAll('[data-property-step]').forEach(button=>button.addEventListener('click',()=>step(Number(button.dataset.propertyStep))));
  slider.addEventListener('keydown',event=>{
   if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
   event.preventDefault();
   step(event.key==='ArrowLeft'?-1:1);
  });
  toggle.addEventListener('click',()=>{
   paused=!paused;
   updateToggle();
   schedule();
  });
  slider.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){hovered=true;schedule();}});
  slider.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse'){hovered=false;schedule();}});
  slider.addEventListener('focusin',schedule);
  slider.addEventListener('focusout',()=>queueMicrotask(schedule));
  document.addEventListener('visibilitychange',schedule);
  reduce.addEventListener('change',()=>{
   if(reduce.matches)paused=true;
   updateToggle();
   schedule();
  });
  if('IntersectionObserver' in window){
   const observer=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    schedule();
   },{threshold:.15});
   observer.observe(slider);
  }
  slider.querySelector('[data-property-controls]').hidden=false;
  updateToggle();
  schedule();
 }

 const stories=page.querySelector('[data-home-stories]');
 if(stories){
  const track=stories.querySelector('[data-story-track]');
  const tools=stories.querySelector('[data-story-tools]');
  const controls=stories.querySelector('[data-story-controls]');
  const [previous,next]=controls.querySelectorAll('button');
  const filters=stories.querySelectorAll('[data-story-filter]');
  const items=[...track.children];

  const updateControls=()=>{
   const end=track.scrollWidth-track.clientWidth;
   controls.hidden=end<2;
   previous.setAttribute('aria-disabled',String(track.scrollLeft<2));
   next.setAttribute('aria-disabled',String(track.scrollLeft>=end-2));
  };
  controls.addEventListener('click',event=>{
   const button=event.target.closest('[data-story-step]');
   if(!button||button.getAttribute('aria-disabled')==='true')return;
   const card=items.find(item=>!item.hidden);
   const distance=card.getBoundingClientRect().width+parseFloat(getComputedStyle(track).columnGap);
   track.scrollBy({left:Number(button.dataset.storyStep)*distance,behavior:reduce.matches?'instant':'smooth'});
  });
  filters.forEach(button=>button.addEventListener('click',()=>{
   const category=button.dataset.storyFilter;
   filters.forEach(filter=>filter.setAttribute('aria-pressed',String(filter===button)));
   items.forEach(item=>{item.hidden=category!=='all'&&item.dataset.storyKind!==category;});
   track.scrollTo({left:0,behavior:'instant'});
   updateControls();
  }));
  track.addEventListener('scroll',updateControls,{passive:true});
  window.addEventListener('resize',updateControls);
  tools.hidden=false;
  updateControls();
 }

 const productTabs=page.querySelector('.product-tabs');
 if(productTabs){
  const horizontal=matchMedia('(max-width:900px)');
  const orient=()=>productTabs.setAttribute('aria-orientation',horizontal.matches?'horizontal':'vertical');
  orient();horizontal.addEventListener('change',orient);
 }
 // Visible HTML is the baseline. WAAPI decorates once; failure never hides copy.
 if(!reduce.matches&&'IntersectionObserver' in window&&Element.prototype.animate){
  const ease='cubic-bezier(.23,1,.32,1)';
  const targets=page.querySelectorAll('.home-start-steps li,.home-price-figure');
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(!entry.isIntersecting)return;observer.unobserve(entry.target);
   const step=entry.target.matches('li');
   const price=entry.target.matches('.home-price-figure');
   const from=step?{opacity:.4,transform:'translateX(16px)'}:price?{opacity:.6,transform:'scale(.98)'}:{opacity:.4};
   const to=step?{opacity:1,transform:'translateX(0)'}:price?{opacity:1,transform:'scale(1)'}:{opacity:1};
   entry.target.animate([from,to],{duration:step?360:420,easing:ease,delay:step?Math.min([...entry.target.parentElement.children].indexOf(entry.target),3)*60:0});
  }),{threshold:.15});
  targets.forEach(target=>observer.observe(target));
  reduce.addEventListener('change',()=>{if(reduce.matches){page.getAnimations({subtree:true}).forEach(a=>a.cancel());observer.disconnect();}});
 }
})();
