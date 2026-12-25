"""Render Madani's eight static pages with Python 3.9+. No server-side rendering."""
from html import escape
from pathlib import Path
from string import Template
from textwrap import indent

HERE = Path(__file__).resolve().parent
BASE = '/demos/madani'
OUTPUT = HERE.parents[1] / BASE.lstrip('/')
BRAND = 'Madani Sdn. Bhd.'

# Share the approved images without requiring access to a protected preview.
PHOTO_REVISION = '1b783cb209b63573c0f42e869f23d87654c2aae6'
SOCIAL_IMAGES = f'https://raw.githubusercontent.com/ajakrzzq/ajak-portfolio/{PHOTO_REVISION}{BASE}/images'

# Navigation labels, masthead photograph, page summary and search description.
PAGES = {
    'home': ('Home', 'platform-sunset', '',
             'Explore the Madani Sdn. Bhd. concept for oil and gas engineering, procurement and industrial services across Malaysia and Brunei.'),
    'about': ('About Us', 'deck',
              'Oil and gas engineering with a focus on Malaysia and Brunei.',
              'Read the background, values and regional focus behind the Madani Sdn. Bhd. engineering concept.'),
    'services': ('Services', 'tanks',
                 'Explore the work behind an industrial project, from early design to maintenance and inspection.',
                 'Compare six proposed services for energy facilities, from engineering and procurement to construction, fabrication, maintenance and inspection.'),
    'projects': ('Projects', 'refinery',
                 'Explore sample briefs for refinery upgrades, offshore work and planned shutdowns.',
                 'Browse illustrative refinery, offshore and plant turnaround projects by sector. These examples do not represent completed contracts.'),
    'industries': ('Industries', 'offshore',
                   'How engineering needs change across oil and gas facilities, marine operations and petrochemical plants.',
                   'Explore engineering requirements for oil and gas, marine and petrochemical operations in the Madani portfolio concept.'),
    'hse-quality': ('HSE & Quality', 'engineer',
                    'Proposed principles for health, safety, environmental responsibility and quality at every stage of work.',
                    'Review proposed safety, environmental and quality management principles for the Madani engineering concept.'),
    'careers': ('Careers', 'team',
                'Discover the people, skills and working relationships behind industrial engineering.',
                'Explore working culture, professional development and three sample roles at Madani. All vacancies are illustrative.'),
    'contact': ('Contact Us', 'night',
                'Choose a service, outline your requirements and preview a corporate or career enquiry.',
                'Explore the Malaysia and Brunei office profiles and try a private, local enquiry preview. This demonstration sends no messages.'),
}

PHOTOS = {
    # Width, height, optional compact width, text alternative.
    'platform-sunset': (2400, 1350, 1280, 'Offshore platform and cranes silhouetted above the sea at sunset'),
    'engineer': (1280, 853, 680, 'Engineer in an orange hard hat inspecting a turbine shaft'),
    'terminal': (960, 681, 0, 'Storage tanks and connecting pipework at an oil terminal'),
    'marine': (1120, 747, 0, 'A support vessel beside two offshore production platforms'),
    'petrochemical': (960, 640, 0, 'Processing towers and pipework at a petrochemical plant'),
    'offshore': (1600, 1067, 800, 'Aerial view of offshore platforms linked by walkways'),
    'process': (1600, 1066, 900, 'Steel process towers rising above a refinery at dusk'),
    'refinery': (1760, 890, 880, 'Refinery columns, pipe racks and equipment in the evening light'),
    'columns': (1240, 827, 0, 'Steel piping and access platforms beneath a process column'),
    'team': (1600, 1064, 820, 'Three engineers in white hard hats walking through a steel plant'),
    'welder': (1400, 792, 0, 'Welder using a face shield and gloves to join steel in a workshop'),
    'deck': (1600, 1200, 850, 'Two crew members in protective equipment on an open deck at sea'),
    'steel': (1240, 825, 0, 'Engineer reviewing paperwork beside steel coils in a production hall'),
    'night': (1600, 760, 800, 'An illuminated processing facility at night'),
    'inspection': (960, 1280, 0, 'Site engineer checking documents alongside a pipeline'),
    'tanks': (1340, 580, 670, 'Aerial view of three circular tanks and the pipe runs between them'),
}

GROUPS = [
    ('engineering', 'Engineering & Procurement', 'steel',
     'Turn operating requirements into drawings, specifications and equipment lists.',
     [('engineering', 'Engineering', 'Define the design basis, develop layouts and prepare technical specifications for review. Check how new equipment connects to the existing plant.'),
      ('procurement', 'Procurement', 'Compare supplier proposals against the specification. Coordinate technical queries, delivery schedules and the documents needed to accept equipment.')]),
    ('construction', 'Construction & Fabrication', 'welder',
     'Coordinate workshop fabrication with installation and commissioning on site.',
     [('construction', 'Construction', 'Plan site access, installation sequences and the interfaces between trades. Identify which checks must be complete before commissioning can start.'),
      ('fabrication', 'Fabrication', 'Prepare structural and mechanical components to project drawings. Confirm materials, dimensions and inspection requirements before dispatch.')]),
    ('maintenance', 'Maintenance & Inspection', 'inspection',
     'Plan maintenance windows, assess equipment condition and record follow-up work.',
     [('maintenance', 'Maintenance', 'Define tasks for a planned shutdown, identify spare parts and coordinate work around the time available to bring equipment back into service.'),
      ('inspection', 'Inspection', 'Review equipment condition against agreed acceptance criteria. Record findings by asset, flag defects for review and track the actions still open.')]),
]

SECTORS = [
    ('oil-gas', 'Oil & Gas', 'terminal',
     'From production equipment to storage terminals, a change to one system can affect several others. A refinery upgrade starts with the operating conditions and the connections that need to stay in service.',
     'Confirm equipment specifications and the space available for installation before comparing supplier proposals.', 'engineering', 'Engineering & Procurement'),
    ('marine', 'Marine', 'marine',
     'Offshore work depends on vessel availability, weather windows and the space available on deck. A useful brief identifies which components can be prepared onshore and when the crew can receive them.',
     'Plan fabrication, delivery and installation together so each lift fits the vessel schedule and site constraints.', 'construction', 'Construction & Fabrication'),
    ('petrochemical', 'Petrochemical', 'petrochemical',
     'An outage at a processing plant brings several trades into a small area. Maintenance teams need a clear list of equipment, agreed inspection points and a sequence for returning each system to operations.',
     'Group maintenance tasks by system and agree how inspection findings will be recorded and handed over.', 'maintenance', 'Maintenance & Inspection'),
]

PROJECTS = [
    ('refinery', 'oil-gas', 'Oil & Gas', 'process', 'Refinery Equipment Supply',
     'Port Dickson, Malaysia', 'Procurement',
     'Prepare an equipment package for a refinery upgrade within the existing plant footprint.',
     'Compare vendor data sheets with the operating requirements. Identify the dimensions that need checking on site before placing an order.'),
    ('offshore', 'marine', 'Marine', 'offshore', 'Offshore Platform Support',
     'Sarawak, Malaysia', 'Engineering',
     'Coordinate technical support and materials for a planned offshore work window.',
     'Match the material list to the installation sequence, confirm vessel and deck constraints and prepare the handover between onshore and offshore teams.'),
    ('turnaround', 'industrial', 'Industrial', 'team', 'Plant Turnaround Support',
     'Negeri Sembilan, Malaysia', 'Maintenance',
     'Organise maintenance and inspection tasks during a scheduled plant shutdown.',
     'Group the work by asset, check that essential spares are available and identify the inspection records the operations team needs before restart.'),
]

ROLES = [
    ('field-service-engineer', 'Field Service Engineer', 'Port Dickson, Malaysia',
     'Check site equipment, investigate faults with the maintenance team and document what changed before handover.'),
    ('procurement-executive', 'Procurement Executive', 'Port Dickson, Malaysia',
     'Compare quotations, clarify technical requirements with engineers and keep track of supplier delivery dates.'),
    ('hse-officer', 'HSE Officer', 'Bandar Seri Begawan, Brunei',
     'Take part in site briefings, review work areas with supervisors and follow up on reported hazards.'),
]


def icon(name='arrow', css=''):
    classes = f'icon {css}'.strip()
    return (f'<svg class="{classes}" aria-hidden="true" focusable="false">'
            f'<use href="{BASE}/images/icons.svg#{name}"></use></svg>')


def photo(name, *, eager=False, decorative=False, sizes='100vw', css=''):
    width, height, small, alt = PHOTOS[name]
    path = f'{BASE}/images/{name}'
    srcset = (f' srcset="{path}-small.webp {small}w, {path}.webp {width}w" sizes="{sizes}"'
              if small else '')
    priority = 'fetchpriority="high"' if eager else 'loading="lazy" decoding="async"'
    attrs = f'class="{css}" ' if css else ''
    text = '' if decorative else escape(alt)
    return (f'<img {attrs}src="{path}.webp"{srcset} width="{width}" height="{height}" '
            f'alt="{text}" {priority}>')


def url(slug):
    return f'{BASE}/' if slug == 'home' else f'{BASE}/{slug}/'


def link(href, label, kind='text-link', arrow='arrow'):
    return f'<a class="{kind}" href="{href}">{escape(label)} {icon(arrow)}</a>'


def nav(slug, keys, mobile=False):
    links = []
    for key in keys:
        active = ' aria-current="page"' if key == slug else ''
        tail = icon('diagonal') if mobile else ''
        links.append(f'<a href="{url(key)}"{active}>{escape(PAGES[key][0])}{tail}</a>')
    return '\n        '.join(links)


def banner(slug):
    label, image, summary, _ = PAGES[slug]
    return f'''<div class="banner dark">
      {photo(image, eager=True, decorative=True)}
      <div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb">
          <a href="{BASE}/">Home</a>{icon('chevron')}<span aria-current="page">{escape(label)}</span>
        </nav>
        <h1>{escape(label)}</h1>
        <p>{summary}</p>
      </div>
    </div>'''


def closing(slug):
    if slug == 'contact':
        return ''
    prompt, label, href = 'Planning a project?', 'Corporate Enquiry', f'{BASE}/contact/#enquiry'
    if slug == 'careers':
        prompt, label, href = 'Interested in a role?', 'Career Enquiry', f'{BASE}/contact/?service=careers#enquiry'
    return f'''<section class="closing">
      <div class="wrap">
        <h2>{prompt}</h2>
        {link(href, label, 'btn btn-navy', 'diagonal')}
      </div>
    </section>'''


def render(slug, content):
    label, image, _, description = PAGES[slug]
    headline = 'Oil & Gas Engineering' if slug == 'home' else label
    title = f'{headline} | {BRAND} — Website Concept'
    brand = f'''<a class="brand" href="{BASE}/">
        {icon('mark', 'brand-mark')}
        <span>Madani <small>Sdn. Bhd.</small></span><span class="sr"> home</span>
      </a>'''
    guard = ('<meta http-equiv="Content-Security-Policy" content="form-action \'none\'; '
             'connect-src \'none\'; base-uri \'none\'">' if slug == 'contact' else '')
    layout = Template((HERE / 'layout.html').read_text(encoding='utf-8'))
    width, height, _, alt = PHOTOS[image]
    html = layout.substitute(
        slug=slug, base=BASE, title=escape(title), description=escape(description), guard=guard,
        social_image=f'{SOCIAL_IMAGES}/{image}.webp', width=width, height=height, alt=escape(alt),
        brand=brand, navigation=nav(slug, PAGES), mobile=nav(slug, PAGES, True),
        company=nav(slug, ['home', 'about', 'careers', 'contact']),
        expertise=nav(slug, ['services', 'projects', 'industries', 'hse-quality']),
        arrow=icon(), back=icon('arrow', 'back'), diagonal=icon('diagonal'), plus=icon('plus'),
        banner=banner(slug) if slug != 'home' else '', content=indent(content.strip(), '    ').lstrip(),
        closing=closing(slug))
    dest = OUTPUT if slug == 'home' else OUTPUT / slug
    dest.mkdir(exist_ok=True)
    (dest / 'index.html').write_text('\n'.join(line.rstrip() for line in html.splitlines()) + '\n',
                                     encoding='utf-8')


def home():
    capabilities = ''.join(f'''
      <a class="capability" href="{BASE}/services/#{key}">
        {icon(key, 'drawing')}
        <h3>{escape(title)}</h3>
        <p>{summary}</p>
        {icon('diagonal')}
      </a>''' for key, title, _, summary, _ in GROUPS)
    sectors = ''.join(f'''
      <a href="{BASE}/industries/#{key}" class="sector dark">
        {photo(image, decorative=True)}
        <h3>{escape(label)}</h3>{icon('diagonal')}
      </a>''' for key, label, image, *_ in SECTORS)
    projects = ''.join(f'''
      <a class="project-row" href="{BASE}/projects/#{key}">
        {photo(image, sizes='11rem', decorative=True)}
        <div><p class="meta">{escape(sector)}</p><h3>{title}</h3></div>
        <span>{icon('pin')}{place}</span>
        {icon('diagonal')}
      </a>''' for key, _, sector, image, title, place, *_ in PROJECTS)
    return f'''
<section class="hero dark" id="home" aria-labelledby="hero-title">
  <div class="hero-scene">
    {photo('platform-sunset', eager=True, css='active', sizes='(max-width: 700px) 100vw, 143vw')}
    <template id="extra-scenes">
      {photo('refinery')}
      {photo('welder')}
    </template>
  </div>
  <div class="wrap hero-inner">
    <div class="hero-copy">
      <p class="label">Oil &amp; Gas Engineering</p>
      <h1 id="hero-title"><span>Engineering Excellence.</span> <span>Built for the <em>Energy Future.</em></span></h1>
      <p class="lead">Proposed engineering, procurement and construction services for the oil and gas sector in Malaysia and Brunei.</p>
      <div class="actions">
        {link(url('services'), 'Explore Our Capabilities', 'btn btn-gold')}
        {link(url('contact') + '#enquiry', 'Corporate Enquiry', 'btn btn-outline', 'diagonal')}
      </div>
    </div>
    <div class="hero-foot">
      <div class="gallery-controls" role="group" aria-label="Industrial photography" hidden>
        <button class="circle" type="button" data-step="-1" aria-label="Previous photograph">{icon('arrow', 'back')}</button>
        <button class="circle" type="button" data-step="1" aria-label="Next photograph">{icon()}</button>
        <div class="meter" aria-hidden="true"><b>01</b><span></span>03</div>
        <span class="sr" role="status" data-photo-status></span>
      </div>
      <a class="scroll-cue" href="#about"><span>Scroll to explore</span> {icon('arrow')}</a>
    </div>
  </div>
</section>

<section class="wrap section split introduction" id="about" aria-labelledby="intro-title">
  <div class="copy" data-reveal>
    <p class="label">About Madani</p>
    <h2 id="intro-title">Engineering across Malaysia and Brunei</h2>
    <p>The Madani concept would bring design, procurement and site teams together. Their work could range from selecting equipment for a new facility to planning a maintenance shutdown.</p>
    {link(url('about'), 'About Us')}
  </div>
  <div class="picture corner" data-reveal>
    {photo('engineer', sizes='(min-width: 900px) 48vw, 95vw')}
  </div>
</section>

<section class="capabilities dark section" id="services" aria-labelledby="cap-title">
  <div class="wrap">
    <div class="section-head">
      <div><p class="label">Proposed scope</p><h2 id="cap-title">Core capabilities</h2></div>
      {link(url('services'), 'All Services')}
    </div>
    <div class="grid-3" data-reveal>{capabilities}
    </div>
  </div>
</section>

<section class="wrap section industries" id="industries" aria-labelledby="sector-title">
  <div class="section-head">
    <div><p class="label">Sector focus</p><h2 id="sector-title">Target industries</h2></div>
    {link(url('industries'), 'Explore Industries')}
  </div>
  <div class="grid-3" data-reveal>{sectors}
  </div>
</section>

<section class="light section selected" id="projects" aria-labelledby="project-title">
  <div class="wrap">
    <div class="section-head">
      <div><p class="label">Illustrative concepts</p><h2 id="project-title">Selected projects</h2></div>
      {link(url('projects'), 'All Projects')}
    </div>
    <div data-reveal>{projects}
    </div>
  </div>
</section>

<section class="safety dark" aria-labelledby="safety-title">
  {photo('deck', decorative=True)}
  <div class="wrap section">
    <div class="copy" data-reveal>
      <p class="label">HSE &amp; Quality</p>
      <h2 id="safety-title">Safety starts before<br>work begins.</h2>
      <p>Our proposed approach puts hazard reviews, environmental safeguards and clear acceptance criteria into the project plan from the outset.</p>
      {link(url('hse-quality'), 'Our HSE & Quality Principles')}
    </div>
  </div>
</section>'''


def about():
    return f'''
<section class="wrap section split">
  <div class="copy">
    <p class="label">Company overview</p>
    <h2>From the drawing board to the plant floor</h2>
    <p>The Madani Sdn. Bhd. concept starts in Port Dickson, Negeri Sembilan, with a project team that combines engineering, purchasing and site coordination.</p>
    <p>A choice made at the design stage can affect how a part is delivered, installed and maintained. The proposed approach addresses those questions while there is still time to change the specification.</p>
    {link(url('services'), 'Explore Our Services')}
  </div>
  <div class="picture corner" data-reveal>{photo('engineer', sizes='(min-width: 900px) 47vw, 95vw')}</div>
</section>

<section class="dark section" aria-label="Vision and mission">
  <div class="wrap purpose" data-reveal>
    <div>
      <h2 class="label">Our vision</h2>
      <p>Energy facilities that people can operate, maintain and adapt safely throughout their working life.</p>
    </div>
    <div>
      <h2 class="label">Our mission</h2>
      <p>Connect engineering decisions with the needs of the people who buy, install and look after the equipment.</p>
    </div>
  </div>
</section>

<section class="section wrap split details-layout" aria-labelledby="values-title">
  <div>
    <p class="label">Core values</p>
    <h2 id="values-title">How we work</h2>
  </div>
  <div class="number-list" data-reveal>
    <div><h3>Protect people</h3><p>Give everyone involved in the work a voice in identifying hazards and raising concerns.</p></div>
    <div><h3>Be precise</h3><p>Document assumptions, check drawings against site conditions and make changes traceable.</p></div>
    <div><h3>Take responsibility</h3><p>Agree who owns each decision and follow outstanding work through to handover.</p></div>
  </div>
</section>

<section class="light region-band" aria-labelledby="region-title">
  <div class="wrap split">
    <div class="picture" data-reveal>{photo('marine')}</div>
    <div class="section copy">
      <p class="label">Regional focus</p>
      <h2 id="region-title">Malaysia &amp; Brunei</h2>
      <p>The proposed model pairs a Malaysian base in Port Dickson with a Brunei office in Bandar Seri Begawan. These locations illustrate how onshore and offshore enquiries could be coordinated across the two markets.</p>
      {link(url('contact') + '#offices', 'Regional Office Guide')}
    </div>
  </div>
</section>'''


def services():
    index = ''
    groups = ''
    for i, (key, label, image, _, services) in enumerate(GROUPS, start=1):
        index += f'<a href="#{key}"><span>0{i}</span>{escape(label)} {icon()}</a>'
        rows = ''.join(f'''
        <div class="discipline">
          <h3>{title}</h3>
          <p>{summary}</p>
          {link(url('contact') + '?service=' + service + '#enquiry', title + ' Enquiry')}
        </div>''' for service, title, summary in services)
        groups += f'''
  <section id="{key}" class="service-group" aria-labelledby="{key}-title">
    <div class="service-head">
      {icon(key, 'drawing')}
      <h2 id="{key}-title">{escape(label)}</h2>
    </div>
    <div class="picture" data-reveal>{photo(image)}</div>
    <div class="disciplines">{rows}
    </div>
  </section>'''
    return f'''
<div class="wrap section service-layout">
  <aside class="service-index">
    <p class="label">Service directory</p>
    <nav aria-label="Capability groups">{index}</nav>
    <p>These proposed scopes illustrate the Madani concept. Each project would require a technical and commercial review.</p>
  </aside>
  <div>{groups}
  </div>
</div>'''


def projects():
    filters = {'all': 'All Projects', 'oil-gas': 'Oil & Gas', 'marine': 'Marine',
               'industrial': 'Industrial', 'construction': 'Construction'}
    buttons = ''.join(f'''
    <button type="button" data-filter="{key}" aria-pressed="{'true' if key == 'all' else 'false'}">{escape(name)}</button>'''
                      for key, name in filters.items())
    cards = ''
    for key, category, label, image, title, place, service, brief, scope in PROJECTS:
        cards += f'''
    <article id="{key}" class="project split" data-project-category="{category}">
      <div class="picture" data-reveal>{photo(image, sizes='(min-width: 900px) 50vw, 95vw')}</div>
      <div class="copy">
        <p class="label">{escape(label)} <span class="divider">/</span> Concept</p>
        <h3>{title}</h3>
        <p>{brief}</p>
        <dl>
          <div><dt>Location</dt><dd>{place}</dd></div>
          <div><dt>Focus</dt><dd>{service}</dd></div>
        </dl>
        <details>
          <summary>Proposed scope {icon('plus')}</summary>
          <p>{scope}</p>
          {link(url('contact') + '?service=' + service.lower() + '#enquiry', service + ' Enquiry')}
        </details>
      </div>
    </article>'''
    return f'''
<section class="wrap section project-list" aria-labelledby="portfolio-title">
  <div class="section-head">
    <h2 id="portfolio-title">Project concepts</h2>
    <p>These examples show how a project could be scoped. They do not represent completed work or client contracts.</p>
  </div>
  <div class="filters" role="group" aria-label="Filter projects by category" hidden>{buttons}
  </div>
  <p class="sr" data-result-count role="status" aria-atomic="true">3 project concepts</p>
  <div data-project-grid>{cards}
  </div>
  <div class="empty" hidden>
    <h3>No construction concepts yet</h3>
    <p>Explore the other sectors or see the proposed construction services.</p>
    <div class="actions">
      <button type="button" class="btn btn-navy" data-reset-filter>Show All Projects {icon()}</button>
      {link(url('services') + '#construction', 'Construction Services')}
    </div>
  </div>
</section>'''


def industries():
    sections = ''
    for i, (key, title, image, context, need, service, group) in enumerate(SECTORS, 1):
        sections += f'''
<section class="industry section" id="{key}" aria-labelledby="{key}-title">
  <div class="wrap split">
    <div class="picture" data-reveal>{photo(image)}</div>
    <div class="copy">
      <p class="label">Sector 0{i}</p>
      <h2 id="{key}-title">{escape(title)}</h2>
      <p>{context}</p>
      <h3>Engineering focus</h3>
      <p>{need}</p>
      {link(url('services') + '#' + service, group)}
    </div>
  </div>
</section>'''
    return sections


def hse():
    return f'''
<section class="wrap section principles" aria-labelledby="principles-title">
  <div class="section-head">
    <div><p class="label">Our approach</p><h2 id="principles-title">Three guiding principles</h2></div>
    <p>These are proposed working principles for the Madani concept. They make no claim about certifications, audit results or safety performance.</p>
  </div>
  <div class="grid-3" data-reveal>
    <article>
      {icon('safety', 'drawing')}
      <h3>Occupational safety</h3>
      <p>Talk through hazards with the people doing the work. Make clear who can stop a task, how to raise a concern and who reviews changed conditions.</p>
    </article>
    <article>
      {icon('environment', 'drawing')}
      <h3>Environmental care</h3>
      <p>Consider waste, spills and resource use during planning. Agree how materials will be handled and how site teams will report an environmental concern.</p>
    </article>
    <article>
      {icon('quality', 'drawing')}
      <h3>Quality management</h3>
      <p>Agree what counts as acceptable work before it begins. Link inspection records to equipment and drawings so a reviewer can trace each decision.</p>
    </article>
  </div>
</section>

<section class="dark section" aria-labelledby="review-title">
  <div class="wrap split">
    <div class="picture" data-reveal>{photo('columns')}</div>
    <div class="copy">
      <p class="label">Project review</p>
      <h2 id="review-title">From planning to handover</h2>
      <div class="number-list">
        <div><h3>Before work</h3><p>Identify the hazards, environmental controls and checks that matter for this scope.</p></div>
        <div><h3>During work</h3><p>Review changes with the site team, record inspections and assign any follow-up actions.</p></div>
        <div><h3>At handover</h3><p>Review outstanding items with operations and provide the drawings, records and decisions they need.</p></div>
      </div>
      {link(url('projects'), 'Explore Project Concepts')}
    </div>
  </div>
</section>'''


def careers():
    roles = ''.join(f'''
    <details class="role">
      <summary><span>{name}</span><small>{place} <span class="divider">/</span> Full-time</small>{icon('plus')}</summary>
      <div>
        <p>{brief}</p>
        {link(url('contact') + '?role=' + key + '#enquiry', 'Enquire about ' + name)}
      </div>
    </details>''' for key, name, place, brief in ROLES)
    return f'''
<section class="wrap section split" aria-labelledby="culture-title">
  <div class="copy">
    <p class="label">Working culture</p>
    <h2 id="culture-title">Learning on the job</h2>
    <p>A project brings designers, buyers and field engineers to the same table. The working culture we envisage gives each person room to question a drawing, share a site observation or ask for help.</p>
    <h3>Professional development</h3>
    <p>Learning could pair supervised site experience with technical reviews. A field engineer might follow a component from its specification through installation, then discuss what to improve with the design team.</p>
    {link(url('hse-quality'), 'Safety & Quality at Work')}
  </div>
  <div class="picture corner" data-reveal>{photo('steel')}</div>
</section>

<section class="light section" id="roles" aria-labelledby="roles-title">
  <div class="wrap">
    <div class="section-head">
      <div><p class="label">Career pathways</p><h2 id="roles-title">Illustrative vacancies</h2></div>
      <p>These sample roles are for demonstration only. There are no live openings or applications. Please do not share a CV or personal details.</p>
    </div>
    <div class="roles" data-reveal>{roles}
    </div>
  </div>
</section>'''


def contact():
    services = ''.join(f'<option value="{key}">{title}</option>'
                       for *_, group in GROUPS for key, title, _ in group)
    roles = ''.join(f'<option value="{key}" data-region="{region}">{title}</option>'
                    for key, title, place, _ in ROLES
                    for region in ['brunei' if 'Brunei' in place else 'malaysia'])
    return f'''
<div class="wrap section contact-layout">
  <section id="enquiry" class="form-area" aria-labelledby="enquiry-title">
    <h2 id="enquiry-title">Corporate enquiry</h2>
    <p class="demo-note" id="demo-note"><strong>Demo only.</strong> Use fictional details. Your preview stays on this page. Nothing is saved or sent to Madani.</p>
    <noscript><p>Turn on JavaScript to try the local preview. All fields are disabled while scripting is off.</p></noscript>
    <form autocomplete="off" method="dialog" data-contact-form aria-describedby="demo-note">
      <fieldset disabled>
        <legend>Fields marked * are required</legend>
        <div class="form-grid">
          <div class="field">
            <label for="service">Service or enquiry type *</label>
            <select id="service" required>
              <option value="">Select a service</option>{services}
              <option value="hse-quality">HSE &amp; Quality</option>
              <option value="careers">Careers</option>
              <option value="general">General enquiry</option>
            </select>{icon('chevron')}
          </div>
          <div class="field">
            <label for="office">Regional office *</label>
            <select id="office" required>
              <option value="malaysia">Malaysia</option>
              <option value="brunei">Brunei</option>
            </select>{icon('chevron')}
          </div>
          <div class="field full" id="role-field" hidden>
            <label for="role">Illustrative role</label>
            <select id="role"><option value="">General career enquiry</option>{roles}</select>{icon('chevron')}
          </div>
          <div class="field">
            <label for="contact-name">Full name *</label>
            <input id="contact-name" type="text" required pattern=".*\\S.*" maxlength="100" placeholder="Sample name">
          </div>
          <div class="field">
            <label for="company">Company name <span>(optional)</span></label>
            <input id="company" type="text" maxlength="140" placeholder="Example Company">
          </div>
          <div class="field">
            <label for="email">Email address *</label>
            <input id="email" type="email" required maxlength="254" placeholder="name@example.com">
          </div>
          <div class="field">
            <label for="phone">Phone <span>(optional)</span></label>
            <input id="phone" type="tel" maxlength="35" placeholder="Include country code">
          </div>
          <div class="field full">
            <label for="requirements">Project requirements *</label>
            <textarea id="requirements" required rows="5" maxlength="2000" placeholder="Describe the scope, location and intended schedule."></textarea>
          </div>
        </div>
        <div class="actions">
          <button class="btn btn-navy" type="submit">Preview Enquiry {icon()}</button>
          <button class="reset" type="reset">Clear form</button>
        </div>
      </fieldset>
    </form>
    <div class="preview" hidden>
      <h3 tabindex="-1">Preview ready. Nothing was sent.</h3>
      <dl></dl>
      <div class="actions">
        <button type="button" class="btn btn-navy" data-edit>{icon('arrow','back')} Edit Enquiry</button>
        <button type="button" class="reset" data-clear>Clear preview</button>
      </div>
    </div>
    <p class="sr" data-form-status role="status"></p>
  </section>
  <section id="offices" aria-labelledby="office-title">
    <p class="label">Malaysia &amp; Brunei</p>
    <h2 id="office-title">Regional offices</h2>
    <p>These locations illustrate the regional structure of the concept. They are not verified contact addresses.</p>
    <div class="office">{icon('pin')}<div><h3>Malaysia</h3><p>Port Dickson, Negeri Sembilan</p></div></div>
    <div class="office">{icon('pin')}<div><h3>Brunei</h3><p>Bandar Seri Begawan</p></div></div>
    {link(url('careers') + '#roles', 'Explore Sample Roles')}
  </section>
</div>'''


if __name__ == '__main__':
    for page, build in [('home', home), ('about', about), ('services', services),
                        ('projects', projects), ('industries', industries),
                        ('hse-quality', hse), ('careers', careers), ('contact', contact)]:
        render(page, build())
