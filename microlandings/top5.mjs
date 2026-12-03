import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.dirname(fileURLToPath(import.meta.url));
const assetNames=new Set(['vdalo-videos.css','vdalo-videos.js','vdalo-videos-more.js','vdalo-videos-fx.js','vdalo-videos-top5.js','vdalo-videos-funnels.js','s-qr.mp4','night.mp4','t-ob-collide.mp4','p-pricing.mp4','m-mobile.mp4','t-tax-docs-pile.mp4','t-tax-reports.mp4','art/staff-checkin.webp','art/night-answers.webp','art/channel-sync.webp','art/direct-bookings.webp','art/power-mobile.webp']);
const codeMap={1:'p-overbook',2:'p-calls',3:'p-cash',4:'p-shift',5:'p-commission',6:'p-notebook',7:'p-review',8:'p-vacation',9:'p-reports',10:'p-pricing',11:'m-price',12:'m-setup',13:'m-allinone',14:'m-day',15:'m-features',16:'m-trial',17:'m-ukraine',18:'m-mobile',19:'m-guest',20:'m-compare',21:'list',22:'phone',23:'night',24:'f-excel',25:'f-tears',26:'f-twoguests',27:'f-siren',28:'f-domino',29:'f-explode',30:'f-flood',31:'f-noshow',32:'f-burnout',33:'f-queue',34:'t-docs-pile',35:'t-docs-race',36:'t-booking-copy',37:'t-booking-clicks',38:'t-guest-lobby',39:'t-guest-chat',40:'t-ob-collide',41:'t-ob-countdown',42:'t-night-repeat',43:'t-night-sleep',44:'s-vacancy',45:'s-newbie',46:'s-three',47:'b-share',48:'b-budget',49:'b-pnl',50:'e-dark',51:'e-fuel',52:'e-guests',53:'s-qr',54:'n-timeline',55:'o-7eur',56:'b-budget',57:'e-dark',58:'p-commission'};
const top={53:{funnel:'staff',video:'s-qr',calc:1},54:{funnel:'nights',video:'n-timeline',calc:2},55:{funnel:'overbook',video:'o-7eur',calc:3},47:{funnel:'commission',video:'b-share',calc:4},50:{funnel:'blackout',video:'e-dark',calc:5}};
const campaignMetadata={
 47:{title:'Прямі звернення та бронювання для готелю | VDALO',description:'Коротке відео про прямі звернення гостей і роботу з бронюваннями. Знайдіть наступний крок для свого готелю.'},
 50:{title:'Робота готелю під час відключень світла | VDALO',description:'Коротке відео про доступ до бронювань і робочої інформації з телефона під час перебоїв електропостачання.'},
 53:{title:'Підготовка до заїзду та заселення гостей | VDALO',description:'Коротке відео про підготовку до заїзду, дані гостей і ручні дії на рецепції. Залиште запит на обговорення тесту.'},
 54:{title:'Інструкції для гостей і нічні запитання | VDALO',description:'Коротке відео про інформацію для гостей до заїзду та повторні запитання, які відволікають команду готелю.'},
 55:{title:'Бронювання з каналів і ризик овербукінгу | VDALO',description:'Коротке відео про звірку бронювань із різних каналів і контроль доступності номерів.'}
};
const topicMetadata={
 overbook:{title:'Бронювання й контроль номерів у готелі | VDALO',description:'Коротке відео про звірку бронювань, доступність номерів і роботу з кількома каналами.'},
 staff:{title:'Заселення гостей і робота рецепції | VDALO',description:'Коротке відео про підготовку до заїзду, ручні дії команди та роботу рецепції.'},
 nights:{title:'Інструкції для гостей і нічні запитання | VDALO',description:'Коротке відео про інформацію для гостей до заїзду та повторні нічні звернення.'},
 blackout:{title:'Щоденна робота готелю під час відключень | VDALO',description:'Коротке відео про доступ до робочої інформації та керування готелем під час відключень.'},
 commission:{title:'Прямі запити й канали бронювання готелю | VDALO',description:'Коротке відео про прямі звернення гостей, канали бронювання та пов’язані витрати.'},
 tax:{title:'Документи й туристичний збір у готелі | VDALO',description:'Коротке відео про документи, облік туристичного збору та підготовку квартальної звітності.'}
};
const videoHeadlines={
 2:'Що робити з повторними дзвінками гостей',
 4:'Як передавати справи між змінами',
 5:'Як порахувати витрати на канал бронювання',
 6:'Як вести бронювання без зошита',
 7:'Як відповідати на відгуки гостей',
 8:'Як підготувати роботу команди до відпусток',
 10:'З чого складається вартість VDALO',
 11:'Як оцінити бюджет на PMS для готелю',
 12:'З чого почати підключення VDALO',
 13:'Як вести щоденну роботу готелю в одній системі',
 14:'Що перевірити перед передачею зміни',
 15:'Які можливості VDALO потрібні вашому об’єкту',
 16:'Як починається 14-денний тест VDALO',
 17:'Як VDALO допомагає українським готелям',
 18:'Як керувати бронюваннями з телефона',
 19:'Що гість має знати до заїзду',
 20:'Як оцінити PMS на прикладі своєї роботи',
 21:'Як підготувати відповіді на типові запитання',
 22:'Що варто підготувати до дзвінка гостя',
 23:'Які інструкції гостю знадобляться вночі',
 24:'Як перенести бронювання з таблиці в календар',
 25:'З якої ручної задачі почати автоматизацію',
 26:'Що перевірити, коли двоє гостей мають один номер',
 27:'Як підготувати команду до збою',
 28:'Що змінюється, коли номер стає недоступним',
 29:'Як знайти причину помилки в бронюванні',
 30:'Як упорядкувати чергу звернень',
 31:'Що робити, коли гість не заїхав',
 32:'Як скоротити повторювану роботу команди',
 33:'Як зменшити чергу під час заїзду',
 36:'Як перенести бронювання до спільного календаря',
 37:'Що звірити в календарі після бронювання',
 38:'Як підготувати інструкції для гостя до приїзду',
 39:'Як дати гостю потрібну інформацію в чаті',
 40:'Як команда реагує на подвійне бронювання',
 41:'Що перевірити в перші хвилини овербукінгу',
 42:'Як підготувати відповіді на повторні запитання',
 43:'Як передати гостю нічні інструкції до заїзду',
 44:'Як передати робочу задачу наступній зміні',
 45:'Як підготувати нового адміністратора до зміни',
 46:'Як розподілити роботу між ролями',
 48:'Як оцінити бюджет на прямі бронювання',
 49:'Як порахувати чистий внесок від бронювання',
 51:'Як оцінити витрати на пальне для генератора',
 52:'Що повідомити гостям під час відключення',
 56:'Як оцінити бюджет на прямі бронювання',
 57:'Як зберегти доступ до календаря під час відключень',
 58:'Як оцінити собівартість каналу продажу'
};
const calculatorMetadata={
 1:{title:'Підготовка до заїзду: оцініть ручну роботу | VDALO',description:'Оцініть час на підготовку до заїзду та заселення гостей за даними свого готелю.',h1:'Скільки годин ваша рецепція <em>заповнює анкети?</em>'},
 2:{title:'Запитання гостей: оцініть час команди | VDALO',description:'Порахуйте, скільки часу команда витрачає на повторні повідомлення та інструкції для гостей.',h1:'Скільки коштують <em>однакові відповіді гостям?</em>'},
 3:{title:'Бронювання та овербукінг: оцініть процес | VDALO',description:'Оцініть час на звірку бронювань і контроль номерів у різних каналах.',h1:'Скільки часу йде на <em>звірку бронювань?</em>'},
 4:{title:'Прямі звернення гостей: оцініть процес | VDALO',description:'Оцініть час на обробку прямих запитів гостей і ведення бронювань.',h1:'Скільки часу йде на відповіді про вільні дати?'},
 5:{title:'Витрати пального на номероніч у готелі | VDALO',description:'Оцініть витрати пального генератора на продану номероніч за власними даними про кількість номерів і завантаженість.',h1:'Скільки пального <em>в кожній проданій ночі?</em>'}
};
const funnelFor={...Object.fromEntries([1,2,3,4,5,6,7,8,9,10].map(x=>[x,'overbook'])),...Object.fromEntries([11,12,13,14,15,16,17,18,19,20].map(x=>[x,'staff'])),...Object.fromEntries([21,22,23,42,43].map(x=>[x,'nights'])),...Object.fromEntries([24,25,26,27,28,29,30,31,32,33].map(x=>[x,'blackout'])),...Object.fromEntries([34,35,36,37,40,41].map(x=>[x,'overbook'])),...Object.fromEntries([38,39,44,45,46].map(x=>[x,'staff'])),...Object.fromEntries([47,48,49,58].map(x=>[x,'commission'])),...Object.fromEntries([50,51,52,57].map(x=>[x,'blackout']))};
const videoIntroStyles=`
.go-video-intro .go-cta{opacity:1;visibility:visible;pointer-events:auto}
.go-video-intro .go-btn{background:var(--pink);color:var(--plum);animation:none}
@media(max-width:860px){
 .go-video-intro{height:auto;grid-template-rows:auto minmax(168px,36svh) auto;align-content:start;gap:16px;padding-bottom:24px}
 .go-video-intro .go-right{display:grid;gap:18px}
 .go-video-intro .go-side{display:grid;gap:8px}
 .go-video-intro .go-side h1{margin:0;font:800 clamp(28px,8vw,38px)/1.08 var(--display);letter-spacing:-.03em}
 .go-video-intro .go-side h1 em{font-style:normal;color:var(--pink)}
 .go-video-intro .go-mobile-copy{display:block;font-size:15px}
 .go-video-intro .go-proof,.go-video-intro .go-side ul{display:none}
 .go-video-intro .go-mp4{height:100%;max-height:36svh}
}
`;
const attachQuizContext=`{try{const quiz=JSON.parse(sessionStorage.getItem('vdalo-quiz-context')||'null');const quizRoute=location.pathname.replace(/\\/$/,'')||'/';if(quiz&&quiz.recommendation_route===quizRoute){data.quiz_answers=quiz;data.quiz_landing_route=quizRoute;}}catch{}}`;

async function template(name){return readFile(path.join(root,'top5',name),'utf8');}
function common(html,title,description,canonical='/go'){
 let page=html.replace(/<title>[^<]*<\/title>/i,`<title>${title}</title>`).replace(/<meta name="description"[^>]*>/i,`<meta name="description" content="${description}">`);
 const robots='<meta name="robots" content="noindex,nofollow">';
 if(/<meta\b[^>]*name=["']robots["'][^>]*>/i.test(page))page=page.replace(/<meta\b[^>]*name=["']robots["'][^>]*>/i,robots);
 else page=page.replace('</head>',`${robots}</head>`);
 return page.replace('</head>','<link rel="canonical" href="https://www.vdalo.tech'+canonical+'"><meta name="referrer" content="strict-origin-when-cross-origin"></head>').replaceAll('/go/vdalo-videos','/sms-trial-assets/top5/vdalo-videos').replace('</style>','.go-consent{display:flex;align-items:flex-start;gap:10px;font-size:13px}.go-consent input{width:18px;height:18px;accent-color:var(--pink);flex:none}\n</style>');
}
export async function renderVideoLanding(params,pathname){
 const match=pathname.match(/^\/(?:go\/)?(\d{1,3})\/?$/),raw=Number(match?.[1]||params.get('c')||0),code=codeMap[raw]?raw:53,video=params.get('v')?.match(/^[a-z0-9_-]{1,60}$/i)?.[0]||codeMap[code],funnel=top[code]?.funnel||funnelFor[code]||'staff';
 const isTouristTax=[3,9,34,35].includes(code);
 const metadata=campaignMetadata[code]||topicMetadata[isTouristTax?'tax':funnel]||{title:'Рішення для щоденної роботи готелю | VDALO',description:'Коротке відео про робочі процеси готелю. Перегляньте матеріал і залиште запит на обговорення тесту VDALO.'};
 const source=await template('calculator-template.html');
 let html=common(isTouristTax?source:source.replaceAll('\r\n','\n'),metadata.title,metadata.description,pathname);
 html=html.replace('document.title = `VDALO: ${cfg.eyebrow.toLowerCase()}: порахуйте`;',`document.title = ${JSON.stringify(metadata.title)};`);
 html=html.replaceAll('Безкоштовно, без картки. Доступ: одразу після реєстрації.','Тест без оплати й картки. Залиште контакти: узгодимо налаштування та дату старту.');
 for (const [from,to] of [['14 днів VDALO: почніть із QR-заселення','Запросити тест VDALO: QR-заселення'],['14 днів VDALO: налаштуйте повідомлення гостям','Запросити тест VDALO: менше нічних дзвінків'],['14 днів VDALO: підключіть Booking і Airbnb','Запросити тест VDALO: синхронізація бронювань'],['14 днів VDALO: запустіть прямі бронювання','Запросити тест VDALO: більше прямих бронювань'],['14 днів VDALO: готель у вашому телефоні','Запросити тест VDALO: керування з телефона']]) html=html.replaceAll(from,to);
 html=html.replace('<script src="/sms-trial-assets/top5/vdalo-videos-funnels.js?v=8"></script>','<script src="/sms-trial-assets/top5/vdalo-videos-top5.js?v=8"></script>\n<script src="/sms-trial-assets/top5/vdalo-videos-funnels.js?v=8"></script>');
 const isCampaign=Boolean(top[code]);
 const showVideoIntro=!isTouristTax;
 const pageClass=isCampaign?' go-campaign':showVideoIntro?' go-video-intro':'';
 html=html.replace('<main class="go" id="go">',`<main class="go${pageClass}" id="go">`).replace('<body>',`<body${isCampaign?' class="go-video-lock"':''}>`)
  .replace('<a class="go-logo" href="https://www.vdalo.tech/" aria-label="VDALO: головна"><i></i>VDALO</a>','<a class="go-logo" href="https://www.vdalo.tech/" aria-label="VDALO: головна"><img src="/v1/assets/vdalo-canonical-496.png?v=2" width="168" height="56" alt="VDALO"></a>')
 .replace('.go-logo i{width:9px;height:9px;border-radius:50%;background:var(--pink)}','.go-logo img{display:block;width:auto;height:34px;object-fit:contain}');
 html=html.replace('</style>','.go-cta{opacity:0;visibility:hidden;pointer-events:none;transition:opacity .35s,visibility .35s}.go.is-ended .go-cta{opacity:1;visibility:visible;pointer-events:auto}\n.go-mobile-copy{display:none;margin:0;color:var(--muted);font-size:16px;line-height:1.5;max-width:36rem}\n@media(min-width:861px){.go-campaign .go-cta{opacity:1;visibility:visible;pointer-events:auto}}\n@media(max-width:860px){body.go-video-lock{height:100%;overflow:hidden;overscroll-behavior:none}.go-campaign:not(.is-ended){position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;min-height:100dvh;display:block;padding:0;overflow:hidden;z-index:10;background:#08060a}.go-campaign:not(.is-ended)>.go-top,.go-campaign:not(.is-ended)>.go-right{display:none!important}.go-campaign:not(.is-ended) .go-video{position:absolute;inset:0;display:block;width:100%;height:100%;max-height:none;background:#08060a}.go-campaign:not(.is-ended) .go-mp4{position:absolute;inset:0;width:100%;height:100%;max-height:none;aspect-ratio:auto;object-fit:cover;border-radius:0;box-shadow:none}.go-campaign:not(.is-ended) .go-replay{display:none!important}.go-campaign.is-ended{position:relative;height:100svh;height:100dvh;min-height:100dvh;grid-template-rows:auto minmax(0,1fr);gap:16px;padding:calc(22px + env(safe-area-inset-top,0px)) 22px calc(20px + env(safe-area-inset-bottom,0px));overflow:auto}.go-campaign.is-ended>.go-top{justify-content:center}.go-campaign.is-ended .go-price{display:none}.go-campaign.is-ended .go-video{display:none}.go-campaign.is-ended .go-right{display:grid;grid-template-rows:minmax(0,1fr) auto;align-content:stretch;justify-items:center;gap:18px;min-height:0}.go-campaign.is-ended .go-side{display:grid;align-self:center;justify-items:center;gap:14px;width:min(100%,34rem);text-align:center}.go-campaign.is-ended .go-side h1{margin:0;font:800 clamp(32px,8.5vw,44px)/1.06 var(--display);letter-spacing:-.035em}.go-campaign.is-ended .go-mobile-copy{display:block;font-size:16px;line-height:1.5}.go-campaign.is-ended .go-side ul{display:none}.go-campaign.is-ended .go-cta{align-self:end;justify-items:stretch;width:100%;max-width:34rem}.go-campaign.is-ended .go-btn{max-width:none;min-height:58px}.go-campaign.is-ended .go-note{display:none}}\n</style>');
 html=html.replace('</style>', '.go-campaign:not(.is-ended){background:radial-gradient(100% 65% at 50% 0%,#4c3052,#120a16 76%)}.go-campaign.is-ended{background:radial-gradient(105% 55% at 50% 0%,#4c3052 0%,transparent 70%),var(--plum-2)}.go-campaign.is-ended .go-logo img{height:32px}.go-campaign.is-ended .go-side h1{max-width:15ch;text-wrap:balance}.go-campaign.is-ended .go-mobile-copy{max-width:34ch;text-wrap:pretty}.go-campaign.is-ended .go-btn{box-shadow:0 8px 28px rgba(255,146,189,.22)}.go-campaign.is-ended .go-btn:focus-visible{outline-color:#fff;outline-offset:4px}\n@media(max-width:860px){.go-campaign:not(.is-ended){padding:calc(10px + env(safe-area-inset-top,0px)) 10px calc(10px + env(safe-area-inset-bottom,0px))}.go-campaign:not(.is-ended) .go-video{inset:calc(10px + env(safe-area-inset-top,0px)) 10px calc(10px + env(safe-area-inset-bottom,0px));width:auto;height:auto;border:1px solid rgba(255,245,247,.14);border-radius:20px;overflow:hidden;box-shadow:0 14px 45px rgba(0,0,0,.28)}.go-campaign:not(.is-ended) .go-mp4{inset:0;width:100%;height:100%;object-fit:contain;border-radius:19px;background:#100912}.go-campaign.is-ended{padding:calc(20px + env(safe-area-inset-top,0px)) 22px calc(18px + env(safe-area-inset-bottom,0px));gap:10px}.go-campaign.is-ended .go-right{gap:12px}.go-campaign.is-ended .go-side{gap:12px}.go-campaign.is-ended .go-mobile-copy{font-size:15px;line-height:1.52}.go-campaign.is-ended .go-btn{min-height:58px}.go-sheet{align-items:end;padding:10px 10px calc(10px + env(safe-area-inset-bottom,0px))}.go-panel{width:min(100%,520px);border-radius:26px;padding:20px 20px 18px;max-height:min(94dvh,820px)}.go-grip{margin-bottom:14px}.go-panel h2{padding-right:42px;font-size:25px}.go-close{width:44px;height:44px;top:12px;right:12px}.go-field{margin-bottom:10px}.go-input{min-height:50px}.go-chip{min-height:44px}.go-submit{min-height:56px}}\n@media(prefers-reduced-motion:reduce){.go-campaign *, .go-sheet, .go-panel{scroll-behavior:auto!important;animation:none!important;transition:none!important}}\n</style>');
 html=html.replace('.go-field>span{font-size:12.5px;','.go-field>span{font-size:13px;').replace('.go-small{font-size:11.5px;','.go-small{font-size:12px;');
 html=html.replace('</style>','@media(max-width:860px){.go-campaign:not(.is-ended) .go-video{left:50%;top:50%;right:auto;bottom:auto;inset:auto;width:min(calc(100vw - 20px),calc((100dvh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px) - 20px)*9/16));left:50%;top:50%;height:auto;aspect-ratio:9/16;transform:translate(-50%,-50%)}.go-campaign:not(.is-ended) .go-mp4{object-fit:contain}}\n</style>');
 const postVideoDesign=`
.go-art{display:none;position:relative;isolation:isolate;place-items:center;width:100%;height:270px;margin:0;overflow:hidden;border:1px solid rgba(255,225,236,.18);border-radius:30px;background:radial-gradient(ellipse at 50% 68%,rgba(255,146,189,.26),transparent 52%),linear-gradient(145deg,rgba(255,245,247,.09),rgba(255,255,255,.015));box-shadow:inset 0 1px rgba(255,255,255,.12),0 24px 70px rgba(8,4,10,.22)}
.go-art img{position:relative;z-index:2;display:block;width:auto;height:min(34svh,280px);max-width:88%;object-fit:contain;filter:drop-shadow(0 22px 28px rgba(8,4,10,.42));animation:go-art-arrive .65s cubic-bezier(.2,.8,.2,1) both}
.go-art-orbit{position:absolute;z-index:-1;width:62%;aspect-ratio:1;border:1px solid rgba(255,146,189,.18);border-radius:50%;transform:rotate(-24deg) scaleY(.52)}
.go-art-orbit-one{box-shadow:0 0 50px rgba(255,146,189,.1)}.go-art-orbit-two{width:45%;transform:rotate(28deg) scaleY(.54);border-color:rgba(255,245,247,.14)}
.go-art-spark{position:absolute;width:6px;height:6px;border-radius:50%;background:var(--pink);box-shadow:0 0 14px var(--pink);opacity:.8}
.go-art-spark-one{top:22%;left:22%}.go-art-spark-two{right:20%;bottom:23%;width:4px;height:4px}
.go-eyebrow{display:flex;align-items:center;gap:9px;width:max-content;max-width:100%;margin:0;color:var(--pink);font:700 11px/1.2 var(--body);letter-spacing:.12em;text-transform:uppercase}
.go-eyebrow>span{width:8px;height:8px;flex:none;border-radius:50%;background:var(--ok);box-shadow:0 0 12px rgba(92,200,152,.65)}
.go-proof{display:flex;align-items:center;gap:9px;width:max-content;max-width:100%;margin:0;padding:10px 14px;border:1px solid rgba(255,245,247,.14);border-radius:999px;background:rgba(255,245,247,.055);color:var(--pink-l);font-size:13px;line-height:1.3}
.go-proof>span:first-child{display:grid;place-items:center;width:20px;height:20px;flex:none;border-radius:50%;background:var(--ok);color:var(--plum-2);font-size:12px;font-weight:800}
@keyframes go-art-arrive{from{opacity:0;transform:translateY(16px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}
.go-campaign.is-ended .go-art{display:grid}.go-campaign.is-ended .go-right{gap:20px}.go-campaign.is-ended .go-side{gap:15px}.go-campaign.is-ended .go-side h1{font-size:clamp(38px,4vw,58px);line-height:1.02;max-width:12ch}.go-campaign.is-ended .go-mobile-copy{display:block;font-size:17px;line-height:1.55}.go-campaign.is-ended .go-proof{font-size:14px;padding:11px 15px}
.go-campaign.is-ended{height:auto;min-height:100svh;grid-template-rows:auto minmax(0,1fr);padding-bottom:32px}.go-campaign.is-ended .go-video{height:min(76svh,780px);align-self:center}.go-campaign.is-ended .go-right{align-self:center}
@media(min-width:861px){.go-campaign.is-ended .go-art{height:165px;border-radius:24px}.go-campaign.is-ended .go-art img{height:158px}.go-campaign.is-ended .go-right{gap:12px}.go-campaign.is-ended .go-side{gap:10px}.go-campaign.is-ended .go-side h1{max-width:none;font-size:clamp(36px,3.2vw,46px);line-height:1.2}.go-campaign.is-ended .go-mobile-copy{font-size:15px;line-height:1.42}.go-campaign.is-ended .go-proof{padding:8px 12px;font-size:12px}.go-campaign.is-ended .go-side ul{gap:5px;font-size:14px}.go-campaign.is-ended .go-btn{min-height:54px}}
@media(max-width:860px){.go-campaign.is-ended{grid-template-rows:auto minmax(0,1fr);gap:8px;padding:calc(14px + env(safe-area-inset-top,0px)) 20px calc(14px + env(safe-area-inset-bottom,0px));overflow-y:auto;overscroll-behavior:contain}.go-campaign.is-ended>.go-top{min-height:38px}.go-campaign.is-ended .go-logo img{height:30px}.go-campaign.is-ended .go-right{grid-row:2;grid-template-rows:minmax(150px,27dvh) minmax(min-content,1fr) auto;gap:12px;width:100%;max-width:560px;justify-self:center}.go-campaign.is-ended .go-art{height:100%;min-height:150px;border-radius:26px}.go-campaign.is-ended .go-art img{height:clamp(160px,27dvh,220px);max-width:84%}.go-campaign.is-ended .go-side{align-self:center;gap:11px;width:100%;max-width:34rem}.go-campaign.is-ended .go-eyebrow{font-size:10px;letter-spacing:.1em}.go-campaign.is-ended .go-side h1{max-width:16ch;font-size:clamp(31px,7.8vw,42px);line-height:1.05}.go-campaign.is-ended .go-mobile-copy{max-width:35ch;font-size:15px;line-height:1.45}.go-campaign.is-ended .go-proof{justify-content:center;padding:9px 12px;font-size:12px}.go-campaign.is-ended .go-side ul{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:0;width:100%;list-style:none;padding:0}.go-campaign.is-ended .go-side li{display:flex;align-items:flex-start;gap:7px;padding:9px 10px;border:1px solid rgba(255,245,247,.1);border-radius:14px;background:rgba(255,245,247,.045);font-size:11px;line-height:1.3;color:var(--pink-l)}.go-campaign.is-ended .go-side li::before{content:'✓';margin:0;color:var(--ok);font-weight:800}.go-campaign.is-ended .go-side li:nth-child(n+3){display:none}.go-campaign.is-ended .go-cta{width:100%;max-width:34rem;gap:6px}.go-campaign.is-ended .go-btn{min-height:60px;font-size:16px}.go-campaign.is-ended .go-note{display:block;max-width:34ch;font-size:11px;line-height:1.35;text-align:center}}
@media(max-width:380px){.go-campaign.is-ended{padding-left:16px;padding-right:16px}.go-campaign.is-ended .go-right{grid-template-rows:minmax(128px,23dvh) minmax(min-content,1fr) auto;gap:8px}.go-campaign.is-ended .go-art{min-height:128px}.go-campaign.is-ended .go-art img{height:clamp(140px,23dvh,178px)}.go-campaign.is-ended .go-side{gap:8px}.go-campaign.is-ended .go-side h1{font-size:clamp(29px,7.5vw,33px)}.go-campaign.is-ended .go-mobile-copy{font-size:14px}.go-campaign.is-ended .go-proof{font-size:11px}.go-campaign.is-ended .go-side li{font-size:10px;padding:8px}}
@media(max-height:700px) and (max-width:860px){.go-campaign.is-ended{padding-top:calc(8px + env(safe-area-inset-top,0px));padding-bottom:calc(8px + env(safe-area-inset-bottom,0px))}.go-campaign.is-ended .go-right{grid-template-rows:minmax(104px,19dvh) minmax(min-content,1fr) auto;gap:6px}.go-campaign.is-ended .go-art{min-height:104px}.go-campaign.is-ended .go-art img{height:clamp(112px,19dvh,150px)}.go-campaign.is-ended .go-side{gap:7px}.go-campaign.is-ended .go-side h1{font-size:clamp(27px,6.8vw,34px)}.go-campaign.is-ended .go-mobile-copy{font-size:13px;line-height:1.36}.go-campaign.is-ended .go-proof{padding:6px 10px;font-size:11px}.go-campaign.is-ended .go-btn{min-height:54px}}
@media(prefers-reduced-motion:reduce){.go-campaign.is-ended .go-art img{animation:none}}
`;
 html=html.replace('</style>',postVideoDesign+'\n</style>');
 html=html.replace('.go-field>span{font-size:12.5px;','.go-field>span{font-size:13px;').replace('.go-small{font-size:11.5px;','.go-small{font-size:12px;');
 html=html.replace("const DEFAULT_VIDEOS = ['s-qr', 'n-timeline', 'o-7eur', 'b-share', 'e-dark'];",`const DEFAULT_VIDEOS = ['${video}'];`).replace("document.getElementById('go-source').value = params.get('src') || params.get('utm_source') || (code ? 'sms' : 'direct');",`document.getElementById('go-source').value = params.get('src') || (code ? 'sms' : 'direct');`).replace("document.getElementById('go-code').value = code || '';",`document.getElementById('go-code').value = '${raw||code}';`);
 const mp4ByCode={10:'p-pricing.mp4',18:'m-mobile.mp4',23:'night.mp4',40:'t-ob-collide.mp4',53:'s-qr.mp4',54:'night.mp4',55:'t-ob-collide.mp4',47:'p-pricing.mp4',50:'m-mobile.mp4'};
 const videoAsset=mp4ByCode[code]||'';
 if(videoAsset&&!isCampaign){
  html=html.replace('<div class="vdv" id="go-vdv" data-scenario="list"></div>', `<div class="vdv" id="go-vdv" data-scenario="list"></div><video id="go-mp4" class="go-mp4" controls muted playsinline preload="metadata" aria-label="Коротке відео VDALO" src="/sms-trial-assets/top5/${videoAsset}" hidden></video>`);
 }
 html=html.replace("document.getElementById('go-form').addEventListener('submit', e => {","document.getElementById('go-form').addEventListener('submit', async e => {");
 const selectedVideoName=videoAsset&&!isCampaign?videoAsset.replace('.mp4',''):'';
 html=html.replace("document.getElementById('go-video-name').value = vdv.dataset.scenario;",`document.getElementById('go-video-name').value = '${selectedVideoName}' || vdv.dataset.scenario;`);
 html=html.replace('<p class="go-note">Без картки · Доступ одразу після реєстрації</p>','<p class="go-note">Після заявки узгодимо налаштування та старт тесту.</p>')
  .replace('Безкоштовно, без картки. Доступ: одразу після реєстрації.','Запит на 14-денний безкоштовний тест. Після надсилання ми зв’яжемося з вами щодо підключення.')
  .replace('Спробувати 14 днів безкоштовно','Запросити 14-денний тест').replace('Отримати доступ на 14 днів','Запросити 14-денний тест').replace('14 днів безкоштовно · Без картки · Доступ одразу','14 днів тесту без оплати · Без картки · Після заявки узгодимо підключення')
  .replace('Без картки. Після 14 днів: тариф від 390 грн/міс, або просто не продовжуєте. Натискаючи кнопку, ви погоджуєтесь з умовами та обробкою даних.','Перед надсиланням ознайомтесь із <a href="/privacy">Політикою конфіденційності</a>.')
  .replace('<div class="go-thanks" aria-live="polite">\n      <b aria-hidden="true">✓</b>\n      <h2>Доступ відкрито!</h2>\n      <p>Дані для входу: на вашому e-mail. 14 днів VDALO: безкоштовно.</p>\n      <!-- TODO(Codex): if registration returns a session or login URL, redirect there instead of showing this screen -->\n      <a class="go-link" id="go-login" href="https://www.vdalo.tech/">Увійти в VDALO →</a>\n    </div>','<div class="go-thanks" aria-live="polite"><b aria-hidden="true">✓</b><h2>Запит надіслано</h2><p>Ми отримали ваші контакти й зв’яжемося з вами щодо тестового періоду.</p></div>');
 html=html.replace('<input type="hidden" name="watched" id="go-watched">','<input type="hidden" name="watched" id="go-watched"><input type="hidden" name="utm_source" id="utm_source"><input type="hidden" name="utm_medium" id="utm_medium"><input type="hidden" name="utm_campaign" id="utm_campaign"><input type="hidden" name="utm_content" id="utm_content"><input type="hidden" name="utm_term" id="utm_term"><label class="go-field go-consent"><input type="checkbox" id="go-consent" required><span>Погоджуюся на використання цих даних для перевірки заявки та підготовки доступу до тесту. <a href="/privacy">Політика конфіденційності</a>.</span></label><input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-10000px">');
 html=html.replace("emit('lead', data);\n    sheet.classList.add('done');",`data.funnel = document.getElementById('go-funnel').value; data.video = document.getElementById('go-video-name').value || vdv.dataset.scenario; data.watched = watched; data.hotel = document.getElementById('go-hotel').value; data.location = document.getElementById('go-location').value; data.property_type = document.getElementById('go-property-type').value; data.pms = document.getElementById('go-pms').value; data.consent = document.getElementById('go-consent').checked; ${attachQuizContext} for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) data[key] = params.get(key) || '';\n    if (!data.consent) { err.textContent = 'Підтвердьте згоду на обробку даних.'; return; }\n    const button = e.submitter; button.disabled = true; button.textContent = 'Надсилаємо…';\n    try { const response = await fetch('/api/funnels/top5', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}); const result = await response.json(); if (!response.ok || result.ok !== true) throw new Error(result.message || 'Не вдалося підтвердити отримання заявки.'); emit('lead', {funnel:data.funnel,code:data.code}); try { sessionStorage.removeItem('vdalo-quiz-context'); } catch {} sheet.classList.add('done'); } catch (error) { err.textContent = error.message || 'Не вдалося надіслати запит. Спробуйте ще раз.'; } finally { button.disabled = false; button.textContent = 'Надіслати запит'; }`);
 html=html.replace('</style>', '@media(max-width:860px){.go-campaign{box-sizing:border-box;width:100%;max-width:100vw;min-width:0;grid-template-columns:minmax(0,1fr)}.go-campaign>*{min-width:0;max-width:100%}body.go-video-lock{height:auto;overflow:auto;overscroll-behavior:auto}.go-campaign:not(.is-ended){position:relative!important;inset:auto;width:100%;height:auto;min-height:100svh;display:grid;grid-template-rows:auto minmax(160px,38svh) auto;gap:12px;padding:calc(16px + env(safe-area-inset-top,0px)) 16px calc(16px + env(safe-area-inset-bottom,0px));overflow:visible;z-index:auto}.go-campaign:not(.is-ended)>.go-top{display:flex!important;min-height:36px}.go-campaign:not(.is-ended)>.go-right{display:grid!important;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto;align-content:start;gap:12px;min-height:0}.go-campaign:not(.is-ended) .go-video{position:relative;inset:auto;left:auto;top:auto;right:auto;bottom:auto;transform:none;width:min(100%,340px);height:100%;max-height:38svh;justify-self:center;overflow:hidden;border-radius:18px}.go-campaign:not(.is-ended) .go-side{display:grid;grid-template-columns:minmax(0,1fr);justify-items:start;gap:9px;width:100%;min-width:0;max-width:100%;text-align:left}.go-campaign:not(.is-ended) .go-side h1{font-size:clamp(30px,8vw,40px);line-height:1.08}.go-campaign:not(.is-ended) .go-mobile-copy{display:block;font-size:14px}.go-campaign:not(.is-ended) .go-cta{display:grid;opacity:1;visibility:visible;pointer-events:auto;width:100%;max-width:none}.go-campaign:not(.is-ended) .go-btn{min-height:58px;max-width:none}.go-campaign:not(.is-ended) .go-note{display:block}.go-campaign:not(.is-ended) .go-side ul{display:grid;grid-template-columns:1fr 1fr;gap:6px}.go-campaign:not(.is-ended) .go-side li:nth-child(n+3){display:none}}</style>');
 if(showVideoIntro){
  const heading=videoHeadlines[code]||metadata.title.replace(/ \| VDALO$/,'');
  const eyebrow=code===10?'ВАРТІСТЬ І ПІДКЛЮЧЕННЯ':'СЦЕНАРІЙ ДЛЯ ВАШОГО ОБ’ЄКТА';
  const intro=videoHeadlines[code]?'Перегляньте приклад і залиште заявку, щоб обговорити цей сценарій для свого об’єкта.':metadata.description;
  html=html.replace(/(  <div class="go-video">[\s\S]*?  <\/div>\n\n)(  <div class="go-right">[\s\S]*?\n  <\/div>\n)(<\/main>)/, '$2$1$3')
   .replace('</main>','<p class="go-media-note" id="go-media-note" role="status" hidden></p></main>')
   .replace('<h1 id="go-h1">Керуйте готелем <em>вдало</em></h1>',`<h1 id="go-h1">${heading}</h1>`)
   .replace('<p class="go-mobile-copy" id="go-mobile-copy"></p>',`<p class="go-mobile-copy" id="go-mobile-copy">${intro}</p>`)
   .replace("copy: '', li:","copy: document.getElementById('go-mobile-copy').textContent, li:")
   .replace('document.getElementById(\'go-h1\').innerHTML = c.h1;',`document.getElementById('go-h1').innerHTML = ${isCampaign?'c.h1':'DEFAULT_COPY.h1'};`)
   .replace("document.getElementById('go-mobile-copy').textContent = c.copy || '';",`document.getElementById('go-mobile-copy').textContent = ${isCampaign?"c.copy || ''":"DEFAULT_COPY.copy"};`)
   .replace("document.getElementById('go-eyebrow').textContent = c.eyebrow || 'АВТОМАТИЗАЦІЯ ДЛЯ ГОТЕЛІВ';",`document.getElementById('go-eyebrow').textContent = ${isCampaign?"c.eyebrow || 'АВТОМАТИЗАЦІЯ ДЛЯ ГОТЕЛІВ'":JSON.stringify(eyebrow)};`)
   .replace('</style>',`${videoIntroStyles}
.go-video-intro .go-mobile-copy,.go-campaign .go-mobile-copy{display:block}
.go-video-intro .go-replay:not([hidden]),.go-campaign .go-replay:not([hidden]){display:inline-flex;min-height:44px;white-space:nowrap;z-index:2}
.go-video-intro .go-replay[hidden],.go-campaign .go-replay[hidden],.go-mp4[hidden],.go-video .vdv[hidden]{display:none}
.go-mp4{width:min(100%,560px);height:min(78svh,780px);aspect-ratio:9/16;object-fit:contain;border-radius:24px;background:#120a16}
:is(.go-video-intro,.go-campaign) .go-video{container-type:normal}
:is(.go-video-intro,.go-campaign) .go-video .vdv{width:auto;height:100%;max-width:100%;aspect-ratio:9/16}
.go-campaign .go-proof:has(#go-proof-copy:empty),.go-video-intro .go-proof,.go-video-intro .go-side ul{display:none}
:is(.go-video-intro,.go-campaign) .go-cta{opacity:1;visibility:visible;pointer-events:auto}
:is(.go-video-intro,.go-campaign) .go-btn{background:var(--pink);color:var(--plum);animation:none}
.go-media-note{margin:0;color:var(--muted);font-size:14px;text-align:center}
.go-media-note:not([hidden]){grid-column:1;grid-row:3;justify-self:center;z-index:1;padding:8px 12px;border-radius:12px;background:var(--plum-2)}
@media(max-width:860px){
 :is(.go-video-intro,.go-campaign),.go-campaign.is-ended,.go-campaign:not(.is-ended){height:auto;min-height:100svh;grid-template-rows:auto auto minmax(160px,36svh);overflow:visible;align-content:start;gap:12px;padding:calc(14px + env(safe-area-inset-top,0px)) 16px 24px}
 :is(.go-video-intro,.go-campaign) .go-top{min-height:36px}
 :is(.go-video-intro,.go-campaign) .go-right,.go-campaign.is-ended .go-right,.go-campaign:not(.is-ended)>.go-right{grid-row:2;grid-template-rows:auto auto;gap:12px;width:100%;min-height:0;justify-self:center;align-content:start}
 :is(.go-video-intro,.go-campaign) .go-side,.go-campaign.is-ended .go-side{gap:8px;width:100%;justify-items:start;text-align:left}
 :is(.go-video-intro,.go-campaign) .go-side h1,.go-campaign.is-ended .go-side h1{font-size:clamp(27px,7.5vw,36px);max-width:none}
 :is(.go-video-intro,.go-campaign) .go-mobile-copy,.go-campaign.is-ended .go-mobile-copy{font-size:14px;max-width:42ch}
 :is(.go-video-intro,.go-campaign) :is(.go-proof,.go-art,.go-side ul),.go-campaign.is-ended :is(.go-proof,.go-art,.go-side ul){display:none}
 :is(.go-video-intro,.go-campaign) .go-cta,.go-campaign.is-ended .go-cta{align-self:start;gap:4px}
 :is(.go-video-intro,.go-campaign) .go-video,.go-campaign.is-ended .go-video,.go-campaign:not(.is-ended) .go-video{display:grid;grid-row:3;height:100%;max-height:36svh;width:min(100%,340px);position:relative;inset:auto;transform:none;justify-self:center}
 :is(.go-video-intro,.go-campaign) .go-mp4{position:static;height:100%;max-height:36svh;width:100%;object-fit:contain}
 .go-media-note:not([hidden]){grid-row:4}
 .go-campaign:not(.is-ended) .go-replay:not([hidden]){display:inline-flex!important}
 .go-campaign:not(.is-ended) .go-side ul{display:none}
 .go-close{position:sticky;float:right;margin:0 0 8px 12px;right:auto;top:0;z-index:2;background:var(--plum)}
}
</style>`)
   .replace("    VDALOVideo.mount(el);","    el.setAttribute('data-manual', '');\n    window.VDALOVideo?.mount(el);")
   .replaceAll('VDALOVideo.scenes.includes(', 'window.VDALOVideo?.scenes.includes(')
   .replace('VDALOVideo.scenes.filter(', '(window.VDALOVideo?.scenes || []).filter(')
   .replace('↻ Ще раз</button>', 'Відтворити відео</button>')
   .replace("  document.getElementById('go-replay').addEventListener('click', () => { go.classList.remove('is-ended'); vdv.vdv.replay(); });",`  const media = document.getElementById('go-mp4');
  const videoButton = document.getElementById('go-replay');
  const mediaNote = document.getElementById('go-media-note');
  const noAutoplay = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setVideoButton(label) { videoButton.textContent = label; }
  function pauseCampaignMedia() {
    media?.pause();
    vdv.vdv?.pause();
    setVideoButton(vdv.vdv?.ended ? 'Переглянути ще раз' : 'Відтворити відео');
  }
  if (media) {
    vdv.hidden = true;
    media.hidden = false;
    videoButton.hidden = true;
    const useAnimation = () => {
      media.hidden = true;
      vdv.hidden = false;
      mediaNote.hidden = false;
      mediaNote.textContent = 'Відео не завантажилося. Можете переглянути коротку анімацію або відкрити форму заявки.';
      videoButton.hidden = !vdv.vdv;
      if (!vdv.vdv) mediaNote.textContent = 'Відео не завантажилося. Заявку можна залишити вище.';
    };
    media.addEventListener('error', useAnimation);
    if (media.error) useAnimation();
    media.addEventListener('timeupdate', () => { watched = media.duration ? Math.round(media.currentTime / media.duration * 100) : 0; });
    media.addEventListener('ended', () => { watched = 100; go.classList.add('is-ended'); emit('video-end', {video: document.getElementById('go-video-name').value || vdv.dataset.scenario}); });
    if (!noAutoplay && !media.hidden) media.play().catch(() => {});
  } else if (vdv.vdv) {
    if (!noAutoplay && !document.hidden) { vdv.vdv.play(); setVideoButton('Призупинити'); }
  } else {
    videoButton.hidden = true;
    mediaNote.hidden = false;
    mediaNote.textContent = 'Відео не завантажилося. Заявку можна залишити вище.';
  }
  vdv.addEventListener('vdv:end', () => setVideoButton('Переглянути ще раз'));
  videoButton.addEventListener('click', () => {
    const player = vdv.vdv;
    if (!player) return;
    if (player.playing) { pauseCampaignMedia(); return; }
    if (player.ended) { go.classList.remove('is-ended'); watched = 0; player.replay(); }
    else player.play();
    setVideoButton('Призупинити');
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseCampaignMedia(); });`)
   .replace("document.getElementById('go-funnel').value = f;",`document.getElementById('go-funnel').value = f || ${JSON.stringify(funnel)};`)
   .replace('const open = () => {','const open = () => { pauseCampaignMedia();')
   .replace("input:not([type=\"hidden\"]):not([disabled]),a[href]", "input:not([type=\"hidden\"]):not([tabindex=\"-1\"]):not([disabled]),select:not([disabled]),a[href]")
   .replace('class="go-thanks" aria-live="polite"', 'class="go-thanks" role="status" tabindex="-1"')
   .replace('id="go-form" data-clarity-mask', 'id="go-form" method="post" action="/api/funnels/top5" data-clarity-mask')
   .replace('aria-modal="true" aria-labelledby="go-sheet-title"', 'aria-modal="true" aria-label="Запит на 14-денний тест"')
   .replace("sheet.classList.add('done');", "sheet.classList.add('done'); sheet.querySelector('.go-thanks').focus();")
   .replace("document.getElementById('go-phone').focus();", "(sheet.classList.contains('done') ? sheet.querySelector('.go-thanks') : document.getElementById('go-name')).focus();")
   .replace("err.textContent = 'Перевірте номер телефону'; return;", "err.textContent = 'Перевірте номер телефону'; $('go-phone').focus(); return;")
   .replace("err.textContent = 'Оберіть кількість номерів або юнітів'; return;", "err.textContent = 'Оберіть кількість номерів або юнітів'; sheet.querySelector('[data-name=rooms] button').focus(); return;")
   .replace("err.textContent = 'Підтвердьте згоду на обробку даних.'; return;", "err.textContent = 'Підтвердьте згоду на обробку даних.'; $('go-consent').focus(); return;")
   .replace("const button = e.submitter; button.disabled = true;", "const button = e.submitter || e.target.querySelector('[type=submit]'); if (button.disabled) return; button.disabled = true;")
   .replace("err.textContent = error.message || 'Не вдалося надіслати запит. Спробуйте ще раз.';", "err.textContent = error instanceof TypeError || error instanceof SyntaxError ? 'Не вдалося надіслати запит. Перевірте з’єднання та спробуйте ще раз.' : error.message;");
 }
 return html;
}
export async function renderCalculator(params,pathname){
 const m=pathname.match(/^\/k([1-5])\/?$/),id=Number(m?.[1]||params.get('k')||1);
 const metadata=calculatorMetadata[id];
 let html=common(await template('video-template.html'),metadata.title,metadata.description,`/k${id}`);
 html=html.replace('<h1 id="k-h1"></h1>',`<h1 id="k-h1">${metadata.h1}</h1>`);
 html=html.replace('document.title = `VDALO: ${cfg.eyebrow.toLowerCase()}: порахуйте`;',`document.title = ${JSON.stringify(metadata.title)};`);
 html=html.replace('<a class="k-logo" href="https://www.vdalo.tech/" aria-label="VDALO: головна"><i></i>VDALO</a>','<a class="k-logo" href="https://www.vdalo.tech/" aria-label="VDALO: головна"><img src="/v1/assets/vdalo-canonical-496.png?v=2" width="168" height="56" alt="VDALO"></a>').replace('.k-logo i{width:9px;height:9px;border-radius:50%;background:var(--pink)}','.k-logo img{display:block;width:auto;height:34px;object-fit:contain}');
 html=html.replace('14 днів безкоштовно · Без картки · Доступ одразу','14 днів тесту без оплати · Без картки · Після заявки узгодимо підключення').replace('Доступ до VDALO: одразу, на 14 днів безкоштовно','Подайте запит на 14-денний тест: команда VDALO узгодить наступний крок').replace('Без картки: після тесту обираєте тариф: або просто не продовжуєте','Без оплати за тестовий період. Умови підключення підтвердить команда VDALO').replace('Що буде після реєстрації','Що буде після запиту').replace('Отримати доступ на 14 днів','Запросити тест на 14 днів').replace('Безкоштовно, без картки. Доступ: одразу після реєстрації.','Запит на тест без оплати й банківської картки. Після надсилання ми зв’яжемося з вами.').replace('Без картки. Після 14 днів: тариф від 390 грн/міс, або просто не продовжуєте. Натискаючи кнопку, ви погоджуєтесь з умовами та обробкою даних.','Надсилаючи форму, ви погоджуєтесь на обробку даних для відповіді на запит. <a href="/privacy">Політика конфіденційності</a>.').replace('<h2>Доступ відкрито!</h2>\n      <p>Дані для входу: на вашому e-mail. 14 днів VDALO: безкоштовно.</p>\n      <!-- TODO(Codex): if registration returns a session or login URL, redirect there instead of showing this screen -->\n      <a class="go-link" id="go-login" href="https://www.vdalo.tech/">Увійти в VDALO →</a>','<h2>Запит надіслано</h2><p>Ми отримали ваші контакти й зв’яжемося з вами щодо тестового періоду.</p>');
 // K-page code picks the requested calculator while leaving the URL and attribution intact.
 html=html.replace("const id = (location.pathname.match(/^\\/k([1-5])\\/?$/) || [])[1] || params.get('k') || '1';",`const id = '${id}';`);
 html=html.replace("$('go-source').value = params.get('src') || params.get('utm_source') || 'sms2';","$('go-source').value = params.get('src') || 'sms2';");
 return html;
}
export {assetNames};
