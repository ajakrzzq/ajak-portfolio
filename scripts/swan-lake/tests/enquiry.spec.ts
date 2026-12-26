import { test, expect, type Page } from '@playwright/test';
import { whatsappURL } from '../src/scripts/message';

const next = (page: Page) => page.locator('.enquiry-step:visible .next').click();
const progress = (page: Page) => page.locator('.step-tracker button[aria-current]');
const futureDate = new Date().getFullYear() + 2 + '-04-28';
async function first(page: Page, flexible = false) {
  await page.locator('#names').fill('Alya & Jun');
  if (flexible) await page.locator('#flexible').check();
  else await page.locator('#date').fill(futureDate);
  await page.locator('#venue').fill('Lake Gardens, Kuala Lumpur');
  await page.locator('#guests').fill('115');
  if (!(await page.locator('#theme').inputValue()))
    await page.locator('#theme').fill('Botanical & candlelit');
  await next(page);
  await expect(progress(page)).toHaveAttribute('data-to', '1');
}
async function contact(page: Page) {
  await page.locator('#phone').fill('+60 12 345 6789');
  await page.locator('#email').fill('alya+demo@example.com');
}
async function recordHandoff(page: Page) {
  // Intercept the browser handoff locally. Contact information must never reach WhatsApp in tests.
  await page.addInitScript(() => {
    window.open = (target) => {
      document.body.dataset.opened = String(target);
      return null;
    };
  });
}

test('Every field, multiple services, edited draft and WhatsApp handoff', async ({ page }) => {
  await recordHandoff(page);
  await page.goto('/demos/swan-lake/contact/?package=forever');
  await expect(page.locator('.form-context')).toContainText('The Forever');
  await first(page);
  await expect(page.locator('#package')).toHaveValue('forever');
  await page.getByLabel('Full wedding planning').check();
  await page.getByLabel('Venue selection').check();
  await page.locator('#budget').fill('78,500');
  await next(page);
  await contact(page);
  await page.locator('#notes').fill('Two families • Tea at 4 pm\nOutdoor meal + a rain plan?');
  await next(page);
  await expect(progress(page)).toHaveAttribute('data-to', '3');
  const draft = await page.locator('#message').inputValue();
  for (const value of [
    'Alya & Jun',
    '28 April ' + futureDate.slice(0, 4),
    'Lake Gardens, Kuala Lumpur',
    '115',
    'Botanical & candlelit',
    'The Forever',
    'Full wedding planning',
    'Venue selection',
    '78,500',
    '+60 12 345 6789',
    'alya+demo@example.com',
    'Outdoor meal + a rain plan?',
  ]) {
    expect(draft).toContain(value);
  }
  await expect(page.locator('body')).not.toHaveAttribute('data-opened');
  expect(page.url()).not.toContain('Alya');
  await page.locator('#message').fill('Our message');
  await page.locator('.refresh-message').click();
  await expect(page.locator('#message')).toHaveValue(draft);
  const edited = draft + '\nPlease include a vegetarian menu.';
  await page.locator('#message').fill(edited);
  await page.locator('.review-step [data-back]').click();
  await next(page);
  await expect(page.locator('#message')).toHaveValue(edited);
  await next(page);
  const url = new URL((await page.locator('body').getAttribute('data-opened'))!);
  expect(url.origin).toBe('https://wa.me');
  expect(url.pathname).toBe('/');
  expect(url.searchParams.get('text')).toBe(edited);
  expect(whatsappURL('hi & bye', '60123456789')).toBe('https://wa.me/60123456789?text=hi%20%26%20bye');
});
test('Flexible date, chosen service, bilingual switch, optional fields and clipboard', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/demos/swan-lake/contact/?service=styling');
  await first(page, true);
  await expect(page.locator('input[value=styling]')).toBeChecked();
  await page.selectOption('#package', 'unsure');
  await page.check('input[value=vendors]');
  await next(page);
  await contact(page);
  await page.locator('[data-language="ms"]').click();
  await expect(page).toHaveURL(/\/ms\/contact\/\?service=styling$/);
  await expect(page.locator('#email')).toHaveValue('alya+demo@example.com');
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
  await next(page);
  const draft = await page.locator('#message').inputValue();
  for (const value of [
    'Salam SWAN LAKE',
    'Belum ditetapkan',
    'Bantu kami memilih',
    'Penggayaan dan hiasan majlis',
    'Pengurusan pembekal',
    'Botanical & candlelit',
    'Terima kasih!',
  ]) {
    expect(draft).toContain(value);
  }
  expect(draft).not.toContain('Anggaran bajet');
  expect(draft).not.toContain('keperluan tambahan');
  await page.locator('.copy-message').click();
  await expect(page.locator('.form-status')).toContainText('disalin');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(draft);
  await page.locator('[data-to="0"]').click();
  await expect(page.locator('#flexible')).toBeChecked();
  await expect(page.locator('#date')).toBeDisabled();
});
test('Validation messages across every form step and recovery', async ({ page }) => {
  await page.goto('/demos/swan-lake/contact/');
  await next(page);
  await expect(page.locator('#names')).toBeFocused();
  await expect(page.locator('input[aria-invalid="true"]')).toHaveCount(5);
  await page.locator('#date').fill('2020-01-05');
  await page.locator('#guests').fill('0');
  await next(page);
  await expect(page.locator('#date-error')).not.toBeEmpty();
  await expect(page.locator('#guests-error')).not.toBeEmpty();
  await first(page);
  await page.locator('#budget').fill('-1');
  await next(page);
  for (const field of ['#package-error', '#service-error', '#budget-error'])
    await expect(page.locator(field)).not.toBeEmpty();
  await page.selectOption('#package', 'grace');
  await page.check('input[value=planning]');
  await page.check('input[value=unsure]');
  await expect(page.locator('input[value=planning]')).not.toBeChecked();
  await page.check('input[value=coordination]');
  await expect(page.locator('input[value=unsure]')).not.toBeChecked();
  await page.locator('#budget').clear();
  await next(page);
  await page.locator('#email').fill('notvalid');
  await page.locator('#phone').fill('1234');
  await next(page);
  await expect(page.locator('#phone-error')).not.toBeEmpty();
  await expect(page.locator('#email-error')).not.toBeEmpty();
  await contact(page);
  await next(page);
  await page.locator('#message').clear();
  await next(page);
  await expect(page.locator('#message-error')).not.toBeEmpty();
  await page.locator('.refresh-message').click();
  await expect(page.locator('#message')).toHaveValue(/The Grace/);
});
test('The story preset and translated theme appear in the enquiry', async ({ page }) => {
  await page.goto('/demos/swan-lake/contact/?story=nadia-and-irfan');
  await expect(page.locator('#theme')).toHaveValue('Traditional Malay wedding');
  await page.locator('[data-language="ms"]').click();
  await expect(page.locator('#theme')).toHaveValue('Perkahwinan Melayu tradisional');
  await first(page, true);
  await page.selectOption('#package', 'swan');
  await page.check('input[value=traditions]');
  await next(page);
  await contact(page);
  await next(page);
  await expect(page.locator('#message')).toHaveValue(/Inspirasi: Nadia & Irfan/);
});
