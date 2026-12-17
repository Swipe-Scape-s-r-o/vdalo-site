const fig=(heading,rows,scale,note)=>`<figure class="booking-insight"><figcaption>${heading}</figcaption>${rows.map(([t,v,s])=>`<div class="booking-bar"><span>${t}</span><progress aria-hidden="true" max="${scale}" value="${v}"></progress><span>${s}</span></div>`).join('')}<small>${note}</small></figure>`;
const charts={
 C0:[1,fig('Відвідування Booking.com з України, млн',[['Липень',6.56,'6,56'],['Серпень',5.69,'5,69'],['Вересень',3.66,'3,66'],['Жовтень',3.63,'3,63'],['Листопад',3.39,'3,39']],7,'Оцінки Semrush за липень–листопад 2026 року. Кілька візитів може здійснити одна людина.')],
 C3:[3,fig('Скільки залишається з однієї ночі',[['Без акції',3320,'3 320 ₴'],['З акцією',2988,'2 988 ₴']],4000,'Модель VDALO. За ціни 4 000 грн, знижки готелю 10% і витрат каналу 17% різниця становить 332 грн.')],
 C5:[3,fig('Де завершили бронювання 14 гостей, що знайшли готель на Booking.com',[['Booking.com',8,'8'],['Сайт',4,'4'],['Звернення',2,'2'] ],14,'Навчальний приклад. Два замовлення надійшли телефоном або в повідомленнях. Усі 14 враховано по одному разу.')]
};

import {readFileSync} from 'node:fs';
import records from './content/booking-ua/articles.json' with {type:'json'};

export const bookingUaGuides=records.map(({slug,cover,...article},index)=>Object.freeze({
 ...article,
 slug:'/blog/'+slug,
 lead:article.description,
 image:'/assets/'+cover,
 imageWidth:1600,
 imageHeight:900,
 breadcrumbLabel:article.headline,
 authorSlug:'redaktsiia-vdalo',
 pendingPublicationDate:true,
 nofollowExternalLinks:true,
 category:'booking-pms',
 topic:'Бронювання, PMS і канали',
 pillar:index===0,
 chart:charts['C'+index],
 body:readFileSync(new URL('./content/booking-ua/'+slug+'.md',import.meta.url),'utf8').trim(),
}));
