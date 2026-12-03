import { characterArticleCaptions } from './character-article-captions.mjs';
import { elements, escapeHtml, hasClass } from './content-revisions/html-fragments.mjs';

const fileName = source => (source ?? '').split(/[?#]/, 1)[0].split('/').at(-1);

function describeEditorialCover(html, route){
 const caption = characterArticleCaptions[route];
 if(!caption && !route.startsWith('/cases/')) return html;

 const nodes = elements(html);
 const figure = nodes.find(node => node.tag === 'figure' && hasClass(node, 'article-cover'));
 const image = nodes.find(node => node.tag === 'img' && node.parent === figure);
 if(!figure || !image?.attrs.alt) return html;

 if(caption && !nodes.some(node => node.tag === 'figcaption' && node.parent === figure)){
  const offset = figure.closeStart;
  html = html.slice(0, offset) + `<figcaption>${escapeHtml(caption)}</figcaption>` + html.slice(offset);
 }

 const descriptions = [
  ['property', 'og:image', 'og:image:alt'],
  ['name', 'twitter:image', 'twitter:image:alt']
 ];
 for(const [attribute, imageKey, altKey] of descriptions){
  const metadata = nodes.findLast(node => node.tag === 'meta' && node.attrs[attribute] === imageKey);
  if(fileName(metadata?.attrs.content) !== fileName(image.attrs.src)) continue;
  const previous = new RegExp(`<meta\\s+${attribute}="${altKey}"[^>]*>`, 'g');
  const alt = `<meta ${attribute}="${altKey}" content="${escapeHtml(image.attrs.alt)}">`;
  html = html.replace(previous, '').replace('</head>', alt + '</head>');
 }
 return html;
}

// A strict allowlist keeps product pages and campaign funnels byte-for-byte intact.
export function normalizeNonproductMetadata(html,route){
 if(!/^\/(?:blog(?:\/|$)|cases(?:\/|$)|authors(?:\/|$)|about$|contact$|tools\/|tourist-tax\/(?!start(?:\/|$))|privacy(?:\/|$)|terms(?:\/|$)|cookies(?:\/|$))/.test(route))return html;
 const images=[...html.matchAll(/<meta property="og:image" content="([^"]*)"\s*\/?>/g)];
 if(images.length<2)return describeEditorialCover(html,route);
 const image=images.at(-1)[1],alts=[...html.matchAll(/<meta property="og:image:alt" content="([^"]*)"\s*\/?>/g)];
 const title=html.match(/<title>([\s\S]*?)<\/title>/)?.[1]||'';
 const description=html.match(/<meta name="description" content="([^"]*)"/)?.[1]||'';
 html=html.replace(/<meta property="og:image(?::(?:alt|width|height))?"[^>]*>/g,'').replace(/<meta name="twitter:(?:card|image|title|description)"[^>]*>/g,'');
 html=html.replace('</head>',`<meta property="og:image" content="${image}"><meta property="og:image:alt" content="${alts.at(-1)?.[1]||title}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${image}"></head>`);
 return describeEditorialCover(html,route);
}
