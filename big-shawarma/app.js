/* Big Shawarma — static storefront interactions. */
'use strict';

const MENU_ITEMS = [
  { id: 'veg', name: 'Шаурма Овощная', price: 250, category: 'shawarma', visual: 'vegetable', badge: 'Без мяса' },
  { id: 'classic', name: 'Шаурма Классическая', price: 400, category: 'shawarma', visual: 'classic' },
  { id: 'cheese', name: 'Шаурма Сырная', price: 400, category: 'shawarma', visual: 'cheese' },
  { id: 'armenian', name: 'Шаурма Армянская', price: 400, category: 'shawarma', visual: 'armenian' },
  { id: 'pork-400', name: 'Шаурма Свинина (400 гр.)', price: 400, category: 'shawarma', visual: 'pork' },
  { id: 'mega', name: 'Шаурма МЕГА', price: 800, category: 'shawarma', visual: 'mega', badge: 'Большая порция' },
  { id: 'pork-800', name: 'Шаурма Свинина (800 гр.)', price: 800, category: 'shawarma', visual: 'pork-large' },
  { id: 'tandoor-chicken', name: 'Курица в тандыре', price: 1200, category: 'grill', visual: 'tandoor' },
  { id: 'fish-shashlik', name: 'Шашлык из рыбы', price: 800, category: 'grill', visual: 'fish' },
  { id: 'mushroom-shashlik', name: 'Шашлык из шампиньонов', price: 500, category: 'grill', visual: 'mushroom' },
  { id: 'baked-potato', name: 'Печёная картошка на мангале', price: 350, category: 'grill', visual: 'potato' },
  { id: 'khachapuri', name: 'Хачапури', price: 200, category: 'bakery', visual: 'khachapuri' },
  { id: 'samsa', name: 'Самса', price: 150, category: 'bakery', visual: 'samsa' },
  { id: 'coffee-large', name: 'Кофе (большой)', price: 100, category: 'drink', visual: 'coffee-large' },
  { id: 'coffee-standard', name: 'Кофе (стандарт)', price: 70, category: 'drink', visual: 'coffee-standard' },
  { id: 'tea', name: 'Чай с собой', price: 50, category: 'drink', visual: 'tea' },
];

const CATEGORY_NAMES = {
  shawarma: 'Шаурма',
  grill: 'Шашлык и гриль',
  bakery: 'Выпечка',
  drink: 'Напитки',
};

const PRODUCT_IMAGES = {
  vegetable: '../images/anis-mexican.jpg',
  classic: '../images/anis-standard.jpg',
  cheese: '../images/anis-cheese.jpg',
  armenian: '../images/anis-village.jpg',
  pork: '../images/anis-hero.jpg',
  mega: '../images/big-shawarma-hero.jpg',
  'pork-large': '../images/anis-plate.jpg',
  tandoor: '../images/anis-plate.jpg',
  fish: '../images/anis-standard.jpg',
  mushroom: '../images/anis-fries.jpg',
  potato: '../images/anis-fries.jpg',
  khachapuri: '../images/anis-cheese.jpg',
  samsa: '../images/anis-village.jpg',
  'coffee-large': '../images/anis-drinks.jpg',
  'coffee-standard': '../images/anis-drinks.jpg',
  tea: '../images/anis-drinks.jpg',
};

const BUSINESS = Object.freeze({
  phone: '79146189083',
  address: 'Благовещенск, ул. 50 лет Октября, 226в',
  map: 'https://2gis.ru/blagoveshchensk/firm/70000001046794263/127.545005%2C50.305195',
  deliveryStart: 9 * 60,
  deliveryEnd: 21 * 60 + 30,
  zone: 'Asia/Vladivostok',
  cartKey: 'big-shawarma-cart-editorial-v1',
});

const state = {
  cart: readStoredCart(),
  category: 'all',
  query: '',
  sort: 'default',
  mode: 'delivery',
  modal: null,
  previousFocus: null,
  toastTimer: 0,
  scrollFrame: 0,
  revealObserver: null,
  statusTimer: 0,
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function readStoredCart() {
  try {
    const value = JSON.parse(localStorage.getItem(BUSINESS.cartKey) || '{}');
    if (!value || Array.isArray(value) || typeof value !== 'object') return {};
    return Object.fromEntries(Object.entries(value).filter(([id, count]) => {
      return MENU_ITEMS.some((item) => item.id === id) && Number.isInteger(count) && count > 0;
    }).map(([id, count]) => [id, Math.min(count, 99)]));
  } catch {
    return {};
  }
}

function saveStoredCart() {
  try {
    localStorage.setItem(BUSINESS.cartKey, JSON.stringify(state.cart));
  } catch {
    // A full-page order still works if storage is blocked.
  }
}

function escapeHTML(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function formatPrice(amount) {
  return `${new Intl.NumberFormat('ru-RU').format(amount)} ₽`;
}

function getProduct(id) {
  return MENU_ITEMS.find((item) => item.id === id) || null;
}

function getCartQuantity() {
  return Object.values(state.cart).reduce((total, quantity) => total + quantity, 0);
}

function getCartSubtotal() {
  return Object.entries(state.cart).reduce((total, [id, quantity]) => {
    const item = getProduct(id);
    return total + (item ? item.price * quantity : 0);
  }, 0);
}

function russianPositionWord(value) {
  const lastTwo = value % 100;
  const last = value % 10;
  if (last === 1 && lastTwo !== 11) return 'позиция';
  if ([2, 3, 4].includes(last) && ![12, 13, 14].includes(lastTwo)) return 'позиции';
  return 'позиций';
}

function visibleProducts() {
  const normalized = state.query.trim().toLocaleLowerCase('ru');
  let items = MENU_ITEMS.filter((item) => state.category === 'all' || item.category === state.category);
  if (normalized) {
    items = items.filter((item) => `${item.name} ${CATEGORY_NAMES[item.category]}`
      .toLocaleLowerCase('ru').includes(normalized));
  }
  if (state.sort === 'price-asc') items.sort((a, b) => a.price - b.price);
  if (state.sort === 'price-desc') items.sort((a, b) => b.price - a.price);
  if (state.sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  return items;
}

function productCard(item, index) {
  const image = PRODUCT_IMAGES[item.visual];
  const quantity = state.cart[item.id] || 0;
  const badge = item.badge ? `<span class="product-badge">${escapeHTML(item.badge)}</span>` : '';
  return `<article class="product-card reveal" data-product="${escapeHTML(item.id)}" style="--card-index:${index}">
    <button class="product-photo-button" type="button" data-open-product="${escapeHTML(item.id)}" aria-label="Подробнее: ${escapeHTML(item.name)}">
      <img src="${escapeHTML(image)}" alt="Иллюстрация блюда: ${escapeHTML(item.name)}" loading="lazy" decoding="async">
      <span class="product-category-tag">${escapeHTML(CATEGORY_NAMES[item.category])}</span>${badge}
    </button>
    <div class="product-body"><button class="product-name" type="button" data-open-product="${escapeHTML(item.id)}"><h3>${escapeHTML(item.name)}</h3></button>
      <p class="product-description">${escapeHTML(item.category === 'shawarma' ? 'Позиция из меню киоска. Уточни детали у оператора.' : `${CATEGORY_NAMES[item.category]} из меню киоска.`)}</p>
      <div class="product-card-bottom"><strong class="product-price">${formatPrice(item.price)}</strong>
        <button class="add-to-cart" type="button" data-add-item="${escapeHTML(item.id)}" aria-label="Добавить ${escapeHTML(item.name)} в корзину"><svg class="icon"><use href="#i-plus"/></svg><span>${quantity ? `В заказе · ${quantity}` : 'Добавить'}</span></button>
      </div>
    </div></article>`;
}

function renderMenu() {
  const grid = $('#productGrid');
  const results = $('#menuResults');
  if (!grid || !results) return;
  const items = visibleProducts();
  results.textContent = items.length ? `Показано ${items.length} ${russianPositionWord(items.length)}` : 'Ничего не найдено — измени запрос или фильтр.';
  grid.innerHTML = items.length ? items.map(productCard).join('') : `<div class="menu-empty-state"><strong>Пока без результата</strong><span>Попробуй другое название или сбрось фильтры.</span></div>`;
  updateCategoryCounts();
  updateFilterReset();
  observeReveals();
}

function updateCategoryCounts() {
  $$('[data-category-count]').forEach((node) => {
    const category = node.dataset.categoryCount;
    const count = category === 'all' ? MENU_ITEMS.length : MENU_ITEMS.filter((item) => item.category === category).length;
    node.textContent = String(count);
  });
}

function updateFilterReset() {
  const hasFilters = state.category !== 'all' || Boolean(state.query.trim());
  $('#clearFilters')?.classList.toggle('hidden', !hasFilters);
  $('#searchClear')?.classList.toggle('hidden', !state.query);
}

function setCategory(category) {
  if (category !== 'all' && !CATEGORY_NAMES[category]) return;
  state.category = category;
  $$('[data-category]').forEach((button) => {
    const active = button.dataset.category === category;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  renderMenu();
}

function clearFilters() {
  state.category = 'all';
  state.query = '';
  state.sort = 'default';
  const search = $('#menuSearch');
  if (search) search.value = '';
  const sort = $('#menuSort');
  if (sort) sort.value = 'default';
  setCategory('all');
}

function bindMenuControls() {
  $$('.category-tab').forEach((button) => button.addEventListener('click', () => setCategory(button.dataset.category)));
  $('#menuSearch')?.addEventListener('input', (event) => {
    state.query = event.currentTarget.value;
    renderMenu();
  });
  $('#menuSearch')?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.currentTarget.value = '';
      state.query = '';
      renderMenu();
    }
  });
  $('#searchClear')?.addEventListener('click', () => {
    state.query = '';
    if ($('#menuSearch')) $('#menuSearch').value = '';
    renderMenu();
    $('#menuSearch')?.focus();
  });
  $('#clearFilters')?.addEventListener('click', clearFilters);
  $('#menuSort')?.addEventListener('change', (event) => {
    state.sort = event.currentTarget.value;
    renderMenu();
  });
}

function setQuantity(id, delta, sourceButton) {
  const item = getProduct(id);
  if (!item) return;
  const quantity = Math.max(0, Math.min(99, (state.cart[id] || 0) + delta));
  if (quantity) state.cart[id] = quantity;
  else delete state.cart[id];
  saveStoredCart();
  renderMenu();
  renderCart();
  animateBadges();
  if (delta > 0) {
    showToast(`${item.name} добавлена в заказ`);
    sourceButton?.classList.add('is-added');
    window.setTimeout(() => sourceButton?.classList.remove('is-added'), 450);
  }
}

function cartLine([id, quantity]) {
  const item = getProduct(id);
  if (!item) return '';
  return `<article class="cart-line" data-cart-line="${escapeHTML(id)}">
    <div class="cart-line-main"><strong class="cart-line-name">${escapeHTML(item.name)}</strong><small class="cart-line-unit">${formatPrice(item.price)} за позицию</small></div>
    <div class="cart-quantity" aria-label="Количество">
      <button class="quantity-button" type="button" data-quantity="-1" data-item-id="${escapeHTML(id)}" aria-label="Уменьшить количество ${escapeHTML(item.name)}"><svg class="icon"><use href="#i-minus"/></svg></button>
      <span aria-live="polite">${quantity}</span>
      <button class="quantity-button" type="button" data-quantity="1" data-item-id="${escapeHTML(id)}" aria-label="Увеличить количество ${escapeHTML(item.name)}"><svg class="icon"><use href="#i-plus"/></svg></button>
    </div><strong class="cart-line-price">${formatPrice(item.price * quantity)}</strong>
    <button class="remove-line" type="button" data-remove-item="${escapeHTML(id)}" aria-label="Удалить ${escapeHTML(item.name)} из заказа">Убрать</button>
  </article>`;
}

function cartRecommendations() {
  const preferred = ['tea', 'coffee-standard', 'samsa', 'baked-potato'];
  return preferred.map(getProduct).filter((item) => item && !state.cart[item.id]).slice(0, 2);
}

function renderCartRecommendations(items) {
  if (!items.length) return '';
  return `<section class="cart-suggestions"><strong class="cart-suggestions-title">Можно добавить</strong><div class="cart-suggestion-list">${items.map((item) => `<button type="button" data-add-item="${escapeHTML(item.id)}">${escapeHTML(item.name)} · ${formatPrice(item.price)} <svg class="icon"><use href="#i-plus"/></svg></button>`).join('')}</div></section>`;
}

function renderCart() {
  const content = $('#cartContent');
  const checkout = $('#checkoutArea');
  if (!content || !checkout) return;
  const count = getCartQuantity();
  const total = getCartSubtotal();
  $$('[data-cart-count]').forEach((node) => { node.textContent = String(count); });
  $$('[data-cart-total]').forEach((node) => { node.textContent = formatPrice(total); });
  checkout.classList.toggle('hidden', count === 0);
  if (!count) {
    content.innerHTML = `<div class="cart-empty"><strong>Пока ничего нет</strong><span>Выбери блюда в меню — они появятся здесь.</span><a href="#menu" data-close-cart>Перейти к меню <svg class="icon"><use href="#i-arrow"/></svg></a></div>`;
    return;
  }
  content.innerHTML = `<div class="cart-lines">${Object.entries(state.cart).map(cartLine).join('')}</div>
    ${renderCartRecommendations(cartRecommendations())}
    <div class="cart-total"><span>Итого за блюда</span><strong>${formatPrice(total)}</strong></div>
    <p class="cart-hours-note"><svg class="icon"><use href="#i-clock"/></svg> Доставка · ежедневно 09:00–21:30</p>`;
  syncReceiveMode();
}

function animateBadges() {
  $$('[data-cart-count]').forEach((node) => {
    node.classList.remove('is-bumping');
    void node.offsetWidth;
    node.classList.add('is-bumping');
  });
}

function setReceiveMode(mode) {
  if (!['delivery', 'pickup'].includes(mode)) return;
  state.mode = mode;
  syncReceiveMode();
}

function syncReceiveMode() {
  $$('input[name="receiveMode"]').forEach((input) => { input.checked = input.value === state.mode; });
  const delivery = state.mode === 'delivery';
  $('#addressField')?.classList.toggle('hidden', !delivery);
  $('#pickupField')?.classList.toggle('hidden', delivery);
  const address = $('#customerAddress');
  if (address) address.required = delivery;
}

function bindReceiveMode() {
  $$('input[name="receiveMode"]').forEach((input) => input.addEventListener('change', () => {
    if (input.checked) setReceiveMode(input.value);
  }));
  syncReceiveMode();
}

function showModal(modal, opener) {
  if (!modal) return;
  if (state.modal && state.modal !== modal) closeModal(state.modal, false);
  state.previousFocus = opener || document.activeElement;
  state.modal = modal;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('has-overlay');
  window.requestAnimationFrame(() => modal.querySelector('button, input, a[href]')?.focus());
}

function closeModal(modal = state.modal, restoreFocus = true) {
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  if (!$$('.modal-layer.is-open').length) document.body.classList.remove('has-overlay');
  if (state.modal === modal) state.modal = null;
  if (restoreFocus && state.previousFocus instanceof HTMLElement && state.previousFocus.isConnected) {
    state.previousFocus.focus({ preventScroll: true });
  }
}

function openCart(opener) {
  renderCart();
  showModal($('#cartModal'), opener);
}

function openProduct(id, opener) {
  const item = getProduct(id);
  if (!item) return;
  const image = $('#productModalImage');
  image.src = PRODUCT_IMAGES[item.visual];
  image.alt = `Иллюстрация блюда: ${item.name}`;
  $('#productModalTag').textContent = CATEGORY_NAMES[item.category];
  $('#productModalTitle').textContent = item.name;
  $('#productModalDescription').textContent = 'Позиция из меню киоска. Состав и наличие можно уточнить у оператора по телефону.';
  $('#productModalPrice').textContent = formatPrice(item.price);
  $('#productModalAdd').dataset.addItem = item.id;
  showModal($('#productModal'), opener);
}

function bindDocumentActions() {
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const add = target.closest('[data-add-item]');
    if (add) {
      event.preventDefault();
      event.stopPropagation();
      const id = add.dataset.addItem;
      setQuantity(id, 1, add);
      if (add.closest('#productModal')) closeModal($('#productModal'));
      return;
    }
    const quantity = target.closest('[data-quantity]');
    if (quantity) {
      setQuantity(quantity.dataset.itemId, Number(quantity.dataset.quantity));
      return;
    }
    const remove = target.closest('[data-remove-item]');
    if (remove) {
      delete state.cart[remove.dataset.removeItem];
      saveStoredCart();
      renderMenu();
      renderCart();
      return;
    }
    const open = target.closest('[data-open-cart]');
    if (open) {
      openCart(open);
      return;
    }
    const product = target.closest('[data-open-product]');
    if (product) {
      openProduct(product.dataset.openProduct, product);
      return;
    }
    if (target.closest('[data-close-cart]')) {
      closeModal($('#cartModal'));
      return;
    }
    if (target.closest('[data-close-product]')) {
      closeModal($('#productModal'));
      return;
    }
    if (target.classList.contains('modal-layer')) closeModal(target);
  }, true);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (state.modal) closeModal(state.modal);
      closeMobileNavigation();
    }
    if (event.key === 'Tab' && state.modal) trapFocus(event);
  });
}

function trapFocus(event) {
  const nodes = $$('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])', state.modal)
    .filter((node) => !node.closest('.hidden') && node.getClientRects().length);
  if (!nodes.length) return;
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function bindCheckout() {
  $('#checkoutForm')?.addEventListener('submit', submitOrder);
  $('#customerPhone')?.addEventListener('input', normalizePhoneInput);
}

function normalizePhoneInput(event) {
  const input = event.currentTarget;
  const digits = input.value.replace(/\D/g, '').slice(0, 11);
  if (!digits) return;
  input.dataset.digits = digits;
}

function buildOrderMessage(data) {
  const lines = Object.entries(state.cart).map(([id, quantity]) => {
    const item = getProduct(id);
    return item ? `• ${item.name} × ${quantity} — ${formatPrice(item.price * quantity)}` : '';
  }).filter(Boolean);
  const delivery = data.get('receiveMode') === 'delivery';
  const address = delivery ? String(data.get('address') || '').trim() : BUSINESS.address;
  const name = String(data.get('name') || '').trim();
  const phone = String(data.get('phone') || '').trim();
  const comment = String(data.get('comment') || '').trim();
  return [
    'Здравствуйте! Хочу оформить заказ в «Биг Шаурма».',
    '',
    ...lines,
    '',
    `Итого за блюда: ${formatPrice(getCartSubtotal())}`,
    `Получение: ${delivery ? 'Доставка' : 'Самовывоз'}`,
    `Адрес: ${address}`,
    `Имя: ${name}`,
    `Телефон: ${phone}`,
    comment ? `Комментарий: ${comment}` : '',
    '',
    'Доставка принимается ежедневно с 09:00 до 21:30. Самовывоз: круглосуточно.',
  ].filter((line) => line !== '').join('\n');
}

function submitOrder(event) {
  event.preventDefault();
  if (!getCartQuantity()) {
    showToast('Сначала добавь блюда в заказ');
    return;
  }
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const message = buildOrderMessage(data);
  const href = `https://wa.me/${BUSINESS.phone}?text=${encodeURIComponent(message)}`;
  window.open(href, '_blank', 'noopener,noreferrer');
  showToast('Проверь сообщение и нажми «Отправить» в WhatsApp');
}

function showToast(message) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

function bindMobileNavigation() {
  const toggle = $('#menuToggle');
  const nav = $('#mobileNav');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  });
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMobileNavigation();
  });
  document.addEventListener('click', (event) => {
    if (!nav.contains(event.target) && !toggle.contains(event.target)) closeMobileNavigation();
  });
}

function closeMobileNavigation() {
  const nav = $('#mobileNav');
  const toggle = $('#menuToggle');
  nav?.classList.remove('is-open');
  toggle?.setAttribute('aria-expanded', 'false');
  toggle?.setAttribute('aria-label', 'Открыть меню');
}

function bindFaq() {
  $$('.faq-item').forEach((item) => item.addEventListener('toggle', () => {
    if (!item.open) return;
    $$('.faq-item').forEach((other) => { if (other !== item) other.open = false; });
  }));
}

function observeReveals() {
  const pending = $$('.reveal:not(.is-visible)');
  if (!pending.length) return;
  if (reducedMotion.matches || !('IntersectionObserver' in window)) {
    pending.forEach((item) => item.classList.add('is-visible'));
    return;
  }
  if (!state.revealObserver) {
    state.revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });
  }
  pending.forEach((item) => state.revealObserver.observe(item));
}

function bindScrollEffects() {
  const header = $('#siteHeader');
  const back = $('#backToTop');
  const update = () => {
    const total = document.documentElement.scrollHeight - innerHeight;
    const progress = total > 0 ? Math.min(100, scrollY / total * 100) : 0;
    header?.style.setProperty('--scroll-progress', `${progress}%`);
    back?.classList.toggle('is-visible', scrollY > 600);
    state.scrollFrame = 0;
  };
  window.addEventListener('scroll', () => {
    if (!state.scrollFrame) state.scrollFrame = requestAnimationFrame(update);
  }, { passive: true });
  update();
  back?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' }));
}

function updateDeliveryStatus() {
  const status = $('#deliveryStatus');
  if (!status) return;
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: BUSINESS.zone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const parts = formatter.formatToParts(new Date());
  const hour = Number(parts.find((part) => part.type === 'hour')?.value || 0);
  const minute = Number(parts.find((part) => part.type === 'minute')?.value || 0);
  const now = hour * 60 + minute;
  const open = now >= BUSINESS.deliveryStart && now < BUSINESS.deliveryEnd;
  status.textContent = open ? 'Доставка принимает заказы сейчас' : 'Доставка · ежедневно 09:00–21:30';
  status.closest('.topline-delivery')?.classList.toggle('is-open', open);
}

function bindClock() {
  updateDeliveryStatus();
  state.statusTimer = window.setInterval(updateDeliveryStatus, 60_000);
}

function bindQuantityKeyboard() {
  document.addEventListener('keydown', (event) => {
    if (!(event.target instanceof HTMLElement)) return;
    if (event.target.matches('input, textarea, select, button, a')) return;
    const categoryKeys = { '1': 'all', '2': 'shawarma', '3': 'grill', '4': 'bakery', '5': 'drink' };
    if (categoryKeys[event.key]) setCategory(categoryKeys[event.key]);
    if (event.key === '/' && $('#menuSearch')) {
      event.preventDefault();
      $('#menuSearch').focus();
    }
  });
}

function bindPageLinks() {
  $$('a[href^="#"]').forEach((link) => link.addEventListener('click', (event) => {
    const target = $(link.getAttribute('href'));
    if (!target) return;
    closeMobileNavigation();
    if (link.hasAttribute('data-close-cart')) closeModal($('#cartModal'));
  }));
}

function validateInternalLinks() {
  $$('a[href^="#"]').forEach((link) => {
    if (link.getAttribute('href') === '#') link.setAttribute('href', '#top');
  });
}

function bindImageFallbacks() {
  document.addEventListener('error', (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || image.dataset.fallbackApplied) return;
    image.dataset.fallbackApplied = 'true';
    image.classList.add('image-unavailable');
    image.alt = image.alt || 'Иллюстрация недоступна';
    image.closest('.product-photo-button')?.classList.add('has-image-fallback');
  }, true);
}

function updateDocumentMetadata() {
  document.documentElement.dataset.ready = 'true';
  document.body.classList.add('page-ready');
}

function renderInitialState() {
  updateCategoryCounts();
  renderMenu();
  renderCart();
}

function initBigShawarma() {
  validateInternalLinks();
  renderInitialState();
  bindMenuControls();
  bindReceiveMode();
  bindDocumentActions();
  bindCheckout();
  bindMobileNavigation();
  bindFaq();
  bindScrollEffects();
  bindClock();
  bindPageLinks();
  bindQuantityKeyboard();
  bindImageFallbacks();
  observeReveals();
  updateDocumentMetadata();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBigShawarma, { once: true });
} else {
  initBigShawarma();
}
