(() => {
  'use strict';

  const data = window.BATH_DATA;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const storageKey = 'banny-den.request.v1';
  const selectedBranches = new Set();
  let activeFilter = 'all';
  let searchTerm = '';

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  function branchCard(branch) {
    const capacity = branch.people ? `До ${branch.people} гостей` : 'Вместимость уточняется';
    const priceText = branch.startingPrice ? `от ${branch.startingPrice.toLocaleString('ru-RU')} ₽ / час` : 'Стоимость уточняется';
    const room = branch.room === 'Не указано в карточке' ? 'Тип парной уточняется' : branch.room;
    const selected = selectedBranches.has(branch.id);
    return `<article class="branch-card" data-id="${escapeHtml(branch.id)}">
      <div class="branch-card__top"><span class="branch-card__number">${String(data.branches.indexOf(branch) + 1).padStart(2, '0')}</span><button class="select-compare ${selected ? 'is-selected' : ''}" data-select="${escapeHtml(branch.id)}" aria-pressed="${selected}" aria-label="Добавить ${escapeHtml(branch.address)} в сравнение">${selected ? '✓' : '+'}</button></div>
      <div class="branch-card__body"><p class="branch-card__eyebrow">Банный день <span>·</span> Якутск</p><h3>${escapeHtml(branch.address)}</h3><p class="branch-card__room"><span class="room-symbol">◌</span> ${escapeHtml(room)}</p>
      <div class="branch-card__facts"><div><span>ВМЕСТИМОСТЬ</span><b>${escapeHtml(capacity)}</b></div><div><span>ГРАФИК</span><b>${escapeHtml(branch.hours)}</b></div><div><span>ЦЕНА В 2ГИС</span><b>${escapeHtml(priceText)}</b></div></div>
      <p class="branch-card__disclaimer">Уточните актуальные условия и свободное время у администратора.</p></div>
      <div class="branch-card__footer"><a href="${escapeHtml(branch.map)}" target="_blank" rel="noopener">Карточка филиала <span>↗</span></a><button class="choose-branch" data-book="${escapeHtml(branch.id)}">Подготовить заявку <span>→</span></button></div></article>`;
  }

  function renderBranches() {
    const grid = $('#branch-grid');
    const filtered = data.branches.filter((branch) => {
      const matchesSearch = `${branch.address} ${branch.area} ${branch.room}`.toLowerCase().includes(searchTerm);
      const matchesFilter = activeFilter === 'all' || branch.room.toLowerCase().includes(activeFilter);
      return matchesSearch && matchesFilter;
    });
    grid.innerHTML = filtered.length ? filtered.map(branchCard).join('') : '<div class="empty-state">По вашему запросу адресов не найдено. Попробуйте изменить поиск.</div>';
    $$('.select-compare', grid).forEach((button) => button.addEventListener('click', () => toggleCompare(button.dataset.select)));
    $$('.choose-branch', grid).forEach((button) => button.addEventListener('click', () => selectForBooking(button.dataset.book)));
    updateCompareCount();
  }

  function renderAmenities() {
    $('#amenities').innerHTML = data.amenities.map((item, index) => `<div class="amenity"><span class="amenity__number">${String(index + 1).padStart(2, '0')}</span><span>${escapeHtml(item)}</span><i aria-hidden="true">↗</i></div>`).join('');
  }

  function updateCompareCount() {
    const count = $('.compare-count');
    count.textContent = String(selectedBranches.size);
    $('#compare-toggle').setAttribute('aria-pressed', selectedBranches.size > 0 ? 'true' : 'false');
  }

  function toggleCompare(id) {
    if (selectedBranches.has(id)) selectedBranches.delete(id);
    else if (selectedBranches.size < 4) selectedBranches.add(id);
    else announce('Для сравнения можно выбрать не более четырёх филиалов.');
    renderBranches();
  }

  function compareValue(value) {
    return value === null || value === undefined || value === '' ? 'Не указано в карточке' : String(value);
  }

  function openComparison() {
    if (selectedBranches.size < 2) {
      announce('Выберите минимум два филиала для сравнения.');
      return;
    }
    const branches = data.branches.filter((branch) => selectedBranches.has(branch.id));
    $('#compare-content').style.setProperty('--compare-count', String(branches.length));
    const rows = [
      ['Адрес', (branch) => branch.address],
      ['Тип парной', (branch) => branch.room],
      ['Вместимость', (branch) => branch.people ? `до ${branch.people} гостей` : null],
      ['График', (branch) => branch.hours],
      ['Цена по карточке', (branch) => branch.startingPrice ? `от ${branch.startingPrice.toLocaleString('ru-RU')} ₽/час` : 'уточняется']
    ];
    $('#compare-content').innerHTML = `<div class="compare-table" role="table"><div class="compare-row compare-row--head" role="row"><span role="columnheader">Параметр</span>${branches.map((branch) => `<b role="columnheader">${escapeHtml(branch.address)}</b>`).join('')}</div>${rows.map(([label, value]) => `<div class="compare-row" role="row"><span role="rowheader">${escapeHtml(label)}</span>${branches.map((branch) => `<span role="cell">${escapeHtml(compareValue(value(branch)))}</span>`).join('')}</div>`).join('')}</div><p class="compare-footnote">Цены и условия могут меняться. Перед визитом подтвердите информацию у администратора.</p>`;
    $('#compare-dialog').showModal();
  }

  function announce(message) {
    const status = $('#form-status');
    status.textContent = message;
    status.classList.add('is-visible');
    window.setTimeout(() => status.classList.remove('is-visible'), 4500);
  }

  function selectForBooking(id) {
    const branch = data.branches.find((item) => item.id === id);
    if (!branch) return;
    $('#booking-branch').value = id;
    $('#booking').scrollIntoView({ behavior: 'smooth' });
    $('#booking-date').focus({ preventScroll: true });
  }

  function populateBooking() {
    const select = $('#booking-branch');
    select.insertAdjacentHTML('beforeend', data.branches.map((branch) => `<option value="${escapeHtml(branch.id)}">${escapeHtml(branch.address)}</option>`).join(''));
    const today = new Date();
    const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    $('#booking-date').min = localDate;
  }

  function updateEstimate() {
    const hours = Number($('#booking-hours').value);
    const result = $('#estimate');
    if (!Number.isInteger(hours) || hours < 1 || hours > 24) {
      result.textContent = 'Введите от 1 до 24 часов';
      return;
    }
    const low = data.generalPrice.min * hours;
    const high = data.generalPrice.max * hours;
    result.textContent = `${low.toLocaleString('ru-RU')}–${high.toLocaleString('ru-RU')} ₽`;
  }

  function getFormValues() {
    return {
      branchId: $('#booking-branch').value,
      date: $('#booking-date').value,
      time: $('#booking-time').value,
      hours: Number($('#booking-hours').value),
      guests: $('#booking-guests').value,
      brooms: $('#booking-brooms').value,
      note: $('#booking-note').value.trim()
    };
  }

  function validateForm(values) {
    if (!values.branchId || !values.date || !values.time || !values.hours || values.hours < 1 || values.hours > 24) return 'Заполните филиал, дату, время и количество часов.';
    const chosen = new Date(`${values.date}T${values.time}`);
    if (Number.isNaN(chosen.getTime())) return 'Проверьте дату и время.';
    if (chosen.getTime() < Date.now() - 60000) return 'Выберите дату и время в будущем.';
    if (values.guests && (Number(values.guests) < 1 || Number(values.guests) > 30)) return 'Количество гостей должно быть от 1 до 30.';
    return '';
  }

  function makeRequest(values) {
    const branch = data.branches.find((item) => item.id === values.branchId);
    const date = new Date(`${values.date}T12:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    const lines = [
      'Здравствуйте! Хочу уточнить возможность бронирования сауны «Банный день».',
      `Адрес: ${branch.address}, Якутск.`,
      `Дата и время: ${date}, ${values.time}.`,
      `Желаемая продолжительность: ${values.hours} ${values.hours === 1 ? 'час' : values.hours < 5 ? 'часа' : 'часов'}.`,
      values.guests ? `Количество гостей: ${values.guests}.` : '',
      `Веники: ${values.brooms}.`,
      values.note ? `Пожелания: ${values.note}` : '',
      'Подскажите, пожалуйста, актуальную стоимость, минимальное время аренды и свободно ли это время. Спасибо!'
    ].filter(Boolean);
    return lines.join('\n');
  }

  function persistRequest(values, request) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ values, request, savedAt: new Date().toISOString() }));
      return true;
    } catch (error) {
      console.warn('Не удалось сохранить заявку в браузере.', error);
      return false;
    }
  }

  function restoreRequest() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (!saved || !saved.values) return;
      const values = saved.values;
      if (values.branchId) $('#booking-branch').value = values.branchId;
      ['date', 'time', 'hours', 'guests', 'brooms', 'note'].forEach((key) => {
        const element = $(`#booking-${key}`);
        if (element && values[key] !== undefined) element.value = values[key];
      });
    } catch (error) {
      console.warn('Сохранённая заявка недоступна.', error);
    }
  }

  function setupForm() {
    $('#booking-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const values = getFormValues();
      const error = validateForm(values);
      if (error) {
        announce(error);
        return;
      }
      const request = makeRequest(values);
      $('#booking-actions').hidden = false;
      $('#form-status').textContent = 'Текст заявки готов. Проверьте детали и скопируйте его, чтобы отправить администратору выбранного филиала.';
      $('#form-status').classList.add('is-visible');
      const saved = persistRequest(values, request);
      if (!saved) announce('Заявка готова, но браузер не разрешил сохранить её локально.');
      $('#copy-request').dataset.request = request;
      $('#open-2gis-chat').href = data.branches.find((branch) => branch.id === values.branchId).map;
    });
    $('#copy-request').addEventListener('click', async (event) => {
      const request = event.currentTarget.dataset.request;
      if (!request) return;
      try {
        await navigator.clipboard.writeText(request);
        announce('Текст заявки скопирован. Откройте карточку филиала и отправьте его администратору.');
      } catch (error) {
        const temporary = document.createElement('textarea');
        temporary.value = request;
        temporary.setAttribute('readonly', '');
        temporary.style.position = 'fixed';
        temporary.style.opacity = '0';
        document.body.append(temporary);
        temporary.select();
        document.execCommand('copy');
        temporary.remove();
        announce('Текст заявки скопирован. Откройте карточку филиала и отправьте его администратору.');
      }
    });
    $('#booking-hours').addEventListener('input', updateEstimate);
    restoreRequest();
    updateEstimate();
  }

  function setupMenu() {
    const toggle = $('.menu-toggle');
    const nav = $('#main-nav');
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
    });
    $$('a', nav).forEach((link) => link.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', 'false');
      nav.classList.remove('is-open');
      document.body.classList.remove('menu-open');
    }));
  }

  function setupInteractions() {
    $('#branch-search').addEventListener('input', (event) => {
      searchTerm = event.target.value.trim().toLowerCase();
      renderBranches();
    });
    $$('.filter-chip').forEach((button) => button.addEventListener('click', () => {
      activeFilter = button.dataset.filter;
      $$('.filter-chip').forEach((chip) => chip.classList.toggle('is-active', chip === button));
      renderBranches();
    }));
    $('#compare-toggle').addEventListener('click', openComparison);
    $('.dialog-close').addEventListener('click', () => $('#compare-dialog').close());
    $('#compare-dialog').addEventListener('click', (event) => {
      if (event.target === $('#compare-dialog')) $('#compare-dialog').close();
    });
    $('#year').textContent = String(new Date().getFullYear());
    setupMenu();
  }

  renderBranches();
  renderAmenities();
  populateBooking();
  setupForm();
  setupInteractions();
})();