const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const script = fs.readFileSync(path.join(root, 'script.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');

test('Russian mobile-first site uses separate relative entry files', () => {
  assert.match(html, /<html lang="ru">/);
  assert.match(html, /name="viewport"/);
  assert.match(html, /href="style\.css"/);
  assert.match(html, /src="script\.js"/);
  for (const file of ['style.css', 'script.js']) assert.ok(fs.existsSync(path.join(root, file)));
  assert.match(css, /@media\(max-width:650px\)/);
});

test('catalogue includes the four requested sections and known price points', () => {
  for (const category of ['body', 'interior', 'protection', 'complex']) assert.match(html, new RegExp(`data-service-category="${category}"`));
  for (const price of [19000, 18000, 100000, 9000, 2500, 1000, 3000, 1500, 500, 100]) assert.match(script, new RegExp(`price: ${price}`));
  for (const service of ['Полировка кузова', 'Химчистка салона', 'Бронеплёнка', 'Тонировка']) assert.ok(script.includes(service));
  assert.match(script, /price: null/);
  assert.match(html, /Точная стоимость зависит от состояния и класса автомобиля\./i);
  assert.doesNotMatch(html, /все 11 позиций вкладки прайса/i);
});

test('vehicle selection drives a clearly indicative estimate and handles prices not listed by 2GIS', () => {
  for (const vehicle of ['sedan', 'crossover', 'suv']) assert.match(script, new RegExp(`${vehicle}:`));
  assert.match(script, /classFactors\[vehicle\]/);
  assert.match(script, /selected\.reduce/);
  assert.match(script, /estimatePrice/);
  assert.match(script, /estimateTime/);
  assert.match(html, /Предварительный расчёт\. Итоговую стоимость и время работы уточнит мастер после осмотра\./i);
  assert.doesNotMatch(html, /условная модель калькулятора/i);
});

test('request form collects contact details and generates WhatsApp, MAX, or email drafts', () => {
  for (const field of ['carModel', 'clientName', 'clientPhone', 'visitDate', 'requestReceipt']) assert.match(html, new RegExp(`id="${field}"`));
  for (const channel of ['whatsapp', 'max', 'email']) assert.match(html, new RegExp(`value="${channel}"`));
  assert.match(script, /encodeURIComponent\(message\)/);
  assert.match(script, /wa\.me\/79142987727/);
  assert.match(script, /navigator\.clipboard\.writeText/);
  assert.match(script, /mailto:\$\{BUSINESS\.email\}/);
});

test('verified business facts and positive review summaries link back to 2GIS', () => {
  assert.match(html, /\+7 914 298-77-27/);
  assert.match(html, /autodetailingyakutsk@mail\.ru/);
  assert.match(html, /max\.ru\/u\//);
  for (const date of ['30 октября 2026', '11 ноября 2026', '23 ноября 2026']) assert.ok(script.includes(date));
  for (const name of ['Дмитрий Алексеев', 'Диана', 'Ким Иванов']) assert.ok(script.includes(name));
  assert.match(html, /4,9/);
  assert.match(html, /222 оценки · 155 отзывов/);
  assert.match(script, /tab\/reviews/);
});

test('gallery copy links to 2GIS without mentioning unavailable downloads or embedding unverified photos', () => {
  assert.doesNotMatch(html, /<img\s+src=/i);
  assert.doesNotMatch(script, /photo\.2gis\.com\/photo-gallery/);
  assert.doesNotMatch(script, /cachizer\d\.2gis\.com\/reviews-photos/);
  assert.match(html, /Примеры наших работ и фотоотчёты смотрите в/);
  assert.doesNotMatch(html, /не удалось скачать/i);
  assert.match(html, /gallery\/firm\/70000001043729391/);
  assert.match(script, /gallery-source-card/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /:focus-visible/);
});
