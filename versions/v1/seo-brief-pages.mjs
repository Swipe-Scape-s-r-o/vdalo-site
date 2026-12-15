import {readFileSync} from 'node:fs';
import {escapeHtml as e} from './content-revisions/html-fragments.mjs';

export const seoPageBriefs = JSON.parse(readFileSync(new URL('./content/seo-page-briefs/pages.json', import.meta.url), 'utf8'));

const publicBriefRoutes = {
  '/solutions/apartments': '03',
  '/hotel-hms': '07',
  '/integrations/hotels24': '16',
};
const privateBriefRoutes = new Map(Object.entries(seoPageBriefs)
  .filter(([id]) => !['03', '07', '16', '19'].includes(id))
  .map(([id, brief]) => [brief.path, id]));
const methodIds = {
  '23': 'pms-review-topics',
  '24': 'hotel-pms-selection-interviews',
  '25': 'direct-booking-case-check',
  '27': 'hotel-pilot-case-check',
  '28': 'hotel-restaurant-case-check',
};

function practiceSection(id, brief, target = 'brief-example', publicPage = false) {
  const [columns, rows] = brief.table;
  const isMethod = Number(id) >= 22;
  const note = isMethod
    ? 'Бланк збору. Заповнюється за погодженими первинними матеріалами.'
    : ['15', '17', '18'].includes(id) ? 'Бланк приймання підключення.' : 'Навчальний приклад. Дані наведено для перевірки сценарію.';
  const caption = brief.practice.replace(/^(?:Демонстрація |Таблиця |Календар |Візуал |Часова шкала )/, '');
  const [href, label] = brief.related;
  const headers = columns.map(column => `<th scope="col">${e(column)}</th>`).join('');
  const records = rows.map(([first, ...cells]) => `<tr><th scope="row">${e(first)}</th>${cells.map(cell => `<td>${e(cell)}</td>`).join('')}</tr>`).join('');
  const link = href !== brief.action[1] ? `<p><a href="${e(href)}">${e(label)}</a></p>` : '';
  const scrollOnMobile = isMethod || publicPage;
  const scrollHint = scrollOnMobile ? '<p class="seo-brief-scroll-note">Гортайте таблицю вбік, щоб побачити всі колонки.</p>' : '';
  const tableClass = scrollOnMobile ? 'seo-brief-table seo-brief-table--wide' : 'seo-brief-table';
  const content = `<p class="seo-note">${e(note)}</p>${scrollHint}<div class="${tableClass}" role="region" aria-label="${e(caption)}" tabindex="0"><table class="product-release-table"><caption>${e(caption)}</caption><thead><tr>${headers}</tr></thead><tbody>${records}</tbody></table></div>${link}`;
  return ['', caption, content, target];
}

function methodSections(id, brief) {
  return brief.sections.map(([title, copy], index) => [
    '', title, `<p>${e(copy)}</p>`, index === 0 ? methodIds[id] || 'brief-method' : undefined,
  ]);
}

function faqHtml(faq) {
  const answers = faq.map(([question, answer]) => `<details><summary>${e(question)}</summary><p>${e(answer)}</p></details>`).join('');
  return `<div class="product-release-faq">${answers}</div>`;
}

export function preparePageBrief(base, pathname, {preview, product}) {
  const id = preview ? privateBriefRoutes.get(pathname) : publicBriefRoutes[pathname];
  if (!id) return base;
  const brief = seoPageBriefs[id];

  if (!preview) {
    const target = id === '03' ? 'aparthotel-booking-check' : id === '07' ? 'guest-request-handoff' : 'hotels24-manual-check';
    const practice = practiceSection(id, brief, target, true);
    const [label, href] = brief.action;
    practice[2] += faqHtml(brief.faq) + `<p><a class="button" data-location="seo-brief-example" href="${e(href)}"${id==='16'&&href==='/contact'?' data-open="audit" data-interest="Підключення Hotels24.ua" data-form-context="channels"':''}>${e(label)}</a></p>`;
    return {...base, briefSection: practice};
  }

  const [cta, ctaHref] = brief.action;
  const {title, description, h1, lead, faq} = brief;
  const isMethod = Number(id) >= 22;
  const exampleId = ctaHref.startsWith('#') ? ctaHref.slice(1) : 'brief-example';
  const example = practiceSection(id, brief, exampleId);

  if (product) {
    const [columns, rows] = brief.table;
    return {
      ...base, title, description, h1, lead, cta, ctaHref, faq,
      table: {title: example[1], columns, rows, note: 'Навчальний приклад. Перед запуском відтворіть обидві спроби на тестових об’єктах.'},
    };
  }

  // Existing product workflows keep their demo, section anchors and factual caveats.
  // Research and case drafts show the matching method until primary data is ready.
  const body = isMethod || !base ? methodSections(id, brief) : base.sections;
  const isFaq = ([, heading]) => /Поширені запитання|Часті запитання/.test(heading);
  const sections = body.some(isFaq)
    ? body.map(section => isFaq(section) ? [section[0], section[1], faqHtml(faq), section[3]] : section)
    : [...body, ['', 'Поширені запитання', faqHtml(faq)]];
  sections.splice(sections.findIndex(isFaq), 0, example);
  const methodTarget = '#' + (methodIds[id] || 'brief-method');
  const useMethodTarget = isMethod && (ctaHref.startsWith('#') || !base?.heroSecondaryHref);
  return {
    ...base, title, description, h1, lead, sections,
    previewNote: isMethod
      ? 'Внутрішній перегляд. Редакційна підготовка триває. Результати додамо після збору та звірки матеріалів.'
      : base?.previewNote || 'Внутрішній перегляд. Приклад призначено для звірки сценарію.',
    heroCta: cta, heroPrimaryHref: ctaHref,
    heroSecondary: useMethodTarget ? 'До методики' : base?.heroSecondary || 'Переглянути приклад',
    heroSecondaryHref: useMethodTarget ? methodTarget : base?.heroSecondaryHref || '#brief-example',
    sectionLinks: [...(isMethod ? [] : base?.sectionLinks || []), ...(ctaHref.startsWith('#') ? [] : [['#brief-example', 'Практична звірка']])],
    heroPreview: base?.heroPreview || (!base ? {
      caption: example[1], icon: pathname.startsWith('/solutions/') ? 'booking' : 'reports',
      rows: brief.table[1].slice(0, 3).map(([label, value]) => [label, value]),
      note: isMethod ? 'Робочий бланк' : 'Навчальний приклад',
    } : undefined),
  };
}
