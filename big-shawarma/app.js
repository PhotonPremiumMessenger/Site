/* -------------------------------------------------------------------------- */
/* Big Shawarma storefront: menu, cart, checkout and motion systems           */
/* -------------------------------------------------------------------------- */

const MENU_ITEMS = [
  {
    id: "veg",
    name: "Шаурма Овощная",
    price: 250,
    category: "shawarma",
    visual: "vegetable",
  },
  {
    id: "classic",
    name: "Шаурма Классическая",
    price: 400,
    category: "shawarma",
    visual: "classic",
  },
  {
    id: "cheese",
    name: "Шаурма Сырная",
    price: 400,
    category: "shawarma",
    visual: "cheese",
  },
  {
    id: "armenian",
    name: "Шаурма Армянская",
    price: 400,
    category: "shawarma",
    visual: "armenian",
  },
  {
    id: "pork-400",
    name: "Шаурма Свинина (400 гр.)",
    price: 400,
    category: "shawarma",
    visual: "pork",
  },
  {
    id: "mega",
    name: "Шаурма МЕГА",
    price: 800,
    category: "shawarma",
    visual: "mega",
    badge: "Хит · большая порция",
  },
  {
    id: "pork-800",
    name: "Шаурма Свинина (800 гр.)",
    price: 800,
    category: "shawarma",
    visual: "pork-large",
  },
  {
    id: "tandoor-chicken",
    name: "Курица в тандыре",
    price: 1200,
    category: "grill",
    visual: "tandoor",
  },
  {
    id: "fish-shashlik",
    name: "Шашлык из рыбы",
    price: 800,
    category: "grill",
    visual: "fish",
  },
  {
    id: "mushroom-shashlik",
    name: "Шашлык из шампиньонов",
    price: 500,
    category: "grill",
    visual: "mushroom",
  },
  {
    id: "baked-potato",
    name: "Печёная картошка на мангале",
    price: 350,
    category: "grill",
    visual: "potato",
  },
  {
    id: "khachapuri",
    name: "Хачапури",
    price: 200,
    category: "bakery",
    visual: "khachapuri",
  },
  {
    id: "samsa",
    name: "Самса",
    price: 150,
    category: "bakery",
    visual: "samsa",
  },
  {
    id: "coffee-large",
    name: "Кофе (большой)",
    price: 100,
    category: "drink",
    visual: "coffee-large",
  },
  {
    id: "coffee-standard",
    name: "Кофе (стандарт)",
    price: 70,
    category: "drink",
    visual: "coffee-standard",
  },
  {
    id: "tea",
    name: "Чай с собой",
    price: 50,
    category: "drink",
    visual: "tea",
  },
];

const CATEGORY_NAMES = {
  shawarma: "Шаурма",
  grill: "Шашлык и гриль",
  bakery: "Выпечка",
  drink: "Напитки",
};

const CATEGORY_ORDER = ["all", "shawarma", "grill", "bakery", "drink"];

const CATEGORY_PICK_ORDER = ["shawarma", "grill", "bakery", "drink"];

const PRODUCT_IMAGES = {
  vegetable: "../images/anis-mexican.jpg",
  classic: "../images/anis-standard.jpg",
  cheese: "../images/anis-cheese.jpg",
  armenian: "../images/anis-village.jpg",
  pork: "../images/anis-hero.jpg",
  mega: "../images/big-shawarma-hero.jpg",
  "pork-large": "../images/anis-plate.jpg",
  tandoor: "../images/anis-plate.jpg",
  fish: "../images/anis-standard.jpg",
  mushroom: "../images/anis-fries.jpg",
  potato: "../images/anis-fries.jpg",
  khachapuri: "../images/anis-cheese.jpg",
  samsa: "../images/anis-village.jpg",
  "coffee-large": "../images/anis-drinks.jpg",
  "coffee-standard": "../images/anis-drinks.jpg",
  tea: "../images/anis-drinks.jpg",
};

const PICKUP_ADDRESS = "Благовещенск, ул. 50 лет Октября, 226в";
const WHATSAPP_NUMBER = "79146189083";
const DELIVERY_START_MINUTES = 9 * 60;
const DELIVERY_END_MINUTES = 21 * 60 + 30;
const DELIVERY_TIME_ZONE = "Asia/Vladivostok";
const CART_STORAGE_KEY = "big-shawarma-cart-v2";
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)");
const FINE_POINTER = window.matchMedia("(hover: hover) and (pointer: fine)");

const state = {
  cart: loadCart(),
  category: "all",
  query: "",
  sort: "default",
  mode: "delivery",
  activeModal: null,
  returnFocusTo: null,
  revealObserver: null,
  countObserver: null,
  toastTimer: null,
  scrollFrame: 0,
  pointerFrame: 0,
  lastPointerTarget: null,
  deliveryTimer: 0,
  introPlayed: false,
};

/* -------------------------------------------------------------------------- */
/* Small shared helpers                                                       */
/* -------------------------------------------------------------------------- */
function loadCart() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || "{}");

    if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
      return {};
    }

    return Object.fromEntries(
      Object.entries(saved)
        .filter(([id, quantity]) => {
          return (
            MENU_ITEMS.some((item) => item.id === id) &&
            Number.isInteger(quantity) &&
            quantity > 0
          );
        })
        .map(([id, quantity]) => [id, Math.min(quantity, 99)]),
    );
  } catch (error) {
    return {};
  }
}

function saveCartToStorage() {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
  } catch (error) {
    /* The order still works when browser storage is disabled. */
  }
}

function formatPrice(amount) {
  return new Intl.NumberFormat("ru-RU").format(amount) + " ₽";
}

function formatCount(amount) {
  return new Intl.NumberFormat("ru-RU").format(amount);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function findProduct(productId) {
  return MENU_ITEMS.find((item) => item.id === productId) || null;
}

function quantityInCart() {
  return Object.values(state.cart).reduce((total, quantity) => total + quantity, 0);
}

function subtotalInCart() {
  return Object.entries(state.cart).reduce((total, [productId, quantity]) => {
    const item = findProduct(productId);

    return total + (item ? item.price * quantity : 0);
  }, 0);
}

function iconMarkup(iconName) {
  return `
    <svg class="icon" aria-hidden="true">
      <use href="#i-${escapeHtml(iconName)}"></use>
    </svg>`;
}

function pluralizePositions(value) {
  const lastTwoDigits = value % 100;
  const lastDigit = value % 10;

  if (lastDigit === 1 && lastTwoDigits !== 11) {
    return "позиция";
  }

  if ([2, 3, 4].includes(lastDigit) && ![12, 13, 14].includes(lastTwoDigits)) {
    return "позиции";
  }

  return "позиций";
}

function isHidden(element) {
  return Boolean(element?.closest(".hidden"));
}

function getActiveCategoryName() {
  if (state.category === "all") {
    return "Всё меню";
  }

  return CATEGORY_NAMES[state.category] || "Меню";
}

/* -------------------------------------------------------------------------- */
/* Menu render and user-driven filtering                                      */
/* -------------------------------------------------------------------------- */
function getVisibleProducts() {
  const normalizedQuery = state.query.trim().toLocaleLowerCase("ru");

  const matchingProducts = MENU_ITEMS.filter((item) => {
    return state.category === "all" || item.category === state.category;
  }).filter((item) => {
    if (!normalizedQuery) {
      return true;
    }

    const searchText = [item.name, CATEGORY_NAMES[item.category]]
      .join(" ")
      .toLocaleLowerCase("ru");

    return searchText.includes(normalizedQuery);
  });

  return sortProducts(matchingProducts);
}

function sortProducts(products) {
  const sortedProducts = [...products];

  if (state.sort === "price-asc") {
    sortedProducts.sort((left, right) => left.price - right.price);
  }

  if (state.sort === "price-desc") {
    sortedProducts.sort((left, right) => right.price - left.price);
  }

  if (state.sort === "name") {
    sortedProducts.sort((left, right) => {
      return left.name.localeCompare(right.name, "ru");
    });
  }

  return sortedProducts;
}

function renderMenu() {
  const productGrid = document.querySelector("#productGrid");
  const resultLabel = document.querySelector("#menuResults");

  if (!productGrid || !resultLabel) {
    return;
  }

  const products = getVisibleProducts();
  const hasFilters = state.category !== "all" || Boolean(state.query.trim());

  resultLabel.textContent = products.length
    ? `${products.length} ${pluralizePositions(products.length)} · ${getActiveCategoryName()}`
    : "По этому запросу ничего не найдено";

  toggleClearFilters(hasFilters);
  updateSearchClearButton();

  if (!products.length) {
    productGrid.innerHTML = renderEmptyMenuState();
    return;
  }

  productGrid.innerHTML = products
    .map((item, index) => renderProductCard(item, index))
    .join("");

  decorateProductCards();
  observeReveals();
}

function renderEmptyMenuState() {
  return `
    <div class="menu-empty">
      <span class="menu-empty-mark">?</span>
      <strong>Такого блюда пока не нашли</strong>
      <span>Измени запрос или сбрось выбранные фильтры.</span>
      <button type="button" class="button button-fire" data-clear-filters>
        Показать всё меню
      </button>
    </div>`;
}

function renderProductCard(item, index) {
  const productQuantity = state.cart[item.id] || 0;
  const badge = item.badge
    ? `<span class="product-badge">${escapeHtml(item.badge)}</span>`
    : "";
  const statusLabel = productQuantity ? `В заказе · ${productQuantity}` : "В заказ";
  const imageSource = PRODUCT_IMAGES[item.visual] || "../images/anis-hero.jpg";

  return `
    <article
      class="product-card reveal"
      data-product="${escapeHtml(item.id)}"
      style="--card-order:${index}"
    >
      <div class="product-picture">
        <img
          src="${escapeHtml(imageSource)}"
          alt=""
          loading="lazy"
          decoding="async"
        >
        <span class="product-category-tag">
          ${escapeHtml(CATEGORY_NAMES[item.category])}
        </span>
        ${badge}
        <span class="product-image-shimmer" aria-hidden="true"></span>
      </div>
      <div class="product-copy">
        <h3>${escapeHtml(item.name)}</h3>
        <div class="product-bottom">
          <strong class="product-price">${formatPrice(item.price)}</strong>
          <button
            class="add-button${productQuantity ? " has-quantity" : ""}"
            type="button"
            data-add-item="${escapeHtml(item.id)}"
            aria-label="Добавить ${escapeHtml(item.name)} в заказ"
          >
            ${iconMarkup("plus")}
            <span>${statusLabel}</span>
          </button>
        </div>
      </div>
      <span class="product-card-sheen" aria-hidden="true"></span>
    </article>`;
}

function decorateProductCards() {
  const cards = document.querySelectorAll(".product-card");

  cards.forEach((card, index) => {
    card.style.setProperty("--card-order", String(index));
  });
}

function setCategory(category) {
  if (!CATEGORY_ORDER.includes(category)) {
    return;
  }

  state.category = category;

  document.querySelectorAll("[data-category]").forEach((button) => {
    const isSelected = button.dataset.category === category;

    button.classList.toggle("is-active", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });

  renderMenu();
}

function updateCategoryCounts() {
  const counts = {
    all: MENU_ITEMS.length,
    shawarma: 0,
    grill: 0,
    bakery: 0,
    drink: 0,
  };

  MENU_ITEMS.forEach((item) => {
    counts[item.category] += 1;
  });

  Object.entries(counts).forEach(([category, count]) => {
    const countNode = document.querySelector(`[data-category-count="${category}"]`);

    if (countNode) {
      countNode.textContent = String(count);
    }
  });
}

function toggleClearFilters(hasFilters) {
  const clearButton = document.querySelector("#clearFilters");

  if (clearButton) {
    clearButton.classList.toggle("hidden", !hasFilters);
  }
}

function updateSearchClearButton() {
  const clearButton = document.querySelector("#searchClear");

  if (clearButton) {
    clearButton.classList.toggle("hidden", !state.query);
  }
}

function clearAllFilters() {
  state.category = "all";
  state.query = "";
  state.sort = "default";

  const input = document.querySelector("#menuSearch");
  const sort = document.querySelector("#menuSort");

  if (input) {
    input.value = "";
  }

  if (sort) {
    sort.value = "default";
  }

  const defaultCategory = document.querySelector('[data-category="all"]');

  document.querySelectorAll("[data-category]").forEach((button) => {
    const isDefault = button === defaultCategory;

    button.classList.toggle("is-active", isDefault);
    button.setAttribute("aria-pressed", String(isDefault));
  });

  renderMenu();
}

function bindMenuControls() {
  document.querySelectorAll("[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
      setCategory(button.dataset.category);
    });
  });

  const searchInput = document.querySelector("#menuSearch");

  searchInput?.addEventListener("input", () => {
    state.query = searchInput.value;
    renderMenu();
  });

  searchInput?.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !searchInput.value) {
      return;
    }

    searchInput.value = "";
    state.query = "";
    renderMenu();
  });

  document.querySelector("#searchClear")?.addEventListener("click", () => {
    if (!searchInput) {
      return;
    }

    searchInput.value = "";
    state.query = "";
    renderMenu();
    searchInput.focus();
  });

  document.querySelector("#clearFilters")?.addEventListener("click", clearAllFilters);
  document.querySelector("#menuSort")?.addEventListener("change", (event) => {
    state.sort = event.currentTarget.value;
    renderMenu();
  });
}

/* -------------------------------------------------------------------------- */
/* Cart data and card-level quantity feedback                                 */
/* -------------------------------------------------------------------------- */
function saveCart() {
  saveCartToStorage();
  renderCart();
  renderMenu();
  updateCartBadges(true);
}

function addToCart(productId, button = null) {
  const product = findProduct(productId);

  if (!product) {
    return;
  }

  state.cart[productId] = Math.min((state.cart[productId] || 0) + 1, 99);
  saveCart();
  showToast(`${product.name} добавлена в заказ`);

  if (button) {
    button.classList.add("is-added");
    window.setTimeout(() => {
      if (button.isConnected) {
        button.classList.remove("is-added");
      }
    }, 550);
  }
}

function changeQuantity(productId, difference) {
  if (!findProduct(productId)) {
    return;
  }

  const nextQuantity = (state.cart[productId] || 0) + difference;

  if (nextQuantity <= 0) {
    delete state.cart[productId];
  } else {
    state.cart[productId] = Math.min(nextQuantity, 99);
  }

  saveCart();
}

function removeFromCart(productId) {
  if (!Object.hasOwn(state.cart, productId)) {
    return;
  }

  delete state.cart[productId];
  saveCart();
  showToast("Позиция удалена из заказа");
}

function updateCartBadges(animate = false) {
  const totalQuantity = quantityInCart();
  const totalPrice = subtotalInCart();

  document.querySelectorAll("[data-cart-count]").forEach((node) => {
    node.textContent = formatCount(totalQuantity);

    if (animate) {
      node.classList.remove("is-bumping");
      void node.offsetWidth;
      node.classList.add("is-bumping");
    }
  });

  document.querySelectorAll("[data-cart-total]").forEach((node) => {
    node.textContent = formatPrice(totalPrice);
  });
}

/* -------------------------------------------------------------------------- */
/* Cart renderer, quick add-ons and checkout summary                          */
/* -------------------------------------------------------------------------- */
function renderCart() {
  const cartContent = document.querySelector("#cartContent");
  const checkoutArea = document.querySelector("#checkoutArea");

  if (!cartContent || !checkoutArea) {
    return;
  }

  const cartEntries = getValidCartEntries();

  updateCartBadges();
  checkoutArea.classList.toggle("hidden", cartEntries.length === 0);

  if (!cartEntries.length) {
    cartContent.innerHTML = renderEmptyCart();
    return;
  }

  cartContent.innerHTML = `
    <div class="cart-items">
      ${cartEntries.map(renderCartLine).join("")}
    </div>
    ${renderCartSuggestions()}
    <div class="cart-total">
      <span>Итого за блюда</span>
      <strong>${formatPrice(subtotalInCart())}</strong>
    </div>
    <p class="cart-hours-note">
      <svg class="icon"><use href="#i-clock"/></svg>
      Доставка · ежедневно 09:00–21:30
    </p>`;
}

function getValidCartEntries() {
  return Object.entries(state.cart).filter(([productId, quantity]) => {
    return Boolean(findProduct(productId)) && quantity > 0;
  });
}

function renderEmptyCart() {
  return `
    <div class="cart-empty">
      <span class="cart-empty-emblem">${iconMarkup("bag")}</span>
      <strong>Корзина пока пуста</strong>
      <span>Добавь любимые позиции из меню — соберём заказ.</span>
      <a href="#menu" data-close-cart>Перейти к меню ${iconMarkup("arrow")}</a>
    </div>`;
}

function renderCartLine([productId, quantity]) {
  const product = findProduct(productId);

  if (!product) {
    return "";
  }

  return `
    <article class="cart-line" data-cart-line="${escapeHtml(productId)}">
      <div class="cart-line-main">
        <strong class="cart-line-title">${escapeHtml(product.name)}</strong>
        <small class="cart-line-unit">${formatPrice(product.price)} за позицию</small>
      </div>
      <strong class="cart-line-price">
        ${formatPrice(product.price * quantity)}
      </strong>
      <div class="quantity-control" aria-label="Количество">
        <button
          type="button"
          data-quantity="-1"
          data-item-id="${escapeHtml(productId)}"
          aria-label="Уменьшить количество ${escapeHtml(product.name)}"
        >${iconMarkup("minus")}</button>
        <span aria-live="polite">${quantity}</span>
        <button
          type="button"
          data-quantity="1"
          data-item-id="${escapeHtml(productId)}"
          aria-label="Увеличить количество ${escapeHtml(product.name)}"
        >${iconMarkup("plus")}</button>
      </div>
      <button
        class="remove-line"
        type="button"
        data-remove-item="${escapeHtml(productId)}"
        aria-label="Удалить ${escapeHtml(product.name)} из заказа"
      >Удалить</button>
    </article>`;
}

function getCartRecommendations() {
  const preferredIds = ["coffee-large", "tea", "baked-potato", "samsa"];

  return preferredIds
    .map((productId) => findProduct(productId))
    .filter((item) => item && !state.cart[item.id])
    .slice(0, 2);
}

function renderCartSuggestions() {
  const suggestions = getCartRecommendations();

  if (!suggestions.length) {
    return "";
  }

  return `
    <section class="cart-suggestions" aria-label="Добавить к заказу">
      <div class="cart-suggestions-heading">
        <span class="section-kicker">В пару к заказу</span>
        <strong>Добавить ещё?</strong>
      </div>
      <div class="cart-suggestions-list">
        ${suggestions
          .map(
            (item) => `
          <button
            class="suggestion-button"
            type="button"
            data-add-item="${escapeHtml(item.id)}"
          >
            <span>${escapeHtml(item.name)}</span>
            <b>${formatPrice(item.price)}</b>
            ${iconMarkup("plus")}
          </button>`,
          )
          .join("")}
      </div>
    </section>`;
}

/* -------------------------------------------------------------------------- */
/* Delivery and fixed-address pickup                                          */
/* -------------------------------------------------------------------------- */
function setReceiveMode(mode) {
  if (!["delivery", "pickup"].includes(mode)) {
    return;
  }

  state.mode = mode;

  document.querySelectorAll('input[name="receiveMode"]').forEach((input) => {
    input.checked = input.value === mode;
  });

  const usesDeliveryAddress = mode === "delivery";
  const deliveryAddressField = document.querySelector("#deliveryAddressField");
  const pickupAddressField = document.querySelector("#pickupAddressField");
  const addressInput = document.querySelector("#customerAddress");

  deliveryAddressField?.classList.toggle("hidden", !usesDeliveryAddress);
  pickupAddressField?.classList.toggle("hidden", usesDeliveryAddress);

  if (addressInput) {
    addressInput.required = usesDeliveryAddress;
  }

  document.querySelectorAll(".receive-option").forEach((label) => {
    const input = label.querySelector("input");
    label.classList.toggle("is-selected", Boolean(input?.checked));
  });
}

function bindReceiveModeControls() {
  document.querySelectorAll('input[name="receiveMode"]').forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) {
        setReceiveMode(input.value);
      }
    });
  });

  setReceiveMode(state.mode);
}

function getBlagoveshchenskMinutes() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: DELIVERY_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const hourPart = Number(parts.find((part) => part.type === "hour")?.value || 0);
  const minutePart = Number(parts.find((part) => part.type === "minute")?.value || 0);

  return hourPart * 60 + minutePart;
}

function refreshDeliveryStatus() {
  const status = document.querySelector("#deliveryStatus");

  if (!status) {
    return;
  }

  const localMinutes = getBlagoveshchenskMinutes();
  const isOpen =
    localMinutes >= DELIVERY_START_MINUTES && localMinutes < DELIVERY_END_MINUTES;

  status.textContent = isOpen
    ? "Доставка · приём заказов открыт"
    : "Доставка · заказы принимаются 09:00–21:30";
  status.classList.toggle("is-closed", !isOpen);
  status.setAttribute(
    "aria-label",
    isOpen
      ? "Сейчас принимают заказы на доставку"
      : "Приём заказов на доставку с 09:00 до 21:30",
  );
}

function startDeliveryClock() {
  refreshDeliveryStatus();
  window.clearInterval(state.deliveryTimer);
  state.deliveryTimer = window.setInterval(refreshDeliveryStatus, 60_000);
}

/* -------------------------------------------------------------------------- */
/* Modal, focus and keyboard controls                                         */
/* -------------------------------------------------------------------------- */
function openCart(opener = document.activeElement) {
  const modal = document.querySelector("#cartModal");

  if (!modal) {
    return;
  }

  state.returnFocusTo = opener;
  renderCart();
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("has-overlay");
  state.activeModal = modal;

  window.requestAnimationFrame(() => {
    modal.querySelector(".close-button")?.focus();
  });
}

function closeCart(restoreFocus = true) {
  const modal = document.querySelector("#cartModal");

  if (!modal) {
    return;
  }

  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("has-overlay");
  state.activeModal = null;

  if (
    restoreFocus &&
    state.returnFocusTo instanceof HTMLElement &&
    state.returnFocusTo.isConnected
  ) {
    state.returnFocusTo.focus({ preventScroll: true });
  }
}

function trapModalFocus(event) {
  if (event.key !== "Tab" || !state.activeModal) {
    return;
  }

  const focusable = [
    ...state.activeModal.querySelectorAll(
      "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])",
    ),
  ].filter((node) => !isHidden(node));

  if (!focusable.length) {
    return;
  }

  const firstElement = focusable[0];
  const lastElement = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === firstElement) {
    event.preventDefault();
    lastElement.focus();
  } else if (!event.shiftKey && document.activeElement === lastElement) {
    event.preventDefault();
    firstElement.focus();
  }
}

function bindGlobalClickEvents() {
  document.addEventListener("click", (event) => {
    const eventTarget = event.target;

    if (!(eventTarget instanceof Element)) {
      return;
    }

    const addButton = eventTarget.closest("[data-add-item]");

    if (addButton) {
      addToCart(addButton.dataset.addItem, addButton);
      return;
    }

    const quantityButton = eventTarget.closest("[data-quantity]");

    if (quantityButton) {
      changeQuantity(
        quantityButton.dataset.itemId,
        Number(quantityButton.dataset.quantity),
      );
      return;
    }

    const removeButton = eventTarget.closest("[data-remove-item]");

    if (removeButton) {
      removeFromCart(removeButton.dataset.removeItem);
      return;
    }

    const openButton = eventTarget.closest("[data-open-cart]");

    if (openButton) {
      openCart(openButton);
      return;
    }

    if (eventTarget.closest("[data-close-cart]")) {
      closeCart();
      return;
    }

    const clearButton = eventTarget.closest("[data-clear-filters]");

    if (clearButton) {
      clearAllFilters();
      return;
    }

    if (eventTarget.classList.contains("modal-layer")) {
      closeCart();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && state.activeModal) {
      closeCart();
    }

    trapModalFocus(event);
  });
}

/* -------------------------------------------------------------------------- */
/* Navigation, FAQ and small interactions                                     */
/* -------------------------------------------------------------------------- */
function bindMobileNavigation() {
  const toggle = document.querySelector("#menuToggle");
  const nav = document.querySelector("#mobileNav");

  if (!toggle || !nav) {
    return;
  }

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");

    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      closeMobileNavigation(toggle, nav);
    });
  });

  document.addEventListener("click", (event) => {
    if (!nav.classList.contains("is-open")) {
      return;
    }

    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    if (target.closest("#mobileNav") || target.closest("#menuToggle")) {
      return;
    }

    closeMobileNavigation(toggle, nav);
  });
}

function closeMobileNavigation(toggle, nav) {
  nav.classList.remove("is-open");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Открыть меню");
}

function bindFaqAccordion() {
  document.querySelectorAll(".faq-item").forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) {
        return;
      }

      document.querySelectorAll(".faq-item").forEach((otherItem) => {
        if (otherItem !== item) {
          otherItem.open = false;
        }
      });
    });
  });
}

function bindCheckoutForm() {
  document.querySelector("#checkoutForm")?.addEventListener("submit", submitOrder);
}

function submitOrder(event) {
  event.preventDefault();

  if (!quantityInCart()) {
    showToast("Сначала добавь блюда в заказ");
    return;
  }

  const form = event.currentTarget;

  if (!form.reportValidity()) {
    return;
  }

  const formData = new FormData(form);
  const message = buildOrderMessage(formData);
  const whatsappUrl = createWhatsAppUrl(message);

  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  showToast("Проверь заказ и отправь сообщение оператору в WhatsApp");
}

function buildOrderMessage(formData) {
  const orderLines = Object.entries(state.cart)
    .map(([productId, quantity]) => {
      const product = findProduct(productId);

      if (!product) {
        return "";
      }

      const lineTotal = product.price * quantity;

      return `• ${product.name} × ${quantity} — ${formatPrice(lineTotal)}`;
    })
    .filter(Boolean);

  const pickupSelected = formData.get("receiveMode") === "pickup";
  const receiveLabel = pickupSelected ? "Самовывоз" : "Доставка";
  const selectedAddress = pickupSelected
    ? PICKUP_ADDRESS
    : String(formData.get("address") || "").trim();
  const customerName = String(formData.get("name") || "").trim();
  const customerPhone = String(formData.get("phone") || "").trim();
  const paymentMethod = String(formData.get("payment") || "").trim();
  const comment = String(formData.get("comment") || "").trim();

  const messageLines = [
    "Здравствуйте! Хочу оформить заказ в «Биг Шаурма».",
    "",
    ...orderLines,
    "",
    `Итого за блюда: ${formatPrice(subtotalInCart())}`,
    `Получение: ${receiveLabel}`,
    `Адрес: ${selectedAddress}`,
    `Имя: ${customerName}`,
    `Телефон для связи: ${customerPhone}`,
    `Оплата: ${paymentMethod}`,
    comment ? `Комментарий: ${comment}` : "",
    "",
    "Доставка: ежедневно с 09:00 до 21:30. Самовывоз: круглосуточно.",
  ];

  return messageLines.filter((line) => line !== "").join("\n");
}

function createWhatsAppUrl(message) {
  const encodedMessage = encodeURIComponent(message);

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
}

/* -------------------------------------------------------------------------- */
/* Reveal, counters and scroll progress                                       */
/* -------------------------------------------------------------------------- */
function observeReveals() {
  const unrevealed = document.querySelectorAll(".reveal:not(.is-visible)");

  if (!unrevealed.length) {
    return;
  }

  if (!("IntersectionObserver" in window) || REDUCED_MOTION.matches) {
    unrevealed.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  state.revealObserver?.disconnect();
  state.revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.08,
      rootMargin: "0px 0px -24px 0px",
    },
  );

  unrevealed.forEach((element) => state.revealObserver.observe(element));
}

function observeCounters() {
  const counters = document.querySelectorAll("[data-countup]");

  if (!counters.length) {
    return;
  }

  if (!("IntersectionObserver" in window) || REDUCED_MOTION.matches) {
    counters.forEach(setCounterFinalValue);
    return;
  }

  state.countObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.45 },
  );

  counters.forEach((counter) => state.countObserver.observe(counter));
}

function setCounterFinalValue(counter) {
  const value = Number(counter.dataset.value || 0);
  const decimals = Number(counter.dataset.decimals || 0);

  counter.textContent = formatCounterValue(value, decimals);
}

function animateCounter(counter) {
  const endValue = Number(counter.dataset.value || 0);
  const decimals = Number(counter.dataset.decimals || 0);
  const duration = endValue > 100 ? 1450 : 900;
  const startTime = performance.now();

  const step = (now) => {
    const elapsed = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - elapsed, 4);
    const currentValue = endValue * eased;

    counter.textContent = formatCounterValue(currentValue, decimals);

    if (elapsed < 1) {
      window.requestAnimationFrame(step);
    } else {
      setCounterFinalValue(counter);
    }
  };

  window.requestAnimationFrame(step);
}

function formatCounterValue(value, decimals) {
  const roundedValue = Number(value.toFixed(decimals));

  if (decimals) {
    return roundedValue.toLocaleString("ru-RU", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  return formatCount(Math.round(roundedValue));
}

function bindScrollMotion() {
  const header = document.querySelector("#siteHeader");
  const backToTop = document.querySelector("#backToTop");
  let frameRequested = false;

  const update = () => {
    const maximumScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maximumScroll > 0 ? window.scrollY / maximumScroll : 0;
    const normalizedProgress = Math.max(0, Math.min(progress, 1));

    header?.style.setProperty("--page-progress", `${normalizedProgress * 100}%`);
    backToTop?.classList.toggle("is-visible", window.scrollY > 720);

    frameRequested = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (frameRequested) {
        return;
      }

      frameRequested = true;
      window.requestAnimationFrame(update);
    },
    { passive: true },
  );

  backToTop?.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: REDUCED_MOTION.matches ? "auto" : "smooth",
    });
  });

  update();
}

/* -------------------------------------------------------------------------- */
/* Ember field, pointer light and product tilt                                */
/* -------------------------------------------------------------------------- */
function createEmberField() {
  const field = document.querySelector("#emberField");

  if (!field || REDUCED_MOTION.matches) {
    return;
  }

  const emberCount = window.innerWidth < 760 ? 15 : 29;
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < emberCount; index += 1) {
    const ember = document.createElement("span");
    const offset = Math.random() * 100;
    const delay = Math.random() * -18;
    const duration = 10 + Math.random() * 16;
    const size = 2 + Math.random() * 4;
    const drift = -70 + Math.random() * 140;

    ember.className = "floating-ember";
    ember.setAttribute("aria-hidden", "true");
    ember.style.setProperty("--ember-x", `${offset}%`);
    ember.style.setProperty("--ember-delay", `${delay}s`);
    ember.style.setProperty("--ember-duration", `${duration}s`);
    ember.style.setProperty("--ember-size", `${size}px`);
    ember.style.setProperty("--ember-drift", `${drift}px`);
    fragment.append(ember);
  }

  field.replaceChildren(fragment);
}

function bindPointerSpotlight() {
  if (!FINE_POINTER.matches || REDUCED_MOTION.matches) {
    return;
  }

  document.addEventListener(
    "pointermove",
    (event) => {
      if (state.pointerFrame) {
        return;
      }

      const clientX = event.clientX;
      const clientY = event.clientY;

      state.pointerFrame = window.requestAnimationFrame(() => {
        document.documentElement.style.setProperty("--pointer-x", `${clientX}px`);
        document.documentElement.style.setProperty("--pointer-y", `${clientY}px`);
        state.pointerFrame = 0;
      });
    },
    { passive: true },
  );
}

function bindProductTilt() {
  if (!FINE_POINTER.matches || REDUCED_MOTION.matches) {
    return;
  }

  document.addEventListener(
    "pointermove",
    (event) => {
      const target = event.target;

      if (!(target instanceof Element)) {
        return;
      }

      const card = target.closest(".product-card");

      if (!card || card === state.lastPointerTarget) {
        if (card) {
          updateProductTilt(card, event);
        }
        return;
      }

      resetProductTilt(state.lastPointerTarget);
      state.lastPointerTarget = card;
      updateProductTilt(card, event);
    },
    { passive: true },
  );

  document.addEventListener(
    "pointerleave",
    (event) => {
      if (event.target instanceof Element && event.target.matches(".product-card")) {
        resetProductTilt(event.target);
        state.lastPointerTarget = null;
      }
    },
    true,
  );
}

function updateProductTilt(card, event) {
  if (!card) {
    return;
  }

  const bounds = card.getBoundingClientRect();
  const positionX = (event.clientX - bounds.left) / bounds.width;
  const positionY = (event.clientY - bounds.top) / bounds.height;
  const rotateY = (positionX - 0.5) * 4;
  const rotateX = (0.5 - positionY) * 4;

  card.style.setProperty("--tilt-x", `${rotateX}deg`);
  card.style.setProperty("--tilt-y", `${rotateY}deg`);
  card.style.setProperty("--shine-x", `${positionX * 100}%`);
  card.style.setProperty("--shine-y", `${positionY * 100}%`);
}

function resetProductTilt(card) {
  if (!card) {
    return;
  }

  card.style.removeProperty("--tilt-x");
  card.style.removeProperty("--tilt-y");
}

/* -------------------------------------------------------------------------- */
/* Toasts, FAQ and responsive event wiring                                   */
/* -------------------------------------------------------------------------- */
function showToast(message) {
  const toast = document.querySelector("#toast");

  if (!toast) {
    return;
  }

  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2300);
}

function bindReducedMotionPreference() {
  REDUCED_MOTION.addEventListener?.("change", (event) => {
    if (event.matches) {
      state.revealObserver?.disconnect();
      state.countObserver?.disconnect();
      document.querySelectorAll(".reveal").forEach((element) => {
        element.classList.add("is-visible");
      });
      document.querySelectorAll("[data-countup]").forEach(setCounterFinalValue);
    }
  });
}

function bindPointerPreference() {
  FINE_POINTER.addEventListener?.("change", (event) => {
    if (!event.matches) {
      resetProductTilt(state.lastPointerTarget);
      state.lastPointerTarget = null;
    }
  });
}

function setupCartState() {
  updateCategoryCounts();
  renderCart();
  updateCartBadges();
}

function bindAllSiteInteractions() {
  bindMenuControls();
  bindGlobalClickEvents();
  bindMobileNavigation();
  bindReceiveModeControls();
  bindFaqAccordion();
  bindCheckoutForm();
  bindScrollMotion();
  bindPointerSpotlight();
  bindProductTilt();
  bindReducedMotionPreference();
  bindPointerPreference();
}

function initializeBigShawarma() {
  if (state.introPlayed) {
    return;
  }

  state.introPlayed = true;
  renderMenu();
  setupCartState();
  bindAllSiteInteractions();
  observeReveals();
  observeCounters();
  createEmberField();
  startDeliveryClock();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeBigShawarma, {
    once: true,
  });
} else {
  initializeBigShawarma();
}
