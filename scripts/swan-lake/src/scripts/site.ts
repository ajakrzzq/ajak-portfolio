const header = document.querySelector<HTMLElement>('#header')!;
const menuOpener = document.querySelector<HTMLButtonElement>('.menu-open')!;
const menu = document.querySelector<HTMLDialogElement>('#menu')!;
const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 40);
updateHeader();
addEventListener('scroll', updateHeader, { passive: true });
addEventListener('pageshow', updateHeader);

menuOpener.addEventListener('click', () => {
  menuOpener.setAttribute('aria-expanded', 'true');
  menu.showModal();
  menu.querySelector<HTMLButtonElement>('.menu-close')?.focus();
});
menu.addEventListener('close', () => menuOpener.setAttribute('aria-expanded', 'false'));
menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => menu.close()));
matchMedia('(min-width: 1121px)').addEventListener('change', (e) => {
  if (e.matches && menu.open) menu.close();
});

function syncLanguages() {
  document.querySelectorAll<HTMLAnchorElement>('[data-language]').forEach((a) => {
    a.search = location.search;
    a.hash = location.hash;
  });
}
syncLanguages();
addEventListener('hashchange', syncLanguages);
addEventListener('popstate', syncLanguages);
addEventListener('swan:route', syncLanguages);

if (matchMedia('(prefers-reduced-motion: no-preference)').matches && 'IntersectionObserver' in window) {
  // Start just before the section enters view, once per visit.
  const observer = new IntersectionObserver(
    (entries, obs) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add('entering');
        target.addEventListener('animationend', () => target.classList.remove('entering'), { once: true });
        obs.unobserve(target);
      }
    },
    { rootMargin: '0px 0px 32px 0px' },
  );
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    if (el.getBoundingClientRect().top > window.innerHeight) observer.observe(el);
  });
}
