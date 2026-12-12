export const cafeProducts = [
  {
    id: "cappuccino", category: "hot", name: "Cappuccino", pricePaise: 26400,
    description: "Espresso with steamed milk and a layer of foam.",
    pitchSourcing: "Coffee beans from Chikkamagaluru, Karnataka",
    spotlight: {
      preparation: "Pull a shot of espresso, pour in steamed milk, then finish with a thick layer of foam.",
      taste: "Roasty espresso, creamy milk and a soft finish.",
      pairing: "Signature Croissant",
    },
    sprite: "cappuccino",
    nutrition: { energyKcal: 130, sugarGrams: 9, chicoryPercent: 0, coffeePercent: 100 },
  },
  {
    id: "americano", category: "hot", name: "Americano", pricePaise: 24900,
    description: "Espresso topped with hot water.",
    pitchSourcing: "Coffee beans from Kodagu, Karnataka",
    image: "./images/cafe-menu/americano.png",
    nutrition: { energyKcal: 8, sugarGrams: 0, chicoryPercent: 0, coffeePercent: 100 },
  },
  {
    id: "espresso", category: "hot", name: "Espresso", pricePaise: 18900,
    description: "A short shot of coffee with a layer of golden crema.",
    pitchSourcing: "Coffee beans from Wayanad, Kerala",
    image: "./images/cafe-menu/espresso.png",
    nutrition: { energyKcal: 6, sugarGrams: 0, chicoryPercent: 0, coffeePercent: 100 },
  },
  {
    id: "iced-coffee", category: "cold", name: "Iced Coffee", pricePaise: 28900,
    description: "Chilled coffee poured over ice.",
    pitchSourcing: "Coffee beans from Araku Valley, Andhra Pradesh",
    spotlight: {
      preparation: "Brew the coffee, chill it, then pour it over ice so it stays cold as you sip.",
      taste: "Smooth and mellow, with a gentle roasted finish.",
      pairing: "Grilled Sandwich",
    },
    sprite: "iced",
    nutrition: { energyKcal: 220, sugarGrams: 24, chicoryPercent: 10, coffeePercent: 90 },
  },
  {
    id: "chocolate-frappe", category: "cold", name: "Chocolate Frappé", pricePaise: 39900,
    description: "Blended cold coffee with a chocolate drizzle.",
    pitchSourcing: "Cocoa from Dakshina Kannada, Karnataka",
    pitchCoffeeOrigin: "Coffee beans from Bababudangiri, Karnataka",
    spotlight: {
      preparation: "Blend cold coffee with ice until smooth, then finish with a swirl of chocolate drizzle.",
      taste: "Creamy coffee with a rich cocoa finish.",
      pairing: "Chocolate Brownies",
    },
    image: "./images/cafe-menu/frappe.png",
    nutrition: { energyKcal: 345, sugarGrams: 37, chicoryPercent: 0, coffeePercent: 100 },
  },
  {
    id: "iced-americano", category: "cold", name: "Iced Americano", pricePaise: 26900,
    description: "Espresso and cold water poured over ice.",
    pitchSourcing: "Coffee beans from the Nilgiris, Tamil Nadu",
    spotlight: {
      preparation: "Pull espresso into chilled water and pour it over ice for a clean, cold black coffee.",
      taste: "Bold roasted coffee with a crisp, clean finish.",
      pairing: "Signature Croissant",
    },
    image: "./images/cafe-menu/iced-americano.png",
    nutrition: { energyKcal: 7, sugarGrams: 0, chicoryPercent: 0, coffeePercent: 100 },
  },
  {
    id: "grilled-sandwich", category: "bites", name: "Grilled Sandwich", pricePaise: 26900,
    description: "Golden, grilled bread with a savoury filling.",
    pitchSourcing: "Wheat from Sehore, Madhya Pradesh",
    sprite: "sandwich",
    nutrition: { energyKcal: 310, sugarGrams: 5 },
  },
  {
    id: "chocolate-brownies", category: "bites", name: "Chocolate Brownies", pricePaise: 25900,
    description: "Rich chocolate brownies with a crackly top.",
    pitchSourcing: "Cocoa from Idukki, Kerala",
    sprite: "brownies",
    nutrition: { energyKcal: 320, sugarGrams: 28 },
  },
  {
    id: "signature-croissant", category: "bites", name: "Signature Croissant", pricePaise: 22900,
    description: "A golden, flaky croissant with a buttery finish.",
    pitchSourcing: "Butter from Anand, Gujarat",
    image: "./images/cafe-menu/croissant.png",
    nutrition: { energyKcal: 242, sugarGrams: 5 },
  },
];

export const cafeProductsById = new Map(cafeProducts.map(product => [product.id, product]));
const modifiers = {
  "extra-shot": { name: "Extra espresso shot", pricePaise: 4500 },
  cream: { name: "Whipped cream", pricePaise: 3000 },
  vanilla: { name: "Vanilla syrup", pricePaise: 2500 },
  chocolate: { name: "Chocolate drizzle", pricePaise: 3000 },
  cinnamon: { name: "Cinnamon dust", pricePaise: 1500 },
};
const allowedOptions = {
  cappuccino: ["extra-shot"],
  "iced-coffee": ["extra-shot", "cream"],
  "chocolate-frappe": ["extra-shot", "cream"],
  "iced-americano": ["extra-shot"],
};

export function cafeOptions(id) {
  return (allowedOptions[id] ?? []).map(key => ({ id: key, ...modifiers[key] }));
}

const conceptDrinks = new Set(["chocolate-frappe", "cappuccino", "iced-coffee"]);
const conceptOptionIds = Object.keys(modifiers);

export function cafeConceptOptions(id) {
  return conceptDrinks.has(id) ? conceptOptionIds.map(key => ({ id: key, ...modifiers[key] })) : [];
}

export function cafeCartLine(id, optionIds = []) {
  const product = cafeProductsById.get(id);
  const keys = [...new Set(optionIds)].sort();
  const allowed = conceptDrinks.has(id) ? conceptOptionIds : (allowedOptions[id] ?? []);
  if (!product || keys.some(key => !allowed.includes(key))) return;
  const options = keys.map(key => modifiers[key]);
  return {
    id: [id, ...keys].join("|"),
    product,
    options,
    pricePaise: product.pricePaise + options.reduce((total, option) => total + option.pricePaise, 0),
  };
}

function lineFromKey(key) {
  const [id, ...options] = key.split("|");
  const line = cafeCartLine(id, options);
  return line?.id === key ? line : undefined;
}

const quantities = new Map();
const cartEvents = new EventTarget();
const storageKey = "ccd-preview-cafe-cart";
const priceFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

try {
  const saved = JSON.parse(sessionStorage.getItem(storageKey) || "{}");
  for (const [id, quantity] of Object.entries(saved ?? {})) {
    if (lineFromKey(id) && Number.isSafeInteger(quantity) && quantity > 0) quantities.set(id, quantity);
  }
} catch {
  // The drawer also works in memory when storage is unavailable.
}

export function formatCafePrice(paise) {
  return priceFormat.format(paise / 100);
}

export function cafeQuantity(id) {
  return quantities.get(id) ?? 0;
}

export function changeCafeQuantity(id, delta) {
  if (!lineFromKey(id) || !Number.isSafeInteger(delta)) return;
  const previous = cafeQuantity(id);
  const quantity = Math.max(0, previous + delta);
  if (quantity === previous || !Number.isSafeInteger(quantity)) return;

  if (quantity > 0) quantities.set(id, quantity);
  else quantities.delete(id);

  try {
    sessionStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(quantities)));
  } catch {
    // The in-memory cart remains available.
  }

  cartEvents.dispatchEvent(new Event("change"));
}

export function watchCafeCart(callback) {
  cartEvents.addEventListener("change", callback);
}

export function cafeCartLines() {
  return [...quantities].map(([id, quantity]) => ({ ...lineFromKey(id), quantity }));
}

export function cafeCartSummary() {
  let count = 0;
  let subtotalPaise = 0;
  for (const { pricePaise, quantity } of cafeCartLines()) {
    count += quantity;
    subtotalPaise += pricePaise * quantity;
  }
  return { count, subtotalPaise };
}
