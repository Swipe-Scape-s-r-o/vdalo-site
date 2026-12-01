import {assetUrl} from './assets.mjs';
import {icon} from './ui.mjs';
import {escapeHtml as e} from './content-revisions/html-fragments.mjs';
import {propertyDirectoryPath,propertyTypes} from './property-types.mjs';

const sizes = '(max-width: 700px) calc(100vw - 40px), (max-width: 1320px) 51vw, 635px';
const widths = [480, 768, 1200];
const slides = propertyTypes.map(({key, label, alt, href}) => {
  const image = width => `/v1${assetUrl(`home-property-${key}-${width}.webp`)}`;
  return {label, alt, href, src: image(768), srcset: widths.map(width => `${image(width)} ${width}w`).join(', ')};
});

export const homeHeroImage = {...slides[0], sizes};

export function renderHomePropertyTypes() {
  const hero = homeHeroImage;
  const settings = JSON.stringify(slides).replaceAll('<', '\\u003c');
  return `<section class="home-hero-media home-properties" aria-label="Типи об’єктів гостинності" data-home-properties>
    <div class="home-properties-frame" data-property-frame><img src="${hero.src}" srcset="${hero.srcset}" sizes="${hero.sizes}" width="1200" height="800" alt="${e(hero.alt)}" fetchpriority="high" decoding="async"></div>
    <div class="home-properties-details">
      <div class="home-properties-caption">
        <a data-property-link href="${e(hero.href)}"><span>${e(hero.label)}</span> ${icon('arrow')}</a>
        <span data-property-label hidden>${e(hero.label)}</span>
        <a class="home-properties-all" href="${propertyDirectoryPath}">Усі типи об’єктів</a>
      </div>
      <div class="home-properties-controls" data-property-controls hidden>
        <span class="home-properties-position" aria-hidden="true" data-property-position>1 / ${slides.length}</span>
        <button type="button" class="home-properties-previous" aria-label="Попередній тип об’єкта" data-property-step="-1">${icon('arrow')}</button>
        <button type="button" aria-label="Наступний тип об’єкта" data-property-step="1">${icon('arrow')}</button>
        <button type="button" class="home-properties-toggle" aria-label="Призупинити автоматичне гортання" data-property-toggle><span aria-hidden="true">Ⅱ</span></button>
      </div>
    </div>
    <span class="home-properties-announcement" role="status" data-property-announcement></span>
    <script type="application/json" data-property-slides>${settings}</script>
  </section>`;
}
