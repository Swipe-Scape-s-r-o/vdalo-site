import {readFileSync} from 'node:fs';
import records from './content/pms-launch/articles.json' with {type:'json'};

export const pmsLaunchGuides = records.map(({slug, cover, ...article}) => Object.freeze({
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
  category: 'automation',
  topic: 'Автоматизація роботи готелю',
  body: readFileSync(new URL('./content/pms-launch/' + slug + '.md', import.meta.url), 'utf8').trim(),
}));
