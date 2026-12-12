(() => {
  const stage = document.querySelector('.ccd-footer-showcase');
  const frame = stage?.querySelector('iframe');
  if (!frame) return;

  const origin = new URL(frame.src).origin;
  const main = stage.closest('main');
  const scroller = main && /auto|scroll/.test(getComputedStyle(main).overflowY) ? main : window;
  let frameHeight = 0;
  let pending = 0;
  let lastPosition = -1;

  function homepageScroll() {
    const lenis = window.lenis;
    return lenis?.options.wrapper === scroller ? lenis : null;
  }

  function syncPosition() {
    pending = 0;
    if (!frameHeight) return;

    const maxScroll = Math.max(0, frameHeight - frame.clientHeight);
    const viewportTop = scroller === window ? 0 : scroller.getBoundingClientRect().top;
    const position = Math.max(0, Math.min(maxScroll, viewportTop - stage.getBoundingClientRect().top));
    if (Math.abs(lastPosition - position) < 0.5) return;
    lastPosition = position;
    frame.contentWindow.postMessage({ type: 'ccd-showcase-position', position }, origin);
  }

  function scheduleSync() {
    if (!pending) pending = requestAnimationFrame(syncPosition);
  }

  addEventListener('message', event => {
    if (event.origin !== origin || event.source !== frame.contentWindow) return;
    const { type, height, delta, input } = event.data ?? {};

    if (type === 'ccd-showcase-size' && Number.isFinite(height) && height > 0) {
      frameHeight = height;
      const stageHeight = Math.max(height, frame.clientHeight) + 'px';
      if (stage.style.height !== stageHeight) {
        stage.style.height = stageHeight;
        // Lenis cached the page height before the embedded section expanded.
        homepageScroll()?.resize();
      }
      lastPosition = -1;
      scheduleSync();
    }

    if (type === 'ccd-showcase-input' && Number.isFinite(delta)) {
      const lenis = homepageScroll();
      if (lenis) {
        if (scroller !== window && Math.abs(lenis.limit - (scroller.scrollHeight - scroller.clientHeight)) > 1) {
          lenis.resize();
        }
        lenis.scrollTo(lenis.targetScroll + delta, { programmatic: false, immediate: input === 'touch' });
      } else {
        scroller.scrollBy({ top: delta, behavior: 'instant' });
      }
    }
  });

  frame.addEventListener('load', scheduleSync);
  scroller.addEventListener('scroll', scheduleSync, { passive: true });
  addEventListener('resize', scheduleSync, { passive: true });
})();
