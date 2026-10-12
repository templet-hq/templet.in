// Local checks for the site. Not shipped. Expects the site served at BASE.
import { chromium } from 'playwright-core';
import { fileURLToPath } from 'node:url';

const BASE = process.env.BASE || 'http://127.0.0.1:8137';
const shots = fileURLToPath(new URL('./screenshots/', import.meta.url));
const browser = await chromium.launch({ channel: 'msedge' });
const errors = [];
let failed = false;
const check = (ok, msg) => { if (!ok) failed = true; console.log((ok ? 'ok   ' : 'FAIL ') + msg); };

for (const width of [390, 768, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  page.on('console', m => { if (m.type() === 'error') errors.push(`${width}: ${m.text()}`); });
  page.on('pageerror', e => errors.push(`${width}: ${e.message}`));
  page.on('requestfailed', r => errors.push(`${width}: failed ${r.url()}`));
  page.on('response', r => { if (r.status() >= 400) errors.push(`${width}: ${r.status()} ${r.url()}`); });
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${shots}home-${width}.png`, fullPage: true });
  await page.locator('#demo').screenshot({ path: `${shots}demo-${width}.png` });

  const m = await page.evaluate(() => {
    const de = document.documentElement;
    const over = [...document.querySelectorAll('body *')].filter(e => {
      const r = e.getBoundingClientRect();
      return r.width && (r.right > de.clientWidth + 0.5 || r.left < -0.5) && !e.closest('svg') && !e.matches('.skip');
    }).map(e => e.tagName + '.' + e.className);
    const nw = document.querySelector('h1 .nw').getClientRects().length;
    const fonts = ['600 1em "Space Grotesk"', '400 1em Inter', '500 1em Inter', '400 1em "Space Mono"'].map(f => document.fonts.check(f));
    return { sw: de.scrollWidth, cw: de.clientWidth, over, nw, fonts };
  });
  check(m.sw <= m.cw, `${width}px: no horizontal scroll (scrollWidth ${m.sw}, clientWidth ${m.cw})`);
  check(m.over.length === 0, `${width}px: nothing outside viewport ${m.over.join(', ')}`);
  check(m.nw === 1, `${width}px: "made-to-order" on one line`);
  check(m.fonts.every(Boolean), `${width}px: fonts loaded`);

  if (width === 1440) {
    // Demo numbers
    const setDemo = async (w, h, n) => {
      await page.evaluate(([w, h, n]) => {
        const fire = (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
        fire(document.getElementById('w'), w);
        fire(document.getElementById('h'), h);
        const r = document.querySelector(`input[name=n][value="${n}"]`);
        r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true }));
      }, [w, h, n]);
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      return page.evaluate(() => ['q-per', 'q-mul', 'q-gls', 'q-sht', 'q-bar', 'txt-w', 'txt-h', 'tb-size']
        .map(id => document.getElementById(id).textContent).join(' | '));
    };
    const cases = [
      [600, 600, 2, '2.40 | 0.60 | 0.24 | 2 | 1 | 600 | 600 | 600 x 600'],
      [1500, 1350, 2, '5.70 | 1.35 | 1.73 | 2 | 2 | 1500 | 1350 | 1500 x 1350'],
      [2400, 2100, 3, '9.00 | 4.20 | 4.44 | 3 | 3 | 2400 | 2100 | 2400 x 2100'],
    ];
    for (const [w, h, n, want] of cases) {
      const got = await setDemo(w, h, n);
      check(got === want, `demo ${w} x ${h}, ${n} shutters -> ${got}`);
      await page.locator('#demo').screenshot({ path: `${shots}demo-${w}x${h}-${n}.png` });
    }
    await setDemo(1500, 1350, 2);

    // Keyboard: sliders and toggle respond to arrow keys
    await page.focus('#w');
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(50);
    check(await page.textContent('#txt-w') === '1550', 'keyboard: ArrowRight on width -> 1550');
    await page.focus('input[name=n][value="2"]');
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(50);
    check(await page.textContent('#q-sht') === '3', 'keyboard: ArrowRight on toggle -> 3 shutters');

    // Tab order and focus rings
    await page.reload({ waitUntil: 'networkidle' });
    const seen = [];
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      const f = await page.evaluate(() => {
        const e = document.activeElement;
        if (!e || e === document.body) return null;
        const ring = e.matches('.seg input') ? e.nextElementSibling : e;
        const cs = getComputedStyle(ring);
        return { name: (e.textContent.trim() || e.id || e.name + '=' + e.value), fv: e.matches(':focus-visible'),
                 outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}` };
      });
      if (!f) break;
      seen.push(f);
      if (['hello@templet.in', 'w'].includes(f.name) || f.name.startsWith('n=')) {
        await page.evaluate(() => document.activeElement.scrollIntoView({ block: 'center' }));
        await page.screenshot({ path: `${shots}focus-${f.name.replace(/\W+/g, '_')}.png` });
      }
    }
    console.log('tab order: ' + seen.map(s => s.name).join(' > '));
    check(seen.length === 7, `7 tab stops (got ${seen.length})`);
    check(seen.every(s => s.fv && s.outline.startsWith('solid 2px')), 'every tab stop has a 2px focus ring');

    await page.goto(BASE + '/404.html', { waitUntil: 'networkidle' });
    await page.screenshot({ path: `${shots}404-1440.png` });
  }
  await page.close();
}

// Reduced motion
const rm = await browser.newPage({ reducedMotion: 'reduce' });
await rm.goto(BASE + '/');
check(await rm.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior) === 'auto', 'reduced motion: smooth scroll off');

check(errors.length === 0, `console/network errors: ${errors.length} ${errors.join(' ; ')}`);
await browser.close();
process.exit(failed ? 1 : 0);
