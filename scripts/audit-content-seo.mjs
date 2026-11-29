import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { caseSlugs } from '../versions/v1/cases.mjs';
import { editorialArticles } from '../versions/v1/article-library.mjs';
import { secondPassArticles } from '../versions/v1/article-second-pass.mjs';
import { overbookingArticles } from '../versions/v1/overbooking-articles.mjs';
import { pmsArticle } from '../versions/v1/article-pms.mjs';
import { pmsChoiceArticle } from '../versions/v1/article-pms-choice.mjs';
import { decodeText } from '../versions/v1/content-revisions/html-fragments.mjs';
import { renderRouteForReview } from './review-render.mjs';

const origin = 'https://www.vdalo.tech';
const articleRoutes = [pmsArticle.slug, pmsChoiceArticle.slug, ...editorialArticles.map(a => a.slug),
  ...secondPassArticles.map(a => a.slug), ...overbookingArticles.map(a => a.slug)];

export async function resolveContentLink(from, href, get) {
  let url;
  try { url = new URL(href, origin + from); }
  catch { return { error: 'invalid URL' }; }

  for (let hops = 0; hops <= 8; hops++) {
    if (url.origin !== origin) return null;
    const response = await get(url.pathname + url.search);
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.Location ?? response.headers.location;
      if (!location) return { error: 'redirect without Location' };
      const redirected = new URL(location, url);
      if (!location.includes('#')) redirected.hash = url.hash;
      url = redirected;
      continue;
    }
    if (response.status !== 200) return { error: 'HTTP ' + response.status };
    let id;
    try { id = decodeURIComponent(url.hash.slice(1)); }
    catch { return { error: 'malformed anchor' }; }
    if (id && !response.ids.has(id)) return { error: 'missing anchor #' + id };
    return { path: url.pathname };
  }
  return { error: 'too many redirects' };
}

async function auditContentSite() {
  const errors = [];
  const warnings = [];
  const cache = new Map();
  const get = route => {
    if (!cache.has(route)) cache.set(route, load(route));
    return cache.get(route);
  };

  async function load(route) {
    const response = await renderRouteForReview(route);
    if (response.status === 404 && route === '/tools/qr-studio/') {
      const source = new URL('../qr-lab/index.html', import.meta.url);
      if (existsSync(source)) {
        response.status = 200;
        response.html = readFileSync(source, 'utf8');
        warnings.push('QR Studio was checked from source HTML. Build it to verify the live route and assets.');
      }
    }
    response.ids = new Set([...response.html.matchAll(/\bid=["']([^"']+)["']/gi)].map(match => decodeText(match[1])));
    return response;
  }

  const sitemap = await get('/sitemap.xml');
  if (sitemap.status !== 200) throw new Error('Sitemap HTTP ' + sitemap.status);
  const routes = [...sitemap.html.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(decodeText(url)).pathname);
  const routeSet = new Set(routes);
  if (!routes.length || routeSet.size !== routes.length) throw new Error('Sitemap is empty or contains duplicate routes');

  const titleRoutes = new Map();
  const descriptionRoutes = new Map();
  const internalEdges = new Set();
  const incomingRoutes = new Set();
  const assets = new Set();
  for (const route of routes) {
    const {status,html} = await get(route);
    if (status !== 200) { errors.push(route + ': HTTP ' + status); continue; }
    const fail = reason => errors.push(route + ': ' + reason);
    const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim();
    const description = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1];
    const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i)?.[1];
    const h1Count = (html.match(/<h1\b/gi) || []).length;
    if (/\u2014|&mdash;|&#0*8212;|&#x0*2014;/i.test(html)) fail('public HTML contains the prohibited U+2014 dash');
    if (!html.includes('<html lang="uk">')) fail('missing Ukrainian document language');
    if (!title) fail('missing title');
    if (!description) fail('missing meta description');
    if (canonical !== origin + route) fail('incorrect canonical: ' + canonical);
    if (/https:\/\/vdalo\.tech(?=\/|["'])/i.test(html)) fail('contains an absolute first-party URL on the non-canonical host');
    if (h1Count !== 1) fail('expected one H1, got ' + h1Count);
    for (const [value, seen, label] of [[title,titleRoutes,'title'],[description,descriptionRoutes,'description']]) {
      if (!value) continue;
      if (seen.has(value)) warnings.push(route + ': ' + label + ' duplicates ' + seen.get(value));
      else seen.set(value, route);
    }
    for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) {
      if (!/\salt="[^"]*"/i.test(tag)) fail('image missing alt attribute');
      const src = tag.match(/\ssrc="([^"]+)"/i)?.[1];
      if (/^\/v1\/assets\//.test(src ?? '')) assets.add(decodeText(src));
    }

    const graph = [];
    for (const [, schema] of html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
      try {
        const parsed = JSON.parse(schema);
        graph.push(...(Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed]));
      } catch { fail('invalid JSON-LD'); }
    }
    if (route === '/' && !graph.some(node=>node['@type']==='WebPage')) fail('missing WebPage structured data on the homepage');
    if (articleRoutes.includes(route)) {
      const posting = graph.find(node => ['BlogPosting', 'Article'].includes(node['@type']));
      const author = graph.find(node => node['@id'] && node['@id'] === posting?.author?.['@id']);
      const authorUrl = posting?.author?.url ?? author?.url;
      const authorPath = typeof authorUrl === 'string' ? new URL(authorUrl).pathname : null;
      const pendingDate = overbookingArticles.some(article => article.slug===route && article.pendingPublicationDate);
      const published = html.match(/article:published_time" content="([^"]+)/)?.[1];
      const modified = html.match(/article:modified_time" content="([^"]+)/)?.[1];
      if (!posting) fail('missing Article/BlogPosting structured data');
      if (!authorPath || !html.includes('href="' + authorPath + '"')) fail('visible author link does not match Article schema');
      if (!pendingDate && (!published || !modified)) fail('missing publication/update metadata');
      if (published && posting?.datePublished !== published) fail('visible publication date and schema differ');
      if (modified && posting?.dateModified !== modified) fail('visible update date and schema differ');
      if (modified && !html.includes('datetime="' + modified + '"')) fail('visible update date and machine-readable date differ');
    }
    if (caseSlugs.includes(route)) {
      const headings = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map(([,heading])=>heading.replace(/<[^>]*>/g,' ')).join('\n');
      if (!html.includes('href="/authors/oleh-stepeniev"')) fail('missing linked author attribution');
      if (!/метод і межі|повідомив автор|повідомлені результати|контрольної вибірки|вважали результатом|можна вважати результатом|наведені числа/iu.test(headings)) fail('missing evidence/method section');
      if (!/що перевірити|як використати досвід|як застосувати досвід|що власник може перевірити/iu.test(headings)) fail('missing practical application section');
    }

    const main = html.match(/<main\b[\s\S]*?<\/main>/i)?.[0];
    if (!main) { fail('missing main content'); continue; }
    for (const [, rawHref] of main.matchAll(/<a\b[^>]*\shref="([^"]+)"/gi)) {
      const href = decodeText(rawHref);
      const result = await resolveContentLink(route, href, get);
      if (!result) continue;
      if (result.error) fail(href + ' (' + result.error + ')');
      else if (result.path !== route && routeSet.has(result.path)) {
        internalEdges.add(route + ' -> ' + result.path);
        incomingRoutes.add(result.path);
      }
    }
  }

  for (const asset of assets) {
    if ((await get(asset)).status !== 200) errors.push('Missing referenced image: ' + asset);
  }

  console.log('Rendered ' + routes.length + ' sitemap pages.');
  console.log('Unique titles: ' + titleRoutes.size + '; unique descriptions: ' + descriptionRoutes.size + '; local images checked: ' + assets.size + '.');
  const orphanRoutes = routes.filter(route => route !== '/' && !incomingRoutes.has(route));
  console.log('Observed internal route edges: ' + internalEdges.size + '; pages without an incoming main-content link: ' + orphanRoutes.length +
    (orphanRoutes.length ? ' (' + orphanRoutes.join(', ') + ')' : '') + '.');

  if (process.env.SEO_LINK_PROPOSALS && existsSync(process.env.SEO_LINK_PROPOSALS)) {
    const proposals = JSON.parse(readFileSync(process.env.SEO_LINK_PROPOSALS, 'utf8')).links || [];
    const present = proposals.filter(edge => internalEdges.has(edge.source_path + ' -> ' + edge.target_path));
    console.log('Proposed-link matrix: ' + present.length + '/' + proposals.length + ' source/target pairs already exist.');
    for (const edge of proposals.filter(edge => !internalEdges.has(edge.source_path + ' -> ' + edge.target_path))) {
      console.log('MISSING PROPOSED EDGE ' + edge.source_path + ' -> ' + edge.target_path + ': ' + edge.anchor + ' (' + edge.placement + ')');
    }
  }
  for (const warning of warnings) console.log('WARN ' + warning);
  for (const error of errors) console.log('FAIL ' + error);
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if ((await auditContentSite()).length) process.exitCode = 1;
}
