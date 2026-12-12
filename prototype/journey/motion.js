
const media = document.querySelector('[data-component="coffee-cycle"] video');
const narrow = matchMedia('(max-width: 767px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (narrow.matches) media.src = '../__ccd_theme/plantation-portrait.mp4';
if (reduced.matches) media.autoplay = false;
const ring = document.querySelector('.ring-wrap');
if (ring && !reduced.matches) {
  addEventListener('scroll', () => {
    ring.style.rotate = Math.max(0, (scrollY - innerHeight) / 35) + 'deg';
  }, { passive: true });
}
