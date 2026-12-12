const section = document.getElementById('subscriptions');

if (section) {
  const money = new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  }).format;
  const dialog = section.querySelector('.ccd-subscription-dialog');
  let reviewButton;
  dialog.addEventListener('close', () => reviewButton?.focus({ preventScroll: true }));

  for (const plan of section.querySelectorAll('.ccd-subscription-plan')) {
    const price = plan.querySelector('[data-subscription-price]');
    const unit = plan.querySelector('[data-subscription-unit]');
    const each = plan.querySelector('[data-subscription-each]');
    const button = plan.querySelector('[data-subscription-review]');

    function update() {
      const choice = plan.elements.drinks;
      const drinks = Number(choice.value);
      const selected = plan.querySelector('input[name="drinks"]:checked');
      const amount = Number(selected.dataset.price);
      price.textContent = money(amount);
      unit.textContent = `About ${money(amount / drinks)} per drink if you use all ${drinks} credits.`;
      if (each) each.textContent = `${drinks / 2} drinks each for two people.`;
      return { drinks, amount };
    }

    plan.addEventListener('change', update);
    button.addEventListener('click', () => {
      reviewButton = button;
      const { drinks, amount } = update();
      dialog.querySelector('[data-review-name]').textContent = plan.querySelector('h3').textContent;
      dialog.querySelector('[data-review-drinks]').textContent =
        each ? `${drinks} drinks per month · ${drinks / 2} each` : `${drinks} drinks per month`;
      dialog.querySelector('[data-review-price]').textContent =
        `${money(amount)} per month${each ? ' for both' : ''}`;
      dialog.showModal();
    });
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href="#subscriptions"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey) return;

    document.querySelector('.header-mobile-toggler.a')?.click();
    if (!window.lenis) return;

    event.preventDefault();
    if (location.hash !== '#subscriptions') history.pushState(null, '', '#subscriptions');
    window.lenis.scrollTo(section, { immediate: matchMedia('(prefers-reduced-motion: reduce)').matches });
  });
}
