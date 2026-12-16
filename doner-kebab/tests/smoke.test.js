const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const script = fs.readFileSync(path.join(root, 'script.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');

test('mobile-first page uses local stylesheet and script paths', () => {
  assert.match(html, /name="viewport"/);
  assert.match(html, /href="style\.css"/);
  assert.match(html, /src="script\.js"/);
  assert.ok(fs.existsSync(path.join(root, 'style.css')));
  assert.ok(fs.existsSync(path.join(root, 'script.js')));
});

test('menu filters, search and real 2GIS price points are present', () => {
  for (const category of ['shawarma', 'doner', 'streetfood', 'snacks', 'drinks']) {
    assert.match(html, new RegExp(`data-category="${category}"`));
  }
  assert.match(html, /id="search"/);
  for (const price of [350, 400, 380, 250, 200]) assert.match(script, new RegExp(`price: ${price}`));
  assert.match(html, /Актуальный состав и вес позиций уточняйте при подтверждении заказа/);
});

test('cart contains pickup and delivery, contact fields and encoded WhatsApp order', () => {
  assert.match(html, /value="delivery"/);
  assert.match(html, /value="pickup"/);
  assert.match(html, /name="address"/);
  assert.match(html, /name="name"/);
  assert.match(html, /name="phone"/);
  assert.match(html, /name="comment"/);
  assert.match(script, /encodeURIComponent\(message\)/);
  assert.match(script, /https:\/\/wa\.me\/79145644913/);
});

test('source facts and positive review excerpts are explicit; unsupported claims are not introduced', () => {
  assert.match(html, /Политехническая, 13/);
  assert.match(html, /4,9/);
  assert.match(html, /464 оценки/);
  assert.match(html, /50 лет Октября, 24а/);
  assert.match(html, /ул\. Лазо, 55/);
  assert.match(script, /Ная Костильян/);
  assert.match(script, /Мрак Голова/);
  assert.match(script, /Ника Новожонова/);
  assert.doesNotMatch(html + script, /Зейская, 169|Telegram:\s*@[A-Za-z0-9_]+/);
});

test('catalog visualizations are local, labelled and support motion preferences', () => {
  for (const image of ['shawarma.jpg', 'burger.jpg', 'snacks.jpg']) {
    assert.ok(fs.existsSync(path.join(root, 'images', image)), `missing ${image}`);
    assert.ok(fs.statSync(path.join(root, 'images', image)).size > 1000, `empty ${image}`);
    assert.ok(script.includes(`'${image}'`), `not referenced by the catalog: ${image}`);
  }
  assert.match(script, /menu-card__visual/);
  assert.match(script, /imageAlt/);
  assert.match(html, /Изображения служат иллюстрацией подачи блюд/);
  assert.match(html, /Актуальный состав и вес позиций уточняйте при подтверждении заказа/);
  assert.doesNotMatch(html + script, /Часть названий не связана с составами|граммовка не указана|Telegram в карточке 2ГИС не указан|extraRecipes|extraRecipeList/i);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /:focus-visible/);
});
