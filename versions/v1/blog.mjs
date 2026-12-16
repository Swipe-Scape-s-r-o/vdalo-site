import {blogImageFiles} from './blog-images.mjs';
import {createTopics,lookup,resultContent,searchForm,searchTerm,topicMore} from './blog-browser.mjs';
import {renderPage, escape as e} from './render.mjs';
import {assetUrl,assetVersion} from './assets.mjs';
import {pmsArticle} from './article-pms.mjs';
import {pmsChoiceArticle} from './article-pms-choice.mjs';
import {editorialArticles} from './article-library.mjs';
import {secondPassArticles} from './article-second-pass.mjs';
import {bookingGuides} from './overbooking-articles.mjs';
import {caseData} from './cases.mjs';
import {authors, getAuthor} from './authors.mjs';
import {articleImageSeo,caseImageSeo} from './image-seo.mjs';
import {editorialColumnStyles,renderEditorialColumns} from './author-page.mjs';
import {editorialGuides} from './editorial-columns.mjs';

const allArticles=[pmsArticle,pmsChoiceArticle,...editorialArticles,...secondPassArticles,...bookingGuides];
export const blogSourceImages=[...allArticles,...caseData].map(item=>item.image).concat('/assets/hotel-management-blog.webp');
const guidesInCategory=id=>bookingGuides.filter(article=>article.category===id).map(article=>article.slug);
const categories=[
 {id:'hotel-marketing-sales',title:'Маркетинг і продажі гостинного бізнесу',description:'QR-сценарії ресторану, повторні візити та шлях від пропозиції до підтвердженого замовлення.',slugs:['/blog/qr-kody-dlya-restoranu',...bookingGuides.filter(article=>article.topic==='Продажі готелю').map(article=>article.slug)]},
 {id:'booking-pms',title:'Бронювання, PMS і канали',description:'Календар, прямі бронювання, вибір і зміна PMS, канали продажу та передавання даних.',slugs:['/blog/shcho-take-pms-dlya-gotelyu','/blog/yak-obraty-pms-dlya-gotelyu','/blog/pryami-bronyuvannya-ta-vidzhet-gotelyu','/blog/perehid-na-pms-bez-vtraty-danyh','/blog/shakhmatka-bronyuvan-gotelyu','/blog/channel-manager-ical-gotelyu',...bookingGuides.filter(article=>!article.topic||['Ціни й тарифи готелю','Бронювання й завантаження'].includes(article.topic)).map(article=>article.slug),...guidesInCategory('booking-pms')]},
 {id:'hotel-operations',title:'Рецепція та операції готелю',description:'Нічне чергування, звірка операційного дня та підготовка номерів і команди до сезону.',slugs:[...bookingGuides.filter(article=>article.topic==='Операції готелю').map(article=>article.slug),...guidesInCategory('hotel-operations')]},
 {id:'guest-experience',title:'Гостьовий досвід і QR',description:'Заселення, інформація для гостя, QR-коди, додаткові послуги та готовність номера.',slugs:['/blog/yak-gotelyu-prodavaty-dodatkovi-poslugy','/blog/pidhotovka-zaselennya-gostya','/blog/status-gotovnosti-nomera-housekeeping','/blog/qr-kody-dlya-goteliv','/blog/qr-wifi-dlya-gotelyu','/blog/qr-kartka-v-nomer-gotelyu']},
 {id:'tourist-tax',title:'Туристичний збір',description:'Правила, ставки громад, формула та приклади розрахунку для готелів і власників житла.',slugs:['/blog/turystychnyi-zbir-gotel-ukraina','/blog/rozrakhunok-turystychnoho-zboru-2026']},
 {id:'automation',title:'Автоматизація роботи готелю',description:'Як обирати перші процеси для автоматизації та перевіряти зміни на практиці.',slugs:['/blog/shcho-avtomatyzuvaty-v-goteli-pershym',...guidesInCategory('automation')]},
 {id:'editorial-guides',title:'Редакційні рубрики',description:'Навчальні приклади про тарифи, роботу команди, підготовку номерів і спілкування з гостями.',slugs:editorialGuides.map(article=>article.slug)},
];


const topics=createTopics(categories,allArticles);
// Skip missing thumbnails during an offline rebuild, keeping the original img src usable.
const imageSets=new Map(blogSourceImages.map(src=>{
 const set=blogImageFiles(src).variants.flatMap(({name,width})=>{
  try{return [`/v1${assetUrl(name)} ${width}w`]}
  catch(error){if(error.code==='ENOENT')return [];throw error}
 });
 return [src,set.join(', ')];
}));
function variants(src,hero=false,compact=false,preload=false){
 const sizes=hero?'(max-width: 850px) 94vw, 510px':`(max-width: 600px) ${compact?30:94}vw, (max-width: 850px) 46vw, 380px`;
 const prefix=preload?'image':'';
 const srcset=imageSets.get(src);
 return srcset?`${prefix}srcset="${srcset}" ${prefix}sizes="${sizes}"`:'';
}
function articleCard(article,category){
 const author=article.authorSlug===null?null:getAuthor(article.authorSlug);
 const summary=article.lead||article.description||'';
 const minutes=article.minutes?`${article.minutes} хв читання`:'Практичний посібник';
 const image=article.image||'';
 const alt=articleImageSeo[article.slug]?.alt||article.imageAlt||article.alt||article.headline;
 const imageTitle=articleImageSeo[article.slug]?.title||article.imageTitle||article.headline;
 return `<a class="blog-featured" href="${e(article.slug)}"><img src="${e(image)}" width="${article.imageWidth||1200}" height="${article.imageHeight||800}" alt="${e(alt)}" title="${e(imageTitle)}" ${variants(image,false,true)} loading="lazy" decoding="async"><span class="blog-featured-copy"><span class="blog-topic-number">${e(category.title)} · ${e(minutes)}</span><strong>${e(article.headline)}</strong><span>${e(summary)}</span><span class="blog-featured-author">${author?`Автор: ${e(author.name)}`:'Матеріал VDALO'}</span><span class="blog-featured-link">Читати матеріал <span aria-hidden="true">↗</span></span></span></a>`;
}

function authorCard(author){
 const expertise=author.slug==='kostiantyn-tripailo'?'Напрями: маркетинг і продажі гостинного бізнесу, QR-сценарії та оцінка результатів.':`Напрями: ${author.expertise.join(', ')}.`;
 const articleCount=allArticles.filter(article=>article.authorSlug!==null&&(article.authorSlug||'oleh-stepeniev')===author.slug).length;
 const articlesCopy=articleCount?`${articleCount} ${articleCount===1?'матеріал':articleCount<5?'матеріали':'матеріалів'} VDALO`:'Профіль автора';
 const portrait=author.blogPortrait;
 const image=portrait?`/v1${assetUrl(portrait.file)}`:author.image;
 return `<a class="blog-author-card" href="${e(author.profilePath)}"><img src="${e(image)}" width="${portrait?.width??160}" height="${portrait?.height??180}" alt="${e(portrait?.alt??author.name)}" loading="lazy" decoding="async"><span class="blog-author-copy"><span class="blog-author-role">${e(author.role)}</span><strong>${e(author.name)}</strong><span class="blog-author-focus">${e(expertise)}</span><span class="blog-author-link">${e(articlesCopy)} <span aria-hidden="true">↗</span></span></span></a>`;
}

function categorySection(category){
 const categoryArticles=category.items.map(item=>item.article);
 if(!categoryArticles.length)return '';
 const cluster=category.id==='booking-pms'?'<section class="blog-overbooking-guide"><h3>Овербукінг: від перевірки бронювання до профілактики</h3><p>Подвійне бронювання може виникнути через ручну помилку, розбіжність доступності або непридатний номер. Почніть із загального посібника, а потім оберіть інструкцію для своєї ситуації.</p><ul><li><a href="/blog/overbuking-u-goteli">Що таке овербукінг і як зменшити ризик</a></li><li><a href="/blog/shcho-robyty-pry-overbukingu">Що робити адміністратору, якщо конфлікт уже стався</a></li><li><a href="/blog/channel-manager-perevirky-pered-sezonom">20 перевірок Channel Manager перед сезоном</a></li></ul></section>':'';
 return `<section class="blog-category-section" id="${e(category.id)}"${category.id==='tourist-tax'?'':' tabindex="-1"'} aria-labelledby="${e(category.id)}-title"><div class="blog-category-heading"><div><p class="blog-eyebrow">РУБРИКА · ${categoryArticles.length} ${categoryArticles.length===1?'МАТЕРІАЛ':categoryArticles.length<5?'МАТЕРІАЛИ':'МАТЕРІАЛІВ'}</p><h2 id="${e(category.id)}-title">${e(category.title)}</h2><p>${e(category.description)}</p></div><a href="#blog-categories">До рубрик <span aria-hidden="true">↑</span></a></div><div class="blog-grid blog-articles">${categoryArticles.slice(0,3).map(article=>articleCard(article,category)).join('')}</div>${topicMore(category)}${cluster}</section>`;
}

const featuredCases=caseData.map(c=>`<a class="blog-case-card" href="/cases/${e(c.slug)}"><img class="blog-case-thumb" src="${e(c.image)}" width="1200" height="800" alt="${e(caseImageSeo[c.slug]?.alt||c.alt)}" title="${e(caseImageSeo[c.slug]?.title||c.title)}" ${variants(c.image)} loading="lazy" decoding="async"><span class="blog-case-card-body"><span class="blog-case-meta">${e(c.short)}</span><strong>${e(c.title)}</strong><span class="blog-case-lead">${e(c.lead)}</span><span class="blog-case-result"><b>${e(c.metrics[0][0])}</b><span>${e(c.metrics[0][1])}</span></span><span class="blog-case-read">Читати кейс <span aria-hidden="true">↗</span></span></span></a>`).join('');
const categoryNav=[...topics.map(category=>`<a href="#${e(category.id)}">${e(category.label)} <span>${category.items.length}</span></a>`),`<a href="#blog-cases">Кейси <span>${caseData.length}</span></a>`].join('');
const starterLinks=[
 ['Обираю PMS','/blog/yak-obraty-pms-dlya-gotelyu'],
 ['Перевіряю канали','/blog/channel-manager-perevirky-pered-sezonom'],
 ['Готую заїзд','/blog/pidhotovka-zaselennya-gostya'],
 ['Перевіряю бронювання на сайті','/blog/hotel-website-conversion']
];
const starterNav=`<nav class="prepared-shortcuts" aria-label="З чого почати">${starterLinks.map(([label,href])=>`<a href="${e(href)}">${e(label)}</a>`).join('')}</nav>`;
const content=`<main id="main" class="blog-page"><section class="blog-hero"><div class="blog-wrap blog-hero-grid"><div class="blog-hero-copy"><p class="blog-eyebrow">БЛОГ VDALO</p><h1>Практика для сфери гостинності</h1><p class="blog-lead">Як обрати PMS, приймати прямі бронювання й підготувати номер до заїзду. Інструкції та приклади для власників готелів і команд рецепції.</p></div>${searchForm()}<figure class="blog-hero-visual"><img src="/assets/hotel-management-blog.webp" width="1536" height="1024" alt="Робочий стіл у готелі з нотатником і ключ-карткою для матеріалів про керування готелем" title="Матеріали про керування готелем і готельні системи" fetchpriority="high" loading="lazy" ${variants('/assets/hotel-management-blog.webp',true)}></figure></div></section><section class="blog-topics blog-published" id="blog-categories" tabindex="-1"><div class="blog-wrap"><div class="blog-section-heading"><p class="blog-eyebrow">${allArticles.length} ПРАКТИЧНИХ МАТЕРІАЛІВ</p><h2>Оберіть тему</h2><p>Відкрийте коротку добірку або перегляньте всі статті рубрики.</p></div>${starterNav}<nav class="blog-category-nav" aria-label="Рубрики блогу">${categoryNav}</nav>${topics.map(categorySection).join('')}</div></section><section class="blog-authors" id="blog-authors"><div class="blog-wrap"><div class="blog-authors-heading"><div><p class="blog-eyebrow">АВТОРИ VDALO</p><h2>Хто готує матеріали</h2><p>Досвід, практичні напрями та всі статті кожного автора зібрані в окремому профілі.</p></div><a href="/authors">Усі автори <span aria-hidden="true">↗</span></a></div><div class="blog-authors-grid">${authors.map(authorCard).join('')}</div>${renderEditorialColumns('blog-editorial-columns')}</div></section><section class="blog-case" id="blog-cases" tabindex="-1"><div class="blog-wrap"><p class="blog-eyebrow">КЕЙСИ VDALO · ${caseData.length} ІСТОРІЙ</p><h2>Як готелі змінюють щоденну роботу</h2><p class="blog-case-intro">Практичні історії з умовами, процесом і результатами конкретного об’єкта. Кожен кейс пояснює, що можна перевірити у схожій ситуації.</p><div class="blog-case-grid">${featuredCases}</div><a class="blog-cta blog-cta-light" href="/cases">Переглянути всі кейси <span aria-hidden="true">↗</span></a></div></section><section class="blog-editorial"><div class="blog-wrap"><h2>Як ми готуємо матеріали</h2><p>Пояснюємо терміни на прикладах готельної роботи, відокремлюємо підтверджені можливості продукту від сценаріїв, що залежать від налаштувань, а правову інформацію звіряємо з офіційними джерелами. Згенеровані обкладинки позначаємо як ілюстрації.</p><p>Скористайтеся <a href="/tools/">інструментами для готельєрів</a> або відкрийте <a href="/authors">каталог авторів VDALO</a>.</p></div></section></main>`;

const localAnchorIds=new Set(['main','blog-categories','blog-cases','blog-authors',...categories.map(category=>category.id)]);

// Render the query as a slot in text, the search control and URLSearchParams.
// Real input is encoded for each context only after the shared HTML transforms.
const searchSlot='{vdalo-search}';
function fillSearch(layout,q){
 const text=e(q);
 const encoded=new URLSearchParams({q}).toString().slice('q='.length);
 return layout.replace(/\{vdalo-search\}|%7Bvdalo-search%7D/g,slot=>slot===searchSlot?text:encoded);
}
export function prepareBlogPage({origin='',query=new URLSearchParams()}={}) {
  const q=searchTerm(query);
  const state=lookup(topics,query,q);
  if(!state)return null;
  let html=renderPage({origin,full:false});
  html=html.replace(/<title>[\s\S]*?<\/title>/, '<title>Блог для готелів: статті, кейси й інструкції | VDALO</title>');
  html=html.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Статті, кейси й інструкції для готельєрів: PMS, бронювання, QR-коди, досвід гостей, туристичний збір і автоматизація.">');
  html=html.replace(/<meta name="robots" content="[^"]*">/, '<meta name="robots" content="index,follow">');
  html=html.replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="Блог для готелів: статті, кейси й інструкції | VDALO">');
  html=html.replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="Практичні матеріали про готельні системи, бронювання, досвід гостей і роботу команди.">');
  html=html.replace(/<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="https://www.vdalo.tech/blog">');
  html=html.replace(/<meta property="og:url" content="[^"]*">/, '<meta property="og:url" content="https://www.vdalo.tech/blog">');
  html=html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '<script type="application/ld+json">{"@context":"https://schema.org","@type":"CollectionPage","name":"Блог VDALO про готельний бізнес","url":"https://www.vdalo.tech/blog","inLanguage":"uk"}</script>');
  html=html.replace('</head>', `${state.home?`<link rel="preload" as="image" media="(min-width: 768px)" ${variants('/assets/hotel-management-blog.webp',true,false,true)}>`:''}<link rel="stylesheet" href="/blog.css?v=${assetVersion('blog.css')}">${state.home?editorialColumnStyles:''}<script src="/v1/assets/blog-return.js?v=${assetVersion('assets/blog-return.js')}" defer></script></head>`);
  if(!state.home){
   const {name,description,canonical}=state;
   // The schema reader needs the URL from the topic registry and URLSearchParams.
   // Encode its attribute separately when serializing the final HTML below.
   html=html.replace(/<title>.*?<\/title>/,()=>`<title>${e(name)}</title>`)
    .replace(/<link rel="canonical" href="[^"]*">/,()=>`<link rel="canonical" href="${canonical}">`)
    .replace(/<meta (name|property)="(description|robots|og:title|og:url|og:description|twitter:title|twitter:description)" content="[^"]*">/g,(_,attr,key)=>{
     const value=key==='robots'?(q?'noindex,follow':'index,follow'):key==='og:url'?canonical:key.endsWith('title')?name:description;
     return `<meta ${attr}="${key}" content="${e(value)}">`;
    })
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,()=>q?'':`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'CollectionPage',url:canonical,name})}</script>`);
  }
  const listing=state.home?content:resultContent({...state,q:q?searchSlot:''},articleCard,topics);
  html=html.replace(/<main id="main">[\s\S]*?<\/main>/,()=>listing);
  html=html.replace(/href="#/g,'href="/#');
  html=html.replace(/href="\/#([^"]+)"/g,(link,id)=>localAnchorIds.has(id)?`href="#${id}"`:link);
  const finish=state.home ? null : layout=>{
   const {canonical}=state;
   const rendered=layout.replace(`<link rel="canonical" href="${canonical}">`,
    ()=>`<link rel="canonical" href="${e(canonical)}">`);
   return q?fillSearch(rendered,q):rendered;
  };
  return {html,finish};
}

export function renderBlogPage(options) {
 const page=prepareBlogPage(options);
 return page?.finish ? page.finish(page.html) : page?.html??null;
}
