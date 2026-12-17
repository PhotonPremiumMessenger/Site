(() => {
  'use strict';

  const BUSINESS = {
    name: 'Detailing_Yakutsk',
    phone: '+79142987727',
    phoneDisplay: '+7 914 298-77-27',
    email: 'autodetailingyakutsk@mail.ru',
    whatsapp: 'https://wa.me/79142987727',
    max: 'https://max.ru/u/f9LHodD0cOIl8WeBQdcIi7jCMfpZwA1gQx_OP28yVOCi1VfpdQhcK_kWF6I',
    address: 'Якутск, ул. Семёна Данилова, 3/3',
    card: 'https://2gis.ru/yakutsk/firm/70000001043729391'
  };

  const services = [
    { id: 'body-polish', name: 'Полировка кузова', category: 'body', categoryLabel: 'Кузов', price: 19000, unit: 'от', time: 8, description: 'Услуга и стартовая цена указаны в прайсе 2ГИС.' },
    { id: 'film-entry', name: 'Плёнки', category: 'body', categoryLabel: 'Кузов', price: 100, unit: 'от', time: 2, description: 'Стартовая цена в прайсе 2ГИС; тип плёнки и объём работ требуют уточнения.' },
    { id: 'detailing-wash', name: 'Детейлинг-мойка', category: 'complex', categoryLabel: 'Комплексы', price: 9000, unit: 'от', time: 3, description: 'Услуга и стартовая цена указаны в прайсе 2ГИС.' },
    { id: 'engine-wash', name: 'Мойка подкапотного пространства', category: 'complex', categoryLabel: 'Комплексы', price: 2500, unit: '', time: 1.5, description: 'Услуга и цена указаны в прайсе 2ГИС.' },
    { id: 'headlight-polish', name: 'Полировка фар', category: 'protection', categoryLabel: 'Оптика и защита', price: 1000, unit: '', time: 1.5, description: 'Услуга и цена указаны в прайсе 2ГИС.' },
    { id: 'pet-film', name: 'ПЭТ плёнки', category: 'protection', categoryLabel: 'Оптика и защита', price: 1000, unit: '', time: 2, description: 'Услуга обозначена в прайсе 2ГИС; детали покрытия согласуются со студией.' },
    { id: 'heater-flush', name: 'Промывка печки', category: 'complex', categoryLabel: 'Комплексы', price: 3000, unit: '', time: 2, description: 'Услуга и цена указаны в прайсе 2ГИС.' },
    { id: 'windshield', name: 'Лобовое стекло', category: 'protection', categoryLabel: 'Оптика и защита', price: 1500, unit: '', time: 1.5, description: 'Позиция прайса 2ГИС. Вид работы и объём лучше подтвердить перед визитом.' },
    { id: 'ppf', name: 'Бронеплёнка', category: 'protection', categoryLabel: 'Оптика и защита', price: 100000, unit: 'от', time: 24, description: 'Защитное покрытие кузова, оптики или стёкол от сколов и царапин.' },
    { id: 'glass-repair', name: 'Ремонт стёкол', category: 'protection', categoryLabel: 'Оптика и защита', price: 500, unit: 'от', time: 1, description: 'Услуга и стартовая цена указаны в прайсе 2ГИС.' },
    { id: 'tinting', name: 'Тонировка', category: 'protection', categoryLabel: 'Оптика и защита', price: null, unit: 'уточнить', time: null, description: 'Услуга указана в каталоге 2ГИС; цена в открытом прайсе не найдена.' },
    { id: 'interior-clean', name: 'Химчистка салона', category: 'interior', categoryLabel: 'Салон', price: 18000, unit: 'от', time: 8, description: 'Услуга и стартовая цена указаны в прайсе 2ГИС.' }
  ];

  const classFactors = { sedan: 1, crossover: 1.2, suv: 1.4 };
  const classNames = { sedan: 'Седан', crossover: 'Кроссовер', suv: 'Внедорожник' };
  const reviews = [
    { name: 'Дмитрий Алексеев', date: '30 октября 2026', subject: 'Мойка подкапотного пространства', text: 'Автор отмечает скорость работы и результат мойки моторного отсека.' },
    { name: 'Диана', date: '11 ноября 2026', subject: 'Оклейка стёкол', text: 'Положительно отзывается об аккуратной оклейке и приветливых сотрудниках.' },
    { name: 'Ким Иванов', date: '23 ноября 2026', subject: 'Мойка автомобиля', text: 'Отмечает качество мойки и доволен результатом.' }
  ];

  const gallery = [
    { label: 'РАБОТЫ СТУДИИ', title: 'Фото и видео', detail: 'ГАЛЕРЕЯ 2ГИС · 539 ФОТО · 13 ВИДЕО' },
    { label: 'ДЕТЕЙЛИНГ-УХОД', title: 'Посмотреть работы', detail: 'ОФИЦИАЛЬНАЯ ГАЛЕРЕЯ СТУДИИ' },
    { label: 'ОПТИКА И ЗАЩИТА', title: 'Открыть 2ГИС', detail: 'ФОТОГРАФИИ И ВИДЕО' }
  ];

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];
  const money = (amount) => `${new Intl.NumberFormat('ru-RU').format(Math.round(amount))} ₽`;
  const safe = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const chosen = new Set();
  let activeCategory = 'all';
  let toastTimer;

  function renderServices() {
    const visible = services.filter((service) => activeCategory === 'all' || service.category === activeCategory);
    $('#serviceGrid').innerHTML = visible.map((service, index) => `<article class="service-card"><div class="service-card__top"><span class="service-card__category">${safe(service.categoryLabel.toUpperCase())}</span><span class="service-card__index">DY / ${String(index + 1).padStart(2, '0')}</span></div><h3>${safe(service.name)}</h3><p>${safe(service.description)}</p><div class="service-card__bottom"><span class="service-card__price"><small>${service.price === null ? 'цена' : safe(service.unit)}</small> ${service.price === null ? 'уточнить' : money(service.price)}</span><button class="service-card__add" type="button" data-toggle-service="${service.id}" aria-pressed="${chosen.has(service.id)}" aria-label="${chosen.has(service.id) ? 'Убрать' : 'Добавить'} ${safe(service.name)} в расчёт">${chosen.has(service.id) ? '✓' : '+'}</button></div></article>`).join('');
  }

  function renderBuilderServices() {
    $('#serviceOptions').innerHTML = services.map((service) => `<label><input type="checkbox" data-calc-service="${service.id}" ${chosen.has(service.id) ? 'checked' : ''}><span><i class="checkmark">✓</i><span class="option-copy"><b>${safe(service.name)}</b><small>${service.price === null ? 'цена уточняется' : `${service.unit === 'фикс.' ? '' : `${service.unit} `}${money(service.price)}`} · ${service.time === null ? 'время уточняется' : `${service.time} ч`}</small></span></span></label>`).join('');
    updateEstimate();
  }

  function selectedServices() { return services.filter((service) => chosen.has(service.id)); }

  function updateEstimate() {
    const vehicle = $('input[name="vehicle"]:checked').value;
    const factor = classFactors[vehicle];
    const selected = selectedServices();
    const unknownPrice = selected.some((service) => service.price === null);
    const unknownTime = selected.some((service) => service.time === null);
    const total = selected.reduce((sum, service) => sum + (service.price || 0) * factor, 0);
    const hours = selected.reduce((sum, service) => sum + (service.time || 0), 0) * factor;
    $('#estimatePrice').textContent = selected.length ? (unknownPrice ? 'Уточнить' : money(total)) : '0 ₽';
    $('#estimateTime').textContent = selected.length ? (unknownTime ? 'Уточнить' : formatTime(hours)) : '—';
    updateReceipt();
  }

  function formatTime(hours) {
    const rounded = Math.ceil(hours * 2) / 2;
    if (rounded < 1) return 'менее 1 ч';
    const whole = Math.floor(rounded);
    return rounded % 1 ? `${whole} ч 30 мин` : `${whole} ч`;
  }

  function updateReceipt() {
    const receipt = $('#requestReceipt');
    if (!receipt) return;
    const selected = selectedServices();
    const vehicle = $('input[name="vehicle"]:checked').value;
    const factor = classFactors[vehicle];
    const formData = new FormData($('#requestForm'));
    const client = [
      formData.get('car') ? `Автомобиль: ${formData.get('car')}` : '',
      formData.get('name') ? `Имя: ${formData.get('name')}` : '',
      formData.get('phone') ? `Телефон: ${formData.get('phone')}` : '',
      formData.get('date') ? `Дата: ${formData.get('date')}` : ''
    ].filter(Boolean).join('\n');
    const clientHtml = client ? `<div class="request-receipt__lines">${safe(client)}</div>` : '';
    if (!selected.length) {
      receipt.innerHTML = `<span>ПРЕДВАРИТЕЛЬНЫЙ ЧЕК-ЗАЯВКА</span>${clientHtml}<p>Выберите услуги в калькуляторе — добавим их в сводку.</p>`;
      return;
    }
    const lines = selected.map((service) => `${service.name} — ${service.price === null ? 'цена уточняется' : `${money(service.price * factor)}${service.unit === 'от' ? ' (от)' : ''}`}`).join('\n');
    const total = selected.reduce((sum, service) => sum + (service.price || 0) * factor, 0);
    const unknownPrice = selected.some((service) => service.price === null);
    const unknownTime = selected.some((service) => service.time === null);
    receipt.innerHTML = `<span>ПРЕДВАРИТЕЛЬНЫЙ ЧЕК-ЗАЯВКА</span>${clientHtml}<div class="request-receipt__lines">${safe(lines)}</div><div class="request-receipt__total"><span>ИТОГО ОРИЕНТИРОВОЧНО</span><b>${unknownPrice ? 'Уточнить' : money(total)}</b></div><div class="request-receipt__meta">${safe(classNames[vehicle])} · ${unknownTime ? 'время уточнить' : `около ${safe(formatTime(selected.reduce((sum, service) => sum + service.time, 0) * factor))}`}</div>`;
  }

  function renderReviews() {
    $('#reviewGrid').innerHTML = reviews.map((review) => `<article class="review-card"><div class="review-card__stars">ПОЛОЖИТЕЛЬНЫЙ ОТЗЫВ</div><h3>${safe(review.subject)}</h3><p>${safe(review.text)}</p><div class="review-card__date">${safe(review.name)} · ${safe(review.date)} · <a href="https://2gis.ru/yakutsk/firm/70000001043729391/tab/reviews" target="_blank" rel="noopener">2ГИС ↗</a></div></article>`).join('');
  }

  function renderGallery() {
    const href = 'https://2gis.ru/yakutsk/gallery/firm/70000001043729391';
    $('#galleryGrid').innerHTML = gallery.map((item) => `<a class="gallery-item" href="${href}" target="_blank" rel="noopener"><div class="gallery-source-card"><span>${safe(item.label)}</span><strong>${safe(item.title)}</strong><small>${safe(item.detail)} ↗</small></div></a>`).join('');
  }

  function showToast(message) {
    const toast = $('#toast'); toast.textContent = message; toast.classList.add('is-visible');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2300);
  }

  function toggleService(id) {
    if (chosen.has(id)) chosen.delete(id); else chosen.add(id);
    renderServices(); renderBuilderServices();
  }

  function buildRequest(data) {
    const selected = selectedServices();
    const vehicle = $('input[name="vehicle"]:checked').value;
    const factor = classFactors[vehicle];
    const amountUnknown = selected.some((service) => service.price === null);
    const timeUnknown = selected.some((service) => service.time === null);
    const amount = selected.reduce((sum, service) => sum + (service.price || 0) * factor, 0);
    const list = selected.length ? selected.map((service) => `• ${service.name} — ${service.price === null ? 'цену уточнить' : `${money(service.price * factor)}${service.unit === 'от' ? ' (от)' : ''}`}`).join('\n') : '• Пока выбираю услуги — прошу подсказать подходящий вариант';
    const parts = [
      `Здравствуйте! Хочу записаться в ${BUSINESS.name}.`, '',
      `Автомобиль: ${data.get('car')}`, `Класс: ${classNames[vehicle]}`,
      `Имя: ${data.get('name')}`, `Телефон: ${data.get('phone')}`,
      data.get('date') ? `Желаемая дата: ${data.get('date')}` : '',
      '', 'Выбранные услуги:', list,
      `Ориентировочная сумма: ${selected.length ? (amountUnknown ? 'уточнить после согласования' : money(amount)) : 'уточнить'}`,
      `Ориентировочное время: ${selected.length && !timeUnknown ? formatTime(selected.reduce((sum, service) => sum + (service.time || 0), 0) * factor) : 'уточнить'}`,
      data.get('comment') ? `Комментарий: ${data.get('comment')}` : '',
      '', 'Подскажите, пожалуйста, доступное время и подтвердите итоговый расчёт.'
    ].filter(Boolean);
    return parts.join('\n');
  }

  $$('.service-tab').forEach((button) => button.addEventListener('click', () => {
    activeCategory = button.dataset.serviceCategory;
    $$('.service-tab').forEach((tab) => { const active = tab === button; tab.classList.toggle('is-active', active); tab.setAttribute('aria-selected', String(active)); });
    renderServices();
  }));

  $('#serviceGrid').addEventListener('click', (event) => {
    const button = event.target.closest('[data-toggle-service]');
    if (button) toggleService(button.dataset.toggleService);
  });
  $('#serviceOptions').addEventListener('change', (event) => {
    const input = event.target.closest('[data-calc-service]');
    if (!input) return;
    if (input.checked) chosen.add(input.dataset.calcService); else chosen.delete(input.dataset.calcService);
    renderServices(); updateEstimate();
  });
  $$('input[name="vehicle"]').forEach((input) => input.addEventListener('change', updateEstimate));
  $('#requestForm').addEventListener('input', updateReceipt);

  $$('[data-scroll-builder]').forEach((button) => button.addEventListener('click', () => $('#builder').scrollIntoView({ behavior: 'smooth' })));
  $$('[data-scroll-request]').forEach((button) => button.addEventListener('click', () => {
    $('#request').scrollIntoView({ behavior: 'smooth' });
    window.setTimeout(() => $('#carModel').focus({ preventScroll: true }), 350);
  }));

  $('#requestForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const message = buildRequest(data);
    const channel = data.get('messenger');
    let url;
    if (channel === 'max') {
      window.open(BUSINESS.max, '_blank', 'noopener,noreferrer');
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(message).then(() => showToast('Текст заявки скопирован — вставьте его в чат MAX')).catch(() => showToast('MAX открыт. Текст заявки доступен в сводке формы.'));
      } else {
        showToast('MAX открыт. Текст заявки доступен в сводке формы.');
      }
      return;
    }
    if (channel === 'email') url = `mailto:${BUSINESS.email}?subject=${encodeURIComponent('Запись на детейлинг — ' + data.get('car'))}&body=${encodeURIComponent(message)}`;
    else url = `${BUSINESS.whatsapp}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    showToast('Заявка подготовлена — подтвердите отправку в выбранном канале');
  });

  const navToggle = $('.menu-toggle');
  navToggle.addEventListener('click', () => {
    const open = navToggle.getAttribute('aria-expanded') !== 'true';
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Закрыть навигацию' : 'Открыть навигацию');
    $('.mobile-nav').classList.toggle('is-open', open);

  });
  $$('.mobile-nav a').forEach((link) => link.addEventListener('click', () => {
    navToggle.setAttribute('aria-expanded', 'false'); navToggle.setAttribute('aria-label', 'Открыть навигацию'); $('.mobile-nav').classList.remove('is-open');
  }));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') { $('.mobile-nav').classList.remove('is-open'); navToggle.setAttribute('aria-expanded', 'false'); navToggle.setAttribute('aria-label', 'Открыть навигацию'); } });

  $('#year').textContent = new Date().getFullYear();
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  $('#visitDate').min = today.toISOString().slice(0, 10);
  renderServices(); renderBuilderServices(); renderReviews(); renderGallery();
})();
