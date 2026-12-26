import { test, expect, type Page } from '@playwright/test';

test.describe('Touch navigation', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 667 } });
  async function swipe(page: Page, selector: string, direction: 'left' | 'right') {
    const box = await page.locator(selector).boundingBox();
    if (!box) throw new Error(selector + ' is missing.');
    const y = Math.round(box.y + box.height * 0.44);
    const distance = direction === 'left' ? -0.53 : 0.53;
    const cdp = await page.context().newCDPSession(page);
    try {
      for (let i = 0; i <= 6; i++) {
        const x = Math.round(box.x + box.width * (0.5 + (i / 6 - 0.5) * distance));
        await cdp.send('Input.dispatchTouchEvent', {
          type: i === 0 ? 'touchStart' : 'touchMove',
          touchPoints: [{ x, y }],
        });
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } finally {
      await cdp.detach();
    }
  }

  test('A horizontal swipe navigates the cover and story viewer in both directions', async ({ page }) => {
    await page.goto('/demos/swan-lake/');
    await page.evaluate(() => document.fonts.ready);
    await swipe(page, '.hero', 'left');
    await expect(page.locator('.hero-progress .current')).toHaveText('02');
    await swipe(page, '.hero', 'right');
    await expect(page.locator('.hero-progress .current')).toHaveText('01');
    await expect(page.locator('.scene-live')).toContainText('Newlyweds');
    await page.goto('/demos/swan-lake/wedding-stories/#story-isabelle-and-jian');
    await expect(page.locator('.album')).toBeVisible();
    await swipe(page, '.album-stage', 'left');
    await expect(page.locator('[data-frame="1"]')).toHaveAttribute('aria-pressed', 'true');
    await swipe(page, '.album-stage', 'right');
    await expect(page.locator('[data-frame="0"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('Short screens keep both wedding links and slide controls in view', async ({ page }) => {
    for (const prefix of ['/demos/swan-lake/', '/demos/swan-lake/ms/']) {
      await page.goto(prefix);
      await page.evaluate(() => document.fonts.ready);
      for (const [width, height] of [
        [320, 568],
        [360, 640],
        [375, 667],
        [390, 844],
        [430, 932],
        [600, 800],
      ]) {
        await page.setViewportSize({ width, height });
        const links = page.locator('.hero-actions a,.hero-bottom button');
        await expect(links).toHaveCount(4);
        for (const item of await links.all()) await expect(item).toBeInViewport({ ratio: 0.99 });
      }
    }
  });
});

test('Motion preference controls the cinematic cover and section reveals', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/demos/swan-lake/');
  const image = page.locator('.scene-lake img:not(.cover-bleed)');
  await expect(image).toHaveCSS('animation-name', 'slow-focus');
  await expect(image).toHaveCSS('animation-duration', '10s');
  await page.evaluate(() => {
    document.addEventListener('animationstart', (event) => {
      const el = event.target;
      if (el instanceof Element && el.matches('[data-reveal]')) el.setAttribute('data-revealed', 'yes');
    });
    document.getElementById('journey')!.scrollIntoView({ behavior: 'instant' });
  });
  await expect(page.locator('#journey')).toHaveAttribute('data-revealed', 'yes');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  expect(await image.evaluate((el) => parseFloat(getComputedStyle(el).animationDuration))).toBeLessThan(0.01);
});

test('The static fallback pages link back to the correct demo homepage', async ({ page }) => {
  for (const [prefix, label] of [
    ['/demos/swan-lake/', 'Page not found.'],
    ['/demos/swan-lake/ms/', 'Halaman tidak ditemui.'],
  ]) {
    await page.goto(prefix + (prefix.endsWith('/ms/') ? '404/' : '404.html'));
    await expect(page.locator('h1')).toHaveText(label);
    await page.locator('main a.button').click();
    await expect(page.locator('.hero')).toBeVisible();
    expect(new URL(page.url()).pathname).toBe(prefix);
  }
});
