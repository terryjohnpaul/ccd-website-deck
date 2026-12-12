export function createVideoScrubber(video, onFrame, frameRate = 24) {
  const frameDuration = 1 / frameRate;
  let requestedTime = 0;

  function commit() {
    if (video.readyState < 2 || video.seeking || !Number.isFinite(video.duration)) return;
    const finalFrame = Math.max(0, video.duration - frameDuration);
    const time = Math.min(requestedTime, finalFrame);
    if (Math.abs(video.currentTime - time) >= frameDuration / 2) {
      video.currentTime = time;
    }
  }

  function onFrameReady() {
    onFrame(video.currentTime);
    commit();
  }

  onFrame(video.currentTime);
  video.addEventListener("loadeddata", onFrameReady);
  video.addEventListener("seeked", onFrameReady);

  return {
    seek(seconds) {
      requestedTime = Math.max(0, seconds);
      commit();
    },
    destroy() {
      video.removeEventListener("loadeddata", onFrameReady);
      video.removeEventListener("seeked", onFrameReady);
    }
  };
}
