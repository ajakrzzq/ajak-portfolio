import { test, expect } from '@playwright/test';

test('Six filter choices open six albums with five working frames each', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/demos/swan-lake/wedding-stories/');
  const modal = page.locator('.album');
  await expect(page.locator('[data-story]:visible')).toHaveCount(6);
  const photos = new Set<string>();
  for (const category of ['garden', 'malay', 'ballroom', 'intimate', 'pre-wedding', 'reception']) {
    await page.locator('[data-filter="' + category + '"]').click();
    const story = page.locator('[data-story]:visible');
    await expect(story).toHaveCount(1);
    await expect(story).toHaveAttribute('data-category', category);
    const name = await story.locator('.story-name').innerText();
    await story.locator('.story-open').click();
    await expect(modal).toBeVisible();
    await expect(modal.locator('h2')).toHaveText(name.trim());
    await expect(modal.locator('.album-slide')).toHaveCount(5);
    for (let index = 0; index < 5; index++) {
      const visible = modal.locator('figure:visible');
      await expect(visible).toHaveCount(1);
      await expect(visible.locator('figcaption')).not.toBeEmpty();
      const url = await visible.locator('img').evaluate(async (el: HTMLImageElement) => {
        await el.decode();
        return el.src;
      });
      photos.add(url);
      if (index === 0) await page.keyboard.press('ArrowRight');
      else await modal.locator('[data-move="1"]').click();
    }
    await expect(modal.locator('[data-frame="0"]')).toHaveAttribute('aria-pressed', 'true');
    await modal.locator('[data-move="-1"]').click();
    await expect(modal.locator('[data-frame="4"]')).toHaveAttribute('aria-pressed', 'true');
    await modal.locator('[data-frame="2"]').click();
    await expect(modal.locator('figure').nth(2)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
    await expect(story.locator('a')).toBeFocused();
  }
  expect(photos.size).toBe(30);
  await page.locator('[data-filter="all"]').click();
  await expect(page.locator('.story:visible')).toHaveCount(6);
});
test('Shareable story links and gallery state survive language changes', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/demos/swan-lake/wedding-stories/?style=malay#story-nadia-and-irfan');
  await expect(page.locator('#album-name')).toHaveText('Nadia & Irfan');
  await page.locator('.album-close').click();
  await expect(page.locator('.story:visible')).toHaveCount(1);
  await page.locator('[data-language="ms"]').click();
  await expect(page.locator('.story:visible')).toHaveCount(1);
  await expect(page.locator('.story:visible')).toHaveAttribute('data-category', 'malay');
  await page.locator('.story:visible a').click();
  await page.locator('.album-copy a').click();
  await expect(page.locator('#theme')).toHaveValue('Perkahwinan Melayu tradisional');
  await expect(page.locator('.form-context')).toContainText('Nadia & Irfan');
});
