import { chromium } from '../qr-lab/node_modules/playwright/index.mjs';
import { once } from 'node:events';

// Run after npm ci --prefix qr-lab and npm run build --prefix qr-lab.
// --all checks the entire sitemap instead of the regression fixtures.
const routes = [
  '/privacy', '/tools/qr-studio/', '/tools/hotel-room-cost-calculator/',
  '/tools/housekeeping-checklist/', '/tourist-tax/start', '/tourist-tax/bar/',
  '/tourist-tax/novooleksandrivka/', '/tourist-tax/kropyvnytskyy/', '/hotel-reports'
];
process.env.PORT = '0';
process.env.HOST = '127.0.0.1';
const { default: server } = await import('../server.mjs');
if (!server.listening) await once(server, 'listening');
const origin = 'http://127.0.0.1:' + server.address().port;
let browser;
try {
  const full = process.argv.includes('--all');
  const xml = full ? await (await fetch(origin + '/sitemap.xml')).text() : '';
  const paths = new Set(routes);
  for (const [, url] of xml.matchAll(/<loc>(.*?)<\/loc>/g)) paths.add(new URL(url).pathname);
  if (full && paths.size <= routes.length) throw Error('Empty sitemap');
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  await context.route('**/*', route => {
    const req = route.request();
    if (new URL(req.url()).origin !== origin || req.resourceType() === 'image') return route.abort();
    return route.continue();
  });
  const queue = [...paths];
  let failures = 0;
  async function check() {
    const page = await context.newPage();
    while (queue.length) {
      const path = queue.shift();
      const response = await page.goto(origin + path);
      if (!response.ok()) throw Error(path + ' HTTP ' + response.status());
      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        const issues = await page.evaluate(async () => {
          document.body.getBoundingClientRect();
          await document.fonts.ready;
          const errors = [];
          if (document.documentElement.scrollWidth > innerWidth) errors.push('horizontal overflow');
          const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(h => h.offsetWidth > 2 && h.innerText.trim());
          if (!headings.some(h => h.matches('h1'))) errors.push('missing h1');
          for (const h of headings) {
            const css = getComputedStyle(h);
            const size = parseFloat(css.fontSize);
            const label = h.innerText.slice(0, 90);
            if (parseFloat(css.letterSpacing) < -0.0251 * size) errors.push('tight spacing: ' + label);
            if (h.scrollWidth > h.clientWidth + 2 || (css.overflowY !== 'visible' && h.scrollHeight > h.clientHeight + 3))
              errors.push('overflow: ' + label);
            const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
            const range = document.createRange();
            for (let node; (node = walker.nextNode());) {
              for (const m of node.data.matchAll(/[\p{L}\p{M}’'0-9]{3,}/gu)) {
                range.setStart(node, m.index);
                range.setEnd(node, m.index + m[0].length);
                const rects = [...range.getClientRects()].filter(r => r.width);
                if (rects.length > 1 && rects.at(-1).top - rects[0].top > size * 0.6)
                  errors.push('split word: ' + m[0]);
              }
            }
          }
          return errors;
        });
        if (issues.length) {
          failures++;
          console.error(path, width, issues.join(', '));
        }
      }
    }
  }
  await Promise.all(Array.from({ length: 3 }, check));
  console.log(paths.size, 'pages x 3 widths, failures:', failures);
  if (failures) process.exitCode = 1;
} finally {
  await browser?.close();
  server.close();
}
