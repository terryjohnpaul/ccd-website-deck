import { p as Piece, s as store } from "./hoisted.CXFjgb15.js";
import { g as gsap } from "./index.D0QGAbJ1.js";
import { createVideoScrubber } from "../js/ccd-video-scrubber.js";

class CafeHero extends Piece {
  ready() {
    const video = this.$(".ccd-cafe-video");
    this.motion = gsap.matchMedia();

    this.motion.add("(prefers-reduced-motion: no-preference)", () => {
      const playhead = { time: 0 };
      const menu = this.$(".ccd-counter-menu");
      const reveals = [...this.querySelectorAll("[data-cafe-reveal]")];
      const renderMenu = () => {
        for (const item of reveals) {
          const elapsed = video.currentTime - Number(item.dataset.cafeReveal);
          const fadeDuration = Number(item.dataset.cafeFade ?? .55);
          const progress = Math.max(0, Math.min(1, elapsed / fadeDuration));
          const opacity = progress * progress * (3 - 2 * progress);
          item.style.opacity = opacity;
          item.style.visibility = opacity > 0 ? "visible" : "hidden";
          item.style.transform = `translateY(${(1 - opacity) * 7}px)`;
          if (item instanceof HTMLAnchorElement) item.inert = opacity < .8;
        }
        menu.style.setProperty("--counter-scrim", reveals[0].style.opacity);
      };

      const scrubber = createVideoScrubber(video, renderMenu);
      const seek = () => scrubber.seek(playhead.time);

      const timeline = gsap.timeline({ defaults: { ease: "none" } });
      timeline
        .to(this.$(".content"), { yPercent: -6, autoAlpha: 0, duration: .095, ease: "sine.inOut" }, .085)
        .to(this.$(".ccd-cafe-title-screen"), {
          "--ccd-reveal-edge": "-18%",
          duration: .12,
          ease: "sine.inOut"
        }, .105)
        .to(playhead, { time: 3.92, duration: .255, onUpdate: seek }, .235)
        // Leave room on the scroll track to read each label before the next item enters.
        .to(playhead, { time: 4.72, duration: .105, ease: "sine.inOut", onUpdate: seek }, .60)
        .to(playhead, { time: 8, duration: .12, ease: "sine.inOut", onUpdate: seek }, .815)
        .to(playhead, { time: 8, duration: .065 }, .935);

      const trigger = store.scrollTrigger.create({
        trigger: this,
        start: "top top",
        end: "bottom bottom",
        animation: timeline,
        scrub: .38
      });

      return () => {
        scrubber.destroy();
        trigger.kill();
        for (const item of reveals) {
          item.style.removeProperty("opacity");
          item.style.removeProperty("visibility");
          item.style.removeProperty("transform");
          item.inert = false;
        }
        menu.style.removeProperty("--counter-scrim");
        if (video.readyState >= 1) video.currentTime = 0;
      };
    });
  }

  unmount() {
    this.motion?.revert();
  }
}

customElements.define("c-hero", CafeHero);
