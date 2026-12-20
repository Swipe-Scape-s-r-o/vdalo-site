// Run after npm run build in qr-lab with node scripts/check-export-size.mjs.
import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { fileURLToPath } from 'node:url';

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
let server;
try {
  ({ httpServer: server } = await preview({ root: fileURLToPath(new URL('../', import.meta.url)),
    preview: { host: '127.0.0.1', port: 0, open: false } }));
  const origin = 'http://127.0.0.1:' + server.address().port;
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 850 } });
    page.setDefaultTimeout(8000);
    await page.route('**/*', route => route.request().url().startsWith(origin + '/')
      ? route.continue() : route.abort());
    await page.goto(origin + '/');
    // Keep PNG encoding pending until the preview and all controls are ready.
    await page.evaluate(() => {
      const encode = HTMLCanvasElement.prototype.toBlob;
      let release;
      const gate = new Promise(resolve => { release = resolve; });
      HTMLCanvasElement.prototype.toBlob = function (...args) {
        gate.then(() => encode.apply(this, args));
      };
      window.releaseEncoder = release;
    });
    const input = page.locator('#url-value');
    const size = page.locator('#export-size');
    await input.fill('https://www.vdalo.tech/');
    await page.click('#create-qr');
    for (const value of ['1024', '1024', '512', '2048', '1024']) {
      await size.selectOption(value);
      await page.waitForSelector('#result-status.is-ready');
      assert.equal(await page.locator('[data-generator-export]:enabled').count(), 5);
    }
    await page.locator('#generator-preview img').evaluate(image => image.decode());
    await page.evaluate(() => window.releaseEncoder());
    for (const format of ['png', 'jpg', 'webp', 'svg', 'pdf']) {
      const [file] = await Promise.all([
        page.waitForEvent('download'),
        page.click('[data-generator-export="' + format + '"]'),
      ]);
      assert.equal(file.suggestedFilename(), 'vdalo-qr-1024x1024.' + format);
      assert.ok((await stat(await file.path())).size > 0);
    }
    await input.fill('https://www.vdalo.tech/blog');
    assert.equal(await page.locator('[data-generator-export]:enabled').count(), 0);
    await page.close();
    console.log(width, 'px: preview and all five exports passed');
  }
} finally {
  server?.close();
  await browser.close();
}
