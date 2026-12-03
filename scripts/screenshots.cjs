/**
 * Serves the built `dist/` from a sub-path and captures preview screenshots
 * into `screenshots/`. Also checks a few things a static deploy must get
 * right: works from a sub-path, makes no off-site requests, no horizontal
 * scrolling on a phone.
 *
 * Usage: npm run build && node scripts/screenshots.cjs
 * Needs Playwright available to `require('playwright')` (not a project dependency).
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(ROOT, 'screenshots');
const SUB_PATH = '/some/nested/preview/';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

/** Plain static file server: knows nothing about the app, only maps SUB_PATH to dist/. */
function serve() {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (!url.pathname.startsWith(SUB_PATH)) {
      res.writeHead(404).end('not found');
      return;
    }
    let rel = decodeURIComponent(url.pathname.slice(SUB_PATH.length)) || 'index.html';
    const file = path.join(DIST, rel);
    if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404).end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function main() {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) throw new Error('Run `npm run build` first.');
  fs.mkdirSync(OUT, { recursive: true });
  const server = await serve();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const base = `${origin}${SUB_PATH}`;
  const browser = await chromium.launch();
  const problems = [];

  async function open(name, options, hash = '#/albums') {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    page.on('request', (r) => {
      const u = r.url();
      if (!u.startsWith(origin) && !u.startsWith('data:')) problems.push(`${name}: off-site request ${u}`);
    });
    page.on('pageerror', (e) => problems.push(`${name}: page error ${e.message}`));
    page.on('console', (m) => m.type() === 'error' && problems.push(`${name}: console error ${m.text()}`));
    page.on('response', (r) => r.status() >= 400 && problems.push(`${name}: HTTP ${r.status()} ${r.url()}`));
    await page.goto(base + hash);
    await page.getByRole('heading', { name: /albums|tags|places/i, level: 1 }).waitFor();
    return { context, page };
  }

  async function shot(page, file, fullPage = false) {
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(OUT, file), fullPage });
    console.log('saved', file);
  }

  async function checkNoHorizontalScroll(page, name) {
    const { sw, cw } = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
    }));
    if (sw > cw) problems.push(`${name}: horizontal scroll (${sw} > ${cw})`);
  }

  const desktop = { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, colorScheme: 'light' };
  const phone = { viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: 'light' };

  // 1. Desktop album list
  {
    const { context, page } = await open('desktop-albums', desktop);
    await shot(page, '01-desktop-album-list.png');

    // 2. Desktop search for "elf"
    await page.getByRole('searchbox').fill('elf');
    await page.getByRole('heading', { name: 'Search results' }).waitFor();
    await shot(page, '02-desktop-search-elf.png', true);
    const snippet = await page.getByText('Matched in caption:').count();
    if (!snippet) problems.push('search: no "Matched in caption" snippet shown for "elf"');

    // 3. Desktop album detail (an album with suggestions), opened from the list
    await page.getByRole('searchbox').fill('');
    await page.getByRole('link', { name: 'Details for Misc 2011' }).click();
    await page.getByRole('dialog').waitFor();
    await shot(page, '03-desktop-album-detail.png');
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'detached' });
    const focused = await page.evaluate(() => document.activeElement?.textContent);
    if (focused !== 'Misc 2011') problems.push(`detail: focus not returned to card (got ${focused})`);
    await context.close();
  }

  // 4. Phone album list
  {
    const { context, page } = await open('phone-albums', phone);
    await checkNoHorizontalScroll(page, 'phone-albums');
    await shot(page, '04-phone-album-list.png');

    // 5. Phone with a tag filter active
    await page.getByRole('button', { name: 'Birthday', pressed: false }).click();
    await page.getByRole('button', { name: 'Birthday', pressed: true }).waitFor();
    await checkNoHorizontalScroll(page, 'phone-tag-filter');
    await shot(page, '05-phone-tag-filter.png');

    // Also: phone detail and tags screen must not scroll sideways.
    await page.getByRole('link', { name: /^Details for / }).first().click();
    await page.getByRole('dialog').waitFor();
    await checkNoHorizontalScroll(page, 'phone-detail');
    await page.keyboard.press('Escape');
    await page.goto(base + '#/tags');
    await page.getByRole('heading', { name: 'Tags', level: 1 }).waitFor();
    await checkNoHorizontalScroll(page, 'phone-tags');
    await context.close();
  }

  // 6. Desktop, dark theme (from the OS preference)
  {
    const { context, page } = await open('desktop-dark', { ...desktop, colorScheme: 'dark' });
    await shot(page, '06-desktop-dark-theme.png');
    await context.close();
  }

  // Extra views, useful for review.
  {
    const { context, page } = await open('desktop-tags', desktop, '#/tags');
    await shot(page, '07-desktop-tags.png');
    await page.goto(base + '#/places');
    await page.getByRole('heading', { name: 'Places', level: 1 }).waitFor();
    await shot(page, '08-desktop-places.png');
    await context.close();
  }
  {
    const { context, page } = await open('phone-detail-dark', { ...phone, colorScheme: 'dark' }, '#/album/sample-33');
    await page.getByRole('dialog').waitFor();
    await checkNoHorizontalScroll(page, 'phone-detail-dark');
    await shot(page, '09-phone-album-detail-dark.png');
    await context.close();
  }

  await browser.close();
  server.close();
  if (problems.length) {
    console.error('\nProblems found:\n- ' + problems.join('\n- '));
    process.exit(1);
  }
  console.log('\nAll checks passed.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
