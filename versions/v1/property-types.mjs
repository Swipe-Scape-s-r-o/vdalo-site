import {assetUrl} from './assets.mjs';

export const propertyDirectoryPath = '/solutions#property-types';

export const hostelArtwork = {
  artwork:'hostel-reception',
  alt:'Рецепція й кухня хостелу з видом на двоярусне ліжко в сусідній кімнаті',
};

export function propertyArtworkUrl(artwork, width) {
  return `/v1${assetUrl(`home-property-${artwork}-${width}.webp`)}`;
}

export const propertyTypes = [
  {
    key:'aparthotels',
    label:'Апарт-готелі',
    singularLabel:'Апарт-готель',
    artwork:'aparthotels-vdalo',
    menuLabel:'Для апарт-готелів',
    href:'/solutions/apartments#aparthotel-workflow',
    alt:'Багатоповерховий апарт-готель із балконами',
    icon:'apartment',
    scenario:'Продовжити проживання та узгодити нову дату виїзду.'
  },
  {
    key:'hotels',
    label:'Готелі',
    singularLabel:'Готель',
    artwork:'hotel-ukrainian',
    menuLabel:'Для готелів',
    href:'/solutions#independent-hotel-workflow',
    alt:'Триповерховий готель зі світлим фасадом і накритим входом',
    icon:'hotel',
    scenario:'Підготувати номер до раннього заїзду.'
  },
  {
    key:'holiday-parks',
    label:'Бази відпочинку',
    singularLabel:'База відпочинку',
    artwork:'holiday-park-forest',
    menuLabel:'Для баз відпочинку',
    href:'/solutions#holiday-parks',
    alt:'Дерев’яні будиночки з терасами й стежкою серед сосен',
    icon:'resort',
    scenario:'Узгодити підготовку номерів і будиночків до заїзду.'
  },
  {
    key:'cottages',
    label:'Котеджі й будиночки',
    singularLabel:'Котедж або будиночок',
    artwork:'cottages-vdalo',
    menuLabel:'Для котеджів і будиночків',
    href:'/solutions/glamping#cottage-complex-workflow',
    alt:'Дерев’яний котедж із високим трикутним дахом',
    icon:'glamping',
    scenario:'Підготувати котедж після виїзду й передати гостю інструкції.'
  },
  {
    key:'guesthouses',
    label:'Садиби й гостьові будинки',
    singularLabel:'Садиба',
    artwork:'guesthouses-vdalo',
    menuLabel:'Для садиб і гостьових будинків',
    href:'/solutions#guesthouses',
    alt:'Гостьовий будинок із верандою й садом',
    icon:'guesthouse',
    scenario:'Звірити вільні дати, якщо у вас дві кімнати.'
  },
  {
    key:'apartments',
    label:'Апартаменти',
    singularLabel:'Апартамент',
    artwork:'apartments-vdalo',
    menuLabel:'Для апартаментів',
    href:'/solutions/apartments',
    alt:'Апартамент зі скляним фасадом та окремими житловими зонами',
    icon:'apartment',
    scenario:'Звірити бронювання й прибирання за різними адресами.'
  },
  {
    key:'glamping',
    label:'Глемпінги',
    singularLabel:'Глемпінг',
    artwork:'glamping-single-dome',
    menuLabel:'Для глемпінгів',
    href:'/solutions/glamping',
    alt:'Купольний намет глемпінгу з панорамним вікном і дерев’яною терасою',
    icon:'glamping',
    scenario:'Перевірити доступність житла на вихідні й підготувати заїзд.'
  },
  {
    key:'camping',
    label:'Кемпінги',
    singularLabel:'Кемпінг',
    artwork:'camping-vdalo',
    menuLabel:'Для кемпінгів',
    href:'/solutions#camping',
    alt:'Караван і намет поруч із невеликою спорудою кемпінгу',
    icon:'camping',
    scenario:'Підібрати місце для автодому й підготувати пізній заїзд.'
  },
  {
    key:'resorts',
    label:'Курортні комплекси',
    singularLabel:'Курортний комплекс',
    artwork:'resort-carpathian',
    menuLabel:'Для курортних комплексів',
    href:'/solutions#resorts',
    alt:'Курортний комплекс із дерев’яними балконами та відкритим басейном',
    icon:'resort',
    scenario:'Узгодити проживання й час додаткової послуги.'
  },
  {
    key:'hostels',
    label:'Хостели',
    singularLabel:'Хостел',
    ...hostelArtwork,
    menuLabel:'Для хостелів',
    href:'/solutions#hostels',
    icon:'hostel',
    scenario:'Звірити доступність окремих ліжок і приватних кімнат.'
  }
];
