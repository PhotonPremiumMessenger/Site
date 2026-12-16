const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const appSource = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
const dataSource = fs.readFileSync(path.join(root, 'js/data.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/style.css'), 'utf8');

function loadData() {
  const sandbox = { window: {} };
  vm.runInNewContext(dataSource, sandbox, { filename: 'data.js' });
  return sandbox.window.BATH_DATA;
}

const data = loadData();

test('the home page is Russian and provides a mobile viewport', () => {
  assert.match(html, /<html lang="ru">/);
  assert.match(html, /name="viewport"/);
  assert.match(html, /name="description"/);
});

test('stylesheet and scripts use local relative paths', () => {
  assert.match(html, /href="css\/style\.css"/);
  assert.match(html, /src="js\/data\.js"/);
  assert.match(html, /src="js\/app\.js"/);
  assert.doesNotMatch(html, /(?:src|href)="\/(?:css|js)\//);
});

test('MAX and WhatsApp links are taken from the main 2GIS company card', () => {
  assert.equal(data.contacts.whatsappPhone, '79248659590');
  assert.match(data.contacts.maxProfile, /^https:\/\/max\.ru\/u\/[A-Za-z0-9_-]+$/);
  assert.match(data.source, /^https:\/\/2gis\.ru\/yakutsk\/firm\//);
});

test('the source directory contains four unique Yakutsk branches', () => {
  assert.equal(data.branches.length, 4);
  assert.equal(new Set(data.branches.map((branch) => branch.id)).size, 4);
  assert.ok(data.branches.every((branch) => branch.area === 'Якутск'));
  assert.ok(data.branches.every((branch) => branch.map.startsWith('https://2gis.ru/')));
});

test('branch capacities remain unknown if the source does not show a value', () => {
  const nikolaeva = data.branches.find((branch) => branch.id === 'nikolaeva');
  const keremyasova = data.branches.find((branch) => branch.id === 'keremyasova');
  assert.equal(nikolaeva.people, null);
  assert.equal(keremyasova.people, null);
  assert.equal(data.branches.find((branch) => branch.id === 'rydzinskogo').people, 5);
  assert.equal(data.branches.find((branch) => branch.id === 'gastello').people, 6);
});

test('listed general price range is positive and ordered', () => {
  assert.ok(data.generalPrice.min > 0);
  assert.ok(data.generalPrice.max >= data.generalPrice.min);
  assert.equal(data.generalPrice.min, 1600);
  assert.equal(data.generalPrice.max, 2500);
});

test('no per-branch price is invented and the estimate uses calm confirmation copy', () => {
  assert.ok(data.branches.every((branch) => branch.startingPrice === null));
  assert.match(html, /Точную стоимость и свободные часы подтвердит администратор/);
  assert.doesNotMatch(html, /не является офертой|сведения .*могут быть неактуальны|информация может меняться|онлайн-бронирование не выполняется/i);
});

test('the shared amenities are traceable to the company card', () => {
  for (const amenity of ['Бассейн', 'Бильярд', 'Мангал', 'Полотенца', 'Простыни', 'Тапочки', 'Чай', 'Wi-Fi']) {
    assert.ok(data.amenities.includes(amenity), `missing ${amenity}`);
  }
});

test('review data holds only positive verified excerpts with their real authors and dates', () => {
  assert.equal(data.reviews.length, 3);
  assert.ok(data.reviews.every((review) => review.verified));
  assert.ok(data.reviews.every((review) => !/грязно|страшно жарко/i.test(review.text)));
  assert.ok(data.reviews.some((review) => review.author === 'Валера Лоботов' && review.text.includes('особенно для всей семьи')));
  assert.ok(data.reviews.some((review) => review.author === 'Айлена Анисимова' && review.date === '4 сентября 2026'));
  assert.ok(data.reviews.some((review) => review.author === 'Павел Елисеев' && review.text.includes('пар как надо')));
  assert.match(html, /id="review-snippets"/);
  assert.match(appSource, /function renderReviews\(\)/);
  assert.match(html, /Все отзывы в 2ГИС/);
});

test('the page links to the source, review page and verified photo gallery', () => {
  assert.match(html, /https:\/\/2gis\.ru\/yakutsk\/firm\/70000001093085898/);
  assert.match(html, /https:\/\/2gis\.ru\/yakutsk\/firm\/70000001093085898\/tab\/reviews/);
  assert.match(html, /https:\/\/2gis\.ru\/yakutsk\/gallery\/firm\/70000001093085898/);
});

test('unverified company photographs are not rendered as local gallery images', () => {
  assert.equal(fs.readdirSync(path.join(root, 'assets/images')).length, 0);
  assert.doesNotMatch(html, /<img\b/i);
});

test('booking flow opens official MAX share and WhatsApp with the generated message', () => {
  assert.match(html, /Свободные часы подтвердит администратор/);
  assert.match(html, /id="send-max"/);
  assert.match(html, /id="send-whatsapp"/);
  assert.match(appSource, /Подскажите, пожалуйста, актуальную стоимость/);
  assert.match(appSource, /encodeURIComponent\(request\)/);
  assert.match(appSource, /https:\/\/max\.ru\/:share\?text=/);
  assert.match(appSource, /https:\/\/wa\.me\/\$\{data\.contacts\.whatsappPhone\}\?text=/);
  assert.match(appSource, /localStorage\.setItem/);
});

test('calculator uses hourly network range multiplied by user-selected hours', () => {
  assert.match(appSource, /data\.generalPrice\.min \* hours/);
  assert.match(appSource, /data\.generalPrice\.max \* hours/);
  assert.match(appSource, /toLocaleString\('ru-RU'\)/);
  assert.match(html, /id="booking-hours"/);
  assert.match(html, /id="estimate"/);
});

test('comparison filters and dialog have keyboard-operable controls', () => {
  assert.match(html, /id="compare-toggle"/);
  assert.match(html, /id="compare-dialog"/);
  assert.match(html, /aria-pressed="false"/);
  assert.match(appSource, /showModal\(\)/);
  assert.match(appSource, /selectedBranches\.size < 2/);
});

test('search and steam-type filter are available', () => {
  assert.match(html, /id="branch-search"/);
  assert.match(html, /data-filter="русская"/);
  assert.match(html, /data-filter="финская"/);
  assert.match(appSource, /matchesSearch/);
  assert.match(appSource, /matchesFilter/);
});

test('reduced-motion and high-contrast preferences are respected', () => {
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /prefers-contrast:\s*more/);
});

test('external links opened in a new tab are protected from opener access', () => {
  const newTabLinks = [...html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)].map((match) => match[0]);
  assert.ok(newTabLinks.length > 0);
  for (const link of newTabLinks) assert.match(link, /rel="noopener"/);
});

test('all local HTML resource references resolve to files', () => {
  const refs = [...html.matchAll(/(?:src|href)="((?:css|js)\/[^"#?]+)"/g)].map((match) => match[1]);
  assert.ok(refs.length >= 3);
  for (const reference of refs) assert.ok(fs.existsSync(path.join(root, reference)), reference);
});

test('all branch IDs are safe and can be used as option values', () => {
  for (const branch of data.branches) assert.match(branch.id, /^[a-z-]+$/);
});

test('saved draft is versioned and error-tolerant', () => {
  assert.match(appSource, /banny-den\.request\.v1/);
  assert.match(appSource, /function restoreRequest\(\)/);
  assert.match(appSource, /catch \(error\)/);
});

test('empty search state and mobile navigation are implemented', () => {
  assert.match(appSource, /По вашему запросу адресов не найдено/);
  assert.match(html, /aria-controls="main-nav"/);
  assert.match(appSource, /aria-expanded/);
  assert.match(css, /\.nav\.is-open/);
});
