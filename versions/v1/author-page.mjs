import {renderPage,escape} from './render.mjs';
import {pmsArticle} from './article-pms.mjs';
import {pmsChoiceArticle} from './article-pms-choice.mjs';
import {editorialArticles} from './article-library.mjs';
import {secondPassArticles} from './article-second-pass.mjs';
import {bookingGuides} from './overbooking-articles.mjs';
import {authors} from './authors.mjs';
import {assetVersion} from './assets.mjs';
import {editorialColumns,editorialGuides} from './editorial-columns.mjs';
import {renderPageContext} from './page-context.mjs';
import {articleGuides} from './article-guides.mjs';
import {pageDesignStyles} from './page-design.mjs';

const origin='https://www.vdalo.tech';
const profilePath='/authors/oleh-stepeniev';
const profileUrl=`${origin}${profilePath}`;
const imagePath='/v1/assets/oleg-stepeniev-profile.jpg';
const e=escape;

const articles=[pmsArticle,pmsChoiceArticle,...editorialArticles,...secondPassArticles,...bookingGuides];

function profileSchema(){
 return JSON.stringify({'@context':'https://schema.org','@graph':[
  {'@type':'Person','@id':`${profileUrl}#person`,'name':'Олег Степенєв','url':profileUrl,'image':`${origin}${imagePath}`,'description':'Підприємець із досвідом понад 20 років у нерухомості, меблевому виробництві, розробці програмного забезпечення та криптографії. Останні сім років працює з модульними будинками й готельною нерухомістю; має магістерську освіту у сфері будівництва та виробництва будівельних матеріалів.','knowsAbout':['готельна нерухомість','модульні будинки','нерухомість','меблеве виробництво','розробка програмного забезпечення','криптографія'],'hasCredential':{'@type':'EducationalOccupationalCredential','name':'Магістерська освіта у сфері будівництва та виробництва будівельних матеріалів'},'sameAs':['https://www.linkedin.com/in/olegalisio/']},
  {'@type':'ProfilePage','@id':profileUrl,'url':profileUrl,'name':'Олег Степенєв - автор матеріалів VDALO','mainEntity':{'@id':`${profileUrl}#person`},'inLanguage':'uk'},
  {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Головна','item':origin},{'@type':'ListItem','position':2,'name':'Блог','item':`${origin}/blog`},{'@type':'ListItem','position':3,'name':'Автори','item':`${origin}/authors`},{'@type':'ListItem','position':4,'name':'Олег Степенєв','item':profileUrl}]}
 ]}).replace(/</g,'\\u003c');
}

function articleCard(article){
 const title=article.headline;
 const description=article.description||article.lead;
 const image=article.image.startsWith('http')?article.image:`/v1${article.image}`;
 const alt=article.alt||article.imageAlt||title;
 const minutes=article.minutes?`${article.minutes} хв читання`:'Практичний посібник';
 return `<a class="author-article-card" href="${e(article.slug)}"><img src="${e(image)}" width="480" height="300" loading="lazy" alt="${e(alt)}"><span class="author-article-topic">${e(article.tag||'ПОСІБНИК')} · ${e(minutes)}</span><strong>${e(title)}</strong><span class="author-article-description">${e(description)}</span><span class="author-article-action">Читати статтю <span aria-hidden="true">↗</span></span></a>`;
}

function authorReadingLinks(links,label='З чого почати'){
 return `<nav class="author-reading-links" aria-label="${e(label)}">${links.map(([href,copy])=>`<a href="${e(href)}">${e(copy)} <span aria-hidden="true">${href.startsWith('#')?'↓':'↗'}</span></a>`).join('')}</nav>`;
}

export function renderAuthorPage(){
 const canonical=profileUrl;
 const cards=articles.filter(article=>(article.authorSlug||'oleh-stepeniev')==='oleh-stepeniev').map(articleCard).join('');
 let html=renderPage({origin,full:false});
 html=html.replace(/<title>[\s\S]*?<\/title>/,`<title>Олег Степенєв - автор матеріалів VDALO про готелі</title>`)
  .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="Олег Степенєв має понад 20 років підприємницького досвіду й останні сім років працює з модульними будинками та готельною нерухомістю.">`)
  .replace(/<meta name="robots" content="[^"]*">/,'<meta name="robots" content="index,follow">')
  .replace(/<meta property="og:type" content="[^"]*">/,'<meta property="og:type" content="profile">')
  .replace(/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="Олег Степенєв - автор матеріалів VDALO">`)
  .replace(/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="Підприємець із 20+ роками досвіду в нерухомості, виробництві й програмному забезпеченні. Практичні матеріали про готельні процеси.">`)
  .replace(/<meta property="og:url" content="[^"]*">/,`<meta property="og:url" content="${canonical}">`)
  .replace(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${canonical}">`)
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,`<script type="application/ld+json">${profileSchema()}</script>`)
  .replace('</head>',`<meta property="og:image" content="${origin}${imagePath}"><meta property="og:image:alt" content="Олег Степенєв, автор матеріалів VDALO"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Олег Степенєв - автор матеріалів VDALO"><meta name="twitter:description" content="Практичні матеріали VDALO про керування готелем, бронювання та роботу команди."><meta name="twitter:image" content="${origin}${imagePath}"><link rel="stylesheet" href="/author-page.css"></head>`)
  .replace(/<main id="main">[\s\S]*?<\/main>/,`<main id="main" class="author-page"><div class="author-page-wrap"><nav class="author-breadcrumbs" aria-label="Навігаційний ланцюжок"><a href="/">Головна</a><span aria-hidden="true">/</span><a href="/blog">Блог</a><span aria-hidden="true">/</span><a href="/authors">Автори</a><span aria-hidden="true">/</span><span aria-current="page">Олег Степенєв</span></nav><section class="author-profile"><div class="author-profile-copy"><p class="author-eyebrow">АВТОР МАТЕРІАЛІВ VDALO</p><h1>Олег Степенєв</h1><p class="author-profile-lead">Підприємець із досвідом понад 20 років у нерухомості, меблевому виробництві, розробці програмного забезпечення та криптографії.</p><p>Останні сім років працює з виробництвом модульних будинків і готельною нерухомістю. Під управлінням керуючої компанії в Чехії є кемпінг, глемпінг і резорти. Має магістерську освіту у сфері будівництва та виробництва будівельних матеріалів.</p><p>У матеріалах VDALO розбирає практичні сценарії роботи готелю й позначає умови та межі кожного рішення.</p><div class="author-profile-links"><a href="https://www.linkedin.com/in/olegalisio/" target="_blank" rel="noopener noreferrer">Профіль у LinkedIn ↗</a><a href="/about">Про Олега та історію VDALO ↗</a><a href="/authors">Усі автори VDALO ↗</a></div></div><figure class="author-profile-photo"><img src="${imagePath}" width="800" height="1000" alt="Олег Степенєв, автор матеріалів VDALO" fetchpriority="high"></figure></section><section class="author-articles"><div class="author-articles-heading"><p class="author-eyebrow">БІБЛІОТЕКА МАТЕРІАЛІВ</p><h2>Статті Олега Степенєва</h2><p>Почніть зі сценарію для рецепції, контролю готовності номера або кейсу, якщо хочете побачити роботу на прикладі об’єкта.</p></div>${authorReadingLinks([['/blog/night-front-desk','Налаштувати нічну рецепцію'],['/blog/status-gotovnosti-nomera-housekeeping','Узгодити готовність номера'],['/cases/hotel-data-migration','Кейс зміни PMS']])}<div class="author-articles-grid">${cards}</div></section></div></main>`)
  .replace(/<footer[\s\S]*?<\/footer>/,footer=>footer.replace(/href="#([^\"]+)"/g,'href="/#$1"'));
 return html;
}

function authorJsonLd(author){
 const url=`${origin}${author.profilePath}`,personId=`${url}#person`;
 return JSON.stringify({'@context':'https://schema.org','@graph':[
  {'@type':'Person','@id':personId,'name':author.name,'url':url,'image':`${origin}${author.image}`,'jobTitle':author.role,'worksFor':{'@type':'Organization','name':'Міністерство з Продажів','url':'https://ministrysale.com'},'affiliation':{'@type':'Organization','name':'VDALO','url':origin},'description':'Експерт із продажів та маркетингу VDALO та співзасновник і директор з маркетингу Міністерства з Продажів. У маркетингу та бізнес-розвитку з 2012 року. Працює з маркетингом, контентом, SEO, GEO та AI у продажах.','knowsAbout':author.expertise,'sameAs':['https://ministrysale.com/kostiantyn-tripailo','https://t.me/tripailo']},
  {'@type':'ProfilePage','@id':url,'url':url,'name':`${author.name} - автор матеріалів VDALO`,'mainEntity':{'@id':personId},'inLanguage':'uk'},
  {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Головна','item':origin},{'@type':'ListItem','position':2,'name':'Блог','item':`${origin}/blog`},{'@type':'ListItem','position':3,'name':'Автори','item':`${origin}/authors`},{'@type':'ListItem','position':4,'name':author.name,'item':url}]}
 ]}).replace(/</g,'\\u003c');
}

function updateAuthorMetadata(html,{title,description,canonical,image,ogType='profile',robots='index,follow',schema}){
 return html.replace(/<title>[\s\S]*?<\/title>/,`<title>${e(title)}</title>`)
  .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${e(description)}">`)
  .replace(/<meta name="robots" content="[^"]*">/,`<meta name="robots" content="${robots}">`)
  .replace(/<meta property="og:type" content="[^"]*">/,`<meta property="og:type" content="${ogType}">`)
  .replace(/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${e(title)}">`)
  .replace(/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${e(description)}">`)
  .replace(/<meta property="og:url" content="[^"]*">/,`<meta property="og:url" content="${canonical}">`)
  .replace(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${canonical}">`)
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,`<script type="application/ld+json">${schema}</script>`)
  .replace('</head>',`<meta property="og:image" content="${image}"><meta property="og:image:alt" content="${e(title)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(title)}"><meta name="twitter:description" content="${e(description)}"><meta name="twitter:image" content="${image}">${editorialColumnStyles}</head>`);
}

export function renderKostiantynAuthorPage(){
 const author=authors.find(item=>item.slug==='kostiantyn-tripailo'),url=`${origin}${author.profilePath}`;
 const cards=articles.filter(article=>article.authorSlug===author.slug).map(articleCard).join('');
 let html=renderPage({origin,full:false});
 html=updateAuthorMetadata(html,{
  title:'Костянтин Тріпайло: маркетинг і продажі | VDALO',
  description:'Костянтин Тріпайло, експерт із продажів та маркетингу VDALO та співзасновник і CMO Міністерства з Продажів. Автор статей про QR-маркетинг, продажі та гостинний бізнес.',
  canonical:url,image:`${origin}${author.image}`,robots:'index,follow',schema:authorJsonLd(author),
 });
 return html.replace(/<main id="main">[\s\S]*?<\/main>/,`<main id="main" class="author-page"><div class="author-page-wrap"><nav class="author-breadcrumbs" aria-label="Навігаційний ланцюжок"><a href="/">Головна</a><span aria-hidden="true">/</span><a href="/blog">Блог</a><span aria-hidden="true">/</span><a href="/authors">Автори</a><span aria-hidden="true">/</span><span aria-current="page">${e(author.name)}</span></nav><section class="author-profile"><div class="author-profile-copy"><p class="author-eyebrow">ПРОФІЛЬ АВТОРА VDALO</p><h1>${e(author.name)}</h1><p class="author-profile-lead">Експерт із продажів та маркетингу VDALO та співзасновник і директор з маркетингу «Міністерства з Продажів». У маркетингу та бізнес-розвитку з 2012 року.</p><p>Працює з B2B-маркетингом, лідогенерацією, контентом, SEO та GEO. Також спеціалізується на використанні AI у продажах: від кваліфікації звернень до контролю якості комунікації.</p><p>У VDALO готує матеріали про маркетинг і продажі гостинного бізнесу: використання QR-кодів у ресторані, шлях гостя від пропозиції до заявки та вимірювання результатів.</p><div class="author-profile-links"><a href="https://ministrysale.com/kostiantyn-tripailo" target="_blank" rel="noopener noreferrer">Профіль у Міністерстві з Продажів ↗</a><a href="https://t.me/tripailo" target="_blank" rel="noopener noreferrer">Telegram-канал ↗</a><a href="/authors">Усі автори VDALO ↗</a></div></div><figure class="author-profile-photo"><img src="${author.image}" width="1000" height="1500" alt="Костянтин Тріпайло, співзасновник і директор з маркетингу Міністерства з Продажів" fetchpriority="high"></figure></section><section class="author-articles"><div class="author-articles-heading"><p class="author-eyebrow">БІБЛІОТЕКА МАТЕРІАЛІВ</p><h2>Матеріали Костянтина Тріпайла</h2><p>Оберіть, що хочете виміряти: видимість пропозиції, шлях від сайту до заявки чи внесок каналу.</p></div>${authorReadingLinks([['/blog/qr-kody-dlya-restoranu','QR для меню й замовлень'],['/blog/hotel-website-conversion','Конверсія сайту готелю'],['/blog/hotel-channel-mix','Внесок каналів продажу']])}${cards?`<div class="author-articles-grid">${cards}</div>`:`<p class="author-empty-state">Поки що опублікованих матеріалів немає. Перейдіть до <a href="/blog">усіх статей і кейсів VDALO</a>, щоб обрати іншу тему.</p>`}</section></div></main>`)
  .replace(/<footer[\s\S]*?<\/footer>/,footer=>footer.replace(/href="#([^\"]+)"/g,'href="/#$1"'));
}

export const editorialColumnStyles=`<link rel="stylesheet" href="/author-page.css?v=${assetVersion('author-page.css')}">`;

export function renderEditorialColumns(id='editorial-columns'){
 const cards=editorialColumns.map(column=>`<a class="editorial-column-card" href="${e(column.profilePath)}"><img src="${e(column.image)}" width="72" height="72" loading="lazy" alt=""><span><strong>${e(column.title)}</strong><span>${e(column.name)} · ${e(column.role.toLocaleLowerCase('uk'))}</span></span><span aria-hidden="true">↗</span></a>`).join('');
 return `<section class="editorial-columns" id="${e(id)}" tabindex="-1" aria-labelledby="${e(id)}-title"><h2 id="${e(id)}-title">Ведучі редакційних рубрик</h2><p>Це вигадані персонажі VDALO. Вони показують, як готельні команди працюють у навчальних ситуаціях. Статті готує редакція VDALO.</p><div class="editorial-column-grid">${cards}</div></section>`;
}

export function renderEditorialColumnPage(column){
 const canonical=origin+column.profilePath;
 const guide=editorialGuides.find(article=>article.slug===column.articlePath);
 const related=articleGuides.get(column.articlePath);
 const title=`${column.title} – ${column.name} | VDALO`;
 const schema=JSON.stringify({'@context':'https://schema.org','@type':'WebPage',name:title,description:column.description,url:canonical,inLanguage:'uk'});
 const base=renderPage({origin,full:false}).replace(/<meta property="og:image(?::(?:width|height))?"[^>]*>/g,'');
 const html=updateAuthorMetadata(base,{title,description:column.description,canonical,image:origin+column.image,ogType:'website',schema})
  .replace('</head>',`${pageDesignStyles}</head>`);
 const profile=`<main id="main" class="author-page"><div class="author-page-wrap">
  <nav class="author-breadcrumbs" aria-label="Навігаційний ланцюжок"><a href="/">Головна</a><span aria-hidden="true">/</span><a href="/blog">Блог</a><span aria-hidden="true">/</span><a href="/authors#editorial-columns">Редакційні рубрики</a><span aria-hidden="true">/</span><span aria-current="page">${e(column.title)}</span></nav>
  <section class="author-profile editorial-column-profile">
   <header class="editorial-column-heading"><p class="author-eyebrow">РЕДАКЦІЙНА РУБРИКА</p><h1>${e(column.title)}</h1><p class="author-profile-lead">${e(column.name)} · ${e(column.role.toLocaleLowerCase('uk'))}</p><div class="editorial-column-actions"><a class="button editorial-column-cta" href="${e(column.articlePath)}">Читати статтю рубрики <span aria-hidden="true">↗</span></a></div></header>
   <figure class="author-profile-photo"><img src="${e(column.image)}" width="320" height="320" alt="Ілюстрація персонажа рубрики «${e(column.title)}»" fetchpriority="high"></figure>
   <div class="author-profile-copy"><p class="editorial-column-disclosure">Вигаданий редакційний персонаж. Навчальні приклади й матеріали рубрики готує <a href="/authors">редакція VDALO</a>.</p><p>${e(column.bio)}</p><div class="editorial-column-actions"><a class="editorial-column-example" href="#reading-next">До робочого прикладу <span aria-hidden="true">↓</span></a></div></div>
  </section>
  <section class="author-articles"><div class="author-articles-heading"><h2>Матеріали рубрики</h2><p>${e(column.description)}</p></div><div class="author-articles-grid">${articleCard(guide)}</div></section>
  ${related?authorReadingLinks([[related[2],related[3]]],'Практичне продовження'):''}
  ${renderPageContext(column.profilePath)}
 </div></main>`;
 return html.replace(/<main id="main">[\s\S]*?<\/main>/,()=>profile)
  .replace(/<footer[\s\S]*?<\/footer>/,footer=>footer.replace(/href="#([^"]+)"/g,'href="/#$1"'));
}

export function renderAuthorsDirectory(){
 const canonical=`${origin}/authors`,cards=authors.map(author=>{const hasPublishedArticles=articles.some(article=>(article.authorSlug||'oleh-stepeniev')===author.slug);const action=hasPublishedArticles?'Статті й профіль':'Переглянути профіль';return `<a class="authors-directory-card" href="${author.profilePath}"><img src="${author.image}" width="120" height="120" loading="lazy" alt="${e(author.name)}"><span><strong>${e(author.name)}</strong><small>${e(author.role)}</small><span class="authors-directory-topics">${author.expertise.map(e).join(' · ')}</span><b>${action} <span aria-hidden="true">↗</span></b></span></a>`}).join('');
 let html=renderPage({origin,full:false});
 html=updateAuthorMetadata(html,{
  title:'Автори VDALO: досвід і статті для готельного бізнесу',
  description:'Знайомтеся з авторами VDALO, переглядайте їхній досвід, напрями експертизи та статті для власників і команд готелів.',
  canonical,image:`${origin}/v1/assets/vdalo-canonical-496.png`,ogType:'website',
  schema:JSON.stringify({'@context':'https://schema.org','@type':'CollectionPage','name':'Автори VDALO','url':canonical,'inLanguage':'uk','mainEntity':{'@type':'ItemList','itemListElement':authors.map((author,index)=>({'@type':'ListItem','position':index+1,'item':{'@type':'Person','name':author.name,'url':`${origin}${author.profilePath}`}}))}}).replace(/</g,'\\u003c'),
 });
 return html.replace(/<main id="main">[\s\S]*?<\/main>/,`<main id="main" class="author-page"><div class="author-page-wrap"><nav class="author-breadcrumbs" aria-label="Навігаційний ланцюжок"><a href="/">Головна</a><span aria-hidden="true">/</span><a href="/blog">Блог</a><span aria-hidden="true">/</span><span aria-current="page">Автори</span></nav><section class="authors-directory-intro"><p class="author-eyebrow">АВТОРИ VDALO</p><h1>Автори VDALO</h1><p>Знайдіть матеріали за робочою задачею. Окремо зібрано авторські статті про операції й продажі та навчальні редакційні рубрики.</p>${authorReadingLinks([['#authors-list','Профілі авторів'],['#editorial-columns','Редакційні рубрики']],'Розділи каталогу авторів')}</section><section class="authors-directory-list" id="authors-list" tabindex="-1" aria-label="Автори VDALO">${cards}</section>${renderEditorialColumns()}<section class="authors-editorial-note" aria-labelledby="authors-editorial-title"><p class="author-eyebrow">РЕДАКЦІЙНИЙ ПІДХІД</p><h2 id="authors-editorial-title">Хто і про що пише у VDALO</h2><p class="authors-editorial-lead">Матеріали для готельного бізнесу поєднують досвід авторів із практичними сценаріями роботи об’єктів розміщення.</p><div class="authors-editorial-grid"><article><h3>Олег Степенєв</h3><p>Публікує практичні матеріали про роботу готелю, бронювання, PMS, комунікацію з гостями, автоматизацію процесів і туристичний збір.</p><a href="/authors/oleh-stepeniev">Переглянути статті та профіль <span aria-hidden="true">↗</span></a></article><article><h3>Костянтин Тріпайло</h3><p>Експерт із продажів та маркетингу VDALO. Пише про маркетинг і продажі гостинного бізнесу, QR-сценарії ресторану та вимірювання шляху гостя від переходу до замовлення.</p><a href="/authors/kostiantyn-tripailo">Переглянути профіль автора <span aria-hidden="true">↗</span></a></article></div><p class="authors-editorial-principles">У статтях вказуємо автора й дати публікації та оновлення. У кейсах окремо описуємо контекст, джерело результатів і межі висновків. Авторські дані не подаємо як незалежно підтверджене дослідження; навчальні приклади позначаємо окремо. Податкові відомості звіряємо з офіційними актами та роз’ясненнями, вказуємо дату перевірки. Редакційне оновлення статті не означає нову дату чинності закону. Про помилку можна <a href="/contact">повідомити команді</a>, додавши сторінку та першоджерело. <a href="/blog">Переглянути статті та кейси VDALO</a>.</p></section></div></main>`).replace(/<footer[\s\S]*?<\/footer>/,footer=>footer.replace(/href="#([^\"]+)"/g,'href="/#$1"'));
}
