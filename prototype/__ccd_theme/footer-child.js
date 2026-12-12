(() => {
  if (window.parent === window) return;

  const parentOrigin = location.origin;
  const root = document.documentElement;
  const main = document.querySelector('[data-component="home"] main');
  if (!main) return;

  let previousHeight = 0;
  let pendingScroll = 0;
  let touchY = null;

  function reportSize() {
    const height = Math.max(root.scrollHeight, Math.ceil(main.getBoundingClientRect().bottom + scrollY));
    if (height === previousHeight) return;
    previousHeight = height;
    window.parent.postMessage({ type: 'ccd-showcase-size', height }, parentOrigin);
  }

  function forwardScroll(delta, input) {
    window.parent.postMessage({ type: 'ccd-showcase-input', delta, input }, parentOrigin);
  }

  addEventListener('message', event => {
    if (event.origin !== parentOrigin || event.source !== window.parent) return;
    if (event.data?.type !== 'ccd-showcase-position' || !Number.isFinite(event.data.position)) return;
    clearTimeout(pendingScroll);
    const target = event.data.position;
    const retryUntil = performance.now() + 8000;

    function applyPosition() {
      if (Math.abs(scrollY - target) < 1) return;
      scrollTo({ top: target, behavior: 'instant' });
      if (Math.abs(scrollY - target) >= 1 && performance.now() < retryUntil) {
        pendingScroll = setTimeout(applyPosition, 140);
      }
    }

    applyPosition();
  });

  function updateShowcaseActions() {
    const quiz = main.querySelector('a#start-button');
    if (quiz && quiz.getAttribute('aria-disabled') !== 'true') {
      quiz.setAttribute('aria-disabled', 'true');
      quiz.setAttribute('role', 'button');
    }
    if (quiz?.hasAttribute('href')) quiz.removeAttribute('href');

    const journey = main.querySelector('[data-component="coffee-cycle"] .description-container');
    if (!journey || journey.querySelector('.ccd-journey-details')) return;

    const details = document.createElement('details');
    details.className = 'ccd-journey-details';
    const action = document.createElement('summary');
    action.textContent = 'Explore the Coffee Journey';
    const description = document.createElement('p');
    description.textContent = 'It starts with ripe coffee cherries. After picking and drying, the beans are roasted and packed in Chikkamagaluru. At the café, grinding just before brewing brings that work into the cup.';
    details.append(action, description);
    journey.append(details);
  }

  document.addEventListener('click', event => {
    if (!event.target.closest?.('#start-button')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, { capture: true });

  updateShowcaseActions();
  new MutationObserver(updateShowcaseActions).observe(main, {
    subtree: true, childList: true, attributes: true, attributeFilter: ['href'],
  });

  addEventListener('wheel', event => {
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    if (event.cancelable) event.preventDefault();
    event.stopImmediatePropagation();
    const unit = [1, 16, innerHeight][event.deltaMode] ?? 1;
    forwardScroll(event.deltaY * unit, 'wheel');
  }, { capture: true, passive: false });

  addEventListener('touchstart', event => {
    touchY = event.touches.length === 1 ? event.touches[0].clientY : null;
  }, { passive: true });

  addEventListener('touchmove', event => {
    if (touchY === null || event.touches.length !== 1) return;
    const nextY = event.touches[0].clientY;
    if (event.cancelable) event.preventDefault();
    event.stopImmediatePropagation();
    forwardScroll(touchY - nextY, 'touch');
    touchY = nextY;
  }, { capture: true, passive: false });

  addEventListener('keydown', event => {
    if (event.defaultPrevented || event.target.closest?.('a, button, input, textarea, select, [contenteditable]')) return;
    const delta = { PageDown: innerHeight * .85, PageUp: -innerHeight * .85, ArrowDown: 45, ArrowUp: -45 }[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    forwardScroll(delta);
  });

  const observer = new ResizeObserver(reportSize);
  observer.observe(main);
  addEventListener('resize', reportSize, { passive: true });
  reportSize();
})();
