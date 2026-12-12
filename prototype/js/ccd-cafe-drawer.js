import {
  cafeProducts, cafeProductsById, cafeOptions, cafeCartLine, cafeCartLines, cafeQuantity, changeCafeQuantity, formatCafePrice, cafeCartSummary, watchCafeCart,
} from "./ccd-cafe-menu-state.js?v=concept-builder";

const drawer = document.querySelector("#ccd-cafe-drawer");
if (typeof drawer?.showModal === "function") {
  setupCafeDrawer(drawer);
}

function setupCafeDrawer(drawer) {
  const heading = drawer.querySelector("h2");
  const categories = drawer.querySelector(".ccd-cafe-drawer-categories");
  const filters = [...categories.querySelectorAll("[data-cafe-filter]")];
  const content = drawer.querySelector(".ccd-cafe-drawer-content");
  const list = content.querySelector("ul");
  const custom = content.querySelector("[data-cafe-custom]");
  const optionList = custom.querySelector("[data-cafe-options]");
  const customTotal = custom.querySelector("[data-cafe-custom-total]");
  const footer = drawer.querySelector(".ccd-cafe-drawer-footer");
  let customProduct;
  const empty = content.querySelector(".ccd-cafe-drawer-empty");
  const template = drawer.querySelector("[data-cafe-item-template]");
  const cartCount = drawer.querySelector("[data-cafe-cart-count]");
  const subtotal = drawer.querySelector("[data-cafe-cart-subtotal]");
  const cartView = drawer.querySelector("[data-cafe-cart-view]");
  const status = drawer.querySelector(".ccd-cafe-drawer-status");

  let category = "all";
  let showCart = false;
  let opener;
  let pageScroll;

  function createRow(product, key = product.id, pricePaise = product.pricePaise, options = []) {
    const label = [product.name, ...options.map(option => option.name)].join(", ");
    const element = template.content.firstElementChild.cloneNode(true);
    const add = element.querySelector("[data-cafe-add]");
    const controls = element.querySelector(".ccd-cafe-drawer-quantity");
    const quantity = controls.querySelector("[data-cafe-quantity]");
    const increase = controls.querySelector("[data-cafe-increase]");
    const decrease = controls.querySelector("[data-cafe-remove]");
    const lineTotal = element.querySelector(".ccd-cafe-drawer-line-total");
    element.querySelector("h3").textContent = product.name;
    element.querySelector(".ccd-cafe-drawer-description").textContent = options.length ? options.map(option => option.name).join(" · ") : product.description;
    element.querySelector("[data-cafe-origin]").textContent = product.pitchSourcing;
    const photo = element.querySelector(".ccd-cafe-drawer-photo");
    if (product.sprite) {
      photo.dataset.sprite = product.sprite;
    } else if (product.image) {
      const image = photo.querySelector("img");
      image.src = product.image;
      image.hidden = false;
    }
    element.querySelector("summary").setAttribute("aria-label", `Nutrition and ingredients for ${product.name}`);
    for (const value of element.querySelectorAll("[data-cafe-nutrition]")) {
      const amount = product.nutrition?.[value.dataset.cafeNutrition];
      if (Number.isFinite(amount)) value.textContent = amount;
    }
    element.querySelector(".ccd-cafe-drawer-price").textContent = formatCafePrice(pricePaise);
    add.setAttribute("aria-label", `Add ${label} to cart`);
    controls.setAttribute("aria-label", `${label} quantity`);
    increase.setAttribute("aria-label", `Add one ${label}`);
    decrease.setAttribute("aria-label", `Remove one ${label}`);
    add.addEventListener("click", () => {
      updateQuantity(label, key, 1);
      increase.focus();
    });
    increase.addEventListener("click", () => updateQuantity(label, key, 1));
    decrease.addEventListener("click", () => {
      updateQuantity(label, key, -1);
      if (cafeQuantity(key)) return;
      if (!showCart) add.focus();
      else (rows.find(row => !row.element.hidden)?.decrease ?? heading).focus();
    });
    list.append(element);
    return { product, key, pricePaise, element, add, controls, quantity, decrease, lineTotal };
  }
  const rows = cafeProducts.map(product => createRow(product));

  function updateQuantity(label, key, delta) {
    changeCafeQuantity(key, delta);
    const quantity = cafeQuantity(key);
    status.textContent = quantity
      ? `${label}. ${quantity} in cart.`
      : `${label} removed from cart.`;
  }

  function render() {
    for (const line of cafeCartLines()) {
      if (line.options.length && !rows.some(row => row.key === line.id)) {
        rows.push(createRow(line.product, line.id, line.pricePaise, line.options));
      }
    }
    for (const row of rows) {
      const { product } = row;
      const count = cafeQuantity(row.key);
      row.element.hidden = showCart ? count === 0 : row.key !== product.id || (category !== "all" && category !== product.category);
      row.controls.hidden = count === 0;
      row.add.hidden = count > 0;
      row.quantity.textContent = count;
      row.lineTotal.hidden = !showCart || count < 2;
      row.lineTotal.textContent = `Line total ${formatCafePrice(count * row.pricePaise)}`;
    }

    const { count, subtotalPaise } = cafeCartSummary();
    cartCount.textContent = `${count} ${count === 1 ? "item" : "items"}`;
    subtotal.textContent = formatCafePrice(subtotalPaise);
    empty.hidden = !showCart || count > 0;
    cartView.textContent = showCart ? "Back to menu" : "View cart";
    cartView.disabled = !showCart && count === 0;
    list.setAttribute("aria-label", showCart ? "Items in your cart" : "Menu items");
    for (const filter of filters) {
      filter.setAttribute("aria-pressed", String(filter.dataset.cafeFilter === category));
    }
  }

  function setView(cart) {
    customProduct = undefined;
    custom.hidden = true;
    list.hidden = false;
    footer.hidden = false;
    showCart = cart;
    categories.hidden = cart;
    heading.textContent = cart ? "Your cart" : "The Café Menu";
    content.scrollTop = 0;
    render();
  }

  for (const filter of filters) {
    filter.addEventListener("click", () => {
      category = filter.dataset.cafeFilter;
      content.scrollTop = 0;
      render();
    });
  }

  cartView.addEventListener("click", () => {
    setView(!showCart);
    heading.focus({ preventScroll: true });
  });
  drawer.querySelector("[data-cafe-close]").addEventListener("click", () => drawer.close());
  drawer.addEventListener("click", event => {
    if (event.target !== drawer) return;
    const box = drawer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) drawer.close();
  });

  function openFrom(element) {
    opener = element;
    const main = element.closest("main");
    pageScroll = main && { main, top: main.scrollTop, left: main.scrollLeft };
    status.textContent = "";
    drawer.showModal();
    pageScroll?.main.classList.add("ccd-cafe-drawer-lock");
    document.documentElement.classList.add("ccd-cafe-drawer-lock");
    heading.focus({ preventScroll: true });
  }

  function selectedLine() {
    const options = [...optionList.querySelectorAll("input:checked")].map(input => input.value);
    return cafeCartLine(customProduct.id, options);
  }

  for (const link of document.querySelectorAll("[data-cafe-drawer-open]")) {
    link.setAttribute("aria-haspopup", "dialog");
    link.setAttribute("aria-controls", drawer.id);
  }
  // The looping menu also renders copies of its cards.
  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || drawer.open) return;
    const link = event.target.closest?.("[data-cafe-drawer-open]");
    if (!link) return;
    event.preventDefault();
    category = link.dataset.cafeDrawerOpen;
    setView(false);
    openFrom(link);
  });

  for (const button of document.querySelectorAll("[data-cafe-customize]")) {
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-controls", drawer.id);
    button.addEventListener("click", () => {
      if (drawer.open) return;
      const product = cafeProductsById.get(button.dataset.cafeCustomize);
      const options = cafeOptions(product?.id);
      if (!product || !options.length) return;
      setView(false);
      customProduct = product;
      category = product.category;
      heading.textContent = `Customize ${product.name}`;
      optionList.replaceChildren(...options.map(option => {
        const label = document.createElement("label");
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.value = option.id;
        label.append(checkbox, `${option.name} (+${formatCafePrice(option.pricePaise)})`);
        return label;
      }));
      categories.hidden = true;
      list.hidden = true;
      footer.hidden = true;
      custom.hidden = false;
      customTotal.textContent = formatCafePrice(product.pricePaise);
      openFrom(button);
    });
  }

  custom.addEventListener("change", () => {
    customTotal.textContent = formatCafePrice(selectedLine().pricePaise);
  });
  custom.addEventListener("submit", event => {
    event.preventDefault();
    if (!customProduct) return;
    const line = selectedLine();
    const label = [line.product.name, ...line.options.map(option => option.name)].join(", ");
    changeCafeQuantity(line.id, 1);
    setView(true);
    status.textContent = `${label} added to your cart.`;
    heading.focus({ preventScroll: true });
  });

  drawer.addEventListener("close", () => {
    document.documentElement.classList.remove("ccd-cafe-drawer-lock");
    if (pageScroll) {
      const { main, top, left } = pageScroll;
      main.classList.remove("ccd-cafe-drawer-lock");
      main.scrollTo({ top, left, behavior: "instant" });
      pageScroll = undefined;
    }
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    opener = undefined;
  });

  watchCafeCart(render);
  render();
}
