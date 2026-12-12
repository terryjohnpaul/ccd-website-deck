(() => {
  const section = document.querySelector('.ccd-machines');
  if (!section) return;

  const panel = section.querySelector('.ccd-machine-sticky');
  const steps = [...section.querySelectorAll('.ccd-machine-step')];
  const slides = [...section.querySelectorAll('.ccd-machine-photo')];
  const groups = [
    '.ccd-machine-index li', '.ccd-machine-number span', '.ccd-machine-backdrop',
    '.ccd-machine-tags p'
  ].map(selector => [...section.querySelectorAll(selector)]);
  const main = section.closest('main');
  const scroller = main && /auto|scroll/.test(getComputedStyle(main).overflowY) ? main : window;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 1023px)');
  let active = -1;
  let pending = 0;
  let inView = false;

  function sync() {
    pending = 0;
    if (!inView) return;

    const viewportTop = scroller === window ? 0 : main.getBoundingClientRect().top;
    const viewportHeight = scroller === window ? innerHeight : main.clientHeight;
    const center = viewportTop + viewportHeight / 2;
    const starts = steps.map(step => step.getBoundingClientRect().top);
    const index = Math.max(0, starts.findLastIndex(top => top <= center));
    const end = starts[index + 1] ?? steps[index].getBoundingClientRect().bottom;
    const progress = Math.max(0, Math.min(1, (center - starts[index]) / (end - starts[index])));
    panel.style.setProperty('--machine-progress', progress);

    if (index !== active) {
      [...groups, slides].forEach(group => group.forEach((item, itemIndex) => {
        item.toggleAttribute('data-active', itemIndex === index);
        item.toggleAttribute('data-passed', itemIndex < index);
        if (item.hasAttribute('aria-hidden')) item.setAttribute('aria-hidden', String(itemIndex !== index));
      }));
      slides.forEach((slide, itemIndex) => { slide.inert = itemIndex !== index; });
      active = index;
    }

    const last = index === steps.length - 1;
    const offset = mobile.matches
      ? `${3 - (last ? 3 : 5) * progress}svh`
      : `${20 - (last ? 20 : 35) * progress}%`;
    slides[index].style.setProperty('--machine-image-offset', reducedMotion.matches ? '0%' : offset);
  }

  function schedule() {
    if (inView && !pending) pending = requestAnimationFrame(sync);
  }

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    schedule();
  }, { root: scroller === window ? null : main }).observe(panel);

  scroller.addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  reducedMotion.addEventListener('change', schedule);
})();
