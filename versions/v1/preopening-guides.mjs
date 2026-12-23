import {readFileSync} from 'node:fs';
import records from './content/preopening/articles.json' with {type:'json'};

export const preopeningGuides = records.map(({slug, cover, ...article}) => Object.freeze({
  ...article,
  slug: '/blog/' + slug,
  lead: article.description,
  image: '/assets/' + cover,
  imageWidth: 1440,
  imageHeight: 810,
  breadcrumbLabel: article.headline,
  authorSlug: 'redaktsiia-vdalo',
  pendingPublicationDate: true,
  nofollowExternalLinks: true,
  category: 'hotel-marketing-sales',
  topic: 'Продажі готелю',
  body: readFileSync(new URL('./content/preopening/' + slug + '.md', import.meta.url), 'utf8').trim(),
}));
