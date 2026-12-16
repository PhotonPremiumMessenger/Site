(() => {
  'use strict';

  const BUSINESS = {
    name: 'Doner Kebab',
    phone: '79145644913',
    address: 'Благовещенск, Политехническая улица, 13',
    card: 'https://2gis.ru/blagoveshchensk/firm/70000001065979882',
    whatsapp: 'https://wa.me/79145644913'
  };

  // Позиции и цены переписаны из карточки 2ГИС. Вес и недостающие названия не добавляются.
  const products = [
    { id: 'shawarma-classic', name: 'Шаурма классическая', category: 'shawarma', price: 350, image: 'shawarma.jpg', imageAlt: 'Визуализация куриной шаурмы в поджаренном лаваше', description: 'Лаваш, курица, помидор, огурец, красный лук, капуста, фирменные чесночный и красный соусы.' },
    { id: 'shawarma-signature', name: 'Шаурма Фирменная', category: 'shawarma', price: 400, image: 'shawarma.jpg', imageAlt: 'Визуализация фирменной шаурмы с курицей', description: 'Фирменная шаурма с курицей и фирменным соусом. В карточке указано как блюдо заведения.' },
    { id: 'shawarma-spicy', name: 'Шаурма Острая', category: 'shawarma', price: 380, image: 'shawarma.jpg', imageAlt: 'Визуализация острой куриной шаурмы', description: 'Курица, пекинская капуста, томат, огурец, красный лук, перец чили и фирменные соусы.' },
    { id: 'doner', name: 'Донер', category: 'doner', price: 350, image: 'shawarma.jpg', imageAlt: 'Визуализация донера с курицей и свежими овощами', description: 'Лепёшка, курица, пекинская капуста, помидор, огурец, красный лук, фирменные чесночный и красный соусы.' },
    { id: 'hamburger', name: 'Гамбургер', category: 'streetfood', price: 250, image: 'burger.jpg', imageAlt: 'Визуализация куриного гамбургера с овощами', description: 'Булка, курица, пекинская капуста, огурец, помидор, лук и фирменный соус. Состав сохранён по записи 2ГИС.' },
    { id: 'hotdog', name: 'Хот-дог', category: 'streetfood', price: 250, description: 'Булка, копчёная сосиска, лист салата, помидор, огурец, фирменный соус и соус чили.' },
    { id: 'fries', name: 'Картошка фри в панировке', category: 'snacks', price: 200, image: 'snacks.jpg', imageAlt: 'Визуализация порции картофеля фри с закуской', description: 'Горячая закуска из меню.' },
    { id: 'nuggets', name: 'Наггетсы · 6 шт.', category: 'snacks', price: 200, image: 'snacks.jpg', imageAlt: 'Визуализация шести куриных наггетсов с картофелем фри', description: 'Порция из шести наггетсов.' }
  ];

  const extraRecipes = [
    { ingredients: 'Лаваш, курица, пекинская капуста, помидор, огурец, сыр, красный лук, фирменные соусы.', price: 400 },
    { ingredients: 'Лаваш, курица, пекинская капуста, помидор, огурец, красный лук, фирменные соусы.', price: 450 },
    { ingredients: 'Лаваш, курица, пекинская капуста, помидор, огурец, сыр, красный лук, фирменные соусы.', price: 500 },
    { ingredients: 'Лаваш, курица, помидор, солёный огурец, красный лук, картофель и фирменные соусы.', price: 400 },
    { ingredients: 'Пекинская капуста, помидор, лук, картофель, солёный огурец и фирменные соусы; мясо в записи состава не указано.', price: 350 }
  ];

  const beverageGroups = [
    { id: 'coffee', name: 'Кофе с собой', category: 'drinks', count: 6, prices: [100, 50], description: 'В 2ГИС указано 6 позиций по 50 и 100 ₽; конкретные названия напитков в текстовой версии меню не раскрыты.' },
    { id: 'tea', name: 'Чай с собой', category: 'drinks', count: 4, prices: [70, 50], description: 'В 2ГИС указано 4 позиции по 50 и 70 ₽; конкретные варианты в текстовой версии меню не раскрыты.' }
  ];

  const reviews = [
    { author: 'Ная Костильян', quote: 'Шаурма вкусная, шаурмист готовит в перчатках и маске, волосы убраны, в помещении чисто и нету неприятного запаха, большой выбор меню, лаваш хрустящий, мясо вкусное и много начинки, так же есть столик и стул, брала там в первый раз, и не пожалела, буду заходить ещё)' },
    { author: 'Мрак Голова', quote: 'Часто посещаю данное место, всегда очень вкусная шаурма!' },
    { author: 'Ника Новожонова', quote: 'Отличное место! Очень приветливые люди, подняли настроение и приготовили очень вкусную фирменную шаурму!' }
  ];

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];
  const money = (value) => `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;
  const safe = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const grid = $('#menuGrid');
  const searchInput = $('#search');
  let activeCategory = 'all';
  let cart = loadCart();
  let previousFocus = null;
  let toastTimer;

  function loadCart() {
    try {
      const stored = JSON.parse(localStorage.getItem('doner-kebab-cart-v1') || '{}');
      return stored && typeof stored === 'object' ? stored : {};
    } catch (_) { return {}; }
  }

  function saveCart() {
    try { localStorage.setItem('doner-kebab-cart-v1', JSON.stringify(cart)); } catch (_) { /* cart remains usable for this visit */ }
  }

  function categoryName(category) {
    return ({ shawarma: 'Шаурма', doner: 'Донер', streetfood: 'Стритфуд', snacks: 'Закуски', drinks: 'Напитки' })[category] || category;
  }

  function renderMenu() {
    const query = searchInput.value.trim().toLocaleLowerCase('ru');
    const visible = products.filter((product) => (activeCategory === 'all' || product.category === activeCategory) && `${product.name} ${product.description} ${categoryName(product.category)}`.toLocaleLowerCase('ru').includes(query));
    const showDrinks = (activeCategory === 'all' || activeCategory === 'drinks') && beverageGroups.some((group) => `${group.name} ${group.description}`.toLocaleLowerCase('ru').includes(query));
    const categories = ['all', 'shawarma', 'doner', 'streetfood', 'snacks', 'drinks'];
    const sourceCounts = { all: 22, shawarma: 7, doner: 1, streetfood: 2, snacks: 2, drinks: 10 };
    for (const category of categories) {
      const target = $(`[data-count-category="${category}"]`);
      if (target) target.textContent = sourceCounts[category];
    }
    const count = visible.length + (showDrinks ? beverageGroups.length : 0);
    $('#menuCount').textContent = `ПОЗИЦИЙ: ${query ? count : (activeCategory === 'all' ? 22 : sourceCounts[activeCategory])}${query ? ` · ПОИСК «${safe(searchInput.value.trim())}»` : ''}`;
    let cards = visible.map((product, index) => `<article class="menu-card">${product.image ? `<div class="menu-card__visual"><img src="images/${safe(product.image)}" alt="${safe(product.imageAlt)}" loading="lazy"><span>ВИЗУАЛИЗАЦИЯ</span></div>` : ''}<div class="menu-card__top"><span class="menu-card__category">${safe(categoryName(product.category))}</span><span class="menu-card__index">DK / ${String(index + 1).padStart(2, '0')}</span></div><h3>${safe(product.name)}</h3><p>${safe(product.description)}</p><div class="menu-card__bottom"><strong class="menu-card__price">${money(product.price)}</strong><button class="add-button" type="button" data-add="${safe(product.id)}" aria-label="Добавить ${safe(product.name)} в корзину">+</button></div></article>`).join('');
    if (showDrinks) cards += beverageGroups.filter((group) => `${group.name} ${group.description}`.toLocaleLowerCase('ru').includes(query)).map((group) => `<article class="menu-card"><div class="menu-card__top"><span class="menu-card__category">НАПИТКИ · ${group.count} ПОЗИЦИЙ</span><span class="menu-card__index">DK / 0${group.id === 'coffee' ? '9' : '10'}</span></div><h3>${safe(group.name)}</h3><p>${safe(group.description)}</p><div class="menu-card__variants">${group.prices.map((price) => `<button class="variant-add" type="button" data-add-group="${group.id}" data-price="${price}">Добавить · ${money(price)}</button>`).join('')}</div></article>`).join('');
    grid.innerHTML = cards || '<p class="empty-state">Ничего не найдено. Попробуйте другой запрос.</p>';
    const extraVisible = (activeCategory === 'all' || activeCategory === 'shawarma') && (!query || ['шаурма', 'состав', 'курица', 'лаваш', 'сыр', 'соус', 'картофель'].some((term) => term.includes(query) || query.includes(term)));
    const extra = $('#extraRecipes');
    if (extra) extra.classList.toggle('hidden', !extraVisible);
    const recipeList = $('#extraRecipeList');
    if (recipeList) recipeList.innerHTML = extraRecipes.map((recipe, index) => `<article><span>СОСТАВ ${String(index + 1).padStart(2, '0')}</span><p>${safe(recipe.ingredients)}</p><b>${money(recipe.price)}</b></article>`).join('');
  }

  function renderReviews() {
    $('#reviewGrid').innerHTML = reviews.map((review) => `<figure class="review-card"><div class="review-stars" aria-label="Положительный отзыв">★★★★★</div><blockquote>«${safe(review.quote)}»</blockquote><figcaption>${safe(review.author)}<small>Отзыв на карточке 2ГИС · <a href="https://2gis.ru/blagoveshchensk/firm/70000001065979882/tab/reviews" target="_blank" rel="noopener">перейти к отзывам ↗</a></small></figcaption></figure>`).join('');
  }

  function cartQuantity() { return Object.values(cart).reduce((total, line) => total + line.quantity, 0); }
  function cartTotal() { return Object.values(cart).reduce((total, line) => total + line.price * line.quantity, 0); }

  function updateCartUI() {
    const count = cartQuantity();
    const total = cartTotal();
    $$('[data-cart-count]').forEach((node) => { node.textContent = count; });
    $$('[data-cart-total]').forEach((node) => { node.textContent = money(total); });
    const body = $('#cartBody');
    const checkout = $('#checkoutForm');
    if (!count) {
      body.innerHTML = '<div class="cart-empty">Корзина пока пуста.<br>Выберите, что добавить к заказу.<br><a href="#menu" data-close-cart>СМОТРЕТЬ МЕНЮ ↓</a></div>';
      checkout.classList.add('hidden');
      return;
    }
    checkout.classList.remove('hidden');
    const lines = Object.entries(cart).map(([id, line]) => `<div class="cart-line"><div><h3>${safe(line.name)}</h3><small>${money(line.price)} за шт.</small></div><div class="quantity"><button type="button" data-quantity="-1" data-id="${safe(id)}" aria-label="Уменьшить ${safe(line.name)}">−</button><span>${line.quantity}</span><button type="button" data-quantity="1" data-id="${safe(id)}" aria-label="Увеличить ${safe(line.name)}">+</button></div><strong class="cart-line__total">${money(line.price * line.quantity)}</strong></div>`).join('');
    body.innerHTML = `${lines}<div class="cart-total"><span>ИТОГО</span><strong>${money(total)}</strong></div>`;
    updateReceipt();
  }

  function addToCart(item, price = item.price, name = item.name) {
    if (!cart[item.id]) cart[item.id] = { name, price, quantity: 0 };
    cart[item.id].quantity += 1;
    saveCart(); updateCartUI(); showToast(`${name} добавлено в заказ`);
  }

  function changeQuantity(id, amount) {
    if (!cart[id]) return;
    cart[id].quantity += amount;
    if (cart[id].quantity <= 0) delete cart[id];
    saveCart(); updateCartUI();
  }

  function showToast(message) {
    const toast = $('#toast'); toast.textContent = message; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2100);
  }

  function openCart() {
    previousFocus = document.activeElement;
    $('#cartOverlay').classList.add('open'); $('#cartOverlay').setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    updateCartUI(); setTimeout(() => $('.close').focus(), 30);
  }

  function closeCart() {
    $('#cartOverlay').classList.remove('open'); $('#cartOverlay').setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
  }

  function updateReceipt() {
    const receipt = $('#receipt');
    if (!receipt) return;
    const entries = Object.values(cart).map((line) => `${line.name} × ${line.quantity} — ${money(line.price * line.quantity)}`);
    receipt.textContent = entries.length ? `${entries.join('\n')}\nИТОГО: ${money(cartTotal())}` : '';
  }

  function setupDelivery() {
    const delivery = $('input[name="receive"][value="delivery"]');
    const pickup = $('input[name="receive"][value="pickup"]');
    const addressWrap = $('#addressWrap');
    const addressInput = $('[name="address"]', addressWrap);
    const update = () => {
      const isPickup = pickup.checked;
      addressWrap.classList.toggle('hidden', isPickup);
      addressInput.required = !isPickup;
      addressInput.disabled = isPickup;
      $('#pickupInfo').classList.toggle('hidden', !isPickup);
    };
    delivery.addEventListener('change', update); pickup.addEventListener('change', update); update();
  }

  function buildOrderMessage(formData) {
    const mode = formData.get('receive') === 'pickup' ? 'Самовывоз' : 'Доставка';
    const lines = Object.values(cart).map((line) => `• ${line.name} × ${line.quantity} — ${money(line.price * line.quantity)}`);
    const details = [
      'Здравствуйте! Хочу оформить заказ:',
      '',
      ...lines,
      '',
      `Итого: ${money(cartTotal())}`,
      `Получение: ${mode}`,
      mode === 'Самовывоз' ? `Адрес: ${BUSINESS.address}` : `Адрес доставки: ${formData.get('address')}`,
      `Имя: ${formData.get('name')}`,
      `Телефон: ${formData.get('phone')}`,
      formData.get('comment') ? `Комментарий: ${formData.get('comment')}` : '',
      '',
      'Пожалуйста, подтвердите заказ и уточните время.'
    ].filter((line) => line !== '');
    return details.join('\n');
  }

  grid.addEventListener('click', (event) => {
    const variant = event.target.closest('[data-add-group]');
    if (variant) {
      const group = beverageGroups.find((item) => item.id === variant.dataset.addGroup);
      if (group) {
        const price = Number(variant.dataset.price);
        addToCart({ id: `${group.id}-${price}`, name: `${group.name} · вариант по ${money(price)}` }, price, `${group.name} · вариант по ${money(price)}`);
      }
      return;
    }
    const button = event.target.closest('[data-add]');
    if (!button) return;
    const item = products.find((product) => product.id === button.dataset.add);
    if (item) addToCart(item);
  });

  $('#cartBody').addEventListener('click', (event) => {
    const quantity = event.target.closest('[data-quantity]');
    if (quantity) changeQuantity(quantity.dataset.id, Number(quantity.dataset.quantity));
    if (event.target.closest('[data-close-cart]')) { closeCart(); location.hash = 'menu'; }
  });

  $$('.category').forEach((button) => button.addEventListener('click', () => {
    activeCategory = button.dataset.category;
    $$('.category').forEach((candidate) => { const active = candidate === button; candidate.classList.toggle('active', active); candidate.setAttribute('aria-pressed', String(active)); });
    renderMenu();
  }));
  searchInput.addEventListener('input', renderMenu);
  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); searchInput.focus(); searchInput.scrollIntoView({ block: 'center' }); }
    if (event.key === 'Escape' && $('#cartOverlay').classList.contains('open')) closeCart();
  });

  $$('[data-open-cart]').forEach((button) => button.addEventListener('click', openCart));
  $$('[data-close-cart]').forEach((button) => button.addEventListener('click', closeCart));
  $('#cartOverlay').addEventListener('click', (event) => { if (event.target === $('#cartOverlay')) closeCart(); });
  $('#checkoutForm').addEventListener('submit', (event) => {
    event.preventDefault();
    if (!cartQuantity()) { showToast('Добавьте блюда в заказ'); return; }
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const message = buildOrderMessage(new FormData(form));
    const url = `${BUSINESS.whatsapp}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  const mobileToggle = $('.nav__mobile');
  mobileToggle.addEventListener('click', () => {
    const open = mobileToggle.getAttribute('aria-expanded') !== 'true';
    mobileToggle.setAttribute('aria-expanded', String(open));
    $('.mobile-links').classList.toggle('open', open);
    mobileToggle.textContent = open ? '×' : '☰';
  });
  $$('.mobile-links a').forEach((link) => link.addEventListener('click', () => { mobileToggle.setAttribute('aria-expanded', 'false'); $('.mobile-links').classList.remove('open'); mobileToggle.textContent = '☰'; }));

  renderMenu(); renderReviews(); updateCartUI(); setupDelivery();
})();
