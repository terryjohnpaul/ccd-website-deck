import { bindPreviewCart } from "./ccd-preview-cart.js";
import { mountCafeEvents } from "./ccd-events.js";

const sectionRoot = document.querySelector("#ccd-figma-sections");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
mountCafeEvents(sectionRoot.querySelector(".events"));

const entrances = {
  rise: { opacity: 0.25, transform: "translateY(30px)" },
  slide: { opacity: 0.35, transform: "translateX(26px)" },
  zoom: { opacity: 0.35, transform: "scale(.94)" },
  tilt: { opacity: 0.35, transform: "translateY(18px) rotate(1.8deg)" },
  left: { opacity: 0.35, transform: "translateX(-26px)" },
  lift: { opacity: 0.2, transform: "translateY(34px) scale(.97)" },
  wipe: { clipPath: "inset(0 0 100% 0)", transform: "scale(1.035)" },
  sweep: { clipPath: "inset(0 100% 0 0)" },
  stamp: { opacity: 0.2, transform: "scale(1.14) rotate(-6deg)" },
  "footer-rise": { transform: "translateY(105%)" },
};

const motionGroups = [
  [".section-heading, .collection-heading", ["rise"]],
  [".product-rail > article", ["rise", "slide", "zoom", "tilt", "left"]],
  [".retail-panel img", ["zoom"]],
  [".workplace-photo img", ["wipe"]],
  [".workplace-copy > *", ["rise", "lift", "slide", "rise", "zoom"]],
  [".menu-card", ["rise", "slide", "zoom"]],
  [".events-aside", ["rise"]],
  [".collection-rail > article", ["zoom", "rise", "slide", "tilt", "left"]],
  [".manifesto-tile", ["rise", "wipe", "left", "sweep", "zoom", "lift"]],
  [".testimonial-track > *", ["left", "zoom", "rise", "tilt"]],
  [".origin-title, .film-photo, .origin-logo, .origin-copy",
    ["sweep", "wipe", "stamp", "rise"]],
  [".definition", ["left", "slide"]],
  [".footer-links", ["rise"]],
  [".footer-art img", ["footer-rise"]],
];

if ("IntersectionObserver" in window && "animate" in Element.prototype) {
  const observed = new Map();

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !observed.has(target)) continue;
      const { entrance, delay } = observed.get(target);
      if (!reducedMotion.matches) {
        const animation = target.animate([entrances[entrance], {
          opacity: 1,
          transform: "none",
          clipPath: "inset(0)",
        }], {
          duration: entrance === "wipe" || entrance === "sweep" ? 940 : 750,
          easing: "cubic-bezier(.22, 1, .36, 1)",
          delay,
          fill: "backwards",
        });
        const updateMotion = () => { if (reducedMotion.matches) animation.cancel(); };
        reducedMotion.addEventListener("change", updateMotion);
        animation.finished.catch(() => {}).finally(() => {
          reducedMotion.removeEventListener("change", updateMotion);
        });
      }
      observer.unobserve(target);
      observed.delete(target);
    }
  }, { threshold: 0.1 });

  for (const [selector, styles] of motionGroups) {
    sectionRoot.querySelectorAll(selector).forEach((target, index) => {
      observed.set(target, {
        entrance: styles[index % styles.length],
        delay: index % 5 * 65,
      });
      observer.observe(target);
    });
  }
}

const tabs = [...sectionRoot.querySelectorAll(".tab")];
tabs.forEach((tab) => tab.addEventListener("click", () => {
  const category = tab.dataset.category;
  tabs.forEach((item) => {
    const selected = item === tab;
    item.classList.toggle("is-active", selected);
    item.setAttribute("aria-pressed", String(selected));
  });
  sectionRoot.querySelectorAll(".product-card").forEach((card) => {
    card.hidden = category !== "all" && card.dataset.kind !== category;
  });
  roasteryRail.scrollLeft = 0;
  updateRoasteryProgress();
}));

sectionRoot.querySelectorAll("[data-scroll]").forEach((button) => button.addEventListener("click", () => {
  const rail = sectionRoot.querySelector(`[data-rail="${button.dataset.target}"]`);
  if (!rail) return;
  const card = rail.querySelector(":scope > :not([hidden])");
  const gap = Number.parseFloat(getComputedStyle(rail).columnGap) || 0;
  const step = card ? card.offsetWidth + gap : rail.clientWidth;
  rail.scrollBy({ left: Number(button.dataset.scroll) * step, behavior: reducedMotion.matches ? "auto" : "smooth" });
}));

const testimonialTrack = sectionRoot.querySelector(".testimonial-track");
const previousQuote = sectionRoot.querySelector('[data-testimonial="-1"]');
const nextQuote = sectionRoot.querySelector('[data-testimonial="1"]');
const testimonialStops = [...testimonialTrack.children]
  .filter((card) => !card.matches(".heard-card"));

function testimonialOffset(card) {
  const start = card.offsetLeft - testimonialStops[0].offsetLeft;
  return Math.min(start, testimonialTrack.scrollWidth - testimonialTrack.clientWidth);
}

function updateQuoteControls() {
  const position = testimonialTrack.scrollLeft;
  previousQuote.disabled = position < 2;
  nextQuote.disabled = position >= testimonialOffset(testimonialStops.at(-1)) - 2;
  testimonialTrack.closest(".testimonials").classList.toggle(
    "is-browsing-quotes",
    position >= testimonialOffset(testimonialStops[1]) / 2,
  );
}
testimonialTrack.addEventListener("scroll", updateQuoteControls, { passive: true });
window.addEventListener("resize", updateQuoteControls);
updateQuoteControls();

const roasteryRail = sectionRoot.querySelector('[data-rail="roastery"]');
function updateRoasteryProgress() {
  const distance = roasteryRail.scrollWidth - roasteryRail.clientWidth;
  const progress = distance > 0 ? Math.min(1, Math.max(0, roasteryRail.scrollLeft / distance)) : 1;
  roasteryRail.closest(".roastery").style.setProperty("--rail-progress", `${39 + 61 * progress}%`);
}
roasteryRail.addEventListener("scroll", updateRoasteryProgress, { passive: true });
window.addEventListener("resize", updateRoasteryProgress);
sectionRoot.querySelectorAll("[data-testimonial]").forEach((button) => button.addEventListener("click", () => {
  const position = testimonialTrack.scrollLeft;
  const offsets = testimonialStops.map(testimonialOffset);
  const target = button.dataset.testimonial === "1"
    ? offsets.find((offset) => offset > position + 2)
    : offsets.findLast((offset) => offset < position - 2);
  if (target === undefined) return;
  testimonialTrack.scrollTo({ left: target, behavior: reducedMotion.matches ? "instant" : "smooth" });
}));

const cartStatus = sectionRoot.querySelector("[data-roastery-status]");
for (const button of sectionRoot.querySelectorAll(".product-buy .button")) {
  const name = button.closest(".product-card").querySelector("h3").textContent;
  button.setAttribute("aria-label", `Add ${name} to cart`);
  button.replaceChildren(Object.assign(document.createElement("span"), { textContent: button.textContent }));
  bindPreviewCart(button, name, cartStatus);
  button.addEventListener("click", () => button.classList.add("is-added"), { once: true });
}
