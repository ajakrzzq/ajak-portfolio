/* Madani's static content remains usable without these enhancements. */
(() => {
  'use strict';
  const select = selector => document.querySelector(selector);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  // Keep bookmarks to the two former sections that now exist only as pages.
  if (document.body.classList.contains('page-home')) {
    const followBookmark = () => {
      if (location.hash === '#careers') location.replace('/demos/madani/careers/');
      if (location.hash === '#contact') location.replace('/demos/madani/contact/#enquiry');
    };
    followBookmark();
    window.addEventListener('hashchange', followBookmark);
  }

  const menu = select('#site-menu');
  const toggle = select('.menu-toggle');
  if (menu.showModal) {
    document.documentElement.classList.add('has-menu');
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      menu.showModal();
      toggle.setAttribute('aria-expanded', 'true');
    });
    menu.addEventListener('click', event => {
      if (event.target.closest('a,button') || event.clientX < menu.getBoundingClientRect().left) menu.close();
    });
    menu.addEventListener('close', () => toggle.setAttribute('aria-expanded', 'false'));
    matchMedia('(min-width: 72.5em)').addEventListener('change', event => {
      if (event.matches && menu.open) menu.close();
    });
    window.addEventListener('pagehide', () => menu.close());
  }

  // The opening photograph stays in place until a visitor requests another view.
  const gallery = select('.gallery-controls');
  if (gallery) {
    const scene = select('.hero-scene');
    const meter = select('.meter');
    const extra = select('#extra-scenes');
    const slides = [scene.querySelector('img'), ...extra.content.querySelectorAll('img')];
    let position = 0;
    gallery.hidden = false;
    gallery.addEventListener('click', event => {
      const button = event.target.closest('[data-step]');
      if (!button) return;
      position = (position + Number(button.dataset.step) + slides.length) % slides.length;
      const next = slides[position];
      if (!next.isConnected) {
        next.loading = 'eager';
        scene.append(next);
      }
      slides.forEach(photo => {
        photo.classList.toggle('active', photo === next);
        photo.setAttribute('aria-hidden', String(photo !== next));
      });
      meter.querySelector('b').textContent = String(position + 1).padStart(2, '0');
      meter.style.setProperty('--position', position * 100 + '%');
      select('[data-photo-status]').textContent = (position + 1) + ' of ' + slides.length + '. ' + next.alt;
    });
  }

  // Keep filtered views linkable. A direct link to a specific brief takes priority.
  const filters = select('.filters');
  if (filters) {
    const buttons = [...filters.querySelectorAll('[data-filter]')];
    const projects = [...document.querySelectorAll('[data-project-category]')];
    const result = select('[data-result-count]');
    const empty = select('.empty');
    function showCategory(category) {
      let count = 0;
      buttons.forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.filter === category));
      });
      projects.forEach(project => {
        project.hidden = category !== 'all' && project.dataset.projectCategory !== category;
        if (!project.hidden) count++;
      });
      empty.hidden = count > 0;
      result.textContent = count + (count === 1 ? ' project concept' : ' project concepts');
    }
    function updateFilter(category) {
      showCategory(category);
      const url = new URL(location.href);
      url.hash = '';
      if (category === 'all') url.searchParams.delete('filter');
      else url.searchParams.set('filter', category);
      history.replaceState(null, '', url);
    }
    function readFilter() {
      const key = new URLSearchParams(location.search).get('filter');
      const target = projects.find(project => '#' + project.id === location.hash);
      const valid = buttons.some(button => button.dataset.filter === key);
      showCategory(valid && (!target || target.dataset.projectCategory === key) ? key : 'all');
    }
    buttons.forEach(button => button.addEventListener('click', () => updateFilter(button.dataset.filter)));
    select('[data-reset-filter]').addEventListener('click', () => {
      updateFilter('all');
      buttons[0].focus();
    });
    filters.hidden = false;
    readFilter();
    window.addEventListener('hashchange', readFilter);
  }

  // The demo has no endpoint, named controls, browser storage or live submission.
  const form = select('[data-contact-form]');
  if (form) {
    // Match the reading and Tab order to the layout without moving the form or its values.
    const offices = select('#offices');
    const enquiry = select('#enquiry');
    const layout = enquiry.parentElement;
    const wide = matchMedia('(min-width: 42em)');
    function syncContactOrder() {
      const before = wide.matches ? enquiry : null;
      if (offices.nextElementSibling === before) return;
      if (layout.moveBefore) {
        layout.moveBefore(offices, before);
      } else {
        const focused = document.activeElement;
        layout.insertBefore(offices, before);
        if (offices.contains(focused)) focused.focus({preventScroll: true});
      }
    }
    syncContactOrder();
    wide.addEventListener('change', syncContactOrder);

    const service = select('#service');
    const role = select('#role');
    const office = select('#office');
    const notes = select('#requirements');
    const prompt = select('label[for="requirements"]');
    const originalPlaceholder = notes.placeholder;
    const preview = select('.preview');
    const list = preview.querySelector('dl');
    const status = select('[data-form-status]');

    function updateService() {
      const careers = service.value === 'careers';
      select('#role-field').hidden = !careers;
      role.disabled = !careers;
      if (!careers) role.value = '';
      select('#enquiry-title').textContent = careers ? 'Career enquiry' : 'Corporate enquiry';
      prompt.textContent = careers ? 'Career enquiry *' : 'Project requirements *';
      notes.placeholder = careers ? 'Ask a question about a sample role or development pathway.' : originalPlaceholder;
    }

    function setRegion() {
      const region = role.selectedOptions[0]?.dataset.region;
      if (region) office.value = region;
    }

    // Only existing options may be selected. No free text is read from the URL.
    const query = new URLSearchParams(location.search);
    const requestedRole = query.get('role');
    const requestedService = query.get('service');
    if (requestedRole && [...role.options].some(option => option.value === requestedRole)) {
      service.value = 'careers';
      role.value = requestedRole;
      setRegion();
    } else if ([...service.options].some(option => option.value === requestedService)) {
      service.value = requestedService;
    }
    updateService();
    service.addEventListener('change', updateService);
    role.addEventListener('change', setRegion);
    form.addEventListener('input', () => {
      notes.setCustomValidity(notes.value && !notes.value.trim() ? 'Enter your enquiry.' : '');
      status.textContent = '';
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      list.replaceChildren();
      form.querySelectorAll('input, textarea, select').forEach(control => {
        if (control.disabled || !control.value.trim()) return;
        const row = document.createElement('div');
        const label = document.createElement('dt');
        const value = document.createElement('dd');
        label.textContent = control.labels[0].firstChild.textContent.replace(' *', '').trim();
        value.textContent = control.selectedOptions ? control.selectedOptions[0].text : control.value.trim();
        row.append(label, value);
        list.append(row);
      });
      form.hidden = true;
      preview.hidden = false;
      preview.querySelector('h3').focus();
    });

    function edit() {
      preview.hidden = true;
      form.hidden = false;
      list.replaceChildren();
      service.focus();
    }
    select('[data-edit]').addEventListener('click', edit);
    select('[data-clear]').addEventListener('click', () => {
      form.reset();
      edit();
    });
    form.addEventListener('reset', () => {
      notes.setCustomValidity('');
      status.textContent = 'Enquiry cleared.';
      // The reset event runs before the browser restores the controls.
      service.value = '';
      updateService();
    });
    window.addEventListener('pagehide', () => {
      form.reset();
      status.textContent = '';
      list.replaceChildren();
      preview.hidden = true;
      form.hidden = false;
    });
    form.querySelector('fieldset').disabled = false;
  }

  if (!motion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const item = entry.target;
        item.classList.add('arrive');
        item.addEventListener('animationend', () => item.classList.remove('arrive'), {once: true});
        observer.unobserve(item);
      });
    });
    document.querySelectorAll('[data-reveal]').forEach(item => observer.observe(item));
  }
})();
