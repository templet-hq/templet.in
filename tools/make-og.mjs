// Renders og.png at the site root (1200x630). Not shipped with the site.
// Usage: node make-og.mjs   (uses the installed Edge via playwright-core)
import { chromium } from 'playwright-core';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../og.png', import.meta.url));

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@600&family=Space+Mono&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; background: #F6F5F1; color: #0A0A0A; padding: 28px; }
  .sheet { position: relative; height: 100%; border: 1px solid #D6D5CE; padding: 52px 56px; }
  .mark { font: 600 44px/1 "Space Grotesk"; letter-spacing: -0.01em; }
  h1 { position: absolute; left: 56px; bottom: 120px; width: 960px;
       font: 600 58px/1.12 "Space Grotesk"; letter-spacing: -0.02em; }
  .nw { white-space: nowrap; }
  .tb { position: absolute; right: -1px; bottom: -1px; border: 1px solid #D6D5CE;
        font: 400 16px/1 "Space Mono"; letter-spacing: 0.1em; color: #5C5B55; }
  .tb div { padding: 11px 16px; border-top: 1px solid #D6D5CE; }
  .tb div:first-child { border-top: 0; color: #96511E; }
  .rule { position: absolute; left: 56px; bottom: 56px; width: 96px; height: 4px; background: #D4864A; }
</style></head><body><div class="sheet">
  <div class="mark">Templet</div>
  <h1>Quotes, BOQ and shop drawings from one parametric master - for <span class="nw">made-to-order</span> manufacturers</h1>
  <div class="rule"></div>
  <div class="tb"><div>TEMPLET</div><div>TEMPLET.IN</div></div>
</div></body></html>`;

const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: out, type: 'png' });
await browser.close();
console.log('wrote', out);
