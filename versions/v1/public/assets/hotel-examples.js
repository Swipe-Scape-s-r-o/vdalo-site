'use strict';
for(const box of document.querySelectorAll('[data-hx]')){
 const field=name=>box.querySelector('[name="'+name+'"]');
 const num=name=>Number(field(name).value);
 const money=n=>n.toLocaleString('uk-UA')+' грн';
 function result(...parts){
  Array.from(box.querySelector('.hx-total').children).forEach((el,i)=>el.textContent=parts[i]);
 }
 function update(){
  for(const slider of box.querySelectorAll('input')){
   const b=slider.previousElementSibling;
   b.textContent=(slider.value+' '+b.dataset.unit).trim();
   slider.setAttribute('aria-valuetext',b.textContent);
  }
  switch(box.dataset.hx){
   case 'reports':{
    const sold=num('sold'),revenue=sold*num('rate'),difference=revenue-392000;
    const occupancy=(sold/245).toLocaleString('uk-UA',{style:'percent',maximumFractionDigits:1});
    const delta=difference?'На '+money(Math.abs(difference))+(difference>0?' більше':' менше'):'Так само, як за перший тиждень';
    result('Виручка за проживання',money(revenue),'Завантаження '+occupancy+' · RevPAR '+money(Math.round(revenue/245))+' · '+delta);
    break;
   }
   case 'crm':{
    const next={wait:'Погодьте наступний дзвінок і залиште нотатку колезі.',yes:'Звірте наявність на обидві ночі й оформіть бронювання.',no:'Запишіть причину відмови. Суму пропозиції не зараховуйте до продажів.'};
    result('Орієнтовна сума за дві ночі',money(num('rooms')*4000),next[field('decision').value]);
    break;
   }
   case 'schedule':{
    const cells=Array.from(box.querySelector('.hx-grid').children);
    const start=num('time'),end=start+num('length'),row=(num('unit')+1)*7+1;
    const free=(i)=>cells[row+i-16].classList.contains('hx-f');
    const fits=t=>t+num('length')<22&&Array.from({length:num('length')+1},(_,i)=>free(t+i)).every(Boolean);
    cells.forEach((c,i)=>c.classList.toggle('picked',i>=row+start-16&&i<=row+Math.min(end,21)-16));
    let next=[16,17,18,19].find(t=>t>start&&fits(t));
    const label=field('unit').selectedOptions[0].text+' · '+start+':00';
    if(fits(start))result(label,'Сеанс до '+end+':00','Прибирання до '+(end+1)+':00. Час підходить.');
    else result(label,!free(start)?cells[row+start-16].textContent:end>=22?'Бракує часу до закриття':'Накладка в розкладі',next?'Запропонуйте початок о '+next+':00.':'Пізніше немає місця для сеансу й паузи. Змініть час, тривалість або ресурс.');
    break;
   }
   case 'income':{
    const count=num('tubs')*num('visits')*num('days');
    result('Валова виручка',money(count*num('amount')),'Сеансів за місяць · '+count);
    break;
   }
   case 'discount':{
    const rate=num('rate');
    result(rate>num('limit')?'Потрібен PIN старшого':rate?'Достатньо вказати причину':'Без знижки',money(10000-rate*100),'Знижка · '+money(rate*100));
    break;
   }
   case 'roles':{
    const roles=box.querySelector('template').content.children;
    for(const i of [0,1]){
     const select=field('role'+i),role=roles[select.value];
     for(const option of select.options)option.disabled=option.value===field('role'+(1-i)).value;
     box.querySelectorAll('thead th')[i+1].textContent=role.dataset.name;
     box.querySelectorAll('tbody tr').forEach((tr,j)=>tr.cells[i+1].textContent=role.dataset.bits[j]==='1'?'Так':'Ні');
     box.querySelectorAll('p')[i].textContent=role.textContent;
    }
   }
  }
 }
 box.addEventListener('input',update);
 update();
}
for(const link of document.querySelectorAll('[data-hx-zoom]')){
 link.addEventListener('click',ev=>{
  if(ev.ctrlKey||ev.metaKey||ev.shiftKey||!window.HTMLDialogElement)return;
  ev.preventDefault();
  const dialog=document.createElement('dialog');
  dialog.className='hx-dialog';
  dialog.setAttribute('aria-label',link.firstElementChild.alt);
  dialog.innerHTML='<button type="button">Закрити ×</button><div tabindex="0"></div>';
  const image=link.firstElementChild.cloneNode();
  image.loading='eager';
  const viewer=dialog.lastElementChild;
  viewer.append(image);
  viewer.setAttribute('aria-label','Перегляд знімка');
  viewer.setAttribute('role','region');
  const fit=document.createElement('button');
  function updateFit(){
   fit.hidden=Number(image.getAttribute('width'))<=viewer.clientWidth;
  }
  fit.type='button';
  fit.textContent='Умістити';
  fit.addEventListener('click',()=>{
   const fitted=viewer.classList.toggle('hx-fit');
   fit.textContent=fitted?'Збільшити':'Умістити';
   viewer.scrollTo(0,0);
  });
  dialog.insertBefore(fit,viewer);
  document.body.append(dialog);
  dialog.addEventListener('click',event=>{if(event.target===dialog||event.target===dialog.firstElementChild)dialog.close()});
  dialog.addEventListener('close',()=>{window.removeEventListener('resize',updateFit);dialog.remove();link.focus({preventScroll:true})});
  dialog.showModal();
  updateFit();
  window.addEventListener('resize',updateFit);
 });
}
