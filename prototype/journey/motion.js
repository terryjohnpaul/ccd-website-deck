const media = document.querySelector('[data-component="coffee-cycle"] video');
const narrow = matchMedia('(max-width: 767px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (narrow.matches) media.src = '../__ccd_theme/plantation-portrait.mp4';
if (reduced.matches) media.autoplay = false;

const display = document.querySelector('[data-component="quiz-wrapper"]');
const rings = ['.inner-inner-ring', '.inner-ring', '.outer-ring'].map((selector, index) => {
  const ring = display.querySelector(selector);
  return {
    ring,
    phase: index / 3,
    packs: [...ring.querySelectorAll('.pack-wrap')],
  };
});
const fade = progress => {
  const edge = Math.max(0, Math.min(1, progress * 6, (1 - progress) * 6));
  return edge * edge * (3 - 2 * edge);
};

let frame = 0;
let inView = false;
let previousTime = 0;
let previousScroll = scrollY;
let elapsed = 0;
let drift = 0;
let angularSpeed = 0;

function draw(time) {
  const delta = previousTime ? Math.min(50, time - previousTime) : 0;
  previousTime = time;
  const scroll = scrollY;
  angularSpeed += (scroll - previousScroll) * .025;
  previousScroll = scroll;
  angularSpeed *= Math.exp(-delta / 230);
  drift += angularSpeed * delta / 16;
  elapsed += delta;

  for (const { ring, phase, packs } of rings) {
    const progress = (elapsed / 12000 + phase) % 1;
    const angle = (elapsed / 120000 + phase) * -360 - drift;
    const maxScale = narrow.matches ? 2.35 : 2.05;
    ring.style.scale = .85 + (maxScale - .85) * progress;
    ring.style.rotate = angle + 'deg';
    ring.style.opacity = fade(progress);
    for (const pack of packs) pack.style.rotate = -angle + 'deg';
  }

  frame = requestAnimationFrame(draw);
}

function syncMotion() {
  if (inView && !reduced.matches) {
    if (!frame) {
      previousTime = 0;
      previousScroll = scrollY;
      angularSpeed = 0;
      frame = requestAnimationFrame(draw);
    }
    return;
  }

  cancelAnimationFrame(frame);
  frame = 0;
  if (reduced.matches) {
    for (const { ring, packs } of rings) {
      for (const prop of ['scale', 'rotate', 'opacity']) ring.style.removeProperty(prop);
      for (const pack of packs) pack.style.removeProperty('rotate');
    }
  }
}

new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  syncMotion();
}).observe(display);
reduced.addEventListener('change', syncMotion);
