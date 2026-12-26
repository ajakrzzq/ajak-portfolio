// Publish the generated pages and bundles locally. The portfolio itself is static.
import { cp, readdir, readFile, unlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const from = fileURLToPath(new URL('./dist/', import.meta.url));
const demo = fileURLToPath(new URL('../../demos/swan-lake/', import.meta.url));
const routes = ['', 'our-story', 'services', 'packages', 'wedding-stories', 'venue-and-decor', 'contact'];
for (const lang of ['', 'ms']) {
  for (const route of routes) {
    const page = await readFile(join(from, lang, route, 'index.html'), 'utf8');
    if (!page.includes('lang="' + (lang || 'en') + '"') || !page.includes('/demos/swan-lake/assets/')) {
      throw new Error('Check the demo base path and locale for ' + join(lang, route));
    }
  }
}

const bundles = new Set(await readdir(join(from, 'assets')));
await cp(from, demo, { recursive: true });
for (const name of await readdir(join(demo, 'assets'))) {
  // Only remove old content-hashed files from our own output directory.
  if (/^[a-z0-9_-]{8}\.(js|css)$/i.test(name) && !bundles.has(name)) {
    await unlink(join(demo, 'assets', name));
  }
}
