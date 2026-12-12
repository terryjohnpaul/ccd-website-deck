import '/ccd-website-deck/prototype/js/ccd-customization-concept.js?v=cafe-cream';

const section = document.querySelector('[data-ccd-order-receipt]');
const name = section.querySelector('[data-concept-name]');
const addons = section.querySelector('[data-concept-addons]');
const total = section.querySelector('[data-concept-total]');
const receipt = document.createElement('aside');
receipt.className = 'option-receipt';
receipt.setAttribute('aria-label', 'Order summary');
const heading = document.createElement('h4');
heading.textContent = 'Your order';
const items = document.createElement('ul');
const line = document.createElement('p');
line.className = 'receipt-total';
receipt.append(heading, items, line, section.querySelector('[data-concept-buy]'),
  section.querySelector('[data-concept-status]'));
section.querySelector('.concept-lead').append(receipt);

function receiptItem(text) {
  const item = document.createElement('li');
  item.textContent = text;
  return item;
}

function updateReceipt() {
  const extras = [...addons.querySelectorAll('label:has(input:checked)')].map(label => {
    const caption = label.querySelector('span');
    return receiptItem(caption.firstChild.textContent + ' ' + caption.querySelector('strong').textContent);
  });
  items.replaceChildren(receiptItem(name.textContent), ...extras);
  line.textContent = 'Total ' + total.textContent;
}

new MutationObserver(updateReceipt).observe(name, { childList: true });
section.addEventListener('change', event => {
  if (addons.contains(event.target)) updateReceipt();
});
updateReceipt();
