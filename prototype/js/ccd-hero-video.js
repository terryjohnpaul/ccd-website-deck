(() => {
  const video = document.querySelector(".ccd-cafe-video[data-video-src]");
  if (!video) return;

  const hero = video.closest(".ccd-cafe-hero");
  const counter = hero.querySelector("#cafe-counter");
  const explore = hero.querySelector('.ccd-hero-action[href="#cafe-counter"]');
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  const syncCounter = () => {
    hero.toggleAttribute("data-counter-open", location.hash === "#cafe-counter");
  };
  syncCounter();
  addEventListener("hashchange", syncCounter);

  explore?.addEventListener("click", event => {
    if (!counter || !window.lenis || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    if (location.hash !== "#cafe-counter") history.pushState(null, "", "#cafe-counter");
    syncCounter();
    if (motion.matches) {
      hero.querySelector(".ccd-counter-cta")?.focus({ preventScroll: true });
      return;
    }
    window.lenis.scrollTo(counter, {
      duration: 3.6,
      easing: t => (1 - Math.cos(Math.PI * t)) / 2,
    });
  });

  const source = new URL(video.dataset.videoSrc, document.baseURI);

  if (source.protocol === "file:") {
    video.src = source.href;
    return;
  }

  // Cloudflare Workers static assets return full files for Range requests.
  // A local blob lets the browser seek without requesting ranges from the host.
  fetch(source)
    .then(async (response) => {
      if (!response.ok) throw new Error(`Hero video request failed: ${response.status}`);
      const file = await response.blob();
      if (!file.size) throw new Error("Hero video is empty");
      const videoFile = file.type === "video/mp4" ? file : file.slice(0, file.size, "video/mp4");
      video.src = URL.createObjectURL(videoFile);
    })
    .catch(() => {
      video.src = source.href;
    });
})();
