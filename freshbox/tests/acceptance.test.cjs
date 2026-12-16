const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {JSDOM} = require('jsdom');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const productStorageKey = 'freshbox-yakutsk-cart-v1';
const favoritesStorageKey = 'freshbox-yakutsk-favorites-v1';

function mount({cart = {}, favorites = [], cartRaw, favoritesRaw} = {}) {
  const fixture = html.replace(/<script src="app\.js\?[^\"]+" defer><\/script>/, '');
  const opened = [];
  const dom = new JSDOM(fixture, {
    url: 'https://freshbox.test/freshbox/',
    runScripts: 'outside-only',
    beforeParse(window) {
      window.localStorage.setItem(productStorageKey, cartRaw ?? JSON.stringify(cart));
      window.localStorage.setItem(favoritesStorageKey, favoritesRaw ?? JSON.stringify(favorites));
      window.requestAnimationFrame = callback => window.setTimeout(callback, 0);
      window.open = (...args) => { opened.push(args); return {}; };
      window.HTMLDialogElement.prototype.showModal = function showModal() {
        this.open = true;
        this.setAttribute('open', '');
      };
      window.HTMLDialogElement.prototype.close = function close() {
        this.open = false;
        this.removeAttribute('open');
      };
    }
  });
  dom.window.eval(app);
  return {dom, document: dom.window.document, opened};
}

test('catalogue renders a distinct existing illustration for every product', () => {
  const {dom, document} = mount();
  const cards = [...document.querySelectorAll('.product-card')];
  const images = cards.map(card => card.querySelector('.product-image img'));
  assert.equal(cards.length, 20);
  assert.equal(new Set(images.map(image => image.src)).size, cards.length);
  assert.ok(images.every(image => image.alt.includes('созданная ИИ')));
  for (const image of images) {
    const localPath = path.join(root, new URL(image.src).pathname.split('/freshbox/')[1]);
    assert.ok(fs.existsSync(localPath), `Missing image file: ${localPath}`);
  }
  assert.equal(document.querySelector('#copyOrder'), null);
  assert.doesNotMatch(app, /copyOrder|navigator\.clipboard/);
  dom.window.close();
});

test('favorites persist, filter the catalogue, and sorting keeps unknown prices last', () => {
  const {dom, document} = mount();
  document.querySelector('[data-favorite="joy"]').click();
  assert.equal(document.querySelector('[data-favorite="joy"]').getAttribute('aria-pressed'), 'true');
  assert.deepEqual(JSON.parse(dom.window.localStorage.getItem(favoritesStorageKey)), ['joy']);
  document.querySelector('#favoritesFilter').click();
  assert.deepEqual([...document.querySelectorAll('.product-card')].map(card => card.dataset.product), ['joy']);
  document.querySelector('#favoritesFilter').click();
  const sort = document.querySelector('#menuSort');
  sort.value = 'price-asc';
  sort.dispatchEvent(new dom.window.Event('change', {bubbles: true}));
  assert.equal(document.querySelector('.product-card').dataset.product, 'roll-chicken-tempura');
  const ids = [...document.querySelectorAll('.product-card')].map(card => card.dataset.product);
  assert.ok(ids.indexOf('wok') > ids.indexOf('joy'));
  dom.window.close();
});

test('product details use menu data and their add button updates the cart', () => {
  const {dom, document} = mount();
  document.querySelector('[data-details="joy"]').click();
  assert.equal(document.querySelector('#productDialog').open, true);
  assert.equal(document.querySelector('#productDialogTitle').textContent, 'Радость');
  assert.equal(document.querySelector('#productDialogPrice').textContent, '3\u00a0100 ₽');
  assert.ok(document.querySelector('#productDialogImage').src.endsWith('/assets/joy.jpg'));
  document.querySelector('#productDialogAdd').click();
  assert.equal(document.querySelector('#productDialog').open, false);
  assert.equal(document.querySelector('[data-cart-count]').textContent, '1');
  assert.deepEqual(JSON.parse(dom.window.localStorage.getItem(productStorageKey)), {joy: 1});
  dom.window.close();
});

test('pickup discount, address switching, delivery threshold and validated message drafts work', () => {
  const {dom, document, opened} = mount();
  document.querySelector('[data-add="joy"]').click();
  document.querySelector('[data-add="na-chile"]').click();
  document.querySelector('[data-open-cart]').click();
  const pickup = document.querySelector('input[name="receiveMode"][value="pickup"]');
  pickup.checked = true;
  pickup.dispatchEvent(new dom.window.Event('change', {bubbles: true}));
  assert.equal(document.querySelector('#addressField').classList.contains('hidden'), true);
  assert.equal(document.querySelector('#pickupAddress').classList.contains('hidden'), false);
  assert.match(document.querySelector('.summary-row.total').textContent, /2\s?945 ₽/);
  assert.equal(document.querySelector('#progressText').textContent, 'Доставка бесплатна');
  document.querySelector('#customerName').value = 'Тест';
  document.querySelector('#customerPhone').value = 'не номер';
  document.querySelector('[data-send="whatsapp"]').click();
  assert.equal(opened.length, 0, 'invalid phone must stop checkout');
  document.querySelector('#customerPhone').value = '+7 900 000-00-00';
  document.querySelector('[data-send="whatsapp"]').click();
  assert.equal(opened.length, 1);
  assert.ok(opened[0][0].startsWith('https://wa.me/79679290408?text='));
  const whatsappText = decodeURIComponent(opened[0][0].split('?text=')[1]).replaceAll('\u00a0', ' ');
  assert.match(whatsappText, /Самовывоз: Якутск, ул\. Труда, 1/);
  assert.match(whatsappText, /Скидка самовывоза 5%: −155 ₽/);
  assert.match(whatsappText, /На чиле × 1 — стоимость подтвердит оператор/);
  document.querySelector('[data-send="telegram"]').click();
  assert.equal(opened.length, 2);
  assert.ok(opened[1][0].startsWith('https://t.me/+79679290408?text='));
  assert.match(decodeURIComponent(opened[1][0].split('?text=')[1]), /Радость × 1/);
  dom.window.close();
});

test('emptying the final cart row resets the delivery meter', () => {
  const {dom, document} = mount();
  document.querySelector('[data-add="joy"]').click();
  document.querySelector('[data-open-cart]').click();
  assert.notEqual(document.querySelector('.progress-bar').style.width, '0%');
  document.querySelector('[data-remove="joy"]').click();
  assert.equal(document.querySelector('.progress-bar').style.width, '0%');
  assert.equal(document.querySelector('[role="progressbar"]').getAttribute('aria-valuenow'), '0');
  assert.equal(document.body.classList.contains('has-items'), false);
  dom.window.close();
});

test('quantity is bounded and stale or malformed local data cannot corrupt the menu', () => {
  const full = mount({cart: {joy: 99}});
  assert.equal(full.document.querySelector('[data-add="joy"]').disabled, true);
  full.document.querySelector('[data-open-cart]').click();
  assert.equal(full.document.querySelector('[data-qty="1"][data-id="joy"]').disabled, true);
  full.document.querySelector('[data-qty="-1"][data-id="joy"]').click();
  assert.equal(full.document.querySelector('[data-cart-count]').textContent, '98');
  full.dom.window.close();

  const malformed = mount({cart: {unknown: 10, joy: -1}, favorites: ['unknown', 'joy', 'joy']});
  assert.equal(malformed.document.querySelector('[data-cart-count]').textContent, '0');
  assert.equal(malformed.document.querySelector('#favoritesCount').textContent, '1');
  malformed.dom.window.close();

  const corrupted = mount({cartRaw: '{broken json', favoritesRaw: '{broken json'});
  corrupted.document.querySelector('[data-add="joy"]').click();
  assert.equal(corrupted.document.querySelector('[data-cart-count]').textContent, '1');
  assert.equal(corrupted.document.querySelector('#favoritesCount').textContent, '0');
  corrupted.dom.window.close();
});

test('all local anchors and referenced application assets resolve', () => {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
  for (const [, anchor] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(ids.has(anchor), `Broken local anchor #${anchor}`);
  }
  for (const [, asset] of html.matchAll(/(?:href|src)="((?:styles\.css|app\.js)[^\"]*)"/g)) {
    assert.ok(fs.existsSync(path.join(root, asset.split('?')[0])), `Missing local asset ${asset}`);
  }
  assert.match(html, /https:\/\/wa\.me\/79679290408/);
  assert.match(html, /https:\/\/t\.me\/\+79679290408/);
});
