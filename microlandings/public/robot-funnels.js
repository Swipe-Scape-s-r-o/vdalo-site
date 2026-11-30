(()=>{
 const cfg=JSON.parse(document.getElementById('funnel-config').textContent),$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],dataLayer=window.dataLayer=window.dataLayer||[],query=new URLSearchParams(location.search);
 const trackingUtm={};for(const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'])trackingUtm[key]=query.get(key)||({utm_source:'robocall',utm_medium:'sms',utm_campaign:'vdalo_robocall_w1',utm_content:cfg.code}[key]||'');
 const gaEvents=new Set(['lp_view','cta_click','form_open','form_step1_done','form_step2_view','form_submit','lead_success','lead_error','faq_open','questions_done','calc_result','video_start','video_25','video_50','video_75','video_complete']);
 const send=(event,extra={})=>{
  const eventData={event,brand:'VDALO',code:cfg.code,funnel:cfg.funnel,page_format:cfg.format,page_path:location.pathname,page_title:document.title,utm_content:trackingUtm.utm_content,...extra};dataLayer.push(eventData);
  // The existing GTM container owns the Google tag. This bridge owns only the
  // named funnel events; do not also map them to a GA4 event tag in GTM.
  if(gaEvents.has(event)&&/^(?:www\.|staging\.)?vdalo\.tech$/.test(location.hostname)){
   window.gtag=window.gtag||function(){dataLayer.push(arguments);};
   const safe={send_to:'G-ST38L6GRRM',brand:'VDALO',code:cfg.code,funnel:cfg.funnel,page_format:cfg.format,page_path:location.pathname,page_title:document.title};
   for(const key of ['place','calculator_type','video','video_variant','message'])if(typeof extra[key]==='string'&&/^[a-z0-9_-]{1,80}$/i.test(extra[key]))safe[key]=extra[key];
   for(const key of ['index','answer_count','watched'])if(Number.isFinite(extra[key]))safe[key]=extra[key];
   if(location.hostname==='staging.vdalo.tech')safe.debug_mode=true;
   window.gtag('event',event,safe);
  }
  window.dispatchEvent(new CustomEvent(`robot-funnel:${event}`,{detail:eventData}));
 };
 send('lp_view');
 const answers={},video=$('#funnel-video');let watched=0,videoStarted=false,videoMarks=new Set();
 if(cfg.format==='video'&&cfg.videos.length){let pick=null;const forced=new URLSearchParams(location.search).get('v');try{const saved=window.vdaloConsent?.getPreferences().analytics?localStorage.getItem(`vdalo-robot-video:${cfg.code}`):null;pick=cfg.videos.find(v=>v.id===saved)||null;}catch{}if(forced){const byVariant=cfg.videos.find(v=>String(v.variant)===`v${forced}`);if(byVariant)pick=byVariant;}if(!pick)pick=cfg.videos[Math.floor(Math.random()*cfg.videos.length)];try{if(window.vdaloConsent?.getPreferences().analytics)localStorage.setItem(`vdalo-robot-video:${cfg.code}`,pick.id);}catch{}if(video){video.poster=`/lp-assets/video/${pick.poster}`;video.innerHTML=`<source src="/lp-assets/video/${pick.webm}" type="video/webm"><source src="/lp-assets/video/${pick.mp4}" type="video/mp4">`;video.load();video.addEventListener('playing',()=>{if(!videoStarted){videoStarted=true;send('video_start',{video:pick.id,video_variant:`v${pick.variant}`});}});video.addEventListener('timeupdate',()=>{if(!video.duration)return;watched=Math.round(video.currentTime/video.duration*100);for(const p of [25,50,75])if(watched>=p&&!videoMarks.has(p)){videoMarks.add(p);send(`video_${p}`,{video:pick.id,video_variant:`v${pick.variant}`,watched});}if(watched>=98&&!videoMarks.has(100)){videoMarks.add(100);send('video_complete',{video:pick.id,video_variant:`v${pick.variant}`,watched:100});}});if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)video.play().catch(()=>{});}}
 if(cfg.code!=='q3'&&video){
  video.addEventListener('error',event=>{
   if(event.target!==video&&event.target!==video.querySelector('source:last-of-type'))return;
   const note=$('.media-caption');
   note.textContent='Відео не завантажилося. Ви можете залишити заявку без перегляду.';
   note.setAttribute('role','status');
  },true);
 }
 const sheet=$('#lead-sheet'),form=$('#lead-form'),step1=$('#step-one'),step2=$('#step-two'),stepLabel=$('#step-label'),heading=$('#sheet-title'),success=$('#success');
 const open=event=>{send('cta_click',{place:event.currentTarget.classList.contains('sticky-cta')?'hero':event.currentTarget.closest('.below')?'bottom':'hero'});send('form_open');sheet.showModal();if(!success.hidden){step1.hidden=true;step2.hidden=true;success.focus();return;}step1.hidden=false;step2.hidden=true;heading.hidden=false;heading.textContent='Про ваш об’єкт';stepLabel.hidden=false;stepLabel.textContent='КРОК 1 З 2';form.elements.hotel.focus();};
 $$('[data-open]').forEach(button=>button.addEventListener('click',open));
 sheet.querySelector('.icon-btn').addEventListener('click',()=>sheet.close());sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.close();});
 $$('.chips').forEach(group=>group.addEventListener('click',e=>{const button=e.target.closest('.chip');if(!button)return;group.querySelectorAll('.chip').forEach(chip=>{chip.classList.toggle('selected',chip===button);chip.setAttribute('aria-pressed',String(chip===button));});const key=group.dataset.name||group.dataset.question;answers[key]=button.dataset.value;if(group.dataset.question)updateQuestionResult();if(group.dataset.name==='contact_method')answers.contact_method=button.dataset.value;}));
 $$('.faq details').forEach((item,index)=>item.addEventListener('toggle',()=>{if(item.open)send('faq_open',{index:index+1});}));
 function updateQuestionResult(){const msg=$('#question-result'),complete=cfg.code==='q6'?answers.sources&&answers.rooms:answers.rooms&&answers.system;if(!complete){msg.textContent='За бажанням оберіть відповіді, щоб побачити підказку.';return;}if(cfg.code==='q6'){const room=String(answers.rooms).replace('–','-');answers.rooms=room;msg.textContent=`Ваш календар на ${answers.rooms} номерів: бронювання з ${answers.sources} - на одному екрані телефона.`;}else msg.textContent=`Дякуємо. Команда VDALO обговорить із вами процес для ${answers.rooms} номерів.`;send('questions_done',{answer_count:2});}
 $('#next-step').addEventListener('click',()=>{const hotel=form.elements.hotel.value.trim();setError('hotel',hotel.length>=2?'':'Вкажіть назву об’єкта.');if(hotel.length<2){form.elements.hotel.focus();return;}send('form_step1_done');step1.hidden=true;step2.hidden=false;heading.textContent='Ваші контакти';stepLabel.textContent='КРОК 2 З 2';send('form_step2_view');form.querySelector('[name="name"]').focus();});
 $('#back-step').addEventListener('click',()=>{step2.hidden=true;step1.hidden=false;heading.textContent='Про ваш об’єкт';stepLabel.textContent='КРОК 1 З 2';form.elements.hotel.focus();});
 const phone=form.querySelector('[name=phone]');phone.addEventListener('input',()=>{let digits=phone.value.replace(/\D/g,'');if(digits.startsWith('380'))digits=digits.slice(3);if(digits.startsWith('0'))digits=digits.slice(1);digits=digits.slice(0,9);phone.value=`+380${digits?` ${digits.slice(0,2)}${digits.length>2?` ${digits.slice(2,5)}`:''}${digits.length>5?` ${digits.slice(5,7)}`:''}${digits.length>7?` ${digits.slice(7,9)}`:''}`:''}`;});
 function emailError(input){
  input.setCustomValidity('');
  const value=input.value.trim();
  if(!value)return 'Вкажіть email.';
  if(input.validity.typeMismatch||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))return 'Вкажіть коректний email, наприклад name@example.com.';
  const match=value.match(/@(gmail\.con|ukr\.ne|i\.ya)$/i);
  if(match){const correct={'gmail.con':'gmail.com','ukr.ne':'ukr.net','i.ya':'i.ua'}[match[1].toLowerCase()];const message=`Можливо, ви мали на увазі ${value.replace(/@[^@]+$/,'@'+correct)}?`;input.setCustomValidity(message);return message;}
  return '';
 }
 form.querySelector('[name=email]').addEventListener('blur',e=>setError('email',emailError(e.target)));
 function setError(key,message){const error=$(`[data-error="${key}"]`),field=form.elements[key];if(!error||!field)return;const errorId=`field-error-${key}`,describedBy=new Set((field.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean));error.id=errorId;error.setAttribute('aria-live','polite');error.setAttribute('aria-atomic','true');error.textContent=message||'';if(message){describedBy.add(errorId);field.setAttribute('aria-invalid','true');}else{describedBy.delete(errorId);field.removeAttribute('aria-invalid');}if(describedBy.size)field.setAttribute('aria-describedby',[...describedBy].join(' '));else field.removeAttribute('aria-describedby');}
 const fmt=n=>new Intl.NumberFormat('uk-UA',{maximumFractionDigits:2}).format(n);
 const commissionInputs=['#commission-count','#commission-average','#commission-rate','#commission-months'];
 const commissionErrors=['Кількість бронювань має бути цілим числом від 0.','Вкажіть суму бронювання від 0 грн, не більше двох знаків після коми.','Вкажіть комісію від 0 до 100%.','Кількість місяців має бути цілим числом від 1 до 12.'];
 function updateCommission(){
  const fields=commissionInputs.map(s=>$(s)),out=$('#commission-result');delete answers.calculator;
  const invalid=fields.findIndex(field=>!field||!field.value||!field.checkValidity());
  fields.forEach((field,index)=>{if(field)field.setAttribute('aria-invalid',String(index===invalid));});
  if(invalid>=0){out.textContent=commissionErrors[invalid];return false;}
  const values=fields.map(field=>Number(field.value));
  if(values.some(v=>!Number.isFinite(v)||v<0)){out.textContent='Введіть коректні невід’ємні числа.';return false;}
  const [count,average,rate,months]=values,annual=count*average*rate/100*months;
  if(!Number.isFinite(annual)||annual>Number.MAX_SAFE_INTEGER/100){out.textContent='Завеликі значення для розрахунку. Зменште їх і спробуйте знову.';return false;}
  out.innerHTML=`Комісія за рік: <strong>${fmt(annual)} грн</strong><br><small>Ілюстративний приклад: якщо 20% бронювань стануть прямими, комісія за ними становила б ${fmt(annual/5)} грн. Це не прогноз доходу.</small>`;
  answers.calculator={bookings_per_month:count,average_booking_uah:average,commission_percent:rate,months_per_year:months,annual_commission_uah:annual,direct_booking_example_uah:annual/5};return true;
 }
 commissionInputs.forEach(s=>$(s)?.addEventListener('input',updateCommission));if(cfg.code==='q7')updateCommission();
 let lastCommissionResult='';
 commissionInputs.forEach(id=>$(id)?.addEventListener('change',()=>{if(!updateCommission())return;const current=JSON.stringify(answers.calculator);if(current!==lastCommissionResult){lastCommissionResult=current;send('calc_result',{calculator_type:'commission'});}}));
 let submitting=false,submissionId='';
 form.addEventListener('submit',async event=>{event.preventDefault();if(submitting)return;if(!step1.hidden){$('#next-step').click();return;}$('#form-error').textContent='';const hotel=form.elements.hotel.value.trim(),name=form.elements.name.value.trim(),email=form.elements.email.value.trim(),cleanPhone=phone.value.replace(/\D/g,'');if(hotel.length<2){setError('hotel','Вкажіть назву об’єкта.');}else setError('hotel','');if(name.length<2){setError('name','Вкажіть ім’я.');}else setError('name','');const emailMessage=emailError(form.elements.email);setError('email',emailMessage);if(cleanPhone.length<12){setError('phone','Вкажіть коректний телефон.');}else setError('phone','');if(!form.elements.consent.checked){setError('consent','Потрібна згода, щоб команда відповіла на запит.');}else setError('consent','');const invalidField=step2.querySelector('[aria-invalid=true]');if(invalidField||hotel.length<2){if(cfg.code!=='q3')invalidField?.focus();return;}if(form.elements.website.value)return;
 submissionId= submissionId||crypto.randomUUID();
 const phoneValue=`+${cleanPhone}`,method=answers.contact_method||'phone',utm=trackingUtm,rooms=answers.rooms||'',large=cfg.code==='q9'&&(['13–40','13-40','41+'].includes(rooms)||answers.rooms==='кілька об’єктів');const payload={name,email,phone:phoneValue,hotel,contact_method:method,consent:true,funnel:cfg.funnel,source:'sms',code:cfg.code,page_format:cfg.format,submission_stage:'details_complete',submission_id:submissionId,entry_page:location.pathname,t:window.__vdaloCalloTag||query.get('t')||'',video:cfg.format==='video'?(video?cfg.videos.find(v=>video.poster.endsWith(v.poster))?.id:'fallback'):'',video_variant:cfg.format==='video'?(video?`v${cfg.videos.find(v=>video.poster.endsWith(v.poster))?.variant||'1'}`:'fallback'):'',watched,...utm,answers:{...answers,large_call_request:large,...(cfg.code==='q9'?{preferred_time:answers.preferred_time||''}:{})}};
 send('form_submit',{video:payload.video,video_variant:payload.video_variant,watched});const submit=form.querySelector('[type=submit]');submitting=true;submit.disabled=true;submit.textContent='Надсилаємо…';try{const response=await fetch('/api/funnels/top5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}),result=await response.json();if(!response.ok||result.ok!==true)throw new Error(result.message||'Не вдалося підтвердити отримання заявки. Спробуйте ще раз.');send('lead_success',{video:payload.video,video_variant:payload.video_variant,watched});form.querySelectorAll('#step-one,#step-two').forEach(x=>x.hidden=true);$('#step-label').hidden=true;heading.hidden=true;$('#success').hidden=false;setTimeout(()=>form.querySelector('#success').focus(),0);}catch(error){$('#form-error').textContent=error.message||'Не вдалося надіслати заявку. Спробуйте ще раз.';send('lead_error',{message:'submission_failed'});}finally{submitting=false;submit.disabled=false;submit.textContent='Надіслати запит на тест';}});
})();
