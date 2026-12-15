// Remember the exact list entry, including a link inside a collapsed topic.
const list=document.querySelector('.blog-page');
if(list){
 const path=location.pathname+location.search;
 list.addEventListener('click',event=>{
  const link=event.target.closest('a[href]');
  if(!link||link.origin!==location.origin||!link.pathname.startsWith('/blog/')||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey)return;
  const entry={path,url:link.pathname,top:link.getBoundingClientRect().top,index:[...list.querySelectorAll('a')].indexOf(link)};
  history.replaceState({...history.state,blogEntry:entry},'');
 });
 window.addEventListener('pageshow',event=>{
  const saved=history.state?.blogEntry;
  if(!saved||saved.path!==path||(!event.persisted&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'))return;
  const link=list.querySelectorAll('a')[saved.index];
  if(!link||link.pathname!==saved.url)return;
  const group=link.closest('details');
  if(group)group.open=true;
  if(event.persisted)return;
  requestAnimationFrame(()=>{
   const offset=link.getBoundingClientRect().top-saved.top;
   if(Math.abs(offset)>2)window.scrollBy({top:offset,behavior:'instant'});
   link.focus({preventScroll:true});
  });
 });
}
