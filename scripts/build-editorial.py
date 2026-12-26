"""Build ajak.Web's static pages. Only Python's standard library is required."""
from html import escape as e
import json
from pathlib import Path
import re
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
PROJECTS = json.loads((ROOT / 'data/projects.json').read_text(encoding='utf-8'))
BY_SLUG = {p['slug']: p for p in PROJECTS}
COUNT = len(PROJECTS)
ORIGIN = 'https://ajakweb.vercel.app'
# Set only after film approval. The default build ships the still alone.
HERO_FILM = None  # Filename in images/hero, e.g. 'founder-01.mp4'
NUMBER = 'https://wa.me/60176146502'
WA = NUMBER + '?text=' + quote("Hi ajak.Web, I'd like to discuss a website for my business.")
HOME_WA = NUMBER + '?text=' + quote("Hi ajak.Web, I'm interested in a website for my business.")
EMAIL = 'ajakrzzq@gmail.com'
LINKEDIN = 'https://www.linkedin.com/in/ajakrzzq'
PAGES = {'index': 'Home', 'about': 'About', 'services': 'Services', 'work': 'Work', 'contact': 'Contact'}
SERVICES = [
    ('business', 'Business websites', 'A home for your business.',
     'A search-friendly website with Home, About, Services and Contact pages, mobile layouts and WhatsApp enquiries.',
     'klinik-ceria'),
    ('restaurant', 'Restaurant & food websites', 'Menus, directions and reservations.',
     'Show your signature dishes, tell your story, and put opening hours, directions and WhatsApp reservations within easy reach.',
     'chicken-rice-syukran'),
    ('corporate', 'Corporate websites', 'Capabilities, industries and projects.',
     'Give buyers a clear view of your company, products and past projects, with a direct route to the right person for a quote.',
     'madani'),
    ('landing', 'Landing pages', 'One offer and one clear next step.',
     'Give a launch, promotion or single service its own mobile-friendly page. Lead visitors from the offer to an enquiry.',
     'atelier-miette'),
    ('redesign', 'Website redesigns', 'A fresh look at an existing site.',
     'Keep what works, update the design, simplify navigation and make it easier to enquire on a phone.',
     'jovi'),
]
ARROW = '<span class="arrow" aria-hidden="true"></span>'
CHAT = '<span class="wa" aria-hidden="true"></span>'
MARK = '<span class="mark" aria-hidden="true"></span>'
BRAND = '<a class="brand" href="/index.html">ajak<span>.</span>Web</a>'
EXTERNAL = ' target="_blank" rel="noopener noreferrer"'


def template(name):
    return (ROOT / 'templates' / f'{name}.html').read_text(encoding='utf-8').strip()


def link(text, href, css='inline', external=False, chat=False):
    return (f'<a class="{css}" href="{e(href)}"{EXTERNAL if external else ""}>'
            f'{CHAT if chat else ""}{e(text)}{ARROW}</a>')


def photo(im, eager=False, sizes='(max-width: 47.5em) 90vw, 56vw'):
    """Use the existing variants without changing the full-size targets."""
    variants = im.get('responsive', [])
    src = variants[-1]['src'] if variants else im['src']
    attrs = ''
    if variants:
        sources = ', '.join(f'/{v["src"]} {v["width"]}w' for v in variants)
        attrs = f' srcset="{sources}" sizes="{sizes}"'
    loading = 'loading="eager" fetchpriority="high"' if eager else 'loading="lazy"'
    return (f'<img src="/{src}"{attrs} width="{im["width"]}" height="{im["height"]}" '
            f'alt="{e(im["alt"])}" {loading} decoding="async">')


def navigation(key, case):
    desktop, mobile = [], []
    for i, (page, name) in enumerate(PAGES.items(), 1):
        current = ''
        if key == page:
            current = ' aria-current="location"' if case else ' aria-current="page"'
        opening = f'<a href="/{page}.html"{current}>'
        count = f'<sup>{COUNT}</sup>' if page == 'work' else ''
        desktop.append(f'{opening}{name}{count}</a>')
        mobile.append(f'{opening}<span class="mono" aria-hidden="true">{i:02}</span>'
                      f'<span>{name}{count}</span>{MARK if current else ARROW}</a>')
    return template('navigation').format(
        brand=BRAND, desktop_links='\n      '.join(desktop), mobile_links='\n    '.join(mobile),
        arrow=ARROW, whatsapp=CHAT, number=NUMBER, wa=WA, email=EMAIL)


def closing(wa=WA):
    return f'''<section class="closing">
    <div class="wrap">
      <div><p class="kicker">Have a project in mind?</p><h2 class="display">Let’s talk<span>.</span></h2></div>
      <div class="closing__actions">
        {link('Chat on WhatsApp', wa, 'btn', True, True)}
        {link('Start a project', '/contact.html', 'btn btn--line')}
      </div>
    </div>
  </section>'''


def footer():
    return f'''<footer class="site-footer">
  <div class="wrap">
    <div class="footer-top">
      <div>{BRAND}<p>Independent digital studio<br>Petaling Jaya, Malaysia</p></div>
      <nav aria-label="Footer">
        <a href="/about.html">About</a><a href="/services.html">Services</a>
        <a href="/work.html">Work</a><a href="/contact.html">Contact</a>
      </nav>
      <div class="footer-contact">
        {link(EMAIL, 'mailto:'+EMAIL)}
        {link('+60 17-614 6502', NUMBER, 'inline', True, True)}
        {link('LinkedIn', LINKEDIN, 'inline', True)}
      </div>
    </div>
    <div class="footer-bottom mono">
      <small>© <span id="year">2026</span> ajak.Web</small>
      <span class="issue"><span class="barcode" aria-hidden="true"></span>Street-Code &nbsp;/&nbsp; 01</span>
      {link('Back to top', '#main', 'inline up')}
    </div>
  </div>
</footer>'''


def write_page(file, key, content, case=None, extra_head=''):
    head = template(key + '-head').replace('href="images/', 'href="/images/')
    head = head.replace('{project_count}', str(COUNT))
    if case:
        title = e(case['name'] + ' — Concept Website | ajak.Web')
        desc = e(case['overview'])
        url = ORIGIN + '/' + file.removesuffix('index.html')
        head = re.sub(r'<title>.*?</title>', lambda _: f'<title>{title}</title>', head)
        for fields, value in [
            ('description|og:description|twitter:description', desc),
            ('og:title|twitter:title', title), ('og:url', url),
            ('og:image|twitter:image', ORIGIN + '/' + case['images'][0]['src']),
        ]:
            pattern = rf'(<meta (?:name|property)="(?:{fields})" content=")[^"]*'
            head = re.sub(pattern, lambda m: m[1] + value, head)
        head = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m[1] + url, head)
    html = f'''<!DOCTYPE html>
<html lang="en">
<head>
  {head}
  <link rel="preload" href="/fonts/anton.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/style.css?v=sc1">
  <link rel="stylesheet" href="/css/editorial.css?v=sc2">
  <script src="/js/script.js?v=sc1" defer></script>
  <script src="/js/editorial.js?v=sc1" defer></script>{extra_head}
</head>
<body class="page-{'case' if case else key}">
<a class="skip-link" href="#main">Skip to content</a>
{navigation(key, case)}
<main id="main" tabindex="-1">
  {content}
</main>
{footer()}
</body>
</html>
'''
    target = ROOT / file
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text('\n'.join(line.rstrip() for line in html.splitlines()) + '\n', encoding='utf-8')


def portrait(eager=False):
    return f'''<figure class="portrait">
        <img src="/images/hero/editorial-portrait.webp" width="1154" height="1536"
          srcset="/images/hero/editorial-portrait-768.webp 768w, /images/hero/editorial-portrait.webp 1154w"
          sizes="(max-width: 47.5em) min(58vw, 21rem), min(31vw, 28rem)"
          alt="Ajak, founder of ajak.Web" {"fetchpriority='high'" if eager else "loading='lazy' fetchpriority='low'"} decoding="async">
        {MARK}
        <figcaption class="mono">Ajak &nbsp;/&nbsp; Founder &amp; web designer<span class="barcode" aria-hidden="true"></span></figcaption>
      </figure>'''


def featured(slug):
    p = BY_SLUG[slug]
    num = PROJECTS.index(p) + 1
    return f'''<a class="feature" href="/work/{slug}/">
        <div class="art" data-reveal>{photo(p['images'][0], sizes='(max-width: 47.5em) 90vw, 53vw')}</div>
        <div class="feature-title">
          <span class="mono" aria-hidden="true">{num:02}</span><h3>{e(p['name'])}</h3>{ARROW}
          <p class="mono">{e(' / '.join(p['categories']))}</p>
        </div>
      </a>'''


def hero_film(filename):
    """Omit the control and its assets unless a local MP4 is explicitly selected."""
    if filename is None:
        return '', ''
    if not re.fullmatch(r'[a-zA-Z0-9][a-zA-Z0-9_-]*\.mp4', filename):
        raise ValueError('HERO_FILM must be an MP4 filename in images/hero')
    path = ROOT / 'images' / 'hero' / filename
    if not path.is_file() or path.is_symlink():
        raise ValueError(f'Missing local film: {filename}')
    with path.open('rb') as stream:
        if stream.read(12)[4:8] != b'ftyp':
            raise ValueError(f'Invalid MP4 header: {filename}')
    head = '''
  <link rel="stylesheet" href="/css/hero-film.css?v=1">
  <script src="/js/hero-film.js?v=1" defer></script>'''
    control = f'''
        <span class="sr-only" role="status" id="film-status"></span>
        <button class="hero-film" type="button" hidden data-hero-film="/images/hero/{filename}"
          aria-label="Play six-second studio film" title="Play six-second studio film"></button>'''
    return head, control


def home():
    film_head, film_control = hero_film(HERO_FILM)
    service_links = '\n'.join(
        f'<li><a href="/services.html#{key}"><span class="mono" aria-hidden="true">{i:02}</span>{e(name)}{ARROW}</a></li>'
        for i, (key, name, *_) in enumerate(SERVICES, 1))
    content = f'''<section class="hero" aria-labelledby="hero-title">
    <img class="hero__photo" src="/images/hero/under-the-flyover.webp" width="1672" height="941"
      srcset="/images/hero/under-the-flyover-1120.webp 1120w, /images/hero/under-the-flyover.webp 1672w"
      sizes="(max-width: 37.5em) 900px, 100vw" alt="" fetchpriority="high">
    <div class="hero__inner wrap">
      <div class="hero__copy">
        <p class="kicker">Independent digital studio</p>
        <h1 id="hero-title" class="display"><span class="hero__line">Built{MARK}</span>
          <span class="hero__line">Different<span class="period">.</span></span></h1>
        <p class="hero__benefit">Websites that help customers find&nbsp;you, book a visit or ask for a quote.</p>
        <div class="hero__actions">
          {link('WhatsApp', HOME_WA, 'btn', True, True)}
          {link('View work', '#selected-work', 'btn btn--quiet diagonal')}
        </div>
      </div>
      <div class="hero__credit mono">
        <span class="location">Petaling Jaya, MY</span>
        <span class="issue">Street-Code / 01</span>{film_control}
        <span class="barcode" aria-hidden="true"></span>
      </div>
    </div>
  </section>
  <section class="selected wrap" id="selected-work" aria-labelledby="selected-title">
    <div class="selected__title">
      <p class="kicker">Independent concepts</p>
      <h2 class="display" id="selected-title">Selected work<span>.</span></h2>
    </div>
    <div class="selected__lead">{featured('jovi')}</div>
    <div class="selected__side">
      <p>Try JOVI’s gift finder or browse the menu at King’s Hall Cafe.</p>
      {featured('kings-hall')}
    </div>
    {link(f'All work  ({COUNT})', '/work.html', 'btn btn--line forward')}
  </section>
  <section class="paper studio">
    <div class="wrap">
      <div class="studio__top"><p class="kicker">The studio</p><span class="mono">Petaling Jaya &nbsp;/&nbsp; Selangor, MY</span></div>
      <div class="studio__main">
        {portrait()}
        <div>
          <h2 class="display">I’m Ajak<span>.</span></h2>
          <p class="lead">I work directly with business owners, from the first sketch to launch. We’ll start with what your customers come to do, whether that’s booking a table or finding a showroom.</p>
          {link('About me', '/about.html', 'inline underline')}
          <ol class="service-links" aria-label="Website services">{service_links}</ol>
        </div>
      </div>
    </div>
  </section>
  {closing(HOME_WA)}'''
    write_page('index.html', 'index', content, extra_head=film_head)


def archive_item(i, p):
    return f'''<article class="ed-folder" id="{p['legacy_id']}" data-categories="{e('|'.join(p['categories']))}">
        <a href="/work/{p['slug']}/" class="ed-folder-link">
          <span class="project-num mono" aria-hidden="true">{i:02}</span>
          <div class="art" data-reveal>{photo(p['images'][0], sizes='(max-width: 47.5em) 90vw, (max-width: 70.0em) 44vw, 30vw')}</div>
          <h2>{e(p['name'])}</h2>
          <span class="category">{e(' / '.join(p['categories']))}</span>
          <span class="project-action mono" aria-hidden="true">View project</span>{ARROW}
        </a>
      </article>'''


def archive():
    categories = list(dict.fromkeys(c for p in PROJECTS for c in p['categories']))
    buttons = ''.join(f'<button type="button" data-filter="{e(c)}" aria-pressed="false">{e(c)}</button>'
                      for c in categories)
    options = ''.join(f'<option>{e(c)}</option>' for c in categories)
    items = '\n      '.join(archive_item(i, p) for i, p in enumerate(PROJECTS, 1))
    content = f'''<section class="archive wrap" aria-labelledby="archive-title">
    <header class="archive__title">
      <h1 class="display enter" id="archive-title">Work<sup class="mono">({COUNT})</sup></h1>
      <span class="reference mono" aria-hidden="true"><span class="barcode"></span>AJK / 01–{COUNT}</span>
    </header>
    <p class="archive__note">Independent website concepts by ajak.Web</p>
    <div class="archive__tools" data-archive-controls hidden>
      <div class="ed-filters" role="group" aria-label="Filter projects by industry">
        <button type="button" data-filter="all" aria-pressed="true">All ({COUNT})</button>{buttons}
      </div>
      <label class="industry"><span class="mono">Industry</span>
        <select id="industry"><option value="all">All ({COUNT})</option>{options}</select>
      </label>
      <div class="ed-view-toggle" role="group" aria-label="Project view">
        <button type="button" data-view="folders" aria-pressed="false">Folders</button>
        <button type="button" data-view="index" aria-pressed="true">Index</button>
      </div>
    </div>
    <p class="ed-results sr-only" role="status" aria-live="polite" aria-atomic="true">{COUNT} projects</p>
    <div class="ed-folders is-index" id="project-archive">
      {items}
    </div>
  </section>
  {closing()}'''
    write_page('work.html', 'work', content)


def screenshot(im, i, category='', wide=False):
    cover = i == 1
    cover_label = im.get('cover_label', category)
    css = 'case-overview' if cover else 'shot'
    if im.get('mobile') or im['width'] < 600:
        css += ' shot--mobile'
    elif im['height'] > 1.75 * im['width']:
        css += ' shot--tall'
    if wide:
        css += ' shot--wide'
    size = '(max-width: 47.5em) 90vw, 56vw' if cover else '(max-width: 47.5em) 90vw, 44vw'
    if wide:
        size = 'min(90vw, 1200px)'
    return f'''<figure class="{css}">
        <a href="/{im['src']}"{EXTERNAL}>
          <div class="art"{'' if cover else ' data-reveal'}>{photo(im, eager=cover, sizes=size)}</div>
          <span class="shot-meta">
            <span class="mono">{i:02} / {e(im['caption'])}</span>
            {f'<span class="mono shot-category">{e(cover_label)}</span>' if cover else ''}
            <span class="open-shot">Open full size{ARROW}</span>
          </span>
          <span class="sr-only">Full-size image opens in a new tab.</span>
        </a>
      </figure>'''


def case_studies():
    for i, p in enumerate(PROJECTS):
        demo = p['demo'] if p['demo'].startswith('http') else '/' + p['demo']
        category = ' / '.join(p['categories'])
        disclosure = p['disclosure'] or 'An independent concept by ajak.Web, presented as a design exploration rather than commissioned client work.'
        # Preserve the compact brief for cases without a separate design profile.
        facts = [('Industry', category)]
        technology = 'HTML, CSS & JavaScript'
        if p.get('design'):
            facts = [('Industry', p['industry']), ('Category', category)]
            technology = p['source_metadata'].get('Technology', technology)
        facts.append(('Project type', p['type']))
        if p.get('design'):
            facts.append(('Design', p['design']))
        facts.extend([('Services', 'Web design · UI/UX · Development'), ('Built with', technology)])
        fact_rows = '\n            '.join(f'<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>' for k, v in facts)
        features = ''
        if p['features']:
            rows = ''.join(f'<li><span class="mono" aria-hidden="true">{j:02}</span><p>{e(f)}</p></li>'
                           for j, f in enumerate(p['features'], 1))
            features = f'''<section class="case-features wrap">
        <h2 class="kicker">What the website does</h2>
        <ol>{rows}</ol>
      </section>'''
        gallery = ''
        if len(p['images']) > 1:
            # An unpaired landscape frame goes full width. Keep the source order
            # and place consecutive phone captures together on larger screens.
            images = p['images'][1:]
            wide = None
            if len(images) % 2 == 1:
                wide = next((j for j in reversed(range(0, len(images), 2))
                             if images[j]['width'] > images[j]['height']), None)
            shots = '\n      '.join(screenshot(im, j + 2, wide=(j == wide)) for j, im in enumerate(images))
            gallery = f'''<section class="gallery wrap" aria-label="Project screenshots">
        <h2 class="kicker">{e(p['name'])} &nbsp;/&nbsp; Project gallery</h2>
        {shots}
      </section>'''
        nxt = PROJECTS[(i + 1) % COUNT]
        # Keep project names and summaries verbatim. Fit longer titles on word boundaries.
        title_size = 'compact' if len(p['name']) > 16 else 'medium' if len(p['name']) > 8 else 'large'
        content = f'''<article>
    <header class="case-top wrap">
      <a class="inline back" href="/work.html">{ARROW}All work</a>
      <span class="mono">Project &nbsp;{i+1:02} / {COUNT}</span>
    </header>
    <div class="case-intro wrap">
      <div>
        <p class="kicker">Independent concept</p>
        <h1 class="display enter {title_size}">{e(p['name'])}{'' if p['name'].endswith('.') else '<span>.</span>'}</h1>
        <p class="summary">{e(p['overview'])}</p>
        {link('Open live demo', demo, 'btn', True)}
        <p class="ed-disclosure">{e(disclosure)}</p>
      </div>
      {screenshot(p['images'][0], 1, category)}
    </div>
    <div class="paper">
      <section class="case-story wrap">
        <div>
          <h2 class="kicker">The brief</h2>
          <dl class="facts">
            {fact_rows}
          </dl>
        </div>
        <div class="story">
          <h2>The challenge</h2><p>{e(p['challenge'])}</p>
          <h2>The design direction</h2><p>{e(p['direction'])}</p>
        </div>
      </section>
      {features}
    </div>
    {gallery}
    <section class="case-purpose wrap">
      <div>
        <p class="kicker">The intention</p>
        <h2>{e(p['one_line'])}</h2>
        <p>This concept demonstrates a design approach. It does not claim measured business results or a client endorsement.</p>
      </div>
      {link('Explore the working concept', demo, 'inline underline', True)}
    </section>
  </article>
  <aside class="next-project wrap" aria-label="Next project">
    <p class="kicker">Next project</p>
    {link(nxt['name'], '/work/' + nxt['slug'] + '/', 'display')}
  </aside>'''
        write_page(f'work/{p["slug"]}/index.html', 'work', content, p)


def process():
    steps = [
        ('Consultation', 'Your business, audience and goals.'),
        ('Planning', 'The pages, content and customer journey.'),
        ('Design', 'A visual direction shaped around your brand.'),
        ('Development', 'Responsive layouts and working interactions.'),
        ('Launch', 'Final checks, handover and going live.'),
    ]
    rows = ''.join(f'<li><span class="mono" aria-hidden="true">{i:02}</span><h3>{title}</h3><p>{desc}</p></li>'
                   for i, (title, desc) in enumerate(steps, 1))
    return f'''<section class="process wrap">
      <h2 class="kicker">From first conversation to launch</h2>
      <ol>{rows}</ol>
    </section>'''


def about():
    content = f'''<div class="paper">
    <section class="about wrap">
      <div class="about__intro">
        <p class="kicker">About ajak.Web</p>
        <h1 class="display enter">I’m Ajak<span>.</span></h1>
        {portrait(True)}
        <div class="about__copy">
          <p class="lead">I run a web design studio in Petaling Jaya. You’ll work directly with me, from our first conversation to launch.</p>
          <p>First I ask what your customers need to do. A commuter might check a café menu on the train. A parent might need to find a clinic’s opening hours with a child in one arm.</p>
          {link('See services', '/services.html', 'btn forward')}
        </div>
      </div>
      <dl class="facts">
        <div><dt>Based in</dt><dd>Petaling Jaya, Selangor</dd></div>
        <div><dt>Working with</dt><dd>Malaysian businesses</dd></div>
        <div><dt>Speciality</dt><dd>Web design &amp; redesigns</dd></div>
        <div><dt>Contact</dt><dd>{link('WhatsApp Ajak', WA, 'inline underline', True)}</dd></div>
      </dl>
    </section>
    <section class="beliefs wrap">
      <h2 class="kicker">How I work</h2>
      <div><h3>Start with the business.</h3><p>A restaurant, a clinic and a furniture maker have different stories. Their websites should reflect that.</p></div>
      <div><h3>Make it easy to use.</h3><p>Clear information, thoughtful mobile layouts and a simple way to get in touch.</p></div>
      <div><h3>Keep it personal.</h3><p>Direct conversation, practical advice and attention from the first idea to launch.</p></div>
    </section>
    {process()}
  </div>
  {closing()}'''
    write_page('about.html', 'about', content)


def services():
    rows = []
    for i, (key, name, tagline, desc, slug) in enumerate(SERVICES, 1):
        example = 'See the ' + BY_SLUG[slug]['name'] + ' concept'
        rows.append(f'''<details class="service" id="{key}"{' open' if i == 1 else ''}>
        <summary>
          <span class="mono" aria-hidden="true">{i:02}</span>
          <span class="service__name">{e(name)}</span>
          <span class="service__tag">{e(tagline)}</span>
        </summary>
        <div class="service__body">
          <p>{e(desc)}</p>
          {link(example, '/work/' + slug + '/', 'inline underline')}
        </div>
      </details>''')
    table = '\n      '.join(rows)
    content = f'''<div class="paper">
    <section class="services wrap">
      <div class="services__intro">
        <p class="kicker">Services</p>
        <h1 class="display enter">What I build<span>.</span></h1>
        <p class="lead">A first website, a single page or a redesign. Choose a service to see what’s included and try a working example.</p>
      </div>
      {table}
    </section>
    <section class="scope wrap">
      <div>
        <h2>Let’s start with what you need.</h2>
        <p>Tell me about your business, the pages you have in mind and any features you need. I’ll recommend an approach and confirm the scope and price before work starts.</p>
      </div>
      {link('Discuss your project', WA, 'btn', True, True)}
    </section>
    {process()}
  </div>
  {closing()}'''
    write_page('services.html', 'services', content)


def contact():
    form = template('contact-form').format(arrow=ARROW, whatsapp=CHAT)
    content = f'''<div class="contact wrap">
    <section class="contact__intro">
      <p class="kicker">Contact</p>
      <h1 class="display enter">Let’s{MARK} Talk<span>.</span></h1>
      <p class="lead">Tell me what you have in mind.<br>I’ll help you work out the next step.</p>
      <div class="contact__direct">
        {link('WhatsApp Ajak', WA, 'btn', True, True)}
        <a class="inline" href="{NUMBER}"{EXTERNAL}>+60 17-614 6502</a>
      </div>
      <div class="contact__links">
        {link(EMAIL, 'mailto:'+EMAIL, 'inline underline')}
        {link('LinkedIn', LINKEDIN, 'inline underline', True)}
      </div>
    </section>
    <section class="enquiry">
      <div class="enquiry__heading">
        <h2 id="enquiry-heading">Start a project</h2>
        <small><span aria-hidden="true">*</span> Required</small>
      </div>
      <p>Prepare your message here. You can review and send it in WhatsApp.</p>
      {form}
      <noscript><p>Use the WhatsApp link above or <a href="mailto:{EMAIL}">email Ajak</a> to send your enquiry.</p></noscript>
    </section>
  </div>'''
    write_page('contact.html', 'contact', content)


if __name__ == '__main__':
    home()
    archive()
    case_studies()
    about()
    services()
    contact()
    urls = ['/' if k == 'index' else f'/{k}.html' for k in PAGES]
    urls.extend('/work/' + p['slug'] + '/' for p in PROJECTS)
    (ROOT / 'sitemap.xml').write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + ''.join(f'  <url><loc>{ORIGIN}{url}</loc></url>\n' for url in urls) + '</urlset>\n', encoding='utf-8')
    print(f'Built {len(PAGES)} main pages and {COUNT} project case studies.')
