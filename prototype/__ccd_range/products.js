import {
  cafeCartLines, cafeProductsById, changeCafeQuantity, formatCafePrice, watchCafeCart,
} from '/ccd-website-deck/prototype/js/ccd-cafe-menu-state.js?v=concept-builder';

const menuDescriptions = {
  cappuccino: 'Espresso, steamed milk and foam',
  'iced-coffee': 'Chilled coffee poured over ice',
  'chocolate-frappe': 'Blended coffee and chocolate',
  'iced-americano': 'Espresso and chilled water over ice',
  americano: 'Espresso with hot water',
  espresso: 'Short shot with golden crema',
  'signature-croissant': 'Buttery and flaky',
  'chocolate-brownies': 'Rich cocoa, crackly top',
};
const products = Object.keys(menuDescriptions).map(id => cafeProductsById.get(id));
const range = document.getElementById('cafe-range');
const grid = range.querySelector('[data-product-grid]');
const count = range.querySelector('[data-cart-count]');
const cartLines = range.querySelector('[data-cart-lines]');
const cartTotal = range.querySelector('[data-cart-total]');
const status = range.querySelector('[data-range-status]');
let pinnedCard;

function create(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function productPhoto(product) {
  if (product.id === 'chocolate-brownies') {
    const photo = create('span', 'range-photo range-brownie-photo');
    photo.setAttribute('aria-hidden', 'true');
    return photo;
  }
  const photo = create('img', 'range-photo');
  photo.src = ['americano', 'espresso', 'signature-croissant'].includes(product.id)
    ? product.image
    : '/ccd-website-deck/prototype/images/range/' + product.id + '.webp';
  photo.alt = '';
  return photo;
}

function setCardOpen(card, open) {
  card.toggleAttribute('data-open', open);
  card.querySelector('.range-product-trigger').setAttribute('aria-expanded', String(open));
  card.querySelector('.range-product-details').inert = !open;
}

function productCard(product) {
  const card = create('article', 'range-product');

  const shape = create('div', 'range-shape');
  shape.setAttribute('aria-hidden', 'true');
  const button = create('button', 'range-product-trigger');
  button.type = 'button';
  button.setAttribute('aria-controls', 'range-details-' + product.id);
  const details = create('div', 'range-product-details');
  details.id = 'range-details-' + product.id;
  const description = create('p', '', menuDescriptions[product.id]);
  const price = create('strong', '', formatCafePrice(product.pricePaise));
  const buy = create('button', 'range-buy', 'Add to cart');
  buy.type = 'button';
  buy.setAttribute('aria-label', 'Add ' + product.name + ' to cart');
  details.append(description, price, buy);
  button.append(productPhoto(product), create('span', 'range-product-name', product.name));
  card.append(shape, button, details);
  setCardOpen(card, false);

  let hovering = false;
  let addedFeedback;
  card.addEventListener('pointerenter', event => {
    hovering = event.pointerType !== 'touch';
    if (hovering) setCardOpen(card, true);
  });
  card.addEventListener('pointerleave', () => {
    hovering = false;
    if (pinnedCard !== card && !card.contains(document.activeElement)) setCardOpen(card, false);
  });
  card.addEventListener('focusout', event => {
    if (!card.contains(event.relatedTarget) && !hovering && pinnedCard !== card) setCardOpen(card, false);
  });
  button.addEventListener('click', () => {
    const previous = pinnedCard;
    pinnedCard = previous === card ? undefined : card;
    if (previous && previous !== card) setCardOpen(previous, false);
    setCardOpen(card, pinnedCard === card);
  });
  card.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (pinnedCard === card) pinnedCard = undefined;
    setCardOpen(card, false);
    button.focus();
  });
  buy.addEventListener('click', () => {
    changeCafeQuantity(product.id, 1);
    status.textContent = product.name + ' added to cart.';
    buy.textContent = 'Added ✓';
    clearTimeout(addedFeedback);
    addedFeedback = setTimeout(() => { buy.textContent = 'Add to cart'; }, 1200);
  });
  return card;
}

function renderCart() {
  const lines = cafeCartLines();
  count.textContent = lines.reduce((sum, line) => sum + line.quantity, 0);
  cartLines.replaceChildren(...lines.map(line => {
    const item = create('li', '', line.product.name + ' × ' + line.quantity);
    const remove = create('button', '', 'Remove');
    remove.type = 'button';
    remove.setAttribute('aria-label', 'Remove one ' + line.product.name);
    remove.addEventListener('click', () => {
      changeCafeQuantity(line.id, -1);
      (cartLines.querySelector('button') || range.querySelector('.range-cart summary')).focus();
    });
    item.append(remove);
    return item;
  }));
  cartTotal.textContent = lines.length
    ? 'Subtotal ' + formatCafePrice(lines.reduce((sum, line) => sum + line.quantity * line.pricePaise, 0))
    : 'Your cart is empty.';
}

grid.append(...products.map(productCard));
document.addEventListener('click', event => {
  if (pinnedCard && !pinnedCard.contains(event.target)) {
    setCardOpen(pinnedCard, false);
    pinnedCard = undefined;
  }
});
watchCafeCart(renderCart);
renderCart();
