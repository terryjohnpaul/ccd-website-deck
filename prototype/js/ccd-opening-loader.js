(() => {
  const loader = document.querySelector(".ccd-opening-loader");
  const wave = loader?.querySelector(".ccd-fill-wave");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!wave || reducedMotion.matches || window.location.hash) return;

  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const root = document.documentElement;
  let timeout;

  const revealHomepage = () => {
    root.classList.remove("ccd-opening-active");
  };

  const finish = () => {
    if (listeners.signal.aborted) return;
    listeners.abort();
    window.clearTimeout(timeout);
    loader.addEventListener("transitionend", (event) => {
      if (event.target === loader && event.propertyName === "opacity") revealHomepage();
    }, { once: true });
    loader.classList.remove("is-playing");
    loader.inert = true;
    window.setTimeout(revealHomepage, 700);
  };

  wave.addEventListener("animationend", finish, options);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" || event.key === "Tab") finish();
  }, options);
  window.addEventListener("wheel", (event) => {
    if (event.deltaY && !event.ctrlKey) finish();
  }, { ...options, passive: true, capture: true });
  window.addEventListener("touchmove", (event) => {
    if (event.touches.length === 1) finish();
  }, { ...options, passive: true, capture: true });
  reducedMotion.addEventListener("change", (event) => {
    if (event.matches) finish();
  }, options);

  loader.inert = false;
  loader.classList.add("is-playing");
  root.classList.add("ccd-opening-active");
  timeout = window.setTimeout(finish, 3200);
})();
