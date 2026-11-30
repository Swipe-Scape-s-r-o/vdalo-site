import {readFileSync} from 'node:fs';
import {assetVersion} from './assets.mjs';
import {escapeHtml as e} from './content-revisions/html-fragments.mjs';
import {seoPageBriefs} from './seo-brief-pages.mjs';

const brief = seoPageBriefs['19'];
const columns = ['Локальний ID', 'Час', 'Подія', 'Номер або дати', 'Відповідальний', 'Результат у PMS', 'Хто звірив'];
const sample = [
  ['R-01', '14:05', 'Нова заявка', 'А12, 12–14 червня', 'Адміністратор зміни', 'Уже надійшла з каналу', 'Старший зміни'],
  ['R-02', '14:20', 'Зміна дати', 'Б07, виїзд 15 червня', 'Адміністратор зміни', 'Зміну внесено один раз', 'Старший зміни'],
  ['R-03', '14:35', 'Розбіжність', 'В03, заїзд 13 червня', 'Координатор', 'Відкрито до звірки о 16:00', ''],
];
const sectionId = brief.action[1].slice(1);
const csv = 'data:text/csv;charset=utf-8,' + encodeURIComponent('\uFEFF' + columns.join(',') + '\r\n');

function table(caption, rows, className = '') {
  const head = columns.map(column => `<th scope="col">${e(column)}</th>`).join('');
  const body = rows.map(row => `<tr>${row.map(cell => `<td>${e(cell)}</td>`).join('')}</tr>`).join('');
  return `<table class="reserve-table ${className}"><caption>${e(caption)}</caption><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

function renderReserveLog() {
  const blanks = Array.from({length: 8}, () => columns.map(() => ''));
  return `<section id="${sectionId}" tabindex="-1">
    <h2>Резервний журнал зміни</h2>
    <div class="reserve-controls">
      <p>Під час навчальної зміни відпрацюйте три різні результати. Для роботи завантажте чистий бланк або надрукуйте його.</p>
      <a class="button" download="vdalo-reserve-log.csv" href="${csv}">Завантажити чистий CSV</a>
      <button class="button outline" type="button" data-reserve-print hidden>Друкувати</button>
    </div>
    <div class="article-table-wrap reserve-sample" tabindex="0" role="region" aria-label="Навчальна таблиця резервного журналу">
      ${table('Навчальний приклад. Умовні записи', sample)}
    </div>
    ${table('Чистий бланк', blanks, 'reserve-print-blank')}
  </section>`;
}

export const reserveLogGuide = {
  slug: brief.path,
  headline: brief.h1,
  title: brief.title,
  description: brief.description,
  image: '/assets/blog-hotel-downtime-desk.jpg',
  imageAlt: 'Адміністраторка готелю біля ноутбука й відкритого журналу на стійці рецепції',
  imageWidth: 1536,
  imageHeight: 1024,
  minutes: 8,
  body: readFileSync(new URL('./content/seo-page-briefs/hotel-downtime-plan.md', import.meta.url), 'utf8'),
  authorSlug: 'oleh-stepeniev',
  pendingPublicationDate: true,
  topic: 'Рецепція та операції готелю',
  category: 'hotel-operations',
  action: [brief.action[1], brief.action[0]],
  worksheet: {
    id: sectionId,
    title: 'Резервний журнал зміни',
    render: renderReserveLog,
    assets: `<link rel="stylesheet" href="/v1/reserve-log.css?v=${assetVersion('reserve-log.css')}"><script src="/v1/reserve-log.js?v=${assetVersion('reserve-log.js')}" defer></script>`,
  },
};
