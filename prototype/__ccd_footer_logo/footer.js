const footer = document.querySelector('[data-ccd-footer-logo]');
const motion = matchMedia('(prefers-reduced-motion: reduce)');

if (footer && !motion.matches) {
  let timeout;
  let finished = false;
  const fallback = () => {
    finished = true;
    clearTimeout(timeout);
    delete footer.dataset.beanPhase;
  };

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (motion.matches) return;

    footer.dataset.beanPhase = 'waiting';
    timeout = setTimeout(fallback, 5000);
    footer.addEventListener('ccd-bean-logo-phase', ({ detail }) => {
      if (finished) return;
      if (detail === 'fallback') {
        fallback();
        return;
      }
      footer.dataset.beanPhase = detail;
      if (detail === 'complete') {
        clearTimeout(timeout);
        finished = true;
      }
    });
    import('./bean-logo.js').catch(fallback);
    motion.addEventListener('change', ({ matches }) => {
      if (matches) fallback();
    });
  }, { threshold: .37 });
  observer.observe(footer.querySelector('.ccd-footer-brand'));
}
