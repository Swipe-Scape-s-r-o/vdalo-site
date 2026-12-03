import { readFileSync } from 'node:fs';
import { renderArticleMarkdown } from './article-markdown.mjs';

const content = file => readFileSync(new URL(`./qr-articles/${file}`, import.meta.url), 'utf8');
const prepare = (file, meta) => {
  const rendered = renderArticleMarkdown(content(file));
  return { ...meta, bodyHtml: rendered.html, toc: rendered.toc.filter(([heading]) => heading.toLocaleLowerCase('uk') !== 'зміст') };
};

export const qrArticles = [
  prepare('qr-kody-dlya-goteliv.md', {
    slug: '/blog/qr-kody-dlya-goteliv',
    title: 'QR-коди для готелів: 35 сценаріїв і приклади | VDALO',
    headline: 'QR-коди для готелів: 35 способів використання та практичні приклади',
    description: 'Де використовувати QR-коди в готелі: Wi-Fi, рецепція, номер, меню, бронювання й відгуки. 35 ідей, таблиця вибору, шаблони та поради з друку.',
    image: '/assets/blog-hotel-qr-reception-vdalo.webp',
    alt: 'Орися показує Данилові QR-картку на стійці рецепції.',
    tag: 'QR-КОДИ ДЛЯ ГОТЕЛІВ',
    minutes: 13,
    lead: '35 сценаріїв для готелю, апартаментів, хостелу чи бази відпочинку. Оберіть QR для конкретної задачі гостя, перевірте сторінку за ним і підготуйте код до друку.',
    publishedDate: '2026-10-15',
    modifiedDate: '2026-10-23',
    disableActionSection: true,
    links: [
      ['/blog/qr-wifi-dlya-gotelyu', 'Інструкція зі створення Wi-Fi QR'],
      ['/blog/qr-kartka-v-nomer-gotelyu', 'Шаблони QR-картки в номер'],
      ['/tools/qr-studio/', 'Відкрити QR Studio'],
      ['/blog/qr-kody-dlya-restoranu', 'QR-маркетинг ресторану: від переходу до замовлення'],
    ],
  }),
  prepare('qr-wifi-dlya-gotelyu.md', {
    slug: '/blog/qr-wifi-dlya-gotelyu',
    title: 'QR-код Wi-Fi для готелю: як створити й перевірити | VDALO',
    headline: 'Як зробити QR-код Wi-Fi для гостей готелю: покрокова інструкція',
    description: 'Як зробити QR для гостьового Wi-Fi: назва мережі, пароль, тип захисту, друк та перевірка на iPhone й Android. Зразки тексту для картки.',
    image: '/assets/blog-qr-wifi-natural-vdalo.webp',
    alt: 'Ярина тримає смартфон біля QR-картки гостьового Wi-Fi.',
    tag: 'WI-FI ДЛЯ ГОСТЕЙ',
    minutes: 9,
    lead: 'SSID, тип захисту, пароль і перевірка на телефонах. Покроково покажемо, як підготувати QR для гостьової мережі, надрукувати картку й уникнути типових помилок.',
    publishedDate: '2026-10-15',
    modifiedDate: '2026-10-23',
    disableActionSection: true,
    links: [
      ['/blog/qr-kody-dlya-goteliv', '35 сценаріїв QR-кодів у готелі'],
      ['/blog/qr-kartka-v-nomer-gotelyu', 'Як оформити картку з QR у номер'],
      ['/tools/qr-studio/', 'Створити Wi-Fi QR у VDALO'],
    ],
  }),
  prepare('qr-kartka-v-nomer-gotelyu.md', {
    slug: '/blog/qr-kartka-v-nomer-gotelyu',
    title: 'QR-картка в номер готелю: шаблони й друк | VDALO',
    headline: 'QR-картка в номер готелю: що додати, як оформити та надрукувати',
    description: 'Що розмістити на QR-картці в номері готелю: Wi-Fi, правила, меню, рецепція. Три готові тексти, формати A6/A5 і чекліст перед друком.',
    image: '/assets/blog-qr-room-card-natural.jpg',
    alt: 'Друковані картки з QR-кодом та інформаційними символами на тумбі готельного номера',
    tag: 'QR-КАРТКА В НОМЕР',
    minutes: 10,
    lead: 'Оберіть один або два QR-коди, підготуйте підписи й контакт рецепції. У статті є три готові тексти для карток, поради щодо формату та чекліст перед тиражем.',
    publishedDate: '2026-10-15',
    modifiedDate: '2026-10-23',
    disableActionSection: true,
    links: [
      ['/blog/qr-kody-dlya-goteliv', '35 сценаріїв QR-кодів для готелю'],
      ['/blog/qr-wifi-dlya-gotelyu', 'Покрокова інструкція Wi-Fi QR'],
      ['/tools/qr-studio/', 'Створити QR-код у VDALO'],
    ],
  }),
  prepare('qr-kody-dlya-restoranu.md', {
    slug: '/blog/qr-kody-dlya-restoranu',
    title: 'QR-коди для ресторану: маркетинг і продажі | VDALO',
    headline: 'QR-коди для ресторану: маркетинг і повторні візити',
    description: 'Практичний план QR-маркетингу ресторану: меню, бронювання, банкети, повторні візити, UTM-мітки, приклади закликів і вимірювання результатів.',
    image: '/assets/blog-restaurant-qr-menu-vdalo.webp',
    alt: 'Ярина відкриває QR-меню на телефоні в готельному ресторані.',
    imageWidth: 1672,
    imageHeight: 941,
    tag: 'МАРКЕТИНГ РЕСТОРАНУ',
    lead: 'Меню, бронювання, банкети й повторні замовлення. Практичний план QR-маркетингу: що показати гостю, як команді обробити запит і як виміряти результат.',
    authorSlug: 'kostiantyn-tripailo',
    publishedDate: '2026-10-23',
    modifiedDate: '2026-10-23',
    disableActionSection: true,
    links: [
      ['/tools/qr-studio/', 'Створити URL-код у QR Studio VDALO'],
      ['/blog/qr-kody-dlya-goteliv', '35 гостьових сценаріїв QR-кодів'],
      ['/blog/yak-gotelyu-prodavaty-dodatkovi-poslugy', 'Як організувати замовлення додаткових послуг'],
      ['/authors/kostiantyn-tripailo', 'Досвід і статті Костянтина Тріпайла'],
    ],
  }),
];
