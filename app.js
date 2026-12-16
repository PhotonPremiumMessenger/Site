/* -------------------------------------------------------------------------- */
/* Анис: order flow, menu rendering, dialogs and small interactions           */
/* -------------------------------------------------------------------------- */

const MENU_ITEMS = [
  {
    id: 'mega',
    name: 'Мега-шаурма',
    price: 600,
    category: 'shawarma',
    badge: 'Хит меню',
    image: 'images/anis-hero.jpg',
    alt: 'Иллюстрация мега-шаурмы с курицей и свежими овощами',
    description: '650 г · курица, помидоры, огурцы, капуста, чесночный и красный соус.',
    featured: true
  },
  {
    id: 'standard',
    name: 'Стандартная шаурма',
    price: 350,
    category: 'shawarma',
    badge: 'Классика',
    image: 'images/anis-standard.jpg',
    alt: 'Иллюстрация классической куриной шаурмы',
    description: 'Курица, свежие овощи и фирменное сочетание соусов.',
    featured: true
  },
  {
    id: 'chicken-cheese',
    name: 'Чикен Чиз',
    price: 350,
    category: 'shawarma',
    badge: 'Сырный вкус',
    image: 'images/anis-cheese.jpg',
    alt: 'Иллюстрация сырной шаурмы с курицей',
    description: 'Курица, сыр и мягкий сливочный соус в лаваше.',
    featured: true
  },
  {
    id: 'mexican',
    name: 'Мексиканская шаурма',
    price: 400,
    category: 'shawarma',
    badge: 'С огоньком',
    image: 'images/anis-mexican.jpg',
    alt: 'Иллюстрация мексиканской шаурмы с халапеньо',
    description: 'Курица, халапеньо, аджика и чесночный соус.',
    featured: true
  },
  {
    id: 'chicken-cheese-extra',
    name: 'Чикен Чиз с допами',
    price: 400,
    category: 'shawarma',
    badge: 'Добавь вкуса',
    image: 'images/anis-cheese.jpg',
    alt: 'Иллюстрация шаурмы с сыром и добавками',
    description: 'Сырный лаваш, нежная курица и добавки к насыщенному вкусу.',
    featured: false
  },
  {
    id: 'village',
    name: 'Деревенская шаурма',
    price: 400,
    category: 'shawarma',
    badge: 'Сытная',
    image: 'images/anis-village.jpg',
    alt: 'Иллюстрация деревенской шаурмы с картофелем фри',
    description: 'Курица, картофель фри, овощи и маринованный огурчик.',
    featured: false
  },
  {
    id: 'doner',
    name: 'Донер в лепёшке',
    price: 350,
    category: 'shawarma',
    badge: 'В лепёшке',
    image: 'images/anis-standard.jpg',
    alt: 'Иллюстрация донера в лепёшке',
    description: 'Курица, свежие овощи и соус в мягкой лепёшке.',
    featured: false
  },
  {
    id: 'cheese-shawarma',
    name: 'Сырная шаурма',
    price: 400,
    category: 'shawarma',
    badge: 'Сырный лаваш',
    image: 'images/anis-cheese.jpg',
    alt: 'Иллюстрация шаурмы в сырном лаваше',
    description: 'Сырный лаваш, курица, сыр и фирменные соусы.',
    featured: false
  },
  {
    id: 'plate',
    name: 'Шаурма в тарелке',
    price: 600,
    category: 'shawarma',
    badge: 'Большая порция',
    image: 'images/anis-plate.jpg',
    alt: 'Иллюстрация шаурмы в тарелке с овощами и картофелем',
    description: 'Курица, фри, свежие овощи и красный соус без лаваша.',
    featured: false
  },
  {
    id: 'fries',
    name: 'Картофель фри',
    price: 200,
    category: 'snack',
    badge: 'Закуска',
    image: 'images/anis-fries.jpg',
    alt: 'Иллюстрация золотистого картофеля фри',
    description: 'Хрустящий снаружи и мягкий внутри картофель.',
    featured: false
  },
  {
    id: 'nuggets',
    name: 'Наггетсы',
    price: 200,
    category: 'snack',
    badge: 'Закуска',
    image: 'images/anis-fries.jpg',
    alt: 'Иллюстрация куриных наггетсов с соусом',
    description: 'Курица в золотистой хрустящей панировке.',
    featured: false
  },
  {
    id: 'americano',
    name: 'Американо',
    price: 100,
    category: 'drink',
    badge: 'Кофе',
    image: 'images/anis-drinks.jpg',
    alt: 'Иллюстрация чашки американо',
    description: 'Свежесваренный кофе с насыщенным ароматом.',
    featured: false
  },
  {
    id: 'tea',
    name: 'Чай с лимоном',
    price: 50,
    category: 'drink',
    badge: 'Горячий напиток',
    image: 'images/anis-drinks.jpg',
    alt: 'Иллюстрация чая с лимоном',
    description: 'Горячий чай с лёгкой цитрусовой ноткой.',
    featured: false
  },
  {
    id: 'jalapeno',
    name: 'Халапеньо',
    price: 50,
    category: 'extra',
    badge: 'Добавка',
    image: 'images/anis-mexican.jpg',
    alt: 'Иллюстрация шаурмы с перцем халапеньо',
    description: 'Маринованный перец для яркой остроты.',
    featured: false
  },
  {
    id: 'cheese-sauce',
    name: 'Сырный соус',
    price: 50,
    category: 'extra',
    badge: 'Добавка',
    image: 'images/anis-cheese.jpg',
    alt: 'Иллюстрация сырного соуса к шаурме',
    description: 'Нежный соус с насыщенным сливочно-сырным вкусом.',
    featured: false
  }
];

const BRANCHES = [
  { address: 'Амурская улица, 199/1', note: 'Основной · напротив салона МТС' },
  { address: '50 лет Октября, 202', note: 'Благовещенск' },
  { address: 'Красноармейская улица, 112', note: 'Благовещенск' },
  { address: 'Улица Ленина, 39', note: 'Благовещенск' },
  { address: 'Игнатьевское шоссе, 16/4Б', note: 'Благовещенск' },
  { address: 'Зейская улица, 175/179', note: 'Киноцентр Благовещенск' },
  { address: 'Улица Шевченко, 85', note: 'ТЦ XL' }
];

const CART_STORAGE_KEY = 'anis-cart-v4';
const DELIVERY_THRESHOLD = 1500;
const TELEGRAM_SHARE_URL = 'https://t.me/share/url';
const BUSINESS_CARD_URL = 'https://2gis.ru/blagoveshensk/firm/70000001065273324';

const appState = {
  cart: readCart(),
  category: 'all',
  search: '',
  receiveMode: 'delivery',
  activeModal: null,
  returnFocusTo: null,
  toastTimer: null,
  scrollObserver: null
};

/* -------------------------------------------------------------------------- */
/* Formatting and safe content helpers                                        */
/* -------------------------------------------------------------------------- */
function readCart() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '{}');
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
    return Object.fromEntries(
      Object.entries(saved)
        .filter(([id, quantity]) => MENU_ITEMS.some((item) => item.id === id) && Number.isInteger(quantity) && quantity > 0)
        .map(([id, quantity]) => [id, Math.min(quantity, 99)])
    );
  } catch (error) {
    return {};
  }
}

function money(amount) {
  return new Intl.NumberFormat('ru-RU').format(amount) + ' ₽';
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function icon(name) {
  return `<svg class="icon" aria-hidden="true"><use href="#i-${escapeHtml(name)}"></use></svg>`;
}

function getItem(itemId) {
  return MENU_ITEMS.find((item) => item.id === itemId) || null;
}

function getCartCount() {
  return Object.values(appState.cart).reduce((sum, quantity) => sum + quantity, 0);
}

function getCartTotal() {
  return Object.entries(appState.cart).reduce((sum, [itemId, quantity]) => {
    const item = getItem(itemId);
    return sum + (item ? item.price * quantity : 0);
  }, 0);
}

function getVisibleItems() {
  const query = appState.search.trim().toLocaleLowerCase('ru');
  const categoryItems = MENU_ITEMS.filter((item) => {
    if (appState.category === 'all') {
      return query ? true : item.featured;
    }
    return item.category === appState.category;
  });

  return categoryItems.filter((item) => {
    if (!query) return true;
    const searchable = `${item.name} ${item.description} ${item.badge}`.toLocaleLowerCase('ru');
    return searchable.includes(query);
  });
}

/* -------------------------------------------------------------------------- */
/* Menu cards, categories and search                                           */
/* -------------------------------------------------------------------------- */
function renderMenu() {
  const productGrid = document.querySelector('#productGrid');
  const results = document.querySelector('#menuResults');
  if (!productGrid || !results) return;

  const visibleItems = getVisibleItems();
  const resultWord = pluralizeItems(visibleItems.length);

  results.textContent = visibleItems.length
    ? `Показано ${visibleItems.length} ${resultWord}`
    : 'По этому запросу ничего не найдено';

  if (!visibleItems.length) {
    productGrid.innerHTML = `
      <div class="menu-empty-state">
        <strong>Такого блюда пока нет</strong>
        Попробуй изменить запрос или выбрать другую категорию.
      </div>`;
    return;
  }

  productGrid.innerHTML = visibleItems.map(renderProductCard).join('');
  observeReveals();
}

function pluralizeItems(count) {
  const lastTwo = count % 100;
  const last = count % 10;
  if (last === 1 && lastTwo !== 11) return 'позиция';
  if ([2, 3, 4].includes(last) && ![12, 13, 14].includes(lastTwo)) return 'позиции';
  return 'позиций';
}

function renderProductCard(item) {
  const safeId = escapeHtml(item.id);
  const safeName = escapeHtml(item.name);
  const safeBadge = escapeHtml(item.badge);
  const safeImage = escapeHtml(item.image);
  const safeAlt = escapeHtml(item.alt);
  const safeDescription = escapeHtml(item.description);

  return `
    <article class="product-card reveal" data-item-card="${safeId}">
      <button class="product-photo-button" type="button" data-open-product="${safeId}" aria-label="Подробнее: ${safeName}">
        <img src="${safeImage}" alt="${safeAlt}" loading="lazy" decoding="async">
        <span class="product-badge">${safeBadge}</span>
      </button>
      <div class="product-body">
        <button class="product-name" type="button" data-open-product="${safeId}">
          <h3>${safeName}</h3>
        </button>
        <p class="product-description">${safeDescription}</p>
        <div class="product-card-bottom">
          <strong class="product-price">${money(item.price)}</strong>
          <button class="add-to-cart" type="button" data-add-item="${safeId}" aria-label="Добавить ${safeName} в корзину">
            ${icon('plus')}<span>Добавить</span>
          </button>
        </div>
      </div>
    </article>`;
}

function setCategory(category) {
  appState.category = category;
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

  const searchInput = document.querySelector('#menuSearch');
  searchInput?.addEventListener('input', (event) => {
    appState.search = event.currentTarget.value;
    renderMenu();
  });

  searchInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && searchInput.value) {
      searchInput.value = '';
      appState.search = '';
      renderMenu();
    }
  });
}

/* -------------------------------------------------------------------------- */
/* Branch list                                                                */
/* -------------------------------------------------------------------------- */
function renderBranches() {
  const branchList = document.querySelector('#branchList');
  const branchSelect = document.querySelector('#branchSelect');
  if (branchList) {
    branchList.innerHTML = BRANCHES.map((branch) => {
      const address = escapeHtml(branch.address);
      const note = escapeHtml(branch.note);
      const url = `https://2gis.ru/blagoveshensk/search/${encodeURIComponent(branch.address)}`;
      return `
        <a class="branch-card reveal" href="${url}" target="_blank" rel="noopener">
          <span class="branch-card-pin">${icon('pin')}</span>
          <span class="branch-card-copy"><strong>${address}</strong><small>${note}</small></span>
          <span class="branch-card-arrow">${icon('arrow')}</span>
        </a>`;
    }).join('');
  }

  if (branchSelect) {
    branchSelect.innerHTML = BRANCHES.map((branch) => {
      const address = escapeHtml(branch.address);
      return `<option value="${address}">${address}</option>`;
    }).join('');
  }

  observeReveals();
}

/* -------------------------------------------------------------------------- */
/* Product detail dialog                                                      */
/* -------------------------------------------------------------------------- */
function openProduct(itemId, opener) {
  const item = getItem(itemId);
  const modal = document.querySelector('#productModal');
  if (!item || !modal) return;

  appState.returnFocusTo = opener || document.activeElement;
  document.querySelector('#productModalImage').src = item.image;
  document.querySelector('#productModalImage').alt = item.alt;
  document.querySelector('#productModalTitle').textContent = item.name;
  document.querySelector('#productModalDescription').textContent = item.description;
  document.querySelector('#productModalPrice').textContent = money(item.price);
  document.querySelector('#productModalTag').textContent = item.badge;
  document.querySelector('#productModalAdd').dataset.addItem = item.id;

  showModal(modal);
  window.requestAnimationFrame(() => document.querySelector('#productModalAdd')?.focus());
}

function closeProduct() {
  closeModal(document.querySelector('#productModal'));
}

/* -------------------------------------------------------------------------- */
/* Cart state and drawer                                                      */
/* -------------------------------------------------------------------------- */
function saveCart() {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(appState.cart));
  } catch (error) {
    // The order still works for this page view if storage is unavailable.
  }
  renderCart();
  animateCartCount();
}

function addItem(itemId, sourceButton) {
  const item = getItem(itemId);
  if (!item) return;

  appState.cart[itemId] = Math.min((appState.cart[itemId] || 0) + 1, 99);
  saveCart();

  if (sourceButton?.closest('#productModal')) {
    closeProduct();
  } else if (sourceButton) {
    showAddedState(sourceButton);
  }

  showToast(`${item.name} добавлена в корзину`);
}

function changeQuantity(itemId, delta) {
  if (!getItem(itemId)) return;
  const nextQuantity = (appState.cart[itemId] || 0) + delta;

  if (nextQuantity <= 0) {
    delete appState.cart[itemId];
  } else {
    appState.cart[itemId] = Math.min(nextQuantity, 99);
  }

  saveCart();
}

function renderCart() {
  const content = document.querySelector('#cartContent');
  const checkoutArea = document.querySelector('#checkoutArea');
  if (!content || !checkoutArea) return;

  const count = getCartCount();
  const total = getCartTotal();
  updateCartIndicators(count, total);
  checkoutArea.classList.toggle('hidden', count === 0);

  if (!count) {
    content.innerHTML = `
      <div class="cart-empty">
        <strong>Пока ничего нет</strong>
        Выбери блюдо в меню — и оно появится здесь.
        <a href="#menu" data-close-cart>Перейти к меню →</a>
      </div>`;
    return;
  }

  const remaining = Math.max(DELIVERY_THRESHOLD - total, 0);
  const progress = Math.min((total / DELIVERY_THRESHOLD) * 100, 100);
  const suggestions = getSuggestions(remaining);

  content.innerHTML = `
    <div class="cart-lines">${Object.entries(appState.cart).map(renderCartLine).join('')}</div>
    ${renderCartSuggestions(suggestions)}
    <div class="delivery-meter">
      <div class="delivery-meter-label">
        <span>${remaining ? `До бесплатной доставки ещё <strong>${money(remaining)}</strong>` : 'Порог бесплатной доставки достигнут'}</span>
        <b>${Math.round(progress)}%</b>
      </div>
      <div class="delivery-meter-track"><div class="delivery-meter-fill" style="width:${progress}%"></div></div>
    </div>
    <div class="cart-total"><span>Итого за блюда</span><strong>${money(total)}</strong></div>`;

  syncReceiveModeControls();
}

function renderCartLine([itemId, quantity]) {
  const item = getItem(itemId);
  if (!item) return '';
  return `
    <div class="cart-line">
      <div><strong class="cart-line-name">${escapeHtml(item.name)}</strong><small class="cart-line-unit">${money(item.price)} за порцию</small></div>
      <div class="cart-quantity">
        <button class="quantity-button" type="button" data-change-quantity="-1" data-item-id="${escapeHtml(item.id)}" aria-label="Уменьшить количество">${icon('minus')}</button>
        <span>${quantity}</span>
        <button class="quantity-button" type="button" data-change-quantity="1" data-item-id="${escapeHtml(item.id)}" aria-label="Увеличить количество">${icon('plus')}</button>
      </div>
      <strong class="cart-line-price">${money(item.price * quantity)}</strong>
    </div>`;
}

function getSuggestions(remaining) {
  if (!remaining) return [];
  return MENU_ITEMS
    .filter((item) => item.category === 'snack' && !appState.cart[item.id])
    .slice(0, 2);
}

function renderCartSuggestions(items) {
  if (!items.length) return '';
  return `
    <div class="cart-suggestions">
      <strong class="cart-suggestions-title">Добавить к заказу</strong>
      <div class="cart-suggestion-list">${items.map((item) => `
        <button type="button" data-add-item="${escapeHtml(item.id)}">${escapeHtml(item.name)} · ${money(item.price)}</button>`).join('')}
      </div>
    </div>`;
}

function updateCartIndicators(count = getCartCount(), total = getCartTotal()) {
  document.querySelectorAll('[data-cart-count]').forEach((node) => {
    node.textContent = String(count);
  });
  document.querySelectorAll('[data-cart-total]').forEach((node) => {
    node.textContent = money(total);
  });
}

function animateCartCount() {
  document.querySelectorAll('[data-cart-count]').forEach((node) => {
    node.classList.remove('is-bumping');
    void node.offsetWidth;
    node.classList.add('is-bumping');
  });
}

function openCart(opener) {
  const modal = document.querySelector('#cartModal');
  appState.returnFocusTo = opener || document.activeElement;
  renderCart();
  showModal(modal);
  syncReceiveModeControls();
  window.requestAnimationFrame(() => document.querySelector('[data-close-cart]')?.focus());
}

function closeCart() {
  closeModal(document.querySelector('#cartModal'));
}

/* -------------------------------------------------------------------------- */
/* Delivery and pickup selection                                              */
/* -------------------------------------------------------------------------- */
function setReceiveMode(mode) {
  if (!['delivery', 'pickup'].includes(mode)) return;
  appState.receiveMode = mode;
  syncReceiveModeControls();
}

function syncReceiveModeControls() {
  document.querySelectorAll('[data-mode-option]').forEach((button) => {
    const active = button.dataset.modeOption === appState.receiveMode;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });

  document.querySelectorAll('input[name="receiveMode"]').forEach((input) => {
    input.checked = input.value === appState.receiveMode;
  });

  const pickup = appState.receiveMode === 'pickup';
  const branchField = document.querySelector('#branchField');
  const addressField = document.querySelector('#addressField');
  const addressInput = document.querySelector('#customerAddress');

  branchField?.classList.toggle('hidden', !pickup);
  addressField?.classList.toggle('hidden', pickup);
  if (addressInput) addressInput.required = !pickup;
}

function bindReceiveMode() {
  document.querySelectorAll('[data-mode-option]').forEach((button) => {
    button.addEventListener('click', () => setReceiveMode(button.dataset.modeOption));
  });

  document.querySelectorAll('input[name="receiveMode"]').forEach((input) => {
    input.addEventListener('change', () => {
      if (input.checked) setReceiveMode(input.value);
    });
  });

  syncReceiveModeControls();
}

/* -------------------------------------------------------------------------- */
/* Dialog controls and focus management                                       */
/* -------------------------------------------------------------------------- */
function showModal(modal) {
  if (!modal) return;
  document.querySelectorAll('.modal-layer.is-open').forEach((openLayer) => {
    if (openLayer !== modal) closeModal(openLayer, false);
  });
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('has-overlay');
  appState.activeModal = modal;
}

function closeModal(modal, restoreFocus = true) {
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  const anotherModalOpen = document.querySelector('.modal-layer.is-open');
  if (!anotherModalOpen) {
    document.body.classList.remove('has-overlay');
    appState.activeModal = null;
  }
  if (restoreFocus && appState.returnFocusTo instanceof HTMLElement) {
    appState.returnFocusTo.focus({ preventScroll: true });
  }
}

function closeActiveModal() {
  if (!appState.activeModal) return;
  closeModal(appState.activeModal);
}

function trapModalFocus(event) {
  if (event.key !== 'Tab' || !appState.activeModal) return;
  const focusable = appState.activeModal.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );
  const visible = [...focusable].filter((node) => !node.closest('.hidden'));
  if (!visible.length) return;
  const first = visible[0];
  const last = visible[visible.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/* -------------------------------------------------------------------------- */
/* Mobile navigation and page motion                                          */
/* -------------------------------------------------------------------------- */
function bindMobileNavigation() {
  const toggle = document.querySelector('#menuToggle');
  const nav = document.querySelector('#mobileNav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Открыть меню');
    });
  });
}

function observeReveals() {
  const hiddenItems = document.querySelectorAll('.reveal:not(.is-visible)');
  if (!hiddenItems.length) return;

  if (!('IntersectionObserver' in window)) {
    hiddenItems.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  if (appState.scrollObserver) appState.scrollObserver.disconnect();
  appState.scrollObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

  hiddenItems.forEach((item) => appState.scrollObserver.observe(item));
}

function bindScrollProgress() {
  const header = document.querySelector('#siteHeader');
  let scheduled = false;

  const update = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    header?.style.setProperty('--page-progress', `${Math.min(progress * 100, 100)}%`);
    scheduled = false;
  };

  window.addEventListener('scroll', () => {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(update);
  }, { passive: true });
  update();
}

function showAddedState(button) {
  if (!button) return;
  const label = button.querySelector('span');
  const originalLabel = label?.textContent || 'Добавить';
  button.classList.add('is-added');
  button.innerHTML = `${icon('check')}<span>Добавлено</span>`;
  window.clearTimeout(button._restoreTimeout);
  button._restoreTimeout = window.setTimeout(() => {
    if (!button.isConnected) return;
    button.classList.remove('is-added');
    button.innerHTML = `${icon('plus')}<span>${escapeHtml(originalLabel)}</span>`;
  }, 1050);
}

function showToast(message) {
  const toast = document.querySelector('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(appState.toastTimer);
  appState.toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2100);
}

/* -------------------------------------------------------------------------- */
/* Order message and Telegram handoff                                         */
/* -------------------------------------------------------------------------- */
function buildOrderMessage(formData) {
  const lines = Object.entries(appState.cart).map(([itemId, quantity]) => {
    const item = getItem(itemId);
    if (!item) return '';
    return `• ${item.name} × ${quantity} — ${money(item.price * quantity)}`;
  }).filter(Boolean);

  const isPickup = formData.get('receiveMode') === 'pickup';
  const details = [
    'Здравствуйте! Хочу оформить заказ в «Анис».',
    '',
    ...lines,
    '',
    `Итого за блюда: ${money(getCartTotal())}`,
    `Получение: ${isPickup ? 'самовывоз' : 'доставка'}`,
    isPickup ? `Филиал: ${formData.get('branch')}` : `Адрес: ${formData.get('address')}`,
    `Имя: ${formData.get('name')}`,
    `Телефон: ${formData.get('phone')}`,
    formData.get('comment') ? `Комментарий: ${formData.get('comment')}` : '',
    '',
    'Подтвердите, пожалуйста, наличие, стоимость доставки и время.'
  ];

  return details.filter(Boolean).join('\n');
}

function submitOrder(event) {
  event.preventDefault();
  if (!getCartCount()) {
    showToast('Сначала добавь блюда в корзину');
    return;
  }

  const formData = new FormData(event.currentTarget);
  const message = buildOrderMessage(formData);
  const shareUrl = `${TELEGRAM_SHARE_URL}?url=${encodeURIComponent(BUSINESS_CARD_URL)}&text=${encodeURIComponent(message)}`;
  const telegramWindow = window.open(shareUrl, '_blank');

  if (!telegramWindow) {
    showToast('Браузер заблокировал новое окно. Разреши открытие Telegram.');
    return;
  }
  // The share URL is encoded locally; detach the new page from this window.
  telegramWindow.opener = null;
  showToast('Отправь подготовленный текст менеджеру в Telegram');
}

/* -------------------------------------------------------------------------- */
/* Event wiring                                                               */
/* -------------------------------------------------------------------------- */
function bindDocumentEvents() {
  document.addEventListener('click', (event) => {
    const addButton = event.target.closest('[data-add-item]');
    if (addButton) {
      addItem(addButton.dataset.addItem, addButton);
      return;
    }

    const quickAdd = event.target.closest('[data-quick-add]');
    if (quickAdd) {
      addItem(quickAdd.dataset.quickAdd, quickAdd);
      return;
    }

    const openProductButton = event.target.closest('[data-open-product]');
    if (openProductButton) {
      openProduct(openProductButton.dataset.openProduct, openProductButton);
      return;
    }

    const quantityButton = event.target.closest('[data-change-quantity]');
    if (quantityButton) {
      changeQuantity(quantityButton.dataset.itemId, Number(quantityButton.dataset.changeQuantity));
      return;
    }

    const openCartButton = event.target.closest('[data-open-cart]');
    if (openCartButton) {
      openCart(openCartButton);
      return;
    }

    if (event.target.closest('[data-close-product]')) {
      closeProduct();
      return;
    }

    if (event.target.closest('[data-close-cart]')) {
      closeCart();
      return;
    }

    if (event.target.classList.contains('modal-layer')) {
      closeModal(event.target);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeActiveModal();
    trapModalFocus(event);
  });
}

function bindFaqAccordion() {
  document.querySelectorAll('.faq-item').forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      document.querySelectorAll('.faq-item').forEach((sibling) => {
        if (sibling !== item) sibling.open = false;
      });
    });
  });
}

function bindCheckout() {
  const form = document.querySelector('#checkoutForm');
  form?.addEventListener('submit', submitOrder);
}

/* -------------------------------------------------------------------------- */
/* Application boot                                                           */
/* -------------------------------------------------------------------------- */
function initAnisSite() {
  renderMenu();
  renderBranches();
  renderCart();
  bindMenuControls();
  bindReceiveMode();
  bindMobileNavigation();
  bindDocumentEvents();
  bindFaqAccordion();
  bindCheckout();
  bindScrollProgress();
  observeReveals();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAnisSite, { once: true });
} else {
  initAnisSite();
}
