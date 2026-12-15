import {assetUrl} from './assets.mjs';
import {escapeHtml as e} from './content-revisions/html-fragments.mjs';
import {pmsScreens} from './product-figure.mjs';

const roomPhoto='vdalo-draft-linden-rooms.jpg';
export function channelFinder(path){
 if(path!=='/hotel-channel-manager')return '';
 return `<form class="channel-finder" role="search" aria-label="Швидка перевірка каналу" hidden>
  <label for="quick-channel">Де у вас бронюють гості?</label>
  <div><input type="search" id="quick-channel" maxlength="100" placeholder="Booking.com, Airbnb…" autocomplete="off" required>
  <button class="button" type="submit">Перевірити</button></div>
 </form>`;
}
export const productPreviewTargets={
 '/hotel-site-builder':'#site-widget-example',
 '/hotel-direct-booking':'#direct-booking-in-pms',
 '/hotel-guest-app':'#guest-options'
};
export function productPreload(path){
 if(!Object.hasOwn(productPreviewTargets,path))return '';
 const file=path==='/hotel-guest-app'?pmsScreens.guestArrival[0]:roomPhoto;
 return `<link rel="preload" as="image" href="${assetUrl(file)}" fetchpriority="high">`;
}
const room = () => `<img class="preview-room" src="${assetUrl(roomPhoto)}" alt="Світлий двомісний номер із великим вікном" width="600" height="400" fetchpriority="high">`;
const arrow = '<span aria-hidden="true">↗</span>';

export function productPreview(path) {
 if (path === '/hotel-guest-app') {
  const [file,width,height,alt]=pmsScreens.guestArrival;
  const src=assetUrl(file);
  return `<figure class="product-peek product-peek--phone">
   <a class="peek-device" href="${src}" aria-label="Збільшити гостьову сторінку демоготелю">
    <img src="${src}" width="${width}" height="${height}" alt="${e(alt)}" fetchpriority="high">
   </a>
   <figcaption>Демоготель · <a href="${src}">Відкрити повний розмір ${arrow}</a></figcaption>
  </figure>`;
 }
 if(path!=='/hotel-site-builder' && path!=='/hotel-direct-booking')return '';
 const site=path==='/hotel-site-builder';
 const guest=site
  ? `<div class="peek-browser"><div class="peek-bar"><i aria-hidden="true"></i>Сайт готелю</div>${room()}<div class="peek-photo-label">Номер «Стандарт»</div></div>`
  : `<div class="peek-browser"><div class="peek-bar"><i aria-hidden="true"></i>Віджет бронювання</div>${room()}<div class="peek-stay"><strong>Стандарт</strong><span>12–14 грудня · 2 гості</span><b>3 600 грн</b></div></div>`;
 const detail=site
  ? `<div class="peek-head">Бронювання <span>2 ночі</span></div>
     <div class="peek-dates"><span>Заїзд<b>12 грудня</b></span><span>Виїзд<b>14 грудня</b></span></div>
     <div class="peek-pair">2 гості <strong>3 600 грн</strong></div>`
  : `<div class="peek-head">У PMS <span>Підтверджено</span></div>
     <strong>Стандарт · 12–14 грудня</strong>
     <div class="peek-pair">Передоплата <b>900 грн</b></div>
     <div class="peek-pair">До сплати <b>2 700 грн</b></div>`;
 return `<figure class="product-peek ${site?'product-peek--site':'product-peek--direct'}">
   <div class="peek-stack">${guest}<div class="peek-detail">${detail}</div></div>
   <figcaption>Навчальний приклад · <a href="${productPreviewTargets[path]}">${site?'Відкрити віджет':'Переглянути запис у PMS'} <span aria-hidden="true">↓</span></a></figcaption>
  </figure>`;
}
const paths={
 '/hotel-site-builder':['booking,website','Порахувати сайт із бронюванням','Преміумсайт і модуль онлайн-бронювання','/cases/booking-widget-study-2118','Як перевірили віджети на 2 118 сайтах'],
 '/hotel-direct-booking':['booking','Порахувати з онлайн-бронюванням','Модуль бронювання для вашого сайту','/cases/direct-bookings-calendar','Як глемпінг отримує бронювання в календарі'],
 '/hotel-guest-app':['guest-page','Порахувати з гостьовою сторінкою','Персональна сторінка за посиланням або QR-кодом','/cases/guest-services-glamping','Як гості глемпінгу замовляють послуги'],
 '/hotel-channel-manager':['channels','Порахувати з Channel Manager','Ціна залежить від кількості одиниць розміщення','/integrations/booking-com','Як перевірити обмін із Booking.com']
};
export const hasProductPath=path=>Object.hasOwn(paths,path);
export function productPath(path) {
 const entry=paths[path];
 if(!entry)return '';
 const [modules,label,copy,href,more]=entry;
 return `<div class="seo-wrap product-path">
   <div><strong>${e(copy)}</strong><a href="${href}">${e(more)} ${arrow}</a></div>
   <a class="button" data-module-link="${modules}" href="/pricing?modules=${encodeURIComponent(modules)}#pricing-calculator">${e(label)} ${arrow}</a>
  </div>`;
}
