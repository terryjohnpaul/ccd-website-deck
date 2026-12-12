import {
  cafeCartLine, cafeConceptOptions, cafeQuantity, changeCafeQuantity, formatCafePrice,
} from "./ccd-cafe-menu-state.js?v=concept-builder";

const copy = {
  "chocolate-frappe": {
    description: "Cold coffee blended with ice and finished with chocolate drizzle. Add another shot for a bolder roast or whipped cream for a softer finish.",
    origin: "Coffee from Bababudangiri, Karnataka, adds a roasted depth that balances the cocoa.",
  },
  cappuccino: {
    description: "Espresso, steamed milk and a thick cap of foam. A dusting of cinnamon adds warmth to the creamy finish.",
    origin: "Coffee from Chikkamagaluru, Karnataka, gives the cappuccino a rounded roast that comes through the milk.",
  },
  "iced-coffee": {
    description: "Chilled coffee served over ice. Add vanilla syrup for a touch of sweetness or an extra shot for a stronger cup.",
    origin: "Coffee from Araku Valley, Andhra Pradesh, brings a mellow roast that stays smooth over ice.",
  },
};

const addonImages = {
  "extra-shot": "extra-espresso.jpg",
  cream: "whipped-cream-cafe.jpg",
  vanilla: "vanilla-syrup.jpg",
  chocolate: "chocolate-drizzle.jpg",
  cinnamon: "cinnamon-dust.jpg",
};

function mountConcept(section) {
  const gallery = section.querySelector("[data-concept-gallery]");
  const slides = [...gallery.querySelectorAll("[data-concept-drink]")];
  const controls = section.querySelector("[data-concept-controls]");
  const dots = [...controls.querySelectorAll("[data-concept-index]")];
  const arrows = [...controls.querySelectorAll("[data-concept-direction]")];
  const order = section.querySelector("[data-concept-order]");
  const addons = order.querySelector("[data-concept-addons]");
  const buy = section.querySelector("[data-concept-buy]");
  const status = section.querySelector("[data-concept-status]");
  const total = section.querySelector("[data-concept-total]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const selections = new Map(slides.map(slide => [slide.dataset.conceptDrink, ["extra-shot"]]));
  let index = -1;

  function selectedLine() {
    const id = slides[index].dataset.conceptDrink;
    return cafeCartLine(id, selections.get(id));
  }

  function renderTotal() {
    total.textContent = formatCafePrice(selectedLine().pricePaise);
  }

  function renderProduct(nextIndex) {
    if (index === nextIndex) return;
    index = nextIndex;
    const productId = slides[index].dataset.conceptDrink;
    const { product: { name, spotlight, pricePaise } } = cafeCartLine(productId);
    const { description, origin } = copy[productId];
    section.querySelector("[data-concept-name]").textContent = name;
    section.querySelector("[data-concept-base]").textContent = `${name} from ${formatCafePrice(pricePaise)}`;
    section.querySelector("[data-concept-description]").textContent = description;
    section.querySelector("[data-concept-origin]").textContent = origin;
    section.querySelector("[data-concept-preparation]").textContent = `${spotlight.preparation} The origin and prices shown are for the prototype.`;
    status.textContent = "";

    dots.forEach((dot, dotIndex) => {
      if (dotIndex === index) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    arrows[0].disabled = index === 0;
    arrows[1].disabled = index === slides.length - 1;
    slides.forEach((slide, slideIndex) => slide.setAttribute("aria-hidden", String(slideIndex !== index)));
    addons.replaceChildren(...cafeConceptOptions(productId).map(option => {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.name = "addon";
      input.value = option.id;
      input.checked = selections.get(productId).includes(option.id);
      const photo = document.createElement("img");
      photo.src = `./images/drink-story/${addonImages[option.id]}`;
      photo.alt = "";
      photo.width = photo.height = 160;
      photo.loading = "lazy";
      const caption = document.createElement("span");
      const price = document.createElement("strong");
      price.textContent = `+${formatCafePrice(option.pricePaise)}`;
      caption.append(option.name, price);
      label.append(input, photo, caption);
      return label;
    }));
    renderTotal();
  }

  function syncScroll() {
    const nextIndex = slides.reduce((nearest, slide, slideIndex) =>
      Math.abs(slide.offsetLeft - gallery.scrollLeft) < Math.abs(slides[nearest].offsetLeft - gallery.scrollLeft)
        ? slideIndex : nearest, 0);
    renderProduct(nextIndex);
  }

  function goTo(nextIndex) {
    const target = slides[Math.min(slides.length - 1, Math.max(0, nextIndex))];
    gallery.scrollTo({ left: target.offsetLeft, behavior: reducedMotion.matches ? "instant" : "smooth" });
  }

  for (const dot of dots) dot.addEventListener("click", () => goTo(Number(dot.dataset.conceptIndex)));
  for (const arrow of arrows) arrow.addEventListener("click", () => goTo(index + Number(arrow.dataset.conceptDirection)));
  gallery.addEventListener("scroll", syncScroll, { passive: true });
  gallery.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    goTo(index + (event.key === "ArrowLeft" ? -1 : 1));
  });

  order.addEventListener("change", () => {
    const id = slides[index].dataset.conceptDrink;
    selections.set(id, [...addons.querySelectorAll("input:checked")].map(input => input.value));
    status.textContent = "";
    renderTotal();
  });
  order.addEventListener("submit", event => {
    event.preventDefault();
    const line = selectedLine();
    changeCafeQuantity(line.id, 1);
    status.textContent = `${line.product.name} added · ${cafeQuantity(line.id)} in your cart`;
  });

  syncScroll();
  controls.hidden = false;
  order.hidden = false;
  buy.hidden = false;
}

const concept = document.querySelector(".concept");
if (concept) mountConcept(concept);
