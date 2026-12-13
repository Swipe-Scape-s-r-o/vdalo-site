import {readFileSync} from 'node:fs';
import articles from './content/site-booking-2026-12/articles.json' with {type:'json'};

const publishedDate='2026-12-13';

export const siteBookingGuides=articles.map(({slug,cover,...article})=>Object.freeze({
 ...article,
 slug:'/blog/'+slug,
 lead:article.description,
 image:'/assets/'+cover,
 imageWidth:1672,
 imageHeight:941,
 breadcrumbLabel:article.headline,
 authorSlug:'redaktsiia-vdalo',
 publishedDate,
 topic:slug==='broniuvannia-z-instagram-dlia-hoteliu'?'Продажі готелю':'Бронювання, PMS і канали',
 category:slug==='broniuvannia-z-instagram-dlia-hoteliu'?'hotel-marketing-sales':'booking-pms',
 pillar:slug==='yak-stvoryty-sait-hoteliu-z-broniuvanniam',
 body:readFileSync(new URL('./content/site-booking-2026-12/'+slug+'.md',import.meta.url),'utf8').trim(),
}));
