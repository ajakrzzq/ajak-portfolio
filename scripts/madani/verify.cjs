// Run with the repository preview, Playwright and axe-core. Only localhost is allowed.
const assert = require('node:assert/strict');
const pw = require('playwright');
const engine = process.env.BROWSER || 'chromium';
const origin = 'http://127.0.0.1:3000';
const root = '/demos/madani/';
const routes = ['', 'about/', 'services/', 'projects/', 'industries/', 'hse-quality/', 'careers/', 'contact/'];
const sizes = [[320, 568], [390, 844], [768, 1024], [1024, 768], [1440, 900]];
const errors = [];

async function accessibility(p, label) {
  if (!await p.evaluate(() => 'axe' in window)) {
    await p.addScriptTag({path: require.resolve('axe-core/axe.min.js')});
  }
  const results = await p.evaluate(async () => {
    const {violations} = await window.axe.run({
      runOnly: {type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}
    });
    return violations.map(rule => [rule.id, rule.nodes.map(node => [node.target, node.failureSummary])]);
  });
  if (results.length) errors.push([label, 'accessibility', results]);
}

async function checkPage(p, route, width, titles, descriptions) {
  const url = origin + root + route;
  const label = (route || 'home/') + ' at ' + width;
  assert.equal((await p.goto(url)).status(), 200, label);
  assert.equal((await p.reload()).status(), 200, 'Refresh ' + label);
  const info = await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(img => {
      img.loading = 'eager';
      return img.decode();
    }));
    const doc = document.documentElement;
    const issues = [];
    const image = document.querySelector('main img');
    const meta = property => document.querySelector('meta[property="og:image' + property + '"]').content;
    const social = new URL(meta(''));
    if (social.protocol !== 'https:' || !social.pathname.endsWith(image.getAttribute('src')) ||
        meta(':width') !== image.getAttribute('width') || meta(':height') !== image.getAttribute('height') ||
        !meta(':alt').trim()) issues.push('Invalid social image metadata');

    // Axe's text checks do not cover the current-page underline.
    const current = document.querySelector('.navigation [aria-current="page"]');
    if (current.offsetWidth) {
      const line = getComputedStyle(current, '::after');
      const luminance = rgb => {
        const channels = rgb.match(/[\d.]+/g).slice(0, 3).map(value => value / 255)
          .map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
        return .2126 * channels[0] + .7152 * channels[1] + .0722 * channels[2];
      };
      const bg = luminance(getComputedStyle(current.closest('header')).backgroundColor);
      const fg = luminance(line.backgroundColor);
      const ratio = (Math.max(bg, fg) + .05) / (Math.min(bg, fg) + .05);
      if (line.content === 'none' || !parseFloat(line.height) || line.backgroundColor.startsWith('rgba') ||
          new DOMMatrix(line.transform === 'none' ? undefined : line.transform).a === 0 || ratio < 3)
        issues.push('Missing or low contrast current-page underline');
    }
    if (doc.scrollWidth > doc.clientWidth + 1) issues.push('Horizontal page overflow');
    for (const el of document.querySelectorAll('a,button,select,input,textarea,summary,h1,h2,h3,p,label')) {
      const r = el.getBoundingClientRect();
      if (!r.height || el.matches('.skip,.sr')) continue;
      if (r.left < -1 || r.right > doc.clientWidth + 1 || el.scrollWidth > el.clientWidth + 2 && el.clientWidth) {
        issues.push('Overflow ' + (el.id || el.className || el.tagName) + ' ' + el.textContent.slice(0, 42));
      }
      if (el.matches('button,summary,select,textarea,input,a') && (r.width < 24 || r.height < 24))
        issues.push('Small target ' + el.outerHTML.slice(0, 70));
    }
    return {
      issues, title: document.title, description: document.querySelector('meta[name=description]').content,
      robots: document.querySelector('meta[name=robots]').content,
      links: [...document.querySelectorAll('.navigation a')].map(a => a.pathname),
      mode: getComputedStyle(document.querySelector('.menu-toggle')).display,
      current: document.querySelector('.navigation [aria-current="page"]').pathname
    };
  });
  if (info.issues.length) errors.push([label, ...info.issues]);
  assert(info.title && info.description && !titles.has(info.title) && !descriptions.has(info.description));
  titles.add(info.title);
  descriptions.add(info.description);
  assert.equal(info.robots, 'noindex, nofollow');
  assert.equal(await p.locator('h1').count(), 1);
  assert.deepEqual(info.links, routes.map(r => root + r));
  assert.equal(info.current, root + route);
  assert.equal(await p.locator('.crumbs a').count(), route ? 1 : 0);
  assert.equal(await p.locator('.disclosure a').getAttribute('href'), '/work.html#oil-gas');
  await accessibility(p, label);
  if (info.mode !== 'none') {
    const toggle = p.locator('.menu-toggle');
    await toggle.focus();
    await p.keyboard.press('Enter');
    assert(await p.locator('#site-menu').isVisible());
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    assert.equal(await p.locator('#site-menu nav a').count(), 8);
    const active = p.locator('#site-menu nav a[aria-current="page"]');
    assert.equal(await active.getAttribute('href'), root + route);
    assert(await active.evaluate(el => getComputedStyle(el).textDecorationLine.includes('underline')));
    assert(await p.evaluate(() => document.activeElement.closest('dialog') !== null));
    if (!route) await accessibility(p, label + ' open menu');
    await p.keyboard.press('Escape');
    await p.locator('dialog').waitFor({state: 'hidden'});
    assert(await p.evaluate(() => document.activeElement.matches('.menu-toggle')));
  }
  if (!route) {
    for (const step of [1, 1, 1, -1]) {
      await p.locator('[data-step="' + step + '"]').click();
      await p.waitForFunction(() => {
        const photo = document.querySelector('.hero-scene .active');
        return photo.complete && photo.naturalWidth > 0;
      });
    }
    assert.equal(await p.locator('.meter b').textContent(), '03');
  }
  if (route === 'projects/') {
    for (const [key, count] of Object.entries({'oil-gas':1, marine:1, industrial:1, construction:0, all:3})) {
      await p.locator('[data-filter="' + key + '"]').click();
      if (key === 'marine') await p.reload();
      assert.equal(await p.locator('[data-project-category]:visible').count(), count);
      assert.equal(await p.locator('[data-filter][aria-pressed=true]').getAttribute('data-filter'), key);
      if (count === 1) assert.equal(await p.locator('[data-project-category]:visible').getAttribute('data-project-category'), key);
      if (!count) {
        assert(await p.locator('.empty').isVisible());
        await p.locator('[data-reset-filter]').click();
        assert.equal(await p.locator('[data-project-category]:visible').count(), 3);
      }
    }
    await p.locator('details summary').first().click();
    assert(await p.locator('details a').first().isVisible());
  }
  if (route === 'careers/') {
    assert.equal(await p.locator('.role').count(), 3);
    await p.locator('.role summary').last().click();
    assert(await p.locator('.role a').last().isVisible());
  }
  if (route === 'contact/') await enquiry(p, label);
  console.log('Checked ' + label);
}

async function enquiry(p, label) {
  const wide = await p.evaluate(() => matchMedia('(min-width: 42em)').matches);
  const officeLink = '#offices .text-link';
  const order = ['#service', '#office', '#contact-name', '#company', '#email', '#phone',
                 '#requirements', '[type=submit]', '[type=reset]'];
  if (wide) order.unshift(officeLink);
  else order.push(officeLink);
  await p.locator('.crumbs a').focus();
  for (const selector of order) {
    await p.keyboard.press('Tab');
    assert(await p.locator(selector).evaluate(el => el === document.activeElement), label + ' Tab to ' + selector);
  }
  await p.keyboard.press('Shift+Tab');
  assert(await p.locator(order[order.length - 2]).evaluate(el => el === document.activeElement), label + ' reverse Tab');

  const requestLog = [];
  const track = request => requestLog.push(request.url());
  p.on('request', track);
  const url = p.url();
  await p.locator('#service').selectOption('careers');
  await p.locator('#role').selectOption('hse-officer');
  assert.equal(await p.locator('#office').inputValue(), 'brunei');
  await p.locator('[type=reset]').click();
  assert.equal(await p.locator('#service').inputValue(), '');
  assert.equal(await p.locator('#office').inputValue(), 'malaysia');
  assert(await p.locator('#role').isHidden());
  assert.equal(await p.locator('#enquiry-title').textContent(), 'Corporate enquiry');
  const submit = p.locator('[type=submit]');
  await submit.click();
  assert(await p.locator('form:invalid').count());
  await p.locator('#service').selectOption('engineering');
  await p.locator('#contact-name').fill('Demo Example');
  await p.locator('#email').fill('invalid');
  await p.locator('#requirements').fill('<b>Example project</b>');
  await submit.click();
  assert(await p.locator('#email:invalid').count());
  await p.locator('#email').fill('sample@example.com');
  await p.locator('#company').fill('Fictional Co.');
  await submit.click();
  assert(await p.locator('.preview').isVisible());
  assert((await p.locator('.preview').textContent()).includes('<b>Example project</b>'));
  assert.equal(await p.locator('.preview b').count(), 0);
  assert.equal(await p.locator('form [name]').count(), 0);
  await accessibility(p, label + ' preview');
  await p.locator('[data-edit]').click();
  assert.equal(await p.locator('#email').inputValue(), 'sample@example.com');
  await submit.click();
  await p.locator('[data-clear]').click();
  assert.equal(await p.locator('#email').inputValue(), '');
  assert.equal(await p.locator('.preview dd').count(), 0);
  assert.equal(p.url(), url);
  assert.deepEqual(requestLog, [], 'Unexpected request during the demo enquiry');
  assert(await p.evaluate(() => !localStorage.length && !sessionStorage.length && !document.cookie));
  p.off('request', track);
}

(async () => {
  const browser = await pw[engine].launch({executablePath: process.env.BROWSER_PATH});
  console.log(engine, browser.version());
  try {
    for (const [width, height] of sizes) {
      const p = await browser.newPage({viewport: {width, height}, reducedMotion: 'reduce'});
      p.setDefaultTimeout(12000);
      p.on('console', m => { if (m.type() === 'error') errors.push([p.url(), m.text()]); });
      p.on('pageerror', e => errors.push([p.url(), e.message]));
      p.on('response', r => { if (r.status() >= 400) errors.push([r.url(), r.status()]); });
      await p.route('**/*', route => {
        const req = route.request();
        if (req.url().startsWith(origin + '/') && req.method() === 'GET') return route.continue();
        errors.push(['Unexpected request', req.method(), req.url()]);
        return route.abort();
      });
      const titles = new Set(), descriptions = new Set();
      for (const route of routes) await checkPage(p, route, width, titles, descriptions);
      // Exercise the previously interrupted links with motion enabled and the error listeners attached.
      if (width === 390 || width === 1440) {
        await p.emulateMedia({reducedMotion: 'no-preference'});
        for (const dest of ['', 'services/', 'projects/', 'about/', 'careers/', 'contact/']) {
          const mobile = await p.locator('.menu-toggle').isVisible();
          if (mobile) await p.locator('.menu-toggle').click();
          const nav = mobile ? '#site-menu nav' : '.navigation';
          await p.locator(nav + ' a[href="' + root + dest + '"]').click();
          await p.waitForURL(origin + root + dest);
          assert(await p.locator('h1').isVisible());
        }
      }
      await p.close();
    }
  } finally {
    await browser.close();
    for (const issue of errors) console.error(JSON.stringify(issue));
  }
  assert.equal(errors.length, 0);
  console.log('PASS 40 route and width combinations including direct loads, reloads, images, navigation, axe, filters and local form checks.');
})().catch(error => {console.error(error);process.exitCode = 1;});
