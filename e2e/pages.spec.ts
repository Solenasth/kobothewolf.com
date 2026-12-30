import { expect, test, type Page } from '@playwright/test';

// The landing page and the editor's own page (FR-P2, FR-P5, FR-P13, FR-P14,
// NFR-2, T-SEC-4, DESIGN §6, decision 0009).

const LANGS = ['en', 'es'] as const;
const EDITOR = '/projects/editor/';
const COPY = {
  en: { card: 'KOBO.EXE card editor', home: '← Back to kobothewolf.com', title: 'KOBO.EXE card editor · Kobo The Wolf', description: /print-ready business card/ },
  es: { card: 'Editor de tarjetas KOBO.EXE', home: '← Volver a kobothewolf.com', title: 'Editor de tarjetas KOBO.EXE · Kobo The Wolf', description: /tarjeta de presentación/ },
} as const;

let problems: string[];
function watch(page: Page) {
  problems = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') problems.push(`${msg.type()}: ${msg.text()}`);
  });
  page.on('pageerror', (err) => problems.push(err.message));
}

test('FR-P14 NFR-2 the landing page never requests the editor code', async ({ page }) => {
  watch(page);
  const requested: string[] = [];
  page.on('request', (req) => requested.push(new URL(req.url()).pathname));
  await page.goto('/?lang=en');
  await page.waitForLoadState('load');
  // The editor page asks for it when idle, within 2 s of load (DESIGN §5.6); wait longer than that here.
  await page.waitForTimeout(3000);
  expect(requested.filter((path) => /\/assets\/editor-[\w-]+\.js$/.test(path))).toEqual([]);
  await expect(page.locator('#editor-root')).toHaveCount(0);
  expect(problems).toEqual([]);
});

for (const lang of LANGS) {
  test(`FR-P13 ${lang}: the projects section has the editor's card, one link carrying the language`, async ({ page, request }) => {
    watch(page);
    await page.goto(`/?lang=${lang}`);
    const card = page.getByRole('link', { name: new RegExp(COPY[lang].card) });
    await expect(card).toHaveCount(1);
    await expect(card).toHaveAttribute('href', `${EDITOR}?lang=${lang}`);
    const img = card.locator('img');
    await expect(img).toHaveAttribute('alt', '');
    const src = (await img.getAttribute('src'))!;
    expect(src, 'same-origin').toMatch(/^\/projects\//);
    const png = await (await request.get(src)).body();
    expect([png.readUInt32BE(16), png.readUInt32BE(20)], '2 × its 360 × 225 display size').toEqual([720, 450]);
    await card.click();
    await expect(page).toHaveURL(new RegExp(`${EDITOR}\\?lang=${lang}$`));
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('.ed-visor [data-cara]')).toHaveCount(2);
    expect(problems).toEqual([]);
  });

  test(`FR-P5 ${lang}: the editor's page has its own title, description and canonical URL`, async ({ page }) => {
    await page.goto(`${EDITOR}?lang=${lang}`);
    await expect(page).toHaveTitle(COPY[lang].title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', COPY[lang].description);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', COPY[lang].title);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://kobothewolf.com${EDITOR}`);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', `https://kobothewolf.com${EDITOR}`);
  });

  test(`FR-P14 ${lang}: an old /#editor link opens the editor's page in that language`, async ({ page }) => {
    await page.goto('/');
    await page.goto(`/?lang=${lang}#editor`);
    await expect(page).toHaveURL(new RegExp(`${EDITOR}\\?lang=${lang}$`));
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('.ed-visor [data-cara]')).toHaveCount(2);
    // A replace, not a new entry: Back returns to the page before the old link.
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
  });

  test(`FR-P14 ${lang}: the editor's page links home in the same language`, async ({ page }) => {
    watch(page);
    await page.goto(`${EDITOR}?lang=${lang}`);
    // Leaving mid-load cancels the editor's fetches, which Firefox logs as warnings (#104).
    await expect(page.locator('.ed-visor [data-cara]')).toHaveCount(2);
    await expect(page.locator('#ed-png-frente')).toBeEnabled();
    await page.getByRole('link', { name: COPY[lang].home }).click();
    await expect(page).toHaveURL(new RegExp(`/\\?lang=${lang}$`));
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    expect(problems).toEqual([]);
  });
}

test('FR-P14 an old /#editor link without a language keeps the remembered one', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('kobo-lang', 'es'));
  await page.goto('/#editor');
  await expect(page).toHaveURL(new RegExp(`${EDITOR}$`));
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
});

test('FR-P5 switching language on the editor page retitles that page', async ({ page }) => {
  await page.goto(`${EDITOR}?lang=en`);
  await expect(page.locator('.ed-visor [data-cara]')).toHaveCount(2);
  await page.locator('a[data-lang="es"]').click();
  await expect(page).toHaveTitle(COPY.es.title);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', COPY.es.description);
});

test('T-SEC-4 the editor page has the CSP, nothing violates it, nothing leaves the origin', async ({ page }) => {
  await page.addInitScript(() => {
    const seen: string[] = [];
    (window as unknown as { cspViolations: string[] }).cspViolations = seen;
    document.addEventListener('securitypolicyviolation', (e) => seen.push(`${e.violatedDirective} ${e.blockedURI}`));
  });
  const offOrigin: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (!['data:', 'blob:'].includes(url.protocol) && url.origin !== 'http://localhost:4173') offOrigin.push(req.url());
  });
  await page.goto(`${EDITOR}?lang=en`);
  await expect(page.locator('#ed-png-frente')).toBeEnabled();
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute(
    'content',
    /default-src 'self'.*script-src 'self'.*form-action 'none'/,
  );
  expect(await page.evaluate(() => (window as unknown as { cspViolations: string[] }).cspViolations)).toEqual([]);
  expect(offOrigin).toEqual([]);
});

test('/projects/ has no index page yet: it is the 404 page', async ({ request }) => {
  expect((await request.get('/projects/')).status()).toBe(404);
});

test.describe('FR-P6 FR-P14 without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test("the editor's page says it needs JavaScript and links home", async ({ page }) => {
    await page.goto(EDITOR);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Card editor');
    // Playwright's javaScriptEnabled: false still parses <noscript> as text, so check what it holds.
    expect(await page.locator('#editor-root noscript').evaluate((el) => el.innerHTML)).toContain('The card editor needs JavaScript.');
    await expect(page.getByRole('link', { name: COPY.en.home })).toHaveAttribute('href', '/');
  });
});
