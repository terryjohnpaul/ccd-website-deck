(() => {
  const banner = document.querySelector('#cafe-film');
  if (!banner) return;

  const video = banner.querySelector('video');
  const button = banner.querySelector('button');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let inView = false;
  let playbackPreference;

  function updateControl() {
    button.toggleAttribute('data-paused', video.paused);
    button.setAttribute('aria-label', video.paused ? 'Play video' : 'Pause video');
  }

  function syncPlayback() {
    if (inView && !document.hidden && (playbackPreference ?? !reducedMotion.matches)) {
      if (!video.hasAttribute('src')) video.src = video.dataset.src;
      video.play().catch(updateControl);
    } else {
      video.pause();
    }
  }

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) banner.classList.add('is-in-view');
    syncPlayback();
  }, { threshold: .25 }).observe(banner);

  button.addEventListener('click', () => {
    playbackPreference = video.paused;
    syncPlayback();
  });
  video.addEventListener('play', updateControl);
  video.addEventListener('pause', updateControl);
  video.addEventListener('error', () => { button.hidden = true; });
  document.addEventListener('visibilitychange', syncPlayback);
  reducedMotion.addEventListener('change', syncPlayback);
  button.hidden = false;
})();
