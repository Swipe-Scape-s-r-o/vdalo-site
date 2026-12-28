import {pmsLaunchGuides} from './pms-launch-guides.mjs';
import {preopeningGuides} from './preopening-guides.mjs';
import {occupancyGuides} from './occupancy-guides.mjs';
import {readFileSync} from 'node:fs';
import {renderPage,escape as e} from './render.mjs';
import {renderArticleMarkdown} from './article-markdown.mjs';
import {readerByline,readerContents,readerMobileContents,readerAuthorCard,readingStyles} from './editorial-layout.mjs';
import {getAuthor} from './authors.mjs';
import {frontDeskGuides} from './front-desk-guides.mjs';
import {pageDesignStyles, pageMark} from './page-design.mjs';
import {pageContexts,renderPageContext} from './page-context.mjs';
import {editorialGuides} from './editorial-columns.mjs';
import {seoPackageArticles} from './seo-package-articles.mjs';
import {reserveLogGuide} from './reserve-log-guide.mjs';
import {wefGuides} from './wef-guides.mjs';
import {assetVersion} from './assets.mjs';
import {bookingUaGuides} from './booking-ua-guides.mjs';
import {siteBookingGuides} from './site-booking-guides.mjs';

const origin='https://www.vdalo.tech';
const bookingStyles='<link rel="stylesheet" href="/v1/booking-ua.css?v='+assetVersion('booking-ua.css')+'">';
const publicationDateFormat=new Intl.DateTimeFormat('uk-UA',{dateStyle:'long',timeZone:'UTC'});
const coverImages={
 'overbuking-u-goteli':['blog-overbooking-hotel-vdalo.webp','Орися звіряє паперовий запис із даними на ноутбуці.'],
 'yak-pidkliuchyty-booking-com-do-pms':['blog-booking-pms-connection-vdalo.webp','Дарина й Орися звіряють джерело запису в списку бронювань VDALO PMS.'],
 'channel-manager-perevirky-pered-sezonom':['blog-channel-manager-season-check-vdalo.webp','Дарина й Орися звіряють дати в календарі VDALO PMS перед сезоном.'],
 'pms-booking-rizna-dostupnist':['blog-pms-booking-availability-vdalo.webp','Орися звіряє доступність номерів у календарі й списку бронювань VDALO PMS.'],
 'overbuking-booking-com':['blog-booking-overbooking-guest-vdalo.webp','Орися розмовляє з гостем Данилом про бронювання біля стійки.'],
 'shcho-robyty-pry-overbukingu':['blog-overbooking-response-vdalo.webp','Данило обговорює з Орисею варіанти заселення після накладки в бронюванні.'],
 'mapping-nomeriv-i-taryfiv':['blog-room-rate-mapping-vdalo.webp','Дарина звіряє тарифи на аркушах і в календарі за ноутбуком.'],
 'booking-auto-replenishment-skasuvannya':['blog-booking-cancellation-availability-vdalo.webp','Орися звіряє запис у списку бронювань VDALO PMS.'],
 'stop-sell-remont-nomera':['room-repair-petro-orysia.webp','Петро перевіряє ручку дверей готельного номера, поки Орися звіряє заявку.',1536,1024],
 'bronyuvannya-telefonom-mesendzherakh':['phone-booking-orysia.webp','Адміністраторка Орися приймає бронювання телефоном і робить запис у блокноті.',1536,1024],
 'vartist-overbukingu-gotelyu':['blog-hotel-overbooking-cost-vdalo.webp','Соломія звіряє документи й витрати за робочим столом.'],
 'yak-unyknuty-overbukingu-bez-channel-manager':['manual-calendar-orysia.webp','Орися звіряє паперовий запис про бронювання з даними на комп’ютері.',1536,1024],
};
const bookingNextActions = {
 'overbuking-u-goteli': ['/hotel-channel-manager#sales-channel-catalog','Знайти канал бронювання','Почніть із каналу, на якому найчастіше звіряєте доступність. У каталозі знайдіть майданчик і подивіться, що варто перевірити.'],
 'yak-pidkliuchyty-booking-com-do-pms': ['/integrations/booking-com','Переглянути сценарій підключення','Звірте один тип номера, тариф і контрольне бронювання перед запуском Booking.com.'],
 'channel-manager-perevirky-pered-sezonom': ['/hotel-channel-manager#sales-channel-catalog','Відкрити каталог перед сезоном','Виберіть перший канал і підготуйте одну категорію для звірки цін, обмежень і доступності.'],
 'pms-booking-rizna-dostupnist': ['/integrations/booking-com','Звірити сценарій Booking.com','Візьміть одну дату й категорію, де є різниця. Перевірте зіставлення тарифів та останню зміну доступності.'],
 'overbuking-booking-com': ['/blog/shcho-robyty-pry-overbukingu','Відкрити порядок дій рецепції','Збережіть послідовність дій, щоб передати ситуацію відповідальному працівнику.'],
 'shcho-robyty-pry-overbukingu': ['/tools/front-desk-shift-handover/','Підготувати запис для наступної зміни','Зафіксуйте, хто звіряє бронювання, хто відповідає гостю і коли перевірити результат.'],
 'mapping-nomeriv-i-taryfiv': ['/integrations/booking-com','Перевірити зіставлення Booking.com','Почніть із пари «категорія і тариф» та звірте її на контрольному бронюванні.'],
 'booking-auto-replenishment-skasuvannya': ['/blog/pms-booking-rizna-dostupnist','Перевірити різницю в доступності','Якщо номер відкрився після скасування, порівняйте стан тієї самої дати в календарі й Booking.com.'],
 'stop-sell-remont-nomera': ['/tools/hotel-maintenance-log/','Відкрити журнал ремонтів','Зафіксуйте номер, період і відповідального за повторну перевірку продажу.'],
 'bronyuvannya-telefonom-mesendzherakh': ['/hotel-booking-calendar#pms','Спробувати навчальний календар','Перевірте вільні дати, увімкніть фільтр «Прямі» й відкрийте запис, який отримає наступна зміна.'],
 'vartist-overbukingu-gotelyu': ['/tools/hotel-cancellation-cost-calculator/','Оцінити вплив скасування','Порівняйте вартість і чистий внесок від бронювання. Витрати на переселення та компенсацію звірте окремо.'],
 'yak-unyknuty-overbukingu-bez-channel-manager': ['/hotel-booking-calendar#pms','Перевірити роботу спільного календаря','Почніть із одного тижня та звірте, як команда бачить прямі записи й зайняті дати.']
};

const definitions=[
 ['00_pillar_overbooking_article.md','overbuking-u-goteli','Овербукінг у готелі: що це і як уникнути | VDALO','Що таке овербукінг у готелі, чому виникають подвійні бронювання та як зменшити ризик. Причини, алгоритм дій для рецепції, чекліст і поради щодо PMS.'],
 ['01_booking_pms_connection_article.md','yak-pidkliuchyty-booking-com-do-pms','Як підключити Booking.com до PMS: інструкція | VDALO','Як підключити Booking.com до PMS: підготовка, зіставлення категорій і тарифів, перевірка бронювань, скасувань та помилок.'],
 ['02_preseason_channel_manager_article.md','channel-manager-perevirky-pered-sezonom','Channel Manager перед сезоном: 20 перевірок | VDALO','20 перевірок Channel Manager перед сезоном: доступність, тарифи, бронювання, скасування, помилки обміну та дії команди при збої.'],
 ['03_pms_booking_availability_article.md','pms-booking-rizna-dostupnist','PMS і Booking.com: різна доступність | VDALO','Чому PMS і Booking.com показують різну доступність: перевірка бронювань, обмежень, mapping, журналу обміну та каналу.'],
 ['04_booking_overbooking_article.md','overbuking-booking-com','Овербукінг Booking.com: що робити готелю | VDALO',"Овербукінг Booking.com: як перевірити бронювання, зв'язатися з підтримкою, погодити переселення гостя та з'ясувати причину."],
 ['05_overbooking_response_article.md','shcho-robyty-pry-overbukingu','Що робити при овербукінгу: 7 кроків готелю | VDALO','Що робити адміністратору при овербукінгу: перевірка бронювань, альтернативне розміщення, повідомлення гостю та чекліст.'],
 ['06_room_rate_mapping_article.md','mapping-nomeriv-i-taryfiv','Mapping номерів і тарифів: перевірка | VDALO','Як перевірити mapping номерів і тарифів між PMS, Channel Manager і Booking.com: приклади помилок, карта зіставлення та тести.'],
 ['07_booking_auto_replenishment_article.md','booking-auto-replenishment-skasuvannya','Booking.com відкрив номер після скасування | VDALO','Чому Booking.com може знову відкрити номер після скасування: auto-replenishment, налаштування, діагностика й перевірка каналів.'],
 ['08_stop_sell_remont_article.md','stop-sell-remont-nomera','Stop-sell і ремонт номера: як закрити продаж | VDALO','Як закрити номер на ремонт: блокування, stop-sell, доступність за датами, перевірка каналів і повернення номера в продаж.'],
 ['09_phone_messenger_article.md','bronyuvannya-telefonom-mesendzherakh','Бронювання в готелі: телефон і месенджери | VDALO','Як готелю приймати бронювання телефоном і в месенджерах: статуси, утримання номера, оплата, підтвердження та передача зміни.'],
 ['11_overbooking_cost_article.md','vartist-overbukingu-gotelyu','Вартість овербукінгу готелю: формула та витрати | VDALO','Як розрахувати вартість овербукінгу готелю: формула, три приклади, шаблон калькулятора та пояснення повернень і компенсацій.'],
 ['12_manual_overbooking_article.md','yak-unyknuty-overbukingu-bez-channel-manager','Як уникнути овербукінгу без Channel Manager | VDALO','Як невеликому готелю вести бронювання без Channel Manager: єдиний календар, контроль доступності, ручна звірка каналів і чекліст для зміни.'],
];

export const overbookingArticles=definitions.map(([filename,slug,title,description])=>{
 const [coverFile,imageAlt,imageWidth=1672,imageHeight=941]=coverImages[slug];
 const image=`/assets/${coverFile}`;
 const markdown=readFileSync(new URL(`./content/overbooking/${filename}`,import.meta.url),'utf8').replace(/^\uFEFF/,'').replace(/\r/g,'');
 const h1=/^#\s+(.+)$/m.exec(markdown);
 if(!h1)throw new Error(`Missing H1: ${filename}`);
 const body=markdown.slice(h1.index+h1[0].length).trim();
 const minutes=Math.max(1,Math.ceil(body.replace(/[#*_\[\]()|]/g,' ').split(/\s+/u).length/200));
 const authorSlug=slug==='bronyuvannya-telefonom-mesendzherakh'?'kostiantyn-tripailo':'oleh-stepeniev';
 return Object.freeze({slug:`/blog/${slug}`,title,description,headline:h1[1].trim(),lead:description,image,imageAlt,imageWidth,imageHeight,minutes,body,authorSlug,pendingPublicationDate:true});
});

const airbnbHotelsArticle=Object.freeze({
 slug:'/blog/airbnb-hotels-2026-yak-dodaty-gotel',
 title:'Як додати готель на Airbnb у 2026 році | VDALO',
 headline:'Як додати готель на Airbnb у 2026 році',
 description:'Airbnb розширив добірку незалежних готелів. Як подати заявку, додати апартамент чи котедж і перевірити комісію та синхронізацію бронювань.',
 image:'/assets/airbnb-independent-hotels-2026-vdalo.webp',
 imageAlt:'Ключі та дзвінок на рецепції. Поруч логотип Airbnb і напис «Як додати готель чи інший об’єкт».',
 imageWidth:1672,
 imageHeight:941,
 minutes:9,
 topic:'Бронювання, PMS і канали',
 category:'booking-pms',
 authorSlug:'oleh-stepeniev',
 pendingPublicationDate:true,
 nofollowExternalLinks:true,
 nextAction:{
  href:'/contact#contact-request',
  label:'Обговорити підключення каналів',
  copy:'Розкажіть, який у вас об’єкт і де вже приймаєте бронювання. Перевіримо сумісність з Airbnb, Booking.com чи іншим майданчиком. Якщо підключення доступне, налаштуємо відповідність номерів і тарифів та разом пройдемо тестове бронювання.',
  heading:'Підключіть Airbnb та інші канали бронювання з VDALO',
 },
 body:readFileSync(new URL('./content/airbnb-hotels-2026-yak-dodaty-gotel.md',import.meta.url),'utf8'),
});

import {publishedGuide} from './article-publications.mjs';
export const bookingGuides=[...pmsLaunchGuides,...preopeningGuides,...occupancyGuides,...bookingUaGuides,...siteBookingGuides,...wefGuides,airbnbHotelsArticle,...overbookingArticles,...frontDeskGuides,...editorialGuides,...seoPackageArticles,reserveLogGuide].map(publishedGuide);

export function renderOverbookingArticle(slug){
 const article=bookingGuides.find(item=>item.slug===slug);
 return article?renderBookingGuide(article):'';
}

export function renderBookingGuide(article){
 const author=getAuthor(article.authorSlug);
 const column=article.column;
 const topic=article.topic||'Бронювання та канали';
 const mark=pageMark(article.slug,'design-guide-mark');
 const columnLink=column?`<p class="reader-guide-action"><a href="${e(column.profilePath)}">Рубрика «${e(column.title)}»</a></p>`:'';
 const authorCard=column
  ? `<section class="reader-author-card" aria-label="Про рубрику"><img src="${e(column.image)}" width="64" height="64" alt="" loading="lazy"><div><p class="reader-contents-label">Вигаданий персонаж · ${e(column.name)}</p><h2><a href="${e(column.profilePath)}">${e(column.title)}</a></h2><p>${e(column.description)}</p><a class="reader-author-link" href="${e(column.profilePath)}">Переглянути профіль рубрики <span aria-hidden="true">↗</span></a></div></section>`
  : readerAuthorCard(article.authorSlug);
 const nextAction=bookingNextActions[article.slug.slice('/blog/'.length)];
 const conclusion=article.nextAction?.copy ?? nextAction?.[2] ?? (article.topic
  ?'Опишіть задачу рецепції або готельної команди. Разом визначимо, який робочий сценарій перевірити.'
  :'Розкажіть про свій об’єкт і канали бронювання. Разом визначимо, які сценарії варто перевірити.');
 const context=pageContexts[article.slug];
 const showMobileContents=Boolean(context||article.category);
 const rendered=renderArticleMarkdown(article.body,{focusSections:showMobileContents,nofollowExternalLinks:article.nofollowExternalLinks,figures:article.figures});
 const inquiryAttrs=offer=>offer?.interest?` data-open="audit" data-location="${e(offer.location)}" data-form-context="${e(offer.context)}" data-interest="${e(offer.interest)}"`:'';
 if(article.inlineOffer){
  const offer=article.inlineOffer;
  const start=rendered.html.indexOf('>'+e(offer.heading)+'</h3>');
  const from=rendered.html.lastIndexOf('<h3 ',start);
  const marker='<p><a href="'+e(offer.href)+'">'+e(offer.label)+'</a></p>';
  const end=rendered.html.indexOf(marker,start);
  if(from<0||end<0)throw new Error('Missing inline offer for '+article.slug);
  rendered.html=rendered.html.slice(0,from)+'<div class="article-conclusion booking-offer">'+rendered.html.slice(from,end)+'<a class="button" href="'+e(offer.href)+'"'+inquiryAttrs(offer)+'>'+e(offer.label)+'</a></div>'+rendered.html.slice(end+marker.length);
 }
 if(article.chart){
  let table=0;
  rendered.html=rendered.html.replaceAll('</table></div>',end=>++table===article.chart[0]?end+article.chart[1]:end);
 }
 const lastSection=rendered.toc.at(-1);
 const contextId=context&&lastSection?.[0]===context[0]?lastSection[1]:null;
 const contextStart=contextId?rendered.html.lastIndexOf(`<section id="${e(contextId)}" tabindex="-1">`):-1;
 const body=contextStart<0?rendered.html:rendered.html.slice(0,contextStart)+renderPageContext(article.slug,{id:contextId});
 const action=article.action?`<div class="reader-guide-action"><a class="button" href="${e(article.action[0])}">${e(article.action[1])}</a></div>`:'';
 const download=article.download;
 const downloadBlock=download?`<section class="article-conclusion" id="${e(download[0])}" tabindex="-1"><h2>${e(download[1])}</h2><p>${e(download[4])}</p><a class="button" href="${e(download[2])}" download>${e(download[3])}</a></section>`:'';
 const worksheet=article.worksheet;
 const resource=worksheet?[worksheet.title,worksheet.id]:download?[download[1],download[0]]:null;
 const sections=resource?[...rendered.toc,resource]:rendered.toc;
 const contents=sections.map(([heading,id])=>`<a href="#${e(id)}">${e(heading)}</a>`).join('');
 const mobileContents=showMobileContents?readerMobileContents(contents):'';
 const imageUrl=`${origin}/v1${article.image}`;
 const publishedDate=article.publishedDate;
 const dates=publishedDate
  ?`<time datetime="${e(publishedDate)}">Опубліковано ${e(publicationDateFormat.format(new Date(`${publishedDate}T00:00:00Z`)))}</time>`
  :'';
 const schema=JSON.stringify({'@context':'https://schema.org','@type':'BlogPosting',headline:article.headline,description:article.description,url:`${origin}${article.slug}`,image:[imageUrl],...(publishedDate ? {datePublished:publishedDate} : {}),author:{'@type':author.schemaType||'Person',name:author.name,url:`${origin}${author.profilePath}`},publisher:{'@type':'Organization',name:'VDALO'},inLanguage:'uk'}).replace(/</g,'\\u003c');
 let html=renderPage({origin,full:true})
  .replace(/<title>[\s\S]*?<\/title>/,`<title>${e(article.title)}</title>`)
  .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${e(article.description)}">`)
  .replace(/<meta property="og:type" content="[^"]*">/,'<meta property="og:type" content="article">')
  .replace(/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${e(article.title)}">`)
  .replace(/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${e(article.description)}">`)
  .replace(/<meta property="og:image" content="[^"]*">/,`<meta property="og:image" content="${imageUrl}">`)
  .replace(/<meta property="og:image:width" content="[^"]*">/,`<meta property="og:image:width" content="${article.imageWidth}">`)
  .replace(/<meta property="og:image:height" content="[^"]*">/,`<meta property="og:image:height" content="${article.imageHeight}">`)
  .replace(/<meta property="og:url" content="[^"]*">/,`<meta property="og:url" content="${origin}${article.slug}">`)
  .replace(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${origin}${article.slug}">`)
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,`<script type="application/ld+json">${schema}</script>`)
  .replace('</head>',`<meta property="og:image:alt" content="${e(article.imageAlt)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${imageUrl}"><link rel="stylesheet" href="/v1/editorial-seo.css">${readingStyles}${article.nextAction?.interest?bookingStyles:''}${mark ? pageDesignStyles : ''}${worksheet?.assets||''}</head>`);
 const content=`<main id="main" class="pms-article-page editorial-reading article-reader${mark ? ' article-guide-designed' : ''}"><div class="article-wrap"><nav class="article-breadcrumbs" aria-label="Навігаційний ланцюжок"><a href="/">Головна</a><span aria-hidden="true">/</span><a href="/blog">Блог</a><span aria-hidden="true">/</span><span aria-current="page">${e(article.breadcrumbLabel ?? topic)}</span></nav><div class="reader-hero"><header class="article-header"><p class="article-eyebrow">${mark}ПРАКТИЧНИЙ ПОСІБНИК · ${article.topic?e(topic.toLocaleUpperCase('uk')):'БРОНЮВАННЯ'}</p><h1>${e(article.headline)}</h1><p class="article-lead">${e(article.description)}</p>${readerByline({authorSlug:article.authorSlug,dates,minutes:`${article.minutes} хв читання`})}${columnLink}${action}${mobileContents}</header><figure class="article-cover"><img src="${article.image}" width="${article.imageWidth}" height="${article.imageHeight}" alt="${e(article.imageAlt)}" fetchpriority="high"></figure></div><div class="article-layout">${readerContents(contents,{includeMobile:!showMobileContents})}<article class="article-body">${body}${downloadBlock}${worksheet?.render()||''}<section class="article-conclusion"><h2>${e(article.nextAction?.heading ?? (nextAction?'Що перевірити далі':'Обговоріть процес із командою VDALO'))}</h2><p>${e(conclusion)}</p><a class="button" href="${e(article.nextAction?.href ?? nextAction?.[0] ?? '/contact')}"${inquiryAttrs(article.nextAction)}>${e(article.nextAction?.label ?? nextAction?.[1] ?? 'Зв’язатися з командою')}</a></section></article></div></div><div class="reader-author-end">${authorCard}</div></main>`;
 html=html.replace(/<main id="main">[\s\S]*?<\/main>/,content);
 return html.replace(/<nav id="navigation"[\s\S]*?<\/nav>/,nav=>nav.replace(/href="#([^"]+)"/g,'href="/#$1"'))
  .replace(/<footer[\s\S]*?<\/footer>/,footer=>footer.replace(/href="#([^"]+)"/g,'href="/#$1"'));
}
