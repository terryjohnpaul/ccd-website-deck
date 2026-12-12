const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function buildBeanEntrances({ outline, width, height }) {
  const tail = outline.reduce((best, [x, y], index) =>
    y + x * .2 > outline[best][1] + outline[best][0] * .2 ? index : best, 0);
  return outline.map(([x, y, angle], index) => {
    const side = (x - width / 2) / (width / 2);
    const rise = 1 - y / height;
    const roof = Math.max(0, 1 - y / (height * .12)) * (1 - Math.abs(side));
    // Stagger by height; neighbouring beans keep separate, short entrances.
    const delay = index === tail ? 0 : 90 + rise * 900 + (1 - side) * 30 + roof * 125;
    return {
      x, y, angle, index, delay,
      duration: 720 + 65 * Math.sin(index * 2.3),
      offsetX: side * (12 + 3 * Math.sin(index * 1.7)),
      offsetY: Math.min(23 + 5 * Math.cos(index * 1.3), 10 + (height - y) * .42)
    };
  });
}

function mountLogo(canvas, section) {
  const context = canvas.getContext('2d');
  let disposed = false;
  let resizeObserver;
  let visibilityObserver;
  let frame;
  let cardsTimer;
  let startOnScroll;
  let cardObserver;
  const notify = phase => canvas.getRootNode().host?.dispatchEvent(
    new CustomEvent('ccd-bean-logo-phase', { detail: phase, bubbles: true })
  );

  if (section) section.dataset.ccdValuesPhase = 'forming';

  function revealCards() {
    if (!section || disposed) return;
    section.dataset.ccdValuesPhase = 'cards';
    const cards = section.querySelectorAll('.values-container .list > .item');
    if (reducedMotion.matches) {
      cards.forEach(card => { card.dataset.ccdCard = 'visible'; });
      return;
    }
    cardObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.dataset.ccdCard = 'visible';
        cardObserver.unobserve(entry.target);
      }
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    cards.forEach(card => cardObserver.observe(card));
  }

  function revealText() {
    if (!section || disposed) return;
    if (reducedMotion.matches) {
      revealCards();
      return;
    }
    section.dataset.ccdValuesPhase = 'text';
    cardsTimer = window.setTimeout(revealCards, 640);
  }

  const atlas = new Image();
  atlas.src = new URL('./beans.webp', import.meta.url).href;
  const response = fetch(new URL('./logo-outline.json', import.meta.url)).then(result => {
    if (!result.ok) throw new Error('Coffee bean outline could not be loaded.');
    return result.json();
  });

  Promise.all([atlas.decode(), response]).then(([, logo]) => {
    if (disposed) return;
    if (!context) {
      notify('fallback');
      revealCards();
      return;
    }
    const beans = buildBeanEntrances(logo);
    const totalTime = Math.max(...beans.map(bean => bean.delay + bean.duration));
    const spriteOrder = [0, 8, 2, 5, 10, 7, 4, 6, 9, 1, 3];
    let width = 0;
    let height = 0;
    let density = 1;
    let elapsed = 0;
    let startTime;
    let started = false;

    function draw() {
      if (!width || !height) return;
      const inset = width * .06;
      const scale = Math.min((width - inset * 2) / logo.width, (height - inset * 2) / logo.height);
      const left = (width - logo.width * scale) / 2;
      const top = (height - logo.height * scale) / 2;
      context.setTransform(density, 0, 0, density, 0, 0);
      context.clearRect(0, 0, width, height);
      beans.forEach(({ x, y, angle, index, delay, duration, offsetX, offsetY }) => {
        if (elapsed <= delay) return;
        const progress = Math.min(1, (elapsed - delay) / duration);
        const settled = progress * progress * (3 - 2 * progress);
        const drift = 1 - settled;
        const [sourceX, sourceY, sourceWidth, sourceHeight] = logo.sprites[spriteOrder[index % spriteOrder.length]];
        const beanHeight = logo.step * scale * (.92 + .1 * Math.sin(index * 1.9));
        const beanWidth = beanHeight * sourceWidth / sourceHeight;
        context.save();
        context.globalAlpha = 1 - (1 - Math.min(1, progress / .52)) ** 2;
        context.translate(left + (x + offsetX * drift) * scale, top + (y + offsetY * drift) * scale);
        context.rotate(angle - Math.PI / 2 + .14 * Math.sin(index * 2.6) + drift * .32 * Math.sin(index * 1.21));
        context.drawImage(atlas, sourceX, sourceY, sourceWidth, sourceHeight,
          -beanWidth / 2, -beanHeight / 2, beanWidth, beanHeight);
        context.restore();
      });
    }

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      density = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      draw();
    }

    function animate(now) {
      startTime ??= now;
      elapsed = reducedMotion.matches ? totalTime : Math.min(now - startTime, totalTime);
      draw();
      if (elapsed < totalTime) frame = requestAnimationFrame(animate);
      else {
        notify('complete');
        revealText();
      }
    }

    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    function start() {
      if (started || disposed) return;
      started = true;
      visibilityObserver?.disconnect();
      notify('forming');
      frame = requestAnimationFrame(animate);
    }

    if (section?.closest('[data-ccd-values-only]')) {
      if (window.scrollY > 0 || reducedMotion.matches) start();
      else {
        startOnScroll = start;
        window.addEventListener('scroll', startOnScroll, { passive: true, once: true });
      }
    } else {
      visibilityObserver = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) start();
      }, { threshold: .37 });
      visibilityObserver.observe(canvas);
    }
  }).catch(error => {
    if (disposed) return;
    console.error(error);
    notify('fallback');
    revealCards();
  });
  return () => {
    disposed = true;
    resizeObserver?.disconnect();
    visibilityObserver?.disconnect();
    cardObserver?.disconnect();
    if (startOnScroll) window.removeEventListener('scroll', startOnScroll);
    cancelAnimationFrame(frame);
    window.clearTimeout(cardsTimer);
  };
}

class CoffeeBeanLogo extends HTMLElement {
  connectedCallback() {
    const root = this.shadowRoot ?? this.attachShadow({ mode: 'open' });
    if (!root.firstChild) {
      const canvas = document.createElement('canvas');
      canvas.style.cssText = 'display:block;width:100%;height:100%';
      root.append(canvas);
    }
    this.unmount = mountLogo(root.firstChild, this.closest('[data-component="values"]'));
  }

  disconnectedCallback() {
    this.unmount?.();
  }
}

customElements.define('ccd-coffee-bean-logo', CoffeeBeanLogo);
