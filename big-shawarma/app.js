/* Биг Шаурма: меню, корзина и заказ через WhatsApp. */

const MENU = [
  { id: 'veg', name: 'Шаурма Овощная', price: 250, category: 'shawarma', visual: 'vegetable' },
  { id: 'classic', name: 'Шаурма Классическая', price: 400, category: 'shawarma', visual: 'classic' },
  { id: 'cheese', name: 'Шаурма Сырная', price: 400, category: 'shawarma', visual: 'cheese' },
  { id: 'armenian', name: 'Шаурма Армянская', price: 400, category: 'shawarma', visual: 'armenian' },
  { id: 'pork-400', name: 'Шаурма Свинина (400 гр.)', price: 400, category: 'shawarma', visual: 'pork' },
  { id: 'mega', name: 'Шаурма МЕГА', price: 800, category: 'shawarma', visual: 'mega', badge: 'Хит · большая порция' },
  { id: 'pork-800', name: 'Шаурма Свинина (800 гр.)', price: 800, category: 'shawarma', visual: 'pork-large' },
  { id: 'tandoor-chicken', name: 'Курица в тандыре', price: 1200, category: 'grill', visual: 'tandoor' },
  { id: 'fish-shashlik', name: 'Шашлык из рыбы', price: 800, category: 'grill', visual: 'fish' },
  { id: 'mushroom-shashlik', name: 'Шашлык из шампиньонов', price: 500, category: 'grill', visual: 'mushroom' },
  { id: 'baked-potato', name: 'Печёная картошка на мангале', price: 350, category: 'grill', visual: 'potato' },
  { id: 'khachapuri', name: 'Хачапури', price: 200, category: 'bakery', visual: 'khachapuri' },
  { id: 'samsa', name: 'Самса', price: 150, category: 'bakery', visual: 'samsa' },
  { id: 'coffee-large', name: 'Кофе (большой)', price: 100, category: 'drink', visual: 'coffee-large' },
  { id: 'coffee-standard', name: 'Кофе (стандарт)', price: 70, category: 'drink', visual: 'coffee-standard' },
  { id: 'tea', name: 'Чай с собой', price: 50, category: 'drink', visual: 'tea' }
];

const CATEGORY_NAMES = {
  shawarma: 'Шаурма',
  grill: 'Шашлык и гриль',
  bakery: 'Выпечка',
  drink: 'Напитки'
};
const PICKUP_ADDRESS = 'Благовещенск, ул. 50 лет Октября, 226в';
const WHATSAPP_NUMBER = '79146189083';
const DELIVERY_HOURS = 'ежедневно с 09:00 до 21:30';
const CART_KEY = 'big-shawarma-cart-v1';
const IMAGE_ROOT = '../images/';
const DEFAULT_IMAGE = IMAGE_ROOT + 'anis-hero.jpg';
const PRODUCT_IMAGES = {
  vegetable: IMAGE_ROOT + 'anis-mexican.jpg',
  classic: IMAGE_ROOT + 'anis-standard.jpg',
  cheese: IMAGE_ROOT + 'anis-cheese.jpg',
  armenian: IMAGE_ROOT + 'anis-village.jpg',
  pork: IMAGE_ROOT + 'anis-hero.jpg',
  mega: IMAGE_ROOT + 'big-shawarma-hero.jpg',
  'pork-large': IMAGE_ROOT + 'anis-plate.jpg',
  tandoor: IMAGE_ROOT + 'anis-plate.jpg',
  fish: IMAGE_ROOT + 'anis-standard.jpg',
  mushroom: IMAGE_ROOT + 'anis-fries.jpg',
  potato: IMAGE_ROOT + 'anis-fries.jpg',
  khachapuri: IMAGE_ROOT + 'anis-cheese.jpg',
  samsa: IMAGE_ROOT + 'anis-village.jpg',
  'coffee-large': IMAGE_ROOT + 'anis-drinks.jpg',
  'coffee-standard': IMAGE_ROOT + 'anis-drinks.jpg',
  tea: IMAGE_ROOT + 'anis-drinks.jpg'
};

const state = {
  cart: loadCart(),
  category: 'all',
  query: '',
  mode: 'delivery',
  activeModal: null,
  focusReturn: null,
  revealObserver: null,
  toastTimer: null
};

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || '{}');
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
    return Object.fromEntries(Object.entries(saved)
      .filter(([id, qty]) => MENU.some((item) => item.id === id) && Number.isInteger(qty) && qty > 0)
      .map(([id, qty]) => [id, Math.min(qty, 99)]));
  } catch (error) {
    return {};
  }
}

function formatPrice(amount) {
  return new Intl.NumberFormat('ru-RU').format(amount) + ' ₽';
}

function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function getProduct(id) {
  return MENU.find((item) => item.id === id) || null;
}

function cartQuantity() {
  return Object.values(state.cart).reduce((total, qty) => total + qty, 0);
}

function cartTotal() {
  return Object.entries(state.cart).reduce((total, [id, qty]) => {
    const item = getProduct(id);
    return total + (item ? item.price * qty : 0);
  }, 0);
}

function visibleProducts() {
  const query = state.query.trim().toLocaleLowerCase('ru');
  return MENU.filter((item) => state.category === 'all' || item.category === state.category)
    .filter((item) => !query || `${item.name} ${CATEGORY_NAMES[item.category]}`.toLocaleLowerCase('ru').includes(query));
}

function renderMenu() {
  const grid = document.querySelector('#productGrid');
  const results = document.querySelector('#menuResults');
  if (!grid || !results) return;
  const products = visibleProducts();
  results.textContent = products.length ? `${products.length} ${itemWord(products.length)} в меню` : 'Ничего не найдено';
  if (!products.length) {
    grid.innerHTML = '<div class="menu-empty"><strong>По этому запросу пока пусто</strong>Попробуй другое название блюда или категорию.</div>';
    return;
  }
  grid.innerHTML = products.map(renderProduct).join('');
  observeReveals();
}

function itemWord(count) {
  const mod100 = count % 100;
  const mod10 = count % 10;
  if (mod10 === 1 && mod100 !== 11) return 'позиция';
  if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) return 'позиции';
  return 'позиций';
}

function icon(name) {
  return `<svg class="icon" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
}

function renderProduct(item) {
  const badge = item.badge ? `<span class="product-badge">${escapeHtml(item.badge)}</span>` : '';
  return `
    <article class="product-card reveal" data-product="${escapeHtml(item.id)}">
      <div class="product-picture">
        <img src="${escapeHtml(PRODUCT_IMAGES[item.visual] || DEFAULT_IMAGE)}" alt="" loading="lazy" decoding="async">
        <span class="product-category-tag">${escapeHtml(CATEGORY_NAMES[item.category])}</span>
        ${badge}
      </div>
      <div class="product-copy">
        <h3>${escapeHtml(item.name)}</h3>
        <div class="product-bottom"><strong class="product-price">${formatPrice(item.price)}</strong>
          <button class="add-button" type="button" data-add-item="${escapeHtml(item.id)}" aria-label="Добавить: ${escapeHtml(item.name)}">${icon('plus')}<span>В заказ</span></button>
        </div>
      </div>
    </article>`;
}

function setCategory(category) {
  state.category = category;
  document.querySelectorAll('[data-category]').forEach((button) => {
    const selected = button.dataset.category === category;
    button.classList.toggle('is-active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  renderMenu();
}

function bindMenuControls() {
  document.querySelectorAll('[data-category]').forEach((button) => {
    button.addEventListener('click', () => setCategory(button.dataset.category));
  });
  const input = document.querySelector('#menuSearch');
  input?.addEventListener('input', () => {
    state.query = input.value;
    renderMenu();
  });
  input?.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !input.value) return;
    input.value = '';
    state.query = '';
    renderMenu();
  });
}

function saveCart() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(state.cart)); } catch (error) { /* Storage is optional. */ }
  renderCart();
  updateBadges(true);
}

function addToCart(id, button) {
  if (!getProduct(id)) return;
  state.cart[id] = Math.min((state.cart[id] || 0) + 1, 99);
  saveCart();
  showToast(`${getProduct(id).name} добавлена в заказ`);
  if (button) {
    button.classList.add('is-added');
    window.setTimeout(() => button.isConnected && button.classList.remove('is-added'), 750);
  }
}

function changeQuantity(id, change) {
  if (!getProduct(id)) return;
  const next = (state.cart[id] || 0) + change;
  if (next <= 0) delete state.cart[id];
  else state.cart[id] = Math.min(next, 99);
  saveCart();
}

function updateBadges(animate = false) {
  const count = cartQuantity();
  const total = cartTotal();
  document.querySelectorAll('[data-cart-count]').forEach((node) => {
    node.textContent = String(count);
    if (animate) {
      node.classList.remove('is-bumping');
      void node.offsetWidth;
      node.classList.add('is-bumping');
    }
  });
  document.querySelectorAll('[data-cart-total]').forEach((node) => { node.textContent = formatPrice(total); });
}

function renderCart() {
  const content = document.querySelector('#cartContent');
  const checkout = document.querySelector('#checkoutArea');
  if (!content || !checkout) return;
  updateBadges();
  const entries = Object.entries(state.cart).filter(([id]) => getProduct(id));
  checkout.classList.toggle('hidden', entries.length === 0);
  if (!entries.length) {
    content.innerHTML = `<div class="cart-empty"><strong>Корзина пока пуста</strong>Добавь блюда из меню — соберём заказ.<br><a href="#menu" data-close-cart>Перейти к меню →</a></div>`;
    return;
  }
  content.innerHTML = `<div class="cart-items">${entries.map(renderCartLine).join('')}</div>
    <div class="cart-total"><span>Итого за блюда</span><strong>${formatPrice(cartTotal())}</strong></div>`;
}

function renderCartLine([id, quantity]) {
  const item = getProduct(id);
  return `<div class="cart-line"><div class="cart-line-main"><strong class="cart-line-title">${escapeHtml(item.name)}</strong><small class="cart-line-unit">${formatPrice(item.price)} за позицию</small></div>
    <strong class="cart-line-price">${formatPrice(item.price * quantity)}</strong>
    <div class="quantity-control"><button type="button" data-quantity="-1" data-item-id="${escapeHtml(id)}" aria-label="Уменьшить количество">${icon('minus')}</button><span>${quantity}</span><button type="button" data-quantity="1" data-item-id="${escapeHtml(id)}" aria-label="Увеличить количество">${icon('plus')}</button></div></div>`;
}

function setReceiveMode(mode) {
  if (!['delivery', 'pickup'].includes(mode)) return;
  state.mode = mode;
  document.querySelectorAll('input[name="receiveMode"]').forEach((input) => { input.checked = input.value === mode; });
  const isDelivery = mode === 'delivery';
  document.querySelector('#deliveryAddressField')?.classList.toggle('hidden', !isDelivery);
  document.querySelector('#pickupAddressField')?.classList.toggle('hidden', isDelivery);
  const addressInput = document.querySelector('#customerAddress');
  if (addressInput) addressInput.required = isDelivery;
}

function openCart(opener) {
  const modal = document.querySelector('#cartModal');
  if (!modal) return;
  state.focusReturn = opener || document.activeElement;
  renderCart();
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('has-overlay');
  state.activeModal = modal;
  window.requestAnimationFrame(() => modal.querySelector('.close-button')?.focus());
}

function closeCart(restoreFocus = true) {
  const modal = document.querySelector('#cartModal');
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('has-overlay');
  state.activeModal = null;
  if (restoreFocus && state.focusReturn instanceof HTMLElement) state.focusReturn.focus({ preventScroll: true });
}

function trapFocus(event) {
  if (event.key !== 'Tab' || !state.activeModal) return;
  const elements = [...state.activeModal.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled])')]
    .filter((node) => !node.closest('.hidden'));
  if (!elements.length) return;
  if (event.shiftKey && document.activeElement === elements[0]) {
    event.preventDefault();
    elements.at(-1).focus();
  } else if (!event.shiftKey && document.activeElement === elements.at(-1)) {
    event.preventDefault();
    elements[0].focus();
  }
}

function buildOrderMessage(formData) {
  const lines = Object.entries(state.cart).map(([id, quantity]) => {
    const item = getProduct(id);
    return item ? `• ${item.name} × ${quantity} — ${formatPrice(item.price * quantity)}` : '';
  }).filter(Boolean);
  const mode = formData.get('receiveMode') === 'pickup' ? 'Самовывоз' : 'Доставка';
  const location = mode === 'Самовывоз' ? PICKUP_ADDRESS : formData.get('address');
  const output = [
    'Здравствуйте! Хочу оформить заказ в «Биг Шаурма».',
    '',
    ...lines,
    '',
    `Итого за блюда: ${formatPrice(cartTotal())}`,
    `Способ получения: ${mode}`,
    `Адрес: ${location}`,
    `Имя: ${formData.get('name')}`,
    `Телефон для связи: ${formData.get('phone')}`,
    `Оплата: ${formData.get('payment')}`,
    formData.get('comment') ? `Комментарий: ${formData.get('comment')}` : '',
    '',
    `Приём заказов на доставку: ${DELIVERY_HOURS}.`
  ];
  return output.filter(Boolean).join('\n');
}

function submitOrder(event) {
  event.preventDefault();
  if (!cartQuantity()) {
    showToast('Сначала добавь блюда в заказ');
    return;
  }
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const formData = new FormData(form);
  const message = buildOrderMessage(formData);
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
  showToast('Проверь заказ и отправь сообщение оператору в WhatsApp');
}

function bindDocumentEvents() {
  document.addEventListener('click', (event) => {
    const addButton = event.target.closest('[data-add-item]');
    if (addButton) {
      addToCart(addButton.dataset.addItem, addButton);
      return;
    }
    const quantityButton = event.target.closest('[data-quantity]');
    if (quantityButton) {
      changeQuantity(quantityButton.dataset.itemId, Number(quantityButton.dataset.quantity));
      return;
    }
    const opener = event.target.closest('[data-open-cart]');
    if (opener) {
      openCart(opener);
      return;
    }
    if (event.target.closest('[data-close-cart]')) {
      closeCart();
      return;
    }
    if (event.target.classList.contains('modal-layer')) closeCart();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeCart();
    trapFocus(event);
  });
}

function bindModeControls() {
  document.querySelectorAll('input[name="receiveMode"]').forEach((input) => {
    input.addEventListener('change', () => { if (input.checked) setReceiveMode(input.value); });
  });
  setReceiveMode(state.mode);
}

function bindMobileNav() {
  const toggle = document.querySelector('#menuToggle');
  const nav = document.querySelector('#mobileNav');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Открыть меню');
  }));
}

function observeReveals() {
  const items = document.querySelectorAll('.reveal:not(.is-visible)');
  if (!items.length) return;
  if (!('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }
  state.revealObserver?.disconnect();
  state.revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: .08, rootMargin: '0px 0px -18px 0px' });
  items.forEach((item) => state.revealObserver.observe(item));
}

function showToast(message) {
  const toast = document.querySelector('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2400);
}

function initBigShawarma() {
  renderMenu();
  renderCart();
  bindMenuControls();
  bindDocumentEvents();
  bindModeControls();
  bindMobileNav();
  document.querySelector('#checkoutForm')?.addEventListener('submit', submitOrder);
  observeReveals();
  updateBadges();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initBigShawarma, { once: true });
else initBigShawarma();
