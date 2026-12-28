import {pmsLaunchGuides} from './pms-launch-guides.mjs';
import {preopeningGuides} from './preopening-guides.mjs';
import {occupancyGuides} from './occupancy-guides.mjs';
import {escapeHtml as e} from './content-revisions/html-fragments.mjs';
import {getPreparedPage} from './content-revisions/content.mjs';
import {bookingUaGuides} from './booking-ua-guides.mjs';

const size=9;
const preferred={
 'hotel-marketing-sales':[...preopeningGuides.map(({slug})=>slug.slice(6)),...occupancyGuides.map(({slug})=>slug.slice(6)),'broniuvannia-z-instagram-dlia-hoteliu','hotel-website-conversion','qr-kody-dlya-restoranu'],
 'booking-pms':[
  'yak-obraty-pms-dlya-gotelyu','yak-stvoryty-sait-hoteliu-z-broniuvanniam','overbuking-u-goteli',
  ...bookingUaGuides.map(({slug})=>slug.slice('/blog/'.length)),
 ],
 'hotel-operations':['oboviazky-administratora-hoteliu','yak-pryiniaty-zminu-na-retseptsii','night-audit-hotel'],
 'guest-experience':['pidhotovka-zaselennya-gostya','qr-wifi-dlya-gotelyu','yak-gotelyu-prodavaty-dodatkovi-poslugy'],
 automation:[pmsLaunchGuides[0].slug.slice(6),'trendy-gotelnoho-biznesu',...pmsLaunchGuides.slice(1).map(({slug})=>slug.slice(6)),'shcho-avtomatyzuvaty-v-goteli-pershym','yak-pereviryty-ai-pomichnyka-hoteliu'],
};
const labels={
 'hotel-marketing-sales':'Маркетинг і продажі', 'booking-pms':'Бронювання та PMS',
 'hotel-operations':'Рецепція', 'guest-experience':'Досвід гостя та QR',
 'tourist-tax':'Туристичний збір', automation:'Автоматизація','editorial-guides':'Робочі ситуації'
};
const tags={
 'yak-obraty-pms-dlya-gotelyu':'вибрати обрати порівняти системи управління пмс',
 'overbuking-u-goteli':'подвійне бронювання овербукінг',
 'shcho-robyty-pry-overbukingu':'вирішити подвійне бронювання немає вільних номерів',
 'vartist-stvorennia-saitu-hoteliu':'скільки коштує сайт вартість кошторис бюджет ціна розробка',
 'qr-wifi-dlya-gotelyu':'пароль вайфай інтернет бездротова мережа',
 'channel-manager-ical-gotelyu':'ченел менеджер синхронізувати календар букінг',
 'yak-pidkliuchyty-booking-com-do-pms':'підключити букінг',
 'yak-pryiniaty-zminu-na-retseptsii':'передати зміну рецепція',
 'status-gotovnosti-nomera-housekeeping':'прибрати номер покоївка перевірити прибирання',
 'pidhotovka-zaselennya-gostya':'підготувати заїзд заселити гостя',
 'yak-pryimaty-peredoplatu-za-broniuvannia-hoteliu':'прийняти аванс завдаток передоплату картка',
 'shakhmatka-bronyuvan-gotelyu':'шахматка заселень вільний номер',
};
const clean=value=>value.normalize('NFKC').toLowerCase().replace(/пмс/gu,'pms').replace(/wi[\s-]?fi/gu,'wifi')
 .replace(/['’ʼ]/gu,'').replace(/[^\p{L}\d]+/gu,' ').trim();
const terms=value=>clean(value).split(' ').filter(token=>token.length>1&&!['як','на','для','по','до','зі','від','чи','та'].includes(token))
 .map(token=>(token.length>5||/^сайт[уаі]$/u.test(token))?token.replace(/(атися|ити|ати|ого|ами|ій|ів|ях|ню|ня|у|ю|і|а|и|я|е)$/u,''):token);

export function createTopics(categories,articles){
 const bySlug=new Map(articles.map(a=>[a.slug,a]));
 return categories.map(cat=>{
  const slugs=new Set([...(preferred[cat.id]||[]).map(id=>'/blog/'+id).filter(path=>cat.slugs.includes(path)),...cat.slugs]);
  const items=[...slugs].map(path=>bySlug.get(path)).filter(Boolean).map(article=>{
   const revised=getPreparedPage(article.slug);
   const name=revised?.h1||article.headline;
   const title=clean(name);
   const keywords=clean([tags[article.slug.slice(6)],revised?.description,article.description,article.lead,article.topic].filter(Boolean).join(' '));
   return {article,category:cat,name,title,keywords};
  });
  return {...cat,items,label:labels[cat.id]||cat.title};
 }).filter(t=>t.items.length);
}

export function blogHref({topic='',q='',page=1}){
 const params=new URLSearchParams();
 if(topic)params.set('topic',topic);
 if(q)params.set('q',q);
 if(page>1)params.set('page',page);
 return '/blog'+(params.size?'?'+params:'');
}
export function searchTerm(query){
 return (query.get('q')||'').trim().replace(/\s+/g,' ').slice(0,100);
}
export function lookup(topics,query,q=searchTerm(query)){
 const requestedTopic=query.get('topic')||'';
 const raw=query.get('page')||'1';
 const section=topics.find(t=>t.id===requestedTopic);
 if((requestedTopic&&!section)||!(/^[1-9]\d{0,3}$/).test(raw))return null;
 const topic=section?.id||'';
 if(!q&&!topic)return raw==='1'?{home:true}:null;
 const words=terms(q);
 const items=(section?[section]:topics).flatMap(t=>t.items);
 const scored=items.map(item=>{
  const hits=words.map(w=>item.title.includes(w)?3:item.keywords.includes(w)?1:0);
  const score=!q?1:!hits.length||hits.includes(0)?0:hits.reduce((s,n)=>s+n,0);
  return {item,score};
 }).filter(r=>r.score).sort((a,b)=>b.score-a.score);
 const pages=Math.max(1,Math.ceil(scored.length/size));
 const page=Array.from({length:pages},(_,i)=>i+1).find(n=>String(n)===raw);
 if(!page)return null;
 const title=q?'Результати пошуку':section?.title||'Усі статті';
 const suffix=page>1?' · Сторінка '+page:'';
 return {topic,section,page,pages,total:scored.length,title,
  name:title+suffix+' | Блог VDALO',
  description:(section?.description||'Інструкції для готельєрів і команди рецепції.')+suffix,
  canonical:'https://www.vdalo.tech'+blogHref(q?{topic}:{topic,page}),
  items:scored.slice((page-1)*size,page*size).map(r=>r.item)};
}

export function searchForm(q=''){
 return `<form class="blog-search" role="search" method="get" action="/blog">
  <label for="blog-query">Що хочете зробити?</label>
  <div><input id="blog-query" type="search" name="q" maxlength="100" required pattern=".*\\S.*" placeholder="Наприклад, передати зміну" value="${e(q)}"><button type="submit">Знайти</button></div>
 </form>`;
}
export function topicMore(topic){
 if(topic.items.length<=3)return '';
 return `<div class="blog-more"><a class="browse-all" href="${e(blogHref({topic:topic.id}))}">Уся рубрика · ${topic.items.length} <span aria-hidden="true">→</span></a>
 <details><summary>Інші статті списком</summary><ul>${topic.items.slice(3).map(item=>`<li><a href="${e(item.article.slug)}">${e(item.name)}</a></li>`).join('')}</ul></details></div>`;
}
function pagination(state){
 if(state.pages===1)return '';
 const link=(i,body,rel='')=>`<a href="${e(blogHref({...state,page:i}))}" aria-label="Сторінка ${i}"${rel?` rel="${rel}"`:''}>${body}</a>`;
 return `<nav class="blog-pager" aria-label="Сторінки матеріалів">
 ${state.page>1?link(state.page-1,'←','prev'):''}
 ${Array.from({length:state.pages},(_,i)=>i+1).map(i=>state.page===i?`<span aria-current="page">${i}</span>`:link(i,i)).join('')}
 ${state.page<state.pages?link(state.page+1,'→','next'):''}</nav>`;
}
export function resultContent(state,card,topics){
 const previous='/blog#'+(state.topic||'blog-categories');
 return `<main id="main" class="blog-page blog-results" data-blog-results>
 <header class="blog-hero"><div class="blog-wrap result-intro">
 <div><a class="blog-return" href="${previous}">← До рубрик блогу</a><h1>${e(state.title)}</h1></div>
 ${searchForm(state.q)}</div></header>
 <section class="blog-wrap result-list"><h2>${state.q?`За запитом «${e(state.q)}»`:`Матеріали рубрики`} <span>${state.total}</span></h2>
 ${state.total?`<p>${state.pages>1?`Сторінка ${state.page} з ${state.pages}`:e(state.section?.description||'Оберіть матеріал для читання.')}</p>
 <div class="blog-grid blog-articles">${state.items.map(i=>card(i.article,i.category)).join('')}</div>${pagination(state)}`:
 `<p>Спробуйте коротший запит, наприклад «передоплата» або «заселення». Можна також обрати рубрику.</p>`}
 <nav class="blog-category-nav" aria-label="Перейти до рубрики">${topics.map(t=>`<a href="${e(blogHref({topic:t.id}))}">${e(t.label)} <span>${t.items.length}</span></a>`).join('')}</nav>
 </section></main>`;
}
