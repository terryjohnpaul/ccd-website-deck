(() => {
  const stage = document.querySelector(".ccd-todays-stage");
  if (!stage) return;

  const gallery = stage.querySelector(".ccd-todays-rail");
  const track = stage.querySelector(".ccd-todays-rail-track");
  const buttons = [...stage.querySelectorAll(".ccd-todays-arrow")];
  const drawer = document.querySelector("#ccd-cafe-drawer");
  const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  const original = track.firstElementChild;
  // Keep enough track on either side for manual scrolling before the loop wraps.
  const repeats = Array.from({ length: 3 }, () => original.cloneNode(true));
  track.append(...repeats);

  let cycle = 0;
  let position = 0;
  let rendered = 0;
  let previousFrame = null;
  let frameId;
  let pointerInside = false;
  let inView = !("IntersectionObserver" in window);
  let manualUntil = 0;
  let move;

  const links = [...track.querySelectorAll(".ccd-todays-card-link")];
  const visibleLinks = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        if (!motion.matches) return;
        for (const entry of entries) {
          // Keep offscreen links out of the tab order without hiding captions.
          entry.target.tabIndex = entry.intersectionRatio >= .98 ? 0 : -1;
        }
      }, { root: gallery, threshold: .98 })
    : null;

  const writePosition = () => {
    gallery.scrollLeft = position;
    rendered = gallery.scrollLeft;
  };

  const measure = () => {
    const width = original.getBoundingClientRect().width;
    if (!width || width === cycle) return;
    position = cycle ? position * width / cycle : width;
    cycle = width;
    move = null;
    if (motion.matches) writePosition();
  };

  const wrap = () => {
    if (position >= cycle && position < 2 * cycle) return;
    const wrapped = cycle + ((position % cycle) + cycle) % cycle;
    const offset = wrapped - position;
    position = wrapped;
    if (move) {
      move.from += offset;
      move.to += offset;
    }
  };

  const tick = (now) => {
    const elapsed = previousFrame === null ? 0 : Math.min(now - previousFrame, 50);
    previousFrame = now;
    const actual = gallery.scrollLeft;
    const nativeScroll = actual !== rendered;
    if (nativeScroll) {
      position = actual;
      rendered = actual;
      move = null;
      manualUntil = now + 750;
    }

    const start = position;
    if (move) {
      const progress = Math.min(1, (now - move.start) / 350);
      position = move.from + (move.to - move.from) * (1 - (1 - progress) ** 3);
      if (progress === 1) move = null;
    } else if (!pointerInside && !drawer?.open && !stage.querySelector(":focus-visible") && now >= manualUntil) {
      position += cycle * elapsed / 26000;
    }

    if (cycle) wrap();
    if (position !== start) writePosition();
    frameId = window.requestAnimationFrame(tick);
  };

  const moveByCard = (direction) => {
    if (!cycle) return;
    const step = cycle / original.children.length;
    if (!motion.matches) {
      gallery.scrollBy({ left: direction * step, behavior: "instant" });
      return;
    }
    const from = gallery.scrollLeft;
    move = { start: performance.now(), from, to: from + direction * step };
    manualUntil = move.start + 1000;
  };

  for (const button of buttons) {
    button.hidden = false;
    button.addEventListener("click", () => moveByCard(Number(button.dataset.direction)));
  }

  stage.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "touch") pointerInside = true;
  });
  stage.addEventListener("pointerleave", () => { pointerInside = false; });
  gallery.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    moveByCard(event.key === "ArrowLeft" ? -1 : 1);
  });

  const updatePlayback = () => {
    window.cancelAnimationFrame(frameId);
    previousFrame = null;
    if (!motion.matches || !inView) return;
    gallery.classList.add("has-entered");
    frameId = window.requestAnimationFrame(tick);
  };

  const setMotion = () => {
    gallery.classList.toggle("is-animated", motion.matches);
    for (const repeat of repeats) repeat.hidden = !motion.matches;
    visibleLinks?.disconnect();
    for (const link of links) {
      link.removeAttribute("tabindex");
      if (motion.matches) visibleLinks?.observe(link);
    }
    measure();
    move = null;
    position = motion.matches ? cycle : 0;
    writePosition();
    updatePlayback();
  };

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updatePlayback();
    }).observe(stage);
  }
  new ResizeObserver(measure).observe(gallery);
  motion.addEventListener("change", setMotion);
  setMotion();
})();
