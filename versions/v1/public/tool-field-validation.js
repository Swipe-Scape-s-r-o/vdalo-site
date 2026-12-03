const ukrainianNumber = new Intl.NumberFormat('uk-UA',{maximumFractionDigits:8});

export function inputErrorText(field) {
 const label=field.closest('label')?.querySelector('span')?.textContent.trim();
 const name=label?`«${label}»`:'це поле';
 const {validity}=field;
 if(validity.valueMissing)return label?`Заповніть поле ${name}.`:'Заповніть це поле.';
 if(validity.rangeUnderflow)return `Для ${name} введіть число від ${ukrainianNumber.format(field.min)}.`;
 if(validity.rangeOverflow)return `Для ${name} введіть число до ${ukrainianNumber.format(field.max)} включно.`;
 if(validity.stepMismatch&&field.step==='1')return `Для ${name} введіть ціле число.`;
 return `Перевірте значення в полі ${name}.`;
}

export function showToolError(error,field,message) {
 error.textContent=message;
 if(!field)return;
 field.closest('details')?.setAttribute('open','');
 field.setAttribute('aria-invalid','true');
 const descriptions=field.getAttribute('aria-describedby')?.split(/\s+/)??[];
 if(!descriptions.includes(error.id))field.setAttribute('aria-describedby',[...descriptions,error.id].join(' '));
 field.setCustomValidity(message);
 field.focus();
 field.reportValidity();
}

export function clearToolError(error,fields) {
 error.textContent='';
 for(const field of fields){
  if(!field.hasAttribute('aria-invalid'))continue;
  field.removeAttribute('aria-invalid');
  field.setCustomValidity('');
  const descriptions=field.getAttribute('aria-describedby')?.split(/\s+/).filter(id=>id&&id!==error.id)??[];
  if(descriptions.length)field.setAttribute('aria-describedby',descriptions.join(' '));
  else field.removeAttribute('aria-describedby');
 }
}
