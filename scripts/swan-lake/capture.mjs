// Capture the real site served by scripts/preview.py at the portfolio base path.
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = fileURLToPath(new URL('../../', import.meta.url));
const projects = JSON.parse(await readFile(join(root, 'data/projects.json'), 'utf8'));
const project = projects.find((p) => p.slug === 'swan-lake');
const site = new URL(project.demo, 'http://127.0.0.1:' + (process.env.PORT || 3000));
const captures = {
  home: '',
  stories: 'wedding-stories/?style=malay',
  packages: 'packages/',
  pelamin: 'ms/venue-and-decor/',
  consultation: 'contact/',
  'mobile-home': '',
  'mobile-story': 'ms/wedding-stories/#story-meera-and-arjun',
};

const requested = process.argv.slice(2);
for (const key of requested) {
  if (!Object.hasOwn(captures, key)) throw new Error('Unknown capture: ' + key);
}
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
});
try {
  for (const image of project.images) {
    const key = image.src
      .split('/')
      .pop()
      .replace(/^swan-lake-|\.jpg$/g, '');
    if (!(key in captures)) throw new Error('Missing capture route for ' + image.src);
    if (requested.length && !requested.includes(key)) continue;
    const mobile = !!image.mobile;
    const scale = mobile ? 2 : 1.5;
    const page = await browser.newPage({
      viewport: { width: image.width / scale, height: image.height / scale },
      deviceScaleFactor: scale,
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: 'reduce',
    });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('response', (r) => {
      if (!r.ok()) errors.push(r.status() + ' ' + r.url());
    });
    await page.goto(new URL(captures[key], site).href);
    await page.evaluate(() => document.fonts.ready);
    if (key === 'mobile-story') await page.locator('dialog[open]').waitFor();
    if (key === 'pelamin') {
      await page.locator('#pelamin .spread-layout').evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        const header = document.querySelector('#header').offsetHeight;
        const offset = Math.max(24, Math.round((innerHeight - header - bounds.height) / 2));
        scrollTo({ top: bounds.top + scrollY - header - offset, behavior: 'instant' });
      });
    }
    await page.evaluate(async () => {
      const visible = Array.from(document.images).filter((image) => {
        const rect = image.getBoundingClientRect();
        return rect.top < innerHeight && rect.bottom > 0;
      });
      await Promise.all(
        visible.map((image) => {
          image.loading = 'eager';
          return image.decode();
        }),
      );
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    });
    const frame = await page.screenshot({ animations: 'disabled' });
    if (errors.length) throw new Error(errors.join('\n'));
    const target = join(root, image.src);
    await mkdir(dirname(target), { recursive: true });
    const output = await sharp(frame)
      .jpeg({ quality: 93, chromaSubsampling: '4:4:4', mozjpeg: true })
      .toFile(target);
    if (output.width !== image.width || output.height !== image.height)
      throw new Error('Unexpected dimensions for ' + key);
    for (const variant of image.responsive) {
      await sharp(frame)
        .resize(variant.width)
        .webp({ quality: 90, smartSubsample: true })
        .toFile(join(root, variant.src));
    }
    console.log(image.src, output.width, output.height);
    await page.close();
  }
} finally {
  await browser.close();
}
