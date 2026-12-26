import { swipe } from './swipe';
const gallery = document.querySelector<HTMLElement>('[data-gallery]');

if (gallery) {
  const cards = [...gallery.querySelectorAll<HTMLElement>('[data-story]')];
  const filters = [...gallery.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const grid = gallery.querySelector<HTMLElement>('.gallery-grid')!;
  const status = gallery.querySelector<HTMLElement>('.gallery-status')!;
  const modal = gallery.querySelector<HTMLDialogElement>('.album')!;
  const body = modal.querySelector<HTMLElement>('.album-body')!;
  const close = modal.querySelector<HTMLButtonElement>('.album-close')!;
  const lang = document.documentElement.lang;
  let slide = 0;
  let active = '';
  let lastTrigger: HTMLAnchorElement | null = null;
  function applyFilter(value: string) {
    const filter = filters.some((f) => f.dataset.filter === value) ? value : 'all';
    for (const button of filters)
      button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    grid.classList.toggle('one-story', filter !== 'all');
    for (const card of cards) card.hidden = filter !== 'all' && card.dataset.category !== filter;
    const shown = cards.filter((card) => !card.hidden);
    status.textContent =
      shown.length === 1
        ? shown[0].querySelector('h2,h3')!.textContent
        : shown.length + (lang === 'ms' ? ' kisah' : ' stories');
  }
  filters.forEach((button) =>
    button.addEventListener('click', () => {
      const url = new URL(location.href);
      const filter = button.dataset.filter!;
      if (filter === 'all') url.searchParams.delete('style');
      else url.searchParams.set('style', filter);
      history.replaceState(null, '', url);
      applyFilter(filter);
      dispatchEvent(new Event('swan:route'));
    }),
  );
  function showSlide(next: number) {
    const slides = [...body.querySelectorAll<HTMLElement>('.album-slide')];
    if (!slides.length) return;
    slide = (next + slides.length) % slides.length;
    slides.forEach((item, i) => (item.hidden = i !== slide));
    body
      .querySelectorAll('[data-frame]')
      .forEach((b, i) => b.setAttribute('aria-pressed', String(i === slide)));
    body.querySelector('.album-live')!.textContent =
      slide + 1 + ' / ' + slides.length + ' · ' + slides[slide].querySelector('figcaption')!.textContent;
    const nextImage = slides[(slide + 1) % slides.length].querySelector('img');
    if (nextImage) nextImage.loading = 'eager';
  }
  function syncStory() {
    const card = cards.find((c) => location.hash === '#story-' + c.dataset.story);
    if (!card) {
      if (modal.open) modal.close();
      return;
    }
    if (modal.open && active === card.dataset.story) return;
    active = card.dataset.story!;
    body.replaceChildren(card.querySelector('template')!.content.cloneNode(true));
    body
      .querySelectorAll<HTMLButtonElement>('[data-move]')
      .forEach((b) => b.addEventListener('click', () => showSlide(slide + Number(b.dataset.move))));
    body
      .querySelectorAll<HTMLButtonElement>('[data-frame]')
      .forEach((b) => b.addEventListener('click', () => showSlide(Number(b.dataset.frame))));
    swipe(body.querySelector<HTMLElement>('.album-stage')!, (step) => showSlide(slide + step));
    showSlide(0);
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    close.focus({ preventScroll: true });
  }
  for (const card of cards) {
    const trigger = card.querySelector<HTMLAnchorElement>('.story-open')!;
    trigger.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      lastTrigger = trigger;
      history.pushState({ album: true }, '', trigger.href);
      syncStory();
      dispatchEvent(new Event('swan:route'));
    });
  }
  function closeAlbum() {
    if (history.state?.album) history.back();
    else {
      const url = new URL(location.href);
      url.hash = '';
      history.replaceState(null, '', url);
      modal.close();
      dispatchEvent(new Event('swan:route'));
    }
  }
  close.addEventListener('click', closeAlbum);
  modal.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeAlbum();
  });
  modal.addEventListener('close', () => {
    active = '';
    body.replaceChildren();
    lastTrigger?.focus({ preventScroll: true });
  });
  modal.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      showSlide(slide + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  modal.addEventListener('click', (e) => {
    if (e.target !== modal) return;
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeAlbum();
  });
  addEventListener('popstate', syncStory);
  addEventListener('hashchange', syncStory);
  applyFilter(new URLSearchParams(location.search).get('style') || 'all');
  syncStory();
}
