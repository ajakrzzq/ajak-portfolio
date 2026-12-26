// Run after scripts/preview.py using Playwright and axe-core. No external navigation.
const assert = require('node:assert/strict');
const pw = require('playwright');
const data = require('../data/projects.json');
const engine = process.env.BROWSER || 'chromium';
const origin = 'http://127.0.0.1:' + (process.env.PORT || 3000);
const main = ['/index.html', '/about.html', '/services.html', '/work.html', '/contact.html'];
const routes = [...main, ...data.map(p => '/work/' + p.slug + '/')];
const sizes = [
  [320, 568], [360, 740], [375, 667], [390, 844], [430, 932], [568, 320],
  [844, 390], [760, 760], [768, 1024], [899, 850], [900, 800], [1024, 768],
  [1280, 720], [1366, 768], [1440, 900], [1920, 1080], [2560, 1080],
];
const active = process.argv.slice(2);
const enabled = name => !active.length || active.includes(name);
const errors = [];
let browser;
async function createPage(options = {}) {
  const page = await browser.newPage({reducedMotion: 'reduce', ...options});
  page.setDefaultTimeout(12000);
  page.on('pageerror', e => errors.push([page.url(), String(e)]));
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push([page.url(), msg.text().slice(0, 300)]);
  });
  page.on('response', r => {
    if (r.status() >= 400) errors.push([page.url(), r.status(), r.url()]);
  });
  await page.route('**/*', route => {
    const url = route.request().url();
    if (url.startsWith(origin + '/') || url.startsWith('data:')) return route.continue();
    errors.push(['Unexpected external request', url]);
    return route.abort();
  });
  // Capture a prepared WhatsApp draft before the browser can open an app or send data.
  await page.addInitScript(() => {
    window.testOpened = [];
    window.open = (...args) => { window.testOpened.push(args); return null; };
  });
  return page;
}
async function load(page, route) {
  const response = await page.goto(origin + route);
  if (response) assert.equal(response.status(), 200, route);
  await page.evaluate(() => document.fonts.ready.then(() => true));
}
const resize = (page, [width, height]) => page.setViewportSize({width, height});
const shown = (page, selector) => page.locator(selector).isVisible();
const attr = (page, selector, name) => page.locator(selector).getAttribute(name);
const focused = (page, selector) => page.evaluate(s => document.activeElement.matches(s), selector);

// Geometry tests run in the browser against loaded type and decoded images.
function layoutIssues() {
  const issues = [];
  const doc = document.documentElement;
  const rect = el => el.getBoundingClientRect();
  const label = el => (el.id || el.className || el.nodeName) + ' ' + el.textContent.trim().slice(0, 32);
  if (doc.scrollWidth > doc.clientWidth + 1) issues.push('horizontal scroll ' + doc.scrollWidth);
  if (document.querySelectorAll('h1').length !== 1) issues.push('incorrect heading count');
  for (const el of document.querySelectorAll('a,button,summary,select,input,textarea')) {
    const box = rect(el);
    if (!box.height || el.closest('[inert]') || el.matches('.skip-link')) continue;
    if (box.height < 43.9 || box.width < 43.9) issues.push('target ' + label(el) + ' ' + box.width + '×' + box.height);
    if (box.left < -1 || box.right > doc.clientWidth + 1) issues.push('outside screen ' + label(el));
  }
  for (const el of document.querySelectorAll('h1,h2,h3,.display,.hero__line,.btn,.kicker,.mono,.brand,.nav a,.footer-contact a')) {
    if (!rect(el).height || el.closest('[inert]')) continue;
    if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth) issues.push('clipped ' + label(el));
    if (el.matches('.btn,.brand,.nav a,.hero__credit,.selected h2,.closing h2,.hero__line')) {
      if (rect(el).height > parseFloat(getComputedStyle(el).lineHeight) * 1.82 &&
          !el.matches('.btn,.brand,.nav a,.hero__credit')) issues.push('wrap ' + label(el));
      for (const node of el.childNodes) {
        if (node.nodeType !== 3 || !node.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        if (new Set([...range.getClientRects()].map(r => Math.round(r.top))).size > 1) issues.push('wrap text ' + label(el));
      }
    }
  }
  const heading = document.querySelector('.case-intro h1');
  if (heading) {
    for (const match of heading.firstChild.textContent.matchAll(/\S+/g)) {
      const range = document.createRange();
      range.setStart(heading.firstChild, match.index);
      range.setEnd(heading.firstChild, match.index + match[0].length);
      if (new Set([...range.getClientRects()].map(r => Math.round(r.top))).size > 1) issues.push('split word ' + match[0]);
    }
  }
  // Check the accent punctuation as well as the word ranges.
  if (heading && heading.querySelector('span')) {
    const range = document.createRange();
    range.setStart(heading.firstChild, heading.firstChild.length - 1);
    range.setEnd(heading.firstChild, heading.firstChild.length);
    if (rect(heading.querySelector('span')).top > range.getBoundingClientRect().top + 8) issues.push('orphaned full stop');
  }
  const hero = document.querySelector('.hero h1');
  if (hero && rect(hero).right > doc.clientWidth - 4) issues.push('hero edge');
  const required = document.querySelector('.enquiry small');
  if (required) {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector('.enquiry h2'));
    const title = range.getBoundingClientRect();
    if (title.bottom > rect(required).top && title.right + 4 > rect(required).left) issues.push('required overlap');
  }
  if (document.getAnimations().length) issues.push('motion with reduced motion enabled');
  return issues;
}
async function responsive() {
  const page = await createPage();
  const failures = new Map();
  for (const route of routes) {
    await resize(page, [1440, 900]);
    await load(page, route);
    await page.evaluate(async () => {
      await Promise.all([...document.images].map(async image => {
        image.loading = 'eager';
        await image.decode();
        if (!image.naturalWidth || !image.hasAttribute('alt')) throw Error(image.src);
      }));
    });
    for (const size of sizes) {
      await resize(page, size);
      await page.evaluate(() => document.fonts.ready.then(() => new Promise(resolve => requestAnimationFrame(() => resolve(true)))));
      for (const issue of await page.evaluate(layoutIssues)) {
        if (!failures.has(issue)) failures.set(issue, new Set());
        failures.get(issue).add(route + ' @' + size[0]);
      }
    }
  }
  await page.close();
  for (const [issue, places] of failures) console.error(issue, places.size, [...places].slice(0, 12).join(', '));
  assert.equal(failures.size, 0, 'Responsive issues');
  console.log('PASS responsive', routes.length * sizes.length, 'page/viewport combinations');
}
async function accessibility() {
  const page = await createPage();
  let scans = 0;
  const violations = new Set();
  const incomplete = new Set();
  async function check(label) {
    const result = await page.evaluate(async () => {
      const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
      const report = await window.axe.run({runOnly:{type:'tag', values:tags}, resultTypes:['violations','incomplete']});
      const summarise = rules => rules.flatMap(r => r.nodes.map(n => [r.id, n.target.join(' '), n.failureSummary]));
      return {violations:summarise(report.violations), incomplete:summarise(report.incomplete)};
    });
    scans++;
    for (const [id, target, detail] of result.violations) {
      const key = id + ' ' + target;
      if (!violations.has(key)) console.error(label, key, detail);
      violations.add(key);
    }
    for (const [id, target] of result.incomplete) incomplete.add(id + ' ' + target);
  }
  for (const size of [[1440, 900], [390, 844]]) {
    await resize(page, size);
    for (const route of routes) {
      await load(page, route);
      await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
      await check(route + ' ' + size);
      if (route === '/work.html') {
        await page.click('[data-view="folders"]');
        await check('folders ' + size);
      }
      if (route === '/index.html' && size[0] < 900) {
        await page.click('.nav__toggle');
        await check('menu');
      }
      if (route === '/services.html') {
        await page.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true));
        await check('all services ' + size);
      }
    }
  }
  await page.close();
  console.log('Manual checks requested by axe:', incomplete.size, 'distinct selectors', [...incomplete].join(', '));
  assert.equal(violations.size, 0, 'Axe violations');
  console.log('PASS accessibility', scans, 'axe scans');
}
async function run() {
  const executablePath = engine === 'chromium' ? process.env.BROWSER_PATH || pw.chromium.executablePath() : pw[engine].executablePath();
  browser = await pw[engine].launch({executablePath});
  console.log(engine, browser.version());
  try {
    if (enabled('release')) await release();
    if (enabled('responsive')) await responsive();
    if (enabled('accessibility')) await accessibility();
    if (enabled('flows')) await flows();
    if (enabled('wedding')) await wedding();
    if (enabled('touch')) await touch();
    if (enabled('text') && engine === 'chromium') await textSizing();
    if (enabled('fallback')) await fallback();
    if (enabled('motion')) await motion();
  } finally {
    await browser.close();
    if (errors.length) console.error(errors.slice(0, 12));
  }
  assert.equal(errors.length, 0, 'Browser/network errors');
}
run().catch(e => { console.error(e); process.exitCode = 1; });

// Guard the still-only release, including resources fetched before the first click.
async function release() {
  const production = 'https://ajakweb.vercel.app';
  const page = await createPage();
  const requests = [];
  page.on('request', r => requests.push(new URL(r.url()).pathname));
  const sitemap = await page.request.get(origin + '/sitemap.xml');
  const urls = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.deepEqual(urls, routes.map(r => production + (r === '/index.html' ? '/' : r)));
  const robots = await page.request.get(origin + '/robots.txt');
  assert((await robots.text()).includes('Sitemap: ' + production + '/sitemap.xml'));
  let chats = 0;
  for (const [index, route] of routes.entries()) {
    await load(page, route);
    assert.equal(await attr(page, 'link[rel=canonical]', 'href'), urls[index]);
    assert.equal(await attr(page, 'meta[property="og:url"]', 'content'), urls[index]);
    assert((await page.title()).trim());
    assert((await attr(page, 'meta[name=description]', 'content')).trim());
    const image = new URL(await attr(page, 'meta[property="og:image"]', 'content'));
    assert.equal(image.origin, production);
    assert.equal(await attr(page, 'meta[name="twitter:image"]', 'content'), image.href);
    const social = await page.request.head(origin + image.pathname);
    assert.equal(social.status(), 200, image.pathname);
    assert.match(social.headers()['content-type'], /^image\//);
    const links = await page.locator('a[href*="wa.me/"]').evaluateAll(nodes =>
      nodes.map(a => [a.href, a.target, a.relList.contains('noopener')]));
    assert(links.length >= 3, route);
    for (const [href, target, safe] of links) {
      const url = new URL(href);
      assert.equal(url.origin + url.pathname, 'https://wa.me/60176146502');
      if (url.search) assert(url.searchParams.get('text')?.trim());
      assert(target === '_blank' && safe);
      chats++;
    }
    assert.equal(await page.locator('video, [data-hero-film], .hero-film, link[as=video]').count(), 0);
    if (!index) {
      const still = page.locator('img.hero__photo');
      await still.evaluate(img => img.decode());
      assert.equal(await still.getAttribute('fetchpriority'), 'high');
      assert.equal(requests.filter(p => p.includes('under-the-flyover')).length, 1);
      assert.equal(await page.getByRole('button', {name: /film|play video/i}).count(), 0);
    }
  }
  assert.deepEqual(requests.filter(p => /hero-film|\.(mp4|webm|m3u8)$/i.test(p)), []);
  await page.close();
  console.log('PASS static hero, sitemap, canonicals, social images and', chats, 'direct WhatsApp links');
}

async function portfolio(page) {
  const filters = ['all', ...new Set(data.flatMap(p => p.categories))];
  for (const size of [[1440, 900], [390, 844]]) {
    await resize(page, size);
    await load(page, '/work.html');
    assert.equal(await attr(page, '[data-view="index"]', 'aria-pressed'), 'true');
    for (const filter of [...filters, 'all']) {
      if (size[0] >= 961) await page.click('[data-filter="' + filter + '"]');
      else await page.selectOption('#industry', filter);
      const expected = data.filter(p => filter === 'all' || p.categories.includes(filter));
      assert.equal(await page.locator('.ed-folder:visible').count(), expected.length);
      assert.equal(new URL(page.url()).searchParams.get('industry'), filter === 'all' ? null : filter);
      assert.equal(await attr(page, '[data-filter][aria-pressed="true"]', 'data-filter'), filter);
      assert.equal(await page.locator('#industry').inputValue(), filter);
      for (const view of ['folders', 'index']) {
        await page.click('[data-view="' + view + '"]');
        assert.equal(await attr(page, '[data-view][aria-pressed="true"]', 'data-view'), view);
        assert.equal(await page.locator('.ed-folder:visible').count(), expected.length);
        assert.equal(new URL(page.url()).searchParams.get('view'), view === 'folders' ? 'folders' : null);
      }
    }
    await load(page, '/work.html?view=folders&industry=Food+%26+Beverage');
    assert.equal(await page.locator('.ed-folder:visible').count(), 3);
    assert.equal(await shown(page, '.ed-folder:visible .art >> nth=0'), true);
    assert.deepEqual(await page.evaluate(layoutIssues), []);
  }
  for (const p of data) {
    await load(page, '/work.html?industry=Beauty&view=index#' + p.legacy_id);
    assert(await shown(page, '#' + p.legacy_id));
    assert.equal(await attr(page, '#' + p.legacy_id + ' a', 'href'), '/work/' + p.slug + '/');
  }
  await load(page, '/work.html');
  await page.click('#jovi a');
  await page.waitForURL('**/work/jovi/');
  await page.click('.case-top a');
  await page.waitForURL('**/work.html');
  console.log('PASS all industry filters, both views, saved state and', data.length, 'archive hashes');
}
async function wedding() {
  const page = await createPage();
  for (const width of [1440, 390]) {
    await resize(page, [width, 900]);
    await load(page, '/work.html?view=folders&industry=Wedding+%26+Lifestyle');
    assert.equal(await page.locator('.ed-folder:visible').count(), 1);
    assert.equal(await page.locator('.ed-results').innerText(), '1 project / Wedding & Lifestyle');
    await page.locator('#swan-lake img').evaluate(image => image.decode());
    await page.click('#swan-lake a');
    await page.waitForURL('**/work/swan-lake/');
    assert.equal(await page.locator('.shot--mobile').count(), 2);
    const demoLink = page.getByRole('link', {name:'Open live demo'});
    assert.equal(await demoLink.getAttribute('href'), '/demos/swan-lake/');
    const [demo] = await Promise.all([page.context().waitForEvent('page'), demoLink.click()]);
    await demo.waitForURL(origin + '/demos/swan-lake/');
    assert.equal(await attr(demo, 'html', 'lang'), 'en');
    await demo.click('[data-language="ms"]');
    await demo.waitForURL(origin + '/demos/swan-lake/ms/');
    assert.equal(await attr(demo, 'html', 'lang'), 'ms');
    assert.equal(await demo.evaluate(() => window.opener === null), true);
    await demo.close();
    await page.click('.case-top a');
    await page.waitForURL('**/work.html');
  }
  await page.close();
  console.log('PASS desktop and phone Work filter, SWAN LAKE case, live demo, BM switch and return');
}
async function checkCases(page) {
  await resize(page, [1440, 900]);
  const original = new Set();
  for (const [i, p] of data.entries()) {
    const route = '/work/' + p.slug + '/';
    await load(page, route);
    const link = p.demo.startsWith('https:') ? p.demo : '/' + p.demo;
    assert.equal(await attr(page, '.case-intro .btn', 'href'), link);
    assert.equal(await attr(page, '.case-purpose a', 'href'), link);
    assert.equal(await attr(page, '.next-project a', 'href'), '/work/' + data[(i + 1) % data.length].slug + '/');
    assert.equal(await page.locator('.summary').textContent(), p.overview);
    const disclosure = await page.locator('.ed-disclosure').textContent();
    if (p.disclosure) assert.equal(disclosure, p.disclosure);
    else assert(disclosure.includes('independent concept'));
    const gallery = await page.locator('figure a').evaluateAll(links => links.map(a => [
      a.getAttribute('href'), a.querySelector('img').alt, a.target, a.rel,
    ]));
    assert.deepEqual(gallery, p.images.map(im => ['/' + im.src, im.alt, '_blank', 'noopener noreferrer']));
    for (const [href] of gallery) {
      original.add(href);
      const res = await page.request.get(origin + href);
      assert.equal(res.status(), 200);
      assert.match(res.headers()['content-type'], /^image\//);
      assert.ok((await res.body()).length);
    }
    if (link.startsWith('/')) {
      const demo = await page.request.get(origin + link);
      assert.equal(demo.status(), 200);
      assert.match(await demo.text(), /<title/i);
    }
  }
  assert.equal(original.size, data.reduce((count, p) => count + p.images.length, 0));
  console.log('PASS', data.length, 'case studies, disclosures, next projects, demo targets,',
    data.filter(p => !p.demo.startsWith('https:')).length, 'local demos and', original.size, 'originals');
}
async function contact(page) {
  await resize(page, [390, 844]);
  await load(page, '/contact.html');
  assert.equal(await page.locator('form :required').count(), 3);
  await page.click('[data-enquiry-submit]');
  assert(await focused(page, '#name'));
  const fields = {
    name: 'A Test', business: 'A&B + Co', email: 'sample+qa@example.org', phone: '+60 00 000 0000',
    message: 'A café / 咖啡店?\nBooking & prices + FAQ #2',
  };
  for (const [field, value] of Object.entries(fields)) await page.fill('#' + field, value);
  await page.selectOption('#websiteType', 'Restaurant Website');
  await page.fill('#email', 'invalid');
  await page.click('[data-enquiry-submit]');
  assert(await focused(page, '#email'));
  await page.fill('#email', fields.email);
  await page.fill('#message', '   ');
  await page.click('[data-enquiry-submit]');
  assert(await shown(page, '#form-status.is-error'));
  assert.equal(await page.evaluate(() => window.testOpened.length), 0);
  await page.fill('#message', fields.message);
  await page.click('[data-enquiry-submit]');
  const [url, target, features] = await page.evaluate(() => window.testOpened[0]);
  const draft = new URL(url);
  assert.equal(draft.origin + draft.pathname, 'https://wa.me/60176146502');
  assert.equal(target, '_blank');
  assert(features.includes('noopener'));
  for (const value of [...Object.values(fields), 'Restaurant Website']) assert(draft.searchParams.get('text').includes(value));
  assert.equal(await attr(page, '#form-status a', 'href'), url);
  assert.equal(await page.inputValue('#message'), fields.message);
  assert.equal(new URL(page.url()).search, '');
  await page.fill('#business', '');
  assert.equal(await page.locator('#form-status a').count(), 0);
  await page.fill('#phone', '');
  await page.selectOption('#websiteType', '');
  await page.click('[data-enquiry-submit]');
  const second = new URL(await page.evaluate(() => window.testOpened[1][0]));
  assert.doesNotMatch(second.searchParams.get('text'), /Business:|WhatsApp\/Phone:|Website type:/);
  console.log('PASS required fields, validation, complete and minimal WhatsApp drafts, retry and edit');
}
async function navigation(page) {
  await resize(page, [390, 844]);
  await load(page, '/');
  const actions = await page.locator('.hero__actions a').evaluateAll(links => links.map(a => a.getAttribute('href')));
  assert(actions[0].startsWith('https://wa.me/60176146502?text='));
  assert.equal(actions[1], '#selected-work');
  await page.keyboard.press('Tab');
  assert(await focused(page, '.skip-link'));
  await page.keyboard.press('Enter');
  assert(await focused(page, 'main'));
  await page.click('.hero__actions a:last-child');
  await page.waitForURL('**/#selected-work');
  const visibleTop = await page.evaluate(() => document.querySelector('#selected-work').getBoundingClientRect().top -
    document.querySelector('header').getBoundingClientRect().bottom);
  assert(Math.abs(visibleTop) < 2, 'sticky header and section overlap ' + visibleTop);
  await page.focus('.nav__toggle');
  await page.keyboard.press('Enter');
  assert(await focused(page, '.mobile-menu a:first-child'));
  assert.equal(await attr(page, '.nav__toggle', 'aria-expanded'), 'true');
  assert(await page.evaluate(() => document.querySelector('main').inert && document.querySelector('footer').inert));
  assert.deepEqual(await page.evaluate(layoutIssues), []);
  await page.keyboard.press('Shift+Tab');
  assert(await focused(page, '.nav__toggle'));
  await page.keyboard.press('Shift+Tab');
  assert(await focused(page, '.mobile-menu__foot a:last-child'));
  await page.keyboard.press('Tab');
  assert(await focused(page, '.nav__toggle'));
  await page.keyboard.press('Escape');
  assert(await focused(page, '.nav__toggle'));
  assert(!(await page.evaluate(() => document.querySelector('main').inert)));
  await page.click('.nav__toggle');
  await resize(page, [900, 780]);
  await page.waitForFunction(() => !document.querySelector('main').inert && document.body.style.overflow === '');
  await resize(page, [390, 844]);
  await page.click('.nav__toggle');
  await page.click('.mobile-menu a[href="/services.html"]');
  await page.waitForURL('**/services.html');
  for (const id of ['business', 'restaurant', 'corporate', 'landing', 'redesign']) {
    await load(page, '/services.html#' + id);
    const row = '#' + id;
    assert.equal(await page.locator('.service[open]').count(), 1);
    assert(await shown(page, row + ' .service__body a'));
    assert.deepEqual(await page.evaluate(layoutIssues), []);
    await page.focus(row + ' summary');
    await page.keyboard.press('Space');
    assert.equal(await shown(page, row + ' .service__body a'), false);
    await page.keyboard.press('Enter');
    assert(await shown(page, row + ' .service__body a'));
  }
  console.log('PASS skip link, sticky offset, menu focus loop, Escape, resize, keyboard and 5 service links');
}
async function fallback() {
  const page = await createPage({javaScriptEnabled: false, viewport:{width:390, height:844}});
  await page.goto(origin + '/work.html');
  assert.equal(await page.locator('.ed-folder-link:visible').count(), data.length);
  assert.equal(await shown(page, '[data-archive-controls]'), false);
  assert.equal(await page.locator('.nav__links a:visible').count(), 5);
  await page.goto(origin + '/services.html');
  await page.click('#corporate summary');
  assert(await shown(page, '#corporate .service__body a'));
  await page.goto(origin + '/contact.html');
  assert(await shown(page, '.contact__direct a.btn[href^="https://wa.me/"]'));
  assert(await page.locator('[data-enquiry-submit]').isDisabled());
  await page.close();
  console.log('PASS no-JavaScript navigation, portfolio, services and direct WhatsApp fallback');
}
async function flows() {
  const page = await createPage();
  await navigation(page);
  await portfolio(page);
  await checkCases(page);
  await contact(page);
  await page.close();
}
async function motion() {
  const page = await createPage({reducedMotion:'no-preference',viewport:{width:1440,height:900}});
  await page.addInitScript(() => {
    window.testMotion = [];
    addEventListener('animationstart', e => window.testMotion.push(e.animationName));
  });
  await load(page, '/');
  await page.waitForFunction(() => window.testMotion.filter(n => n === 'headline-in').length === 2);
  await page.click('a[href="#selected-work"]');
  await page.waitForFunction(() => window.testMotion.includes('image-in'));
  await page.waitForFunction(() => document.querySelectorAll('.art.is-revealed').length === 2);
  if (await page.evaluate(() => matchMedia('(hover:hover)').matches)) {
    await page.hover('.feature >> nth=0');
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.feature img')).transform !== 'none');
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(() => getComputedStyle(document.documentElement).scrollBehavior === 'auto');
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  await load(page, '/');
  assert.equal(await page.locator('.will-reveal,.is-revealed').count(), 0);
  await page.close();
  console.log('PASS selective entrances, scroll reveal, hover and live reduced-motion override');
}

async function touch() {
  const page = await createPage({
    viewport: {width:390, height:844}, hasTouch:true, deviceScaleFactor:2, isMobile:engine !== 'firefox',
  });
  await load(page, '/');
  assert(await shown(page, '.nav__chat'));
  await page.tap('.nav__toggle');
  await page.tap('.mobile-menu a[href="/work.html"]');
  await page.waitForURL('**/work.html');
  await page.tap('[data-view="folders"]');
  await page.tap('#jovi a');
  await page.waitForURL('**/work/jovi/');
  assert(await shown(page, '.case-intro .btn'));
  await load(page, '/services.html');
  await page.tap('#restaurant summary');
  await page.tap('#restaurant a');
  await page.waitForURL('**/work/chicken-rice-syukran/');
  await page.tap('.site-footer a[href="#main"]');
  await page.waitForURL('**/#main');
  assert(await page.evaluate(() => scrollY < 2));
  await page.close();
  console.log('PASS touch menu, folder, case study, service example and back to top');
}

async function textSizing() {
  // Exercise real browser text preferences, including em queries and text spacing.
  const page = await createPage();
  const session = await page.context().newCDPSession(page);
  const widths = [320, 390, 768, 1024, 1440];
  for (const standard of [32, 16]) {
    await session.send('Page.setFontSizes', {fontSizes:{standard}});
    for (const route of routes) {
      await load(page, route);
      if (standard === 16) await page.addStyleTag({
        content:'*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}',
      });
      for (const width of widths) {
        await resize(page, [width, 844]);
        const overlap = await page.evaluate(() => {
          const label = document.querySelector('.enquiry small');
          if (!label) return false;
          const a = label.getBoundingClientRect();
          const b = document.querySelector('.enquiry h2').getBoundingClientRect();
          return a.top < b.bottom && a.left < b.right;
        });
        assert(!overlap, 'Overlapping required label');
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
          'Text overflow on ' + route + ' at ' + width + 'px, browser font size ' + standard);
      }
    }
  }
  await page.close();
  console.log('PASS larger default type and adjusted text spacing', routes.length * widths.length * 2, 'checks');
}
