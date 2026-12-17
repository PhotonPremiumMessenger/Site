'use strict';

const products = [
  { id: 'pork-neck', name: 'Шашлык «Свинина»', type: 'СВИНИНА', category: 'pork', description: 'Из свиной шейки · 300 г', price: 849, imagePosition: '67% 55%' },
  { id: 'pork-ribs', name: 'Рёбрышки «Свинина»', type: 'СВИНИНА', category: 'pork', description: 'Свиные рёбрышки · 280 г', price: 849, imagePosition: '81% 72%' },
  { id: 'chicken-wings', name: 'Крылышки шашлык', type: 'КУРИЦА', category: 'chicken', description: 'Шашлык из крылышек · 280 г', price: 649, imagePosition: '59% 66%' }
];

const state = { category: 'all', query: '', sort: 'default', cart: new Map(), previousFocus: null };
const productGrid = document.querySelector('#productGrid');
const cartDrawer = document.querySelector('#cartDrawer');
const cartScrim = document.querySelector('#cartScrim');
const cartItems = document.querySelector('#cartItems');
const cartEmpty = document.querySelector('#cartEmpty');
const cartBottom = document.querySelector('#cartBottom');
const toast = document.querySelector('#toast');
let toastTimer;

const formatPrice = (value) => `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;
const totalQuantity = () => [...state.cart.values()].reduce((sum, quantity) => sum + quantity, 0);
const totalPrice = () => [...state.cart.entries()].reduce((sum, [id, quantity]) => {
  const product = products.find((item) => item.id === id);
  return sum + product.price * quantity;
}, 0);

function announce(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2300);
}

function setQuantity(id, quantity) {
  if (quantity < 1) state.cart.delete(id);
  else state.cart.set(id, quantity);
  renderProducts();
  renderCart();
}

function makeProductCard(product, index) {
  const quantity = state.cart.get(product.id) || 0;
  const card = document.createElement('article');
  card.className = 'product-card';
  card.innerHTML = `
    <div class="product-card__visual">
      <img src="images/ember-table.jpg" alt="Художественная иллюстрация шашлыка на углях" loading="lazy" style="object-position:${product.imagePosition}">
      <span class="product-card__index">0${index + 1}</span>
    </div>
    <div class="product-card__body">
      <span class="product-card__type">${product.type}</span>
      <h3>${product.name}</h3>
      <p class="product-card__desc">${product.description}</p>
      <div class="product-card__bottom">
        <strong class="product-card__price">${formatPrice(product.price)} <small>за порцию</small></strong>
        ${quantity ? `<div class="product-card__quantity" aria-label="Количество ${product.name}"><button class="quantity-button" type="button" data-quantity="-1" data-id="${product.id}" aria-label="Убрать одну порцию"><svg class="icon"><use href="#i-minus"/></svg></button><span>${quantity}</span><button class="quantity-button" type="button" data-quantity="1" data-id="${product.id}" aria-label="Добавить одну порцию"><svg class="icon"><use href="#i-plus"/></svg></button></div>` : `<button class="add-button" type="button" data-add="${product.id}" aria-label="Добавить ${product.name} в корзину"><svg class="icon"><use href="#i-plus"/></svg></button>`}
      </div>
    </div>`;
  return card;
}

function renderProducts() {
  const query = state.query.trim().toLocaleLowerCase('ru');
  let visible = products.filter((product) => {
    const matchesCategory = state.category === 'all' || product.category === state.category;
    const matchesQuery = !query || `${product.name} ${product.type} ${product.description}`.toLocaleLowerCase('ru').includes(query);
    return matchesCategory && matchesQuery;
  });
  if (state.sort === 'price-asc') visible = visible.sort((a, b) => a.price - b.price);
  if (state.sort === 'price-desc') visible = visible.sort((a, b) => b.price - a.price);
  if (state.sort === 'name') visible = visible.sort((a, b) => a.name.localeCompare(b.name, 'ru'));

  document.querySelector('#menuResults').textContent = `${visible.length} ${visible.length === 1 ? 'блюдо' : visible.length > 1 && visible.length < 5 ? 'блюда' : 'блюд'}`;
  productGrid.replaceChildren();
  if (!visible.length) {
    productGrid.innerHTML = '<div class="no-results"><strong>Не нашли такое блюдо</strong><span>Попробуй изменить запрос или выбрать другую категорию.</span></div>';
    return;
  }
  visible.forEach((product) => productGrid.append(makeProductCard(product, products.indexOf(product))));
}

function renderCart() {
  const count = totalQuantity();
  document.querySelectorAll('[data-cart-count]').forEach((node) => { node.textContent = count; });
  document.querySelector('#cartHeadCount').textContent = `(${count})`;
  document.querySelector('#cartTotal').textContent = formatPrice(totalPrice());
  const isEmpty = count === 0;
  cartEmpty.hidden = !isEmpty;
  cartBottom.hidden = isEmpty;
  cartItems.hidden = isEmpty;
  cartItems.replaceChildren();

  for (const [id, quantity] of state.cart) {
    const product = products.find((item) => item.id === id);
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <div><strong class="cart-item__name">${product.name}</strong><div class="cart-item__meta">${product.description} · ${formatPrice(product.price)} за порцию</div></div>
      <strong class="cart-item__price">${formatPrice(product.price * quantity)}</strong>
      <div class="cart-item__controls"><button class="quantity-button" type="button" data-cart-quantity="-1" data-id="${id}" aria-label="Уменьшить количество"><svg class="icon"><use href="#i-minus"/></svg></button><span>${quantity}</span><button class="quantity-button" type="button" data-cart-quantity="1" data-id="${id}" aria-label="Увеличить количество"><svg class="icon"><use href="#i-plus"/></svg></button></div>`;
    cartItems.append(row);
  }
}

function openCart() {
  state.previousFocus = document.activeElement;
  cartScrim.hidden = false;
  cartDrawer.inert = false;
  cartDrawer.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => {
    cartScrim.classList.add('is-open');
    cartDrawer.classList.add('is-open');
    document.body.classList.add('cart-open');
    document.querySelector('#closeCart').focus();
  });
}

function closeCart() {
  cartScrim.classList.remove('is-open');
  cartDrawer.classList.remove('is-open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  cartDrawer.inert = true;
  document.body.classList.remove('cart-open');
  window.setTimeout(() => { cartScrim.hidden = true; }, 260);
  if (state.previousFocus instanceof HTMLElement) state.previousFocus.focus();
}

function orderSummary() {
  const lines = [...state.cart.entries()].map(([id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return `${product.name} — ${quantity} × ${formatPrice(product.price)} = ${formatPrice(product.price * quantity)}`;
  });
  return `Заказ в «На Шампурах», Якутск\n${lines.join('\n')}\nИтого по меню: ${formatPrice(totalPrice())}\n\nПрошу подтвердить наличие и способ получения.\nТелефон кафе: +7 924 871-01-81`;
}

async function shareOrder() {
  const text = orderSummary();
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Заказ в «На Шампурах»', text });
    } catch (error) {
      if (error.name !== 'AbortError') announce('Не удалось открыть меню отправки. Позвони в кафе.');
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    announce('Заказ скопирован — вставь его в удобное приложение или позвони в кафе.');
  } catch {
    announce('Позвони по номеру +7 924 871‑01‑81 и назови блюда из корзины.');
  }
}

document.querySelectorAll('[data-open-cart]').forEach((button) => button.addEventListener('click', openCart));
document.querySelectorAll('[data-close-cart]').forEach((button) => button.addEventListener('click', closeCart));
document.querySelector('#closeCart').addEventListener('click', closeCart);
cartScrim.addEventListener('click', closeCart);
document.querySelector('#shareOrder').addEventListener('click', shareOrder);

document.addEventListener('click', (event) => {
  const add = event.target.closest('[data-add]');
  if (add) {
    const id = add.dataset.add;
    setQuantity(id, (state.cart.get(id) || 0) + 1);
    announce('Добавили в заказ');
    return;
  }
  const cardQuantity = event.target.closest('[data-quantity]');
  if (cardQuantity) {
    const id = cardQuantity.dataset.id;
    setQuantity(id, (state.cart.get(id) || 0) + Number(cardQuantity.dataset.quantity));
    return;
  }
  const cartQuantity = event.target.closest('[data-cart-quantity]');
  if (cartQuantity) {
    const id = cartQuantity.dataset.id;
    setQuantity(id, (state.cart.get(id) || 0) + Number(cartQuantity.dataset.cartQuantity));
  }
});

document.querySelectorAll('[data-category]').forEach((button) => {
  button.addEventListener('click', () => {
    state.category = button.dataset.category;
    document.querySelectorAll('[data-category]').forEach((tab) => {
      const active = tab === button;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-pressed', String(active));
    });
    renderProducts();
  });
});

document.querySelector('#menuSearch').addEventListener('input', (event) => {
  state.query = event.target.value;
  document.querySelector('#searchClear').hidden = !state.query;
  renderProducts();
});
document.querySelector('#searchClear').addEventListener('click', () => {
  const input = document.querySelector('#menuSearch');
  input.value = '';
  state.query = '';
  document.querySelector('#searchClear').hidden = true;
  renderProducts();
  input.focus();
});
document.querySelector('#menuSort').addEventListener('change', (event) => {
  state.sort = event.target.value;
  renderProducts();
});

const navToggle = document.querySelector('.nav-toggle');
const mobileNav = document.querySelector('#mobileNav');
navToggle.addEventListener('click', () => {
  const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!isOpen));
  mobileNav.classList.toggle('is-open', !isOpen);
});
mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  navToggle.setAttribute('aria-expanded', 'false');
  mobileNav.classList.remove('is-open');
}));

document.addEventListener('keydown', (event) => {
  if (!cartDrawer.classList.contains('is-open')) return;
  if (event.key === 'Escape') {
    closeCart();
    return;
  }
  if (event.key === 'Tab') {
    const focusable = [...cartDrawer.querySelectorAll('button:not(:disabled), a[href], select, input')]
      .filter((element) => !element.hidden && element.getAttribute('aria-hidden') !== 'true');
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});
document.querySelector('#year').textContent = new Date().getFullYear();

renderProducts();
renderCart();
