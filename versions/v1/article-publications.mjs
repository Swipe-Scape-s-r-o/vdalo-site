import {pmsLaunchGuides} from './pms-launch-guides.mjs';
import {preopeningGuides} from './preopening-guides.mjs';
// First public main release of each route, calendar day in Europe/Kyiv.
// Keep explicit URL lists: adding a new guide to a collection must never backdate it.
const publicationDates=new Map();

// PR #146 · b5246db · 2026-11-07T12:43:07+01:00
for(const slug of [
 '/blog/booking-auto-replenishment-skasuvannya',
 '/blog/bronyuvannya-telefonom-mesendzherakh',
 '/blog/channel-manager-perevirky-pered-sezonom',
 '/blog/mapping-nomeriv-i-taryfiv',
 '/blog/overbuking-booking-com',
 '/blog/overbuking-u-goteli',
 '/blog/pms-booking-rizna-dostupnist',
 '/blog/shcho-robyty-pry-overbukingu',
 '/blog/stop-sell-remont-nomera',
 '/blog/vartist-overbukingu-gotelyu',
 '/blog/yak-pidkliuchyty-booking-com-do-pms',
 '/blog/yak-unyknuty-overbukingu-bez-channel-manager',
])publicationDates.set(slug,'2026-11-07');

// PR #196 · d72164c · 2026-12-03T19:01:39+01:00
for(const slug of [
 '/blog/airbnb-zvirka-ogoloshen-apartamentiv',
 '/blog/broniuvannia-ta-keruvannia-glempinhom',
 '/blog/google-business-profile-hotel',
 '/blog/group-bookings-rooming-list',
 '/blog/hms-shlyah-gostya-v-goteli',
 '/blog/hotel-booking-lead-time',
 '/blog/hotel-channel-mix',
 '/blog/hotel-corporate-rates',
 '/blog/hotel-corporate-sales',
 '/blog/hotel-downtime-plan',
 '/blog/hotel-early-check-in-handoff',
 '/blog/hotel-google-booking-links',
 '/blog/hotel-guest-reviews',
 '/blog/hotel-maintenance-ticket-example',
 '/blog/hotel-morning-briefing',
 '/blog/hotel-no-show',
 '/blog/hotel-occupancy-forecast',
 '/blog/hotel-one-night-gaps',
 '/blog/hotel-parking-directions',
 '/blog/hotel-rate-plans',
 '/blog/hotel-rate-restrictions',
 '/blog/hotel-room-allotment',
 '/blog/hotel-room-renovation-budget',
 '/blog/hotel-season-preparation',
 '/blog/hotel-service-booking-confirmation',
 '/blog/hotel-service-request-reply',
 '/blog/hotel-spa-upsell',
 '/blog/hotel-waiting-list',
 '/blog/hotel-website-conversion',
 '/blog/kanal-ne-prodaie-shablon-intsydentu',
 '/blog/keruvannia-apartamentamy-kilka-adres',
 '/blog/matrytsia-rolei-apartamenty-kilka-adres',
 '/blog/mezhy-tsiny-avtopilota-hoteliu',
 '/blog/night-audit-hotel',
 '/blog/night-front-desk',
 '/blog/opening-hotel-operations',
 '/blog/pidhotovka-budynochkiv-do-zaizdiv-na-vykhidnykh',
 '/blog/prybyrannia-zaselennia-apartamentiv-dvi-adresy',
 '/blog/room-setup-special-requests',
 '/blog/samozaselennia-ne-spratsiuvav-dostup',
 '/blog/shcho-take-erp-dlya-gotelyu',
 '/blog/vrbo-perevirka-broniuvannia-tsiloho-budynku',
 '/blog/weekend-room-rate-by-date',
 '/blog/yak-pereviryty-ai-pomichnyka-hoteliu',
 '/blog/yak-pryiniaty-zminu-na-retseptsii',
 '/blog/yak-zviryty-folio-gostia',
])publicationDates.set(slug,'2026-12-03');

// PR #205 · 43aadeb · 2026-12-11T23:21:54+01:00
for(const slug of [
 '/blog/airbnb-hotels-2026-yak-dodaty-gotel',
 '/blog/oboviazky-administratora-hoteliu',
 '/blog/trendy-gotelnoho-biznesu',
])publicationDates.set(slug,'2026-12-12');

// PR #232 · 0f68897 · 2026-12-17T21:41:10+01:00
for(const slug of [
 '/blog/booking-com-dlia-hoteliu-v-ukraini',
 '/blog/yak-dodaty-hotel-na-booking-com',
 '/blog/chomu-nemaie-broniuvan-na-booking-com',
 '/blog/komisiia-booking-com-dlia-hoteliu',
 '/blog/chomu-na-booking-com-deshevshe',
 '/blog/dzherelo-broniuvannia-hoteliu',
])publicationDates.set(slug,'2026-12-17');

for(const slug of [
 '/blog/yak-pidvyshchyty-zavantazhennia-hoteliu',
 '/blog/zavantazhennia-hoteliu-v-budni',
 '/blog/vidpovid-na-zapyt-pro-vilni-nomery',
 '/blog/okupnist-kanalu-broniuvannia',
 '/blog/znyzhka-za-48-hodyn-do-zaizdu',
])publicationDates.set(slug,'2026-12-21');

for(const {slug} of pmsLaunchGuides)publicationDates.set(slug,'2026-12-28');
for(const {slug} of preopeningGuides)publicationDates.set(slug,'2026-12-23');

export function publishedGuide(guide){
 const publishedDate=publicationDates.get(guide.slug);
 if(!publishedDate||guide.publishedDate)return guide;
 const {pendingPublicationDate,...details}=guide;
 return Object.freeze({...details,publishedDate});
}
