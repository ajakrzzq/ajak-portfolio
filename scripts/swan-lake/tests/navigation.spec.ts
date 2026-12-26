import { test, expect } from '@playwright/test';
import axe from 'axe-core';

const slugs = [
  '',
  'our-story/',
  'services/',
  'packages/',
  'wedding-stories/',
  'venue-and-decor/',
  'contact/',
];
for (const lang of ['en', 'ms']) {
  const prefix = lang === 'ms' ? '/demos/swan-lake/ms/' : '/demos/swan-lake/';
  test('Site navigation, files and layout · ' + lang, async ({ page }) => {
    test.setTimeout(120000);
    const issues: string[] = [];
    page.on('pageerror', (e) => issues.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') issues.push(m.text());
    });
    page.on('response', (res) => {
      if (!res.ok() && res.status() !== 304) issues.push(res.status() + ' ' + res.url());
    });
    for (const path of slugs) {
      const response = await page.goto(prefix + path);
      expect(response!.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('.desktop-nav a,.head-end .contact-link')).toHaveCount(7);
      expect(
        await page
          .locator('.desktop-nav a,.head-end .contact-link')
          .evaluateAll((links) => links.map((a) => a.getAttribute('href'))),
      ).toEqual(slugs.map((slug) => prefix + slug));
      await expect(page.locator('.menu-inner nav a')).toHaveCount(7);
      expect(
        await page.evaluate(async () => {
          await document.fonts.ready;
          return Array.from(document.fonts).filter((f) => f.status === 'loaded').length;
        }),
      ).toBeGreaterThanOrEqual(3);
      const missing = await page.evaluate(async () => {
        const imgs = Array.from(document.images);
        await Promise.all(
          imgs.map(async (img) => {
            img.loading = 'eager';
            await img.decode().catch(() => {});
          }),
        );
        return imgs.filter((i) => !i.naturalWidth).map((i) => i.src);
      });
      expect(missing).toEqual([]);
      for (const [width, height] of [
        [320, 660],
        [390, 844],
        [768, 1024],
        [1121, 740],
        [1440, 900],
      ]) {
        await page.setViewportSize({ width, height });
        const box = await page.evaluate(async () => {
          await new Promise<void>((res) => requestAnimationFrame(() => requestAnimationFrame(() => res())));
          const headings = [
            ...document.querySelectorAll('h1,h2,h3,summary,.button,.step-tracker,.filter-bar'),
          ];
          return {
            overflow: document.body.scrollWidth - innerWidth,
            clipped: headings
              .filter((el) => el.clientWidth > 0 && el.getBoundingClientRect().right > innerWidth + 2)
              .map((el) => el.textContent?.trim()),
          };
        });
        expect(box, prefix + path + ' at ' + width + 'px').toEqual({ overflow: 0, clipped: [] });
      }
    }
    expect(issues).toEqual([]);
  });
  test('Accessibility checks · ' + lang, async ({ page }) => {
    test.setTimeout(120000);
    await page.addInitScript({ content: axe.source });
    for (const path of slugs) {
      await page.goto(prefix + path);
      await page.evaluate(() => document.fonts.ready);
      const errors = await page.evaluate(async () => {
        const result = await (window as unknown as Window & { axe: typeof axe }).axe.run({
          runOnly: {
            type: 'tag',
            values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
          },
        });
        return result.violations.map((v) => ({ rule: v.id, nodes: v.nodes.map((n) => n.target) }));
      });
      expect.soft(errors, prefix + path).toEqual([]);
    }
  });
}
test('Hero, scroll cue, service picker, FAQ and back-to-top', async ({ page }) => {
  await page.goto('/demos/swan-lake/');
  await expect(page.locator('.hero h1')).toHaveText('Every Love Story Deserves a Beautiful Beginning.');
  await expect(page.locator('.scene-lake')).toHaveAttribute('aria-hidden', 'false');
  await page.locator('[data-step="1"]').click();
  await expect(page.locator('.hero-progress .current')).toHaveText('02');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.hero-progress .current')).toHaveText('03');
  await page.locator('[data-step="1"]').click();
  await expect(page.locator('.hero-progress .current')).toHaveText('01');
  await page.locator('.scroll-down').click();
  await expect(page.locator('#introduction')).toBeInViewport();
  await page.locator('#styling summary').click();
  await expect(page.locator('[data-visual="styling"]')).toBeVisible();
  await expect(page.locator('#styling .text-link')).toHaveAttribute(
    'href',
    '/demos/swan-lake/contact/?service=styling',
  );
  await page.locator('#faqs summary').last().click();
  await expect(page.locator('#faqs details').last().locator('p')).toBeVisible();
  await page.locator('.foot-base a').click();
  await expect(page.locator('.hero h1')).toBeInViewport();
});
test('All services, package actions and venue shortcuts carry the correct selection', async ({ page }) => {
  await page.goto('/demos/swan-lake/services/');
  const services = page.locator('.service-list details');
  await expect(services).toHaveCount(8);
  for (const item of await services.all()) {
    const id = await item.getAttribute('id');
    if (!(await item.evaluate((el) => (el as HTMLDetailsElement).open)))
      await item.locator('summary').click();
    await expect(page.locator('[data-visual="' + id + '"]')).toBeVisible();
    await expect(item.locator('.text-link')).toHaveAttribute(
      'href',
      '/demos/swan-lake/contact/?service=' + id,
    );
    await expect(item.locator('.scope')).toBeVisible();
  }
  await services.last().locator('.text-link').click();
  await expect(page.locator('input[value="destination"]')).toBeChecked();
  await page.goto('/demos/swan-lake/packages/');
  await expect(page.locator('.comparison tbody tr')).toHaveCount(7);
  for (const key of ['grace', 'swan', 'forever']) {
    await expect(page.locator('main a[href="/demos/swan-lake/contact/?package=' + key + '"]')).toHaveCount(2);
  }
  await page.locator('#swan a').click();
  await expect(page.locator('#package')).toHaveValue('swan');
  await page.goto('/demos/swan-lake/venue-and-decor/');
  const venues = page.locator('.spread');
  await expect(venues).toHaveCount(6);
  for (const v of await venues.all()) {
    const id = await v.getAttribute('id');
    await expect(v.locator('.text-link')).toHaveAttribute('href', '/demos/swan-lake/contact/?setting=' + id);
  }
  await page.locator('[href="#pelamin"]').click();
  await expect(page.locator('#pelamin')).toBeInViewport();
  await page.locator('#pelamin a').click();
  await expect(page.locator('#theme')).toHaveValue('Traditional pelamin arrangements');
  await page.locator('.form-context button').click();
  await expect(page.locator('#theme')).toHaveValue('');
  await expect(page).toHaveURL(/\/contact\/$/);
});
test('Phone menu opens, closes on Escape and changes page in BM', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/demos/swan-lake/');
  await page.locator('.menu-open').click();
  await expect(page.locator('#menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#menu')).toBeHidden();
  await page.locator('[data-language="ms"]').click();
  await page.locator('.menu-open').click();
  await page.locator('.menu-inner nav a').nth(2).click();
  await expect(page).toHaveURL(/\/ms\/services\/$/);
  await page.locator('#coordination summary').click();
  await expect(page.locator('#coordination .service-mobile')).toBeVisible();
  await page.locator('#coordination .text-link').click();
  await expect(page.locator('#wedding-form')).toHaveAttribute('data-language-form', 'ms');
  await expect(page.locator('input[value="coordination"]')).toBeChecked();
});
