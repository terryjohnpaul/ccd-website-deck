const media = document.querySelector('[data-component="coffee-cycle"] video');
const narrow = matchMedia('(max-width: 767px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (narrow.matches) media.src = '../__ccd_theme/plantation-portrait.mp4';
if (reduced.matches) media.autoplay = false;

const display = document.querySelector('[data-component="quiz-wrapper"]');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    display.toggleAttribute('data-rings-playing', entry.isIntersecting);
  }, { rootMargin: '120px 0px' }).observe(display);
} else {
  display.setAttribute('data-rings-playing', '');
}
