export function mountCafeEvents(section) {
  if (!section) return;

  const choices = [...section.querySelectorAll("[data-event-choice]")];
  const scenes = [...section.querySelectorAll("[data-event-scene]")];
  const note = section.querySelector("[data-event-note]");
  const next = section.querySelector("[data-event-next]");
  const pause = section.querySelector("[data-event-pause]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sceneDuration = 2800;
  let active = 0;
  let inView = !("IntersectionObserver" in window);
  let paused = false;
  let timer;

  function syncPlayback() {
    window.clearTimeout(timer);
    const canPlay = inView && !paused && !reducedMotion.matches && !document.hidden;
    section.classList.toggle("is-playing", canPlay);
    if (canPlay && !section.querySelector(":focus-visible")) {
      timer = window.setTimeout(() => selectScene((active + 1) % scenes.length), sceneDuration);
    }
  }

  function selectScene(index) {
    if (index !== active) {
      scenes[active].hidden = true;
      choices[active].setAttribute("aria-pressed", "false");
      active = index;
      const scene = scenes[active];
      scene.hidden = false;
      choices[active].setAttribute("aria-pressed", "true");
      note.textContent = scene.dataset.note;
      if (!reducedMotion.matches) {
        scene.animate?.([{ opacity: .55 }, { opacity: 1 }], { duration: 330, easing: "ease-out" });
      }
    }
    next.setAttribute("aria-label", `Show ${choices[(active + 1) % choices.length].textContent.trim()}`);
    syncPlayback();
  }

  function preloadScenes() {
    for (const scene of scenes) scene.querySelector("img").loading = "eager";
  }

  choices.forEach((button, index) => button.addEventListener("click", () => selectScene(index)));
  next.addEventListener("click", () => selectScene((active + 1) % scenes.length));
  pause.addEventListener("click", () => {
    paused = !paused;
    pause.setAttribute("aria-pressed", String(paused));
    pause.firstElementChild.textContent = paused ? "▶" : "❚❚";
    syncPlayback();
  });
  section.addEventListener("focusin", syncPlayback);
  section.addEventListener("focusout", () => queueMicrotask(syncPlayback));
  document.addEventListener("visibilitychange", syncPlayback);
  reducedMotion.addEventListener("change", () => {
    pause.hidden = reducedMotion.matches;
    syncPlayback();
  });
  if ("IntersectionObserver" in window) {
    const gallery = section.querySelector(".events-content");
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) preloadScenes();
      syncPlayback();
    }).observe(gallery);
  } else {
    preloadScenes();
  }

  next.hidden = false;
  pause.hidden = reducedMotion.matches;
  selectScene(0);
}
