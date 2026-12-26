/** Leave scrolling and pinch-zoom to the browser. Only take intentional horizontal swipes. */
export function swipe(element: HTMLElement, change: (step: number) => void) {
  let start: Touch | undefined;
  element.addEventListener(
    'touchstart',
    (event) => {
      start = event.touches.length === 1 ? event.touches[0] : undefined;
    },
    { passive: true },
  );
  element.addEventListener(
    'touchcancel',
    () => {
      start = undefined;
    },
    { passive: true },
  );
  element.addEventListener(
    'touchend',
    (event) => {
      if (!start || !event.changedTouches.length) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      start = undefined;
      if (Math.abs(dx) > 50 && Math.abs(dx) > 1.6 * Math.abs(dy)) change(dx < 0 ? 1 : -1);
    },
    { passive: true },
  );
}
