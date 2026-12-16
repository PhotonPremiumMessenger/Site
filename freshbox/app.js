  (() => {
    const PHONE = '79679290408';
    const WHATSAPP_CONTACT = `https://wa.me/${PHONE}`;
    const TELEGRAM_CONTACT = `https://t.me/+${PHONE}`;
    const PICKUP = 'Якутск, ул. Труда, 1';
    const FREE_DELIVERY_FROM = 1500;
    const STORAGE_KEY = 'freshbox-yakutsk-cart-v1';
    const FAVORITES_KEY = 'freshbox-yakutsk-favorites-v1';
    const MAX_ITEM_QUANTITY = 99;
    const categories = [
      { id: 'all', label: 'Всё меню' }, { id: 'sets', label: 'Сеты' }, { id: 'rolls', label: 'Роллы' },
      { id: 'pizza', label: 'Пицца' }, { id: 'burgers', label: 'Бургеры' }, { id: 'wok', label: 'WOK' },
      { id: 'shawarma', label: 'Шаурма' }, { id: 'drinks', label: 'Напитки' }, { id: 'other', label: 'Ещё' },
    ];
    const productImages = {
      joy: 'assets/joy.jpg',
      'na-chile': 'assets/na-chile.jpg',
      samurai: 'assets/samurai.jpg',
      shinobi: 'assets/shinobi.jpg',
      nikko: 'assets/nikko.jpg',
      'fresh-set': 'assets/fresh-set.jpg',
      kodzuka: 'assets/kodzuka.jpg',
      'tempura-set': 'assets/tempura-set.jpg',
      'combo-3xxx': 'assets/combo-3xxx.jpg',
      'roll-philadelphia': 'assets/roll-philadelphia.jpg',
      'roll-phil-light': 'assets/roll-phil-light.jpg',
      'roll-california-ebi': 'assets/roll-california-ebi.jpg',
      'roll-unagi-tempura': 'assets/roll-unagi-tempura.jpg',
      'roll-chicken-tempura': 'assets/roll-chicken-tempura.jpg',
      'pizza-trio': 'assets/pizza-trio.jpg',
      wok: 'assets/wok.jpg',
      burger: 'assets/burger.jpg',
      shawarma: 'assets/shawarma.jpg',
      drinks: 'assets/drinks.jpg',
      'tom-yam': 'assets/tom-yam.jpg',
    };
    const menu = [
      { id: 'joy', name: 'Радость', amount: '80 кусочков', group: 'sets', price: 3100, description: 'Большой сет для компании. Цена из меню 2ГИС.', tag: 'Для компании' },
      { id: 'na-chile', name: 'На чиле', amount: '56 кусочков', group: 'sets', price: null, description: '56 кусочков. Стоимость и состав уточните у оператора.', tag: 'Для компании' },
      { id: 'samurai', name: 'Самурай', amount: '40 кусочков', group: 'sets', price: 2050, description: 'Филадельфия, запечённая Калифорния, унаги и чиккен темпура.', tag: '40 шт.' },
      { id: 'shinobi', name: 'Синоби', amount: '24 кусочка', group: 'sets', price: 1330, description: 'Филадельфия, Киото и запечённая Калифорния.', tag: '24 шт.' },
      { id: 'nikko', name: 'Никко', amount: '24 шт. + 2 конверта', group: 'sets', price: 2010, description: 'Филадельфия, Калифорния, эби запечённый и конверт с курицей (2 шт.).', tag: 'Сет' },
      { id: 'fresh-set', name: 'Fresh', amount: '40 кусочков', group: 'sets', price: 1600, description: 'Филадельфия, Калифорния, чиккен ролл, кунсей ролл и сяке маки.', tag: '40 шт.' },
      { id: 'kodzuka', name: 'Кодзука', amount: '24 шт. + пицца 33 см', group: 'sets', price: 1600, description: 'Унаги темпура, саке темпура, кани темпура и пицца на выбор.', tag: 'Комбо' },
      { id: 'tempura-set', name: 'Темпура', amount: '32 кусочка', group: 'sets', price: 1340, description: 'Сяке темпура, кани темпура, эби темпура и унаги маки темпура.', tag: '32 шт.' },
      { id: 'combo-3xxx', name: 'Набор — 3ххх', amount: '48 кусочков', group: 'sets', price: 1700, description: 'Филадельфия, сяке маки, кунсей маки, каппа маки, Каролина и Калифорния.', tag: '48 шт.' },
      { id: 'roll-philadelphia', name: 'Филадельфия', amount: 'ролл', group: 'rolls', price: 560, description: 'Состав и порцию подтвердит оператор.', tag: 'Роллы' },
      { id: 'roll-phil-light', name: 'Филадельфия лайт', amount: 'ролл', group: 'rolls', price: 490, description: 'Состав и порцию подтвердит оператор.', tag: 'Роллы' },
      { id: 'roll-california-ebi', name: 'Калифорния эби', amount: 'ролл', group: 'rolls', price: 400, description: 'Состав и порцию подтвердит оператор.', tag: 'Роллы' },
      { id: 'roll-unagi-tempura', name: 'Унаги темпура', amount: 'горячий ролл', group: 'rolls', price: 410, description: 'Состав и порцию подтвердит оператор.', tag: 'Горячие роллы' },
      { id: 'roll-chicken-tempura', name: 'Чиккен темпура', amount: 'горячий ролл', group: 'rolls', price: 380, description: 'Состав и порцию подтвердит оператор.', tag: 'Горячие роллы' },
      { id: 'pizza-trio', name: 'Три пиццы', amount: '3 пиццы', group: 'pizza', price: 1690, description: 'Позиция из меню FreshBox. Актуальный состав подтвердит оператор.', tag: 'Комбо' },
      { id: 'wok', name: 'WOK', amount: 'раздел меню', group: 'wok', price: null, description: 'Выбери позицию из раздела WOK — стоимость уточнит оператор.', tag: 'WOK' },
      { id: 'burger', name: 'Бургеры', amount: 'раздел меню', group: 'burgers', price: null, description: 'Выбери позицию из раздела бургеров — стоимость уточнит оператор.', tag: 'Бургеры' },
      { id: 'shawarma', name: 'Шаурма', amount: 'раздел меню', group: 'shawarma', price: null, description: 'Выбери позицию из раздела шаурмы — стоимость уточнит оператор.', tag: 'Шаурма' },
      { id: 'drinks', name: 'Напитки', amount: 'раздел меню', group: 'drinks', price: null, description: 'Выбери напиток из актуального меню — стоимость уточнит оператор.', tag: 'Напитки' },
      { id: 'tom-yam', name: 'Том-ям', amount: 'раздел меню', group: 'other', price: null, description: 'Горячее блюдо из ассортимента FreshBox. Стоимость уточнит оператор.', tag: 'Супы' },
    ];
    const $ = (s, root = document) => root.querySelector(s);
    const $$ = (s, root = document) => [...root.querySelectorAll(s)];
    let cart = readCart();
    let favorites = readFavorites();
    let activeCategory = 'all';
    let favoritesOnly = false;
    let sortMode = 'default';
    let search = '';
    let focusReturn = null;
    let toastTimer = 0;
    const money = n => `${Math.round(n).toLocaleString('ru-RU')} ₽`;
    const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    function readCart() {
      try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
        return Object.fromEntries(Object.entries(parsed).filter(([id,n]) => menu.some(p => p.id === id) && Number.isInteger(n) && n > 0).map(([id,n]) => [id,Math.min(n,99)]));
      } catch { return {}; }
    }
    function saveCart() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch {} }
    function readFavorites() {
      try {
        const stored = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
        return Array.isArray(stored) ? [...new Set(stored.filter(id => menu.some(product => product.id === id)))] : [];
      } catch { return []; }
    }
    function saveFavorites() { try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites)); } catch {} }
    function toggleFavorite(id) {
      const wasFavorite = favorites.includes(id);
      favorites = wasFavorite ? favorites.filter(item => item !== id) : [...favorites, id];
      saveFavorites();
      renderProducts();
      toast(wasFavorite ? 'Блюдо удалено из избранного.' : 'Блюдо сохранено в избранном.');
    }
    function addToCart(id) {
      const current = cart[id] || 0;
      if (current >= MAX_ITEM_QUANTITY) { toast(`Можно добавить не больше ${MAX_ITEM_QUANTITY} одинаковых позиций.`); return; }
      cart[id] = current + 1;
      saveCart(); renderProducts(); renderCart();
      toast(`${menu.find(product => product.id === id).name} добавлен в заказ.`);
    }
    function countItems() { return Object.values(cart).reduce((a,b) => a+b,0); }
    function knownSubtotal() { return Object.entries(cart).reduce((sum,[id,q]) => { const p=menu.find(x=>x.id===id); return sum + (p?.price == null ? 0 : p.price*q); },0); }
    function unknownCount() { return Object.entries(cart).reduce((sum,[id,q]) => sum + (menu.find(p=>p.id===id)?.price == null ? q : 0),0); }
    function pickupDiscount() { return Math.round(knownSubtotal() * .05); }
    function finalKnownTotal() { return Math.max(0, knownSubtotal() - ($('input[name="receiveMode"]:checked')?.value === 'pickup' ? pickupDiscount() : 0)); }

    function renderCategories() {
      $('#categoryTabs').innerHTML = categories.map(c => `<button class="category-tab ${activeCategory===c.id?'is-active':''}" type="button" data-category="${c.id}" aria-pressed="${activeCategory===c.id}">${c.label}</button>`).join('');
    }
    function visibleProducts() {
      const q = search.trim().toLocaleLowerCase('ru');
      const products = menu
        .filter(product => activeCategory === 'all' || product.group === activeCategory)
        .filter(product => !favoritesOnly || favorites.includes(product.id))
        .filter(product => !q || `${product.name} ${product.amount} ${product.description} ${product.tag}`.toLocaleLowerCase('ru').includes(q));
      if (sortMode === 'price-asc') return [...products].sort((a,b) => (a.price ?? Infinity) - (b.price ?? Infinity));
      if (sortMode === 'price-desc') return [...products].sort((a,b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
      if (sortMode === 'name') return [...products].sort((a,b) => a.name.localeCompare(b.name,'ru'));
      return products;
    }
    function renderProducts() {
      const items = visibleProducts();
      const amountWord = items.length === 1 ? 'позиция' : items.length > 1 && items.length < 5 ? 'позиции' : 'позиций';
      $('#menuCount').textContent = `${items.length} ${amountWord} · цены и наличие — по меню FreshBox`;
      $('#favoritesCount').textContent = favorites.length;
      $('#favoritesFilter').setAttribute('aria-pressed', String(favoritesOnly));
      $('#favoritesFilter').classList.toggle('is-active', favoritesOnly);
      if (!items.length) {
        const message = favoritesOnly && !favorites.length ? 'Пока нет избранного. Нажми на сердечко у понравившегося блюда.' : 'По этому запросу ничего не найдено. Измени фильтры или поисковую фразу.';
        $('#productGrid').innerHTML = `<div class="empty-state">${message}</div>`;
        return;
      }
      $('#productGrid').innerHTML = items.map((product,index) => {
        const image = productImages[product.id];
        const isFavorite = favorites.includes(product.id);
        const productName = escapeHTML(product.name);
        return `<article class="product-card" data-product="${product.id}"><div class="product-image"><img src="${image}" alt="Иллюстрация блюда «${productName}», созданная ИИ" loading="lazy" decoding="async"><span class="product-tag">${escapeHTML(product.tag)}</span><span class="product-code">FRESHBOX · ${String(index+1).padStart(2,'0')}</span><button class="favorite-button ${isFavorite?'is-active':''}" type="button" data-favorite="${product.id}" aria-label="${isFavorite?'Убрать':'Добавить'} ${productName} ${isFavorite?'из':'в'} избранное" aria-pressed="${isFavorite}"><svg class="icon"><use href="#i-heart"/></svg></button></div><div class="product-info"><span class="product-category">${escapeHTML(categories.find(category=>category.id===product.group)?.label || 'FreshBox')}</span><h3>${productName}${product.amount && product.amount!=='раздел меню' ? ` · ${escapeHTML(product.amount)}` : ''}</h3><p>${escapeHTML(product.description)}</p><div class="product-card-actions"><button class="detail-button" type="button" data-details="${product.id}"><svg class="icon"><use href="#i-info"/></svg> Описание</button><div class="product-buy"><strong class="product-price">${product.price == null ? 'Уточнить<small>стоимость</small>' : money(product.price)}</strong><button class="add-button" type="button" data-add="${product.id}" aria-label="Добавить ${productName} в корзину" ${cart[product.id]>=MAX_ITEM_QUANTITY?'disabled title="Достигнут максимум 99 шт."':''}>${cart[product.id] ? `В корзине · ${cart[product.id]}` : '<svg class="icon"><use href="#i-plus"/></svg> Добавить'}</button></div></div></div></article>`;
      }).join('');
      $$('.product-image img', $('#productGrid')).forEach(image => image.addEventListener('error', () => {
        image.closest('.product-image')?.classList.add('image-fallback');
        image.remove();
      }, {once:true}));
    }
    function openProductDetails(id) {
      const product = menu.find(item => item.id === id);
      if (!product) return;
      const dialog = $('#productDialog');
      $('#productDialogImage').src = productImages[product.id];
      $('#productDialogImage').alt = `Иллюстрация блюда «${product.name}», созданная ИИ`;
      $('#productDialogCategory').textContent = categories.find(category => category.id === product.group)?.label || 'FreshBox';
      $('#productDialogTitle').textContent = product.name;
      $('#productDialogAmount').textContent = product.amount === 'раздел меню' ? '' : product.amount;
      $('#productDialogDescription').textContent = product.description;
      $('#productDialogPrice').textContent = product.price == null ? 'Стоимость уточнит оператор' : money(product.price);
      $('#productDialogAdd').dataset.add = product.id;
      if (!dialog.open) dialog.showModal();
    }
    function renderBadges() {
      $$('[data-cart-count]').forEach(el => el.textContent = countItems());
      $$('[data-cart-total]').forEach(el => el.textContent = money(finalKnownTotal()));
      document.body.classList.toggle('has-items', countItems()>0);
    }
    function cartLine(p,q) {
      return `<article class="cart-line"><div><strong>${escapeHTML(p.name)}${p.amount && p.amount!=='раздел меню' ? ` · ${escapeHTML(p.amount)}`:''}</strong><small>${p.price == null ? 'Стоимость подтвердит оператор' : `${money(p.price)} за шт.`}</small></div><div class="qty" aria-label="Количество"><button type="button" data-qty="-1" data-id="${p.id}" aria-label="Уменьшить количество">−</button><span>${q}</span><button type="button" data-qty="1" data-id="${p.id}" aria-label="Увеличить количество" ${q>=MAX_ITEM_QUANTITY?'disabled title="Достигнут максимум 99 шт."':''}>+</button></div><strong class="cart-line-total">${p.price == null ? 'уточнить' : money(p.price*q)}</strong><button class="cart-remove" type="button" data-remove="${p.id}">Убрать</button></article>`;
    }
    function renderCart() {
      const rows = Object.entries(cart).map(([id,q]) => ({p:menu.find(x=>x.id===id),q})).filter(x=>x.p);
      if (!rows.length) {
        $('#cartContent').innerHTML = '<div class="cart-empty"><strong>Корзина пока пуста</strong><span>Собери свой первый FreshBox из меню.</span></div>';
        $('#deliveryProgress').style.setProperty('--progress','0%');
        $('.progress-bar').style.width = '0%';
        $('#progressText').textContent = 'от 1 500 ₽';
        $('[role="progressbar"]').setAttribute('aria-valuenow','0');
        $('#progressFoot').textContent = 'По центру города · от 1 500 ₽';
        renderBadges(); return;
      }
      const subtotal = knownSubtotal();
      const pickup = $('input[name="receiveMode"]:checked')?.value === 'pickup';
      const discount = pickupDiscount();
      const total = finalKnownTotal();
      const unknown = unknownCount();
      $('#cartContent').innerHTML = `<div class="cart-lines">${rows.map(x=>cartLine(x.p,x.q)).join('')}</div><div class="cart-summary"><div class="summary-row"><span>Сумма по позициям с указанной ценой</span><strong>${money(subtotal)}</strong></div>${pickup ? `<div class="summary-row discount"><span>Скидка при самовывозе · 5%</span><strong>−${money(discount)}</strong></div>` : ''}<div class="summary-row total"><span>${pickup?'Итого после скидки':'Итого за позиции'}</span><strong>${money(total)}${unknown?'*':''}</strong></div>${unknown?`<p class="unknown-note">* ${unknown} ${unknown===1?'позиция':'позиций'} в корзине без цены; оператор подтвердит стоимость и финальный итог.</p>`:''}${!pickup?'<p class="unknown-note">Стоимость доставки подтвердит оператор при оформлении.</p>':''}</div>`;
      const progress = Math.min(subtotal/FREE_DELIVERY_FROM*100,100);
      $('#deliveryProgress').style.setProperty('--progress',`${progress}%`);
      $('.progress-bar').style.width = `${progress}%`;
      $('[role="progressbar"]').setAttribute('aria-valuenow',String(Math.min(subtotal,FREE_DELIVERY_FROM)));
      if (subtotal >= FREE_DELIVERY_FROM) {
        $('#progressText').textContent = 'Доставка бесплатна';
        $('#progressFoot').textContent = pickup ? 'Для доставки порог уже выполнен · самовывоз −5%' : 'Отлично — бесплатная доставка по центру активна';
      } else {
        $('#progressText').textContent = `Ещё ${money(FREE_DELIVERY_FROM-subtotal)}`;
        $('#progressFoot').textContent = `${money(subtotal)} из ${money(FREE_DELIVERY_FROM)} · по центру города`;
      }
      renderBadges();
    }
    function setMode(mode) {
      const pickup = mode==='pickup';
      $('#addressField').classList.toggle('hidden',pickup);
      $('#pickupAddress').classList.toggle('hidden',!pickup);
      $('#customerAddress').required = !pickup;
      renderCart();
    }
    function openCart(button) {
      focusReturn = button || document.activeElement;
      renderCart();
      $('#cartLayer').classList.add('open');
      $('#cartLayer').setAttribute('aria-hidden','false');
      document.body.classList.add('has-drawer');
      requestAnimationFrame(()=>$('.close-button').focus());
    }
    function closeCart() {
      $('#cartLayer').classList.remove('open');
      $('#cartLayer').setAttribute('aria-hidden','true');
      document.body.classList.remove('has-drawer');
      focusReturn?.focus?.();
    }
    function toast(text) {
      const el=$('#toast'); el.textContent=text; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2600);
    }
    function buildMessage() {
      const form=$('#checkoutForm');
      const data=new FormData(form);
      const pickup=data.get('receiveMode')==='pickup';
      const rows=Object.entries(cart).map(([id,q])=>{const p=menu.find(x=>x.id===id); if(!p)return ''; return p.price==null?`• ${p.name} × ${q} — стоимость подтвердит оператор`:`• ${p.name} × ${q} — ${money(p.price*q)}`;}).filter(Boolean);
      const subtotal=knownSubtotal();
      const discount=pickup?pickupDiscount():0;
      const total=subtotal-discount;
      return [
        'Здравствуйте! Хочу оформить заказ в FreshBox, Якутск.', '', ...rows, '',
        `Способ получения: ${pickup?'самовывоз':'доставка'}`,
        pickup?`Самовывоз: ${PICKUP}`:`Адрес доставки: ${String(data.get('address')||'').trim()}`,
        `Имя: ${String(data.get('name')||'').trim()}`,
        `Телефон: ${String(data.get('phone')||'').trim()}`,
        pickup?`Сумма позиций с указанной ценой: ${money(subtotal)}`:`Сумма позиций с указанной ценой: ${money(subtotal)}`,
        pickup?`Скидка самовывоза 5%: −${money(discount)}`:'',
        `Итого за позиции${unknownCount()?'*':''}: ${money(total)}`,
        pickup?'Самовывоз −5% уже учтён в итоговой сумме.':(subtotal>=FREE_DELIVERY_FROM?'Доставка по центру бесплатная от 1 500 ₽.':'До бесплатной доставки по центру от 1 500 ₽ не хватает '+money(FREE_DELIVERY_FROM-subtotal)+'. Стоимость доставки подтвердит оператор.'),
        unknownCount()?'* Стоимость позиций без указанной цены оператор подтвердит отдельно.':'',
        String(data.get('comment')||'').trim()?`Комментарий: ${String(data.get('comment')).trim()}`:'',
        '', 'Пожалуйста, подтвердите наличие и детали получения заказа.'
      ].filter(Boolean).join('\n');
    }
    function validateOrder() {
      if (!countItems()) { toast('Добавь блюда в корзину перед оформлением.'); return false; }
      const form=$('#checkoutForm');
      const pickup=$('input[name="receiveMode"]:checked')?.value==='pickup';
      const phone=$('#customerPhone');
      const phoneDigits=phone.value.replace(/\D/g,'');
      phone.setCustomValidity(/^(?:[78]\d{10}|\d{10})$/.test(phoneDigits) ? '' : 'Введите российский номер телефона: 10 цифр или 11 цифр с кодом 7 или 8.');
      $('#customerName').setCustomValidity($('#customerName').value.trim() ? '' : 'Введите имя.');
      $('#customerAddress').required=!pickup;
      if (!form.reportValidity()) return false;
      return true;
    }
    function sendOrder(kind) {
      if (!validateOrder()) return;
      const contact = kind==='whatsapp' ? WHATSAPP_CONTACT : TELEGRAM_CONTACT;
      const separator = contact.includes('?') ? '&' : '?';
      const link = `${contact}${separator}text=${encodeURIComponent(buildMessage())}`;
      window.open(link,'_blank','noopener,noreferrer');
      toast('Черновик заказа открыт в мессенджере. Проверь текст и нажми «Отправить».');
    }

    document.addEventListener('click',event=>{
      const target=event.target;
      const add=target.closest('[data-add]');
      if (add) {
        const id=add.dataset.add;
        const fromDialog=add.closest('#productDialog');
        if (fromDialog) fromDialog.close();
        addToCart(id);
        if (fromDialog) requestAnimationFrame(()=>document.querySelector(`[data-details="${id}"]`)?.focus());
        return;
      }
      const favorite=target.closest('[data-favorite]');
      if (favorite) { toggleFavorite(favorite.dataset.favorite); return; }
      if (target.closest('#favoritesFilter')) { favoritesOnly=!favoritesOnly; renderProducts(); return; }
      const details=target.closest('[data-details]');
      if (details) { openProductDetails(details.dataset.details); return; }
      if (target.closest('[data-close-product]')) { $('#productDialog').close(); return; }
      if (target.id==='productDialog') { $('#productDialog').close(); return; }
      if (target.closest('[data-open-cart]')) { openCart(target.closest('[data-open-cart]')); return; }
      if (target.closest('[data-close-cart]')) { closeCart(); return; }
      if (target.id==='cartLayer') { closeCart(); return; }
      if (target.closest('[data-send="whatsapp"]')) { sendOrder('whatsapp'); return; }
      if (target.closest('[data-send="telegram"]')) { sendOrder('telegram'); return; }
      const qty=target.closest('[data-qty]');
      if (qty) { const id=qty.dataset.id; const next=(cart[id]||0)+Number(qty.dataset.qty); if(next>MAX_ITEM_QUANTITY){toast(`Можно добавить не больше ${MAX_ITEM_QUANTITY} одинаковых позиций.`);return;} if(next<=0)delete cart[id];else cart[id]=next; saveCart(); renderProducts(); renderCart(); return; }
      const remove=target.closest('[data-remove]');
      if (remove) { delete cart[remove.dataset.remove]; saveCart(); renderProducts(); renderCart(); return; }
      const category=target.closest('[data-category]');
      if (category) { activeCategory=category.dataset.category; renderCategories(); renderProducts(); return; }
      if (target.closest('#menuToggle')) { const n=$('#mobileNav'); const open=n.classList.toggle('open'); $('#menuToggle').setAttribute('aria-expanded',String(open)); $('#menuToggle').setAttribute('aria-label',open?'Закрыть меню':'Открыть меню'); return; }
      if (target.closest('#mobileNav a')) { $('#mobileNav').classList.remove('open'); $('#menuToggle').setAttribute('aria-expanded','false'); }
      const feature=target.closest('[data-feature-set]');
      if (feature) { event.preventDefault(); addToCart('joy'); }
    });
    document.addEventListener('input',event=>{if(event.target.id==='menuSearch'){search=event.target.value;renderProducts();}});
    document.addEventListener('change',event=>{
      if(event.target.name==='receiveMode')setMode(event.target.value);
      if(event.target.id==='menuSort'){sortMode=event.target.value;renderProducts();}
    });
    document.addEventListener('keydown',event=>{
      if(!$('#cartLayer').classList.contains('open')) return;
      if(event.key==='Escape'){ closeCart(); return; }
      if(event.key==='Tab'){
        const focusable=$$('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),a[href]',$('#cartLayer')).filter(el=>el.offsetParent!==null);
        const first=focusable[0], last=focusable[focusable.length-1];
        if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
        else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
      }
    });
    $('#checkoutForm').addEventListener('submit',event=>event.preventDefault());
    renderCategories(); renderProducts(); renderCart(); setMode('delivery');
    document.documentElement.dataset.ready='true';
  })();
