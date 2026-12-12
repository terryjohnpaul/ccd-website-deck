export function bindPreviewCart(button, productName, status) {
  let quantity = 0;
  button.addEventListener("click", () => {
    quantity += 1;
    button.querySelector("span").textContent = `In cart · ${quantity}`;
    button.setAttribute("aria-label", `Add another ${productName} to cart`);
    status.textContent = `${productName}. ${quantity} in cart.`;
  });
}
