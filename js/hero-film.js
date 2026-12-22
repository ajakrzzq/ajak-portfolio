// Optional, silent decoration. No source or playback until an explicit request.
(() => {
  const control = document.querySelector('[data-hero-film]');
  const still = document.querySelector('.hero img.hero__photo');
  if (!control || !still) return;

  const film = document.createElement('video');
  if (!film.canPlayType('video/mp4')) return;
  film.className = 'hero__photo';
  film.setAttribute('aria-hidden', 'true');
  film.muted = true;
  film.playsInline = true;
  film.preload = 'none';

  let timeout;
  function label(action) {
    control.title = action + ' six-second studio film';
    control.setAttribute('aria-label', control.title);
    control.toggleAttribute('data-playing', action === 'Pause');
  }
  function unavailable() {
    clearTimeout(timeout);
    if (document.activeElement === control) {
      document.querySelector('.hero__actions a:last-child')?.focus({preventScroll: true});
    }
    control.hidden = true;
    film.remove();
    film.removeAttribute('src');
    film.load();
    document.getElementById('film-status').textContent = 'The studio film is unavailable.';
  }
  function waitForPlayback() {
    clearTimeout(timeout);
    if (!film.paused) timeout = setTimeout(unavailable, 12000);
  }

  film.addEventListener('error', unavailable, {once: true});
  film.addEventListener('waiting', waitForPlayback);
  film.addEventListener('playing', () => {
    clearTimeout(timeout);
    film.classList.add('is-playing');
  });
  film.addEventListener('pause', () => {
    clearTimeout(timeout);
    if (!film.ended && film.paused) label('Resume');
  });
  film.addEventListener('ended', () => {
    clearTimeout(timeout);
    film.classList.remove('is-playing');
    label('Replay');
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) film.pause();
  });
  window.addEventListener('pagehide', () => film.pause());

  control.addEventListener('click', () => {
    if (!film.paused) {
      film.pause();
      return;
    }
    if (!film.isConnected) {
      still.after(film);
      film.src = control.dataset.heroFilm;
    }
    label('Pause');
    film.play().catch(error => {
      if (error.name !== 'AbortError' && !control.hidden) unavailable();
    });
    waitForPlayback();
  });
  control.hidden = false;
})();
