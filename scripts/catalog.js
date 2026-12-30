/* =========================================================
   Каталог возможностей: фильтры, карточки, окно с подробностями.
   ========================================================= */

(function () {
  'use strict';

  var ui = window.SolyarkaUI;
  var features = window.SOLYARKA_FEATURES || [];

  var CATEGORIES = {
    all: 'Все возможности',
    study: 'Учёба и организация',
    tools: 'Инструменты',
    fun: 'Развлечения',
    extra: 'Дополнительно'
  };

  /* Иконки карточек: stroke-иконки 24×24 */
  var ICONS = {
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    tasks: '<path d="M4 6h10M4 12h7M4 18h5"/><path d="M14 13l2 2 4-4"/>',
    bell: '<path d="M18 9a6 6 0 10-12 0c0 6-2 7-2 7h16s-2-1-2-7z"/><path d="M10.5 20a2 2 0 003 0"/>',
    note: '<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    exam: '<path d="M3 8.5L12 4l9 4.5-9 4.5-9-4.5z"/><path d="M7 11v5c0 1.7 2.2 3 5 3s5-1.3 5-3v-5"/>',
    cards: '<rect x="3" y="6" width="13" height="13" rx="3"/><path d="M8 3h10a3 3 0 013 3v10"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><path d="M16 5.5a3.5 3.5 0 010 7"/>',
    calc: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h2M12 12h2M16 12h.01M8 16h2M12 16h2M16 16h.01"/>',
    alarm: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 2M5 3.5L3 5.5M19 3.5l2 2"/>',
    ledger: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M9 9h7M9 13h5"/>',
    log: '<path d="M5 4h14v16H5z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16.5 14.5h1.5"/>',
    lab: '<path d="M9 3h6M10 3v5.5L5.5 17a3 3 0 002.7 4.3h7.6a3 3 0 002.7-4.3L14 8.5V3"/><path d="M7.5 15h9"/>',
    spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18 16.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/>',
    chart: '<path d="M4 20V6M4 20h16"/><path d="M8 16v-4M12 16V9M16 16v-7"/>',
    server: '<rect x="3" y="4" width="18" height="7" rx="2.5"/><rect x="3" y="13" width="18" height="7" rx="2.5"/><path d="M7 7.5h.01M7 16.5h.01"/>',
    gamepad: '<rect x="2.5" y="7" width="19" height="11" rx="4.5"/><path d="M7 10v4M5 12h4M15.5 11h.01M18 13.5h.01"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 5.5H5.5A2.5 2.5 0 008 10M16 5.5h2.5A2.5 2.5 0 0116 10"/><path d="M12 13v3M9 20h6"/>',
    gift: '<rect x="3" y="9" width="18" height="12" rx="2.5"/><path d="M3 13h18M12 9v12"/><path d="M12 9S10.5 4 8 4a2.5 2.5 0 000 5M12 9s1.5-5 4-5a2.5 2.5 0 010 5"/>',
    barchart: '<path d="M4 20h16"/><path d="M7 20v-8M12 20V8M17 20V4"/>',
    palette: '<path d="M12 3a9 9 0 100 18c1.5 0 2-1 2-2s-.7-2 .7-2H17a4 4 0 004-4c0-5-4-10-9-10z"/><path d="M7.5 9.5h.01M10.5 7h.01M15 8h.01"/>',
    layout: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M10 10v10"/>',
    image: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 16l4.5-4.5 3.5 3.5 3-3L20 16"/><circle cx="9" cy="9.5" r="1.4"/>',
    toggle: '<rect x="2.5" y="7" width="19" height="10" rx="5"/><circle cx="8" cy="12" r="2.6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0115 0"/>',
    shield: '<path d="M12 3l7.5 3v6c0 4.5-3 8-7.5 9.5C7.5 20 4.5 16.5 4.5 12V6z"/><path d="M9 12l2 2 4-4"/>'
  };

  function iconMarkup(key) {
    var inner = ICONS[key] || ICONS.spark;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  }

  var grid = document.getElementById('catalog-grid');
  var filtersBox = document.getElementById('catalog-filters');
  var statusBox = document.getElementById('catalog-status');
  if (!grid) return;

  var activeCategory = 'all';

  /* ---------------- Фильтры ---------------- */

  function renderFilters() {
    if (!filtersBox) return;
    filtersBox.innerHTML = ['all', 'study', 'tools', 'fun', 'extra'].map(function (key) {
      var count = key === 'all'
        ? features.length
        : features.filter(function (item) { return item.cat === key; }).length;
      return '<button class="chip" type="button" data-filter="' + key + '" ' +
        'aria-pressed="' + (key === activeCategory) + '">' +
        ui.escape(CATEGORIES[key]) +
        '<span class="chip__count">' + count + '</span></button>';
    }).join('');

    ui.qsa('.chip', filtersBox).forEach(function (chip) {
      chip.addEventListener('click', function () {
        setFilter(chip.getAttribute('data-filter'));
      });
    });
  }

  /* ---------------- Карточки ---------------- */

  function renderCards() {
    var list = features.filter(function (item) {
      return activeCategory === 'all' || item.cat === activeCategory;
    });

    if (!list.length) {
      grid.innerHTML = '<p class="catalog__empty">В этом направлении пока нет карточек.</p>';
    } else {
      grid.innerHTML = list.map(function (item, index) {
        var tags = '';
        if (item.wide && Array.isArray(item.tags) && item.tags.length) {
          tags = '<span class="feature-card__tags">' + item.tags.map(function (tag) {
            return '<span class="feature-card__tag">' + ui.escape(tag) + '</span>';
          }).join('') + '</span>';
        }
        return '<button class="feature-card' + (item.wide ? ' feature-card--wide' : '') + '" ' +
          'type="button" data-feature="' + ui.escape(item.id) + '" style="--i:' + index + '">' +
          '<span class="feature-card__icon">' + iconMarkup(item.icon) + '</span>' +
          '<span class="feature-card__title">' + ui.escape(item.title) + '</span>' +
          '<span class="feature-card__desc">' + ui.escape(item.short) + '</span>' +
          tags +
          '<span class="feature-card__more" aria-hidden="true">↗</span>' +
          '</button>';
      }).join('');

      ui.qsa('.feature-card', grid).forEach(function (card) {
        card.addEventListener('click', function () {
          openFeature(card.getAttribute('data-feature'));
        });
      });
    }

    if (statusBox) {
      statusBox.textContent = 'Показано ' + list.length + ' из ' + features.length;
    }
  }

  function setFilter(category) {
    if (!CATEGORIES[category]) category = 'all';
    activeCategory = category;
    if (filtersBox) {
      ui.qsa('.chip', filtersBox).forEach(function (chip) {
        chip.setAttribute('aria-pressed', String(chip.getAttribute('data-filter') === category));
      });
    }
    renderCards();
  }

  /* ---------------- Окно с подробностями ---------------- */

  var modal = document.getElementById('feature-modal');
  var modalPanel = modal ? ui.qs('.modal__panel', modal) : null;
  var modalBody = modal ? ui.qs('[data-modal-body]', modal) : null;
  var modalCategory = modal ? ui.qs('[data-modal-category]', modal) : null;
  var lastFocused = null;

  function featureMarkup(item) {
    var details = item.details || {};
    var parts = [];

    parts.push('<h2 class="modal__title" id="modal-title">' + ui.escape(item.title) + '</h2>');
    parts.push('<p class="modal__subtitle" id="modal-subtitle">' + ui.escape(item.short) + '</p>');
    parts.push('<p class="modal__text">' + ui.escape(details.lead || '') + '</p>');

    if (Array.isArray(details.bullets) && details.bullets.length) {
      parts.push('<div class="modal__block"><p class="modal__block-title">Основные возможности</p>' +
        '<ul class="modal__list">' + details.bullets.map(function (line) {
          return '<li>' + ui.escape(line) + '</li>';
        }).join('') + '</ul></div>');
    }

    if (details.benefit) {
      parts.push('<div class="modal__block"><p class="modal__block-title">Практическая польза</p>' +
        '<p class="modal__benefit">' + ui.escape(details.benefit) + '</p></div>');
    }

    var media = Array.isArray(details.media) ? details.media : [];
    if (media.length) {
      parts.push('<div class="modal__block"><p class="modal__block-title">Изображения</p>' +
        '<div class="modal__media">' + media.map(function (image) {
          return '<img src="' + ui.escape(image.src) + '" alt="' + ui.escape(image.alt || item.title) +
            '" loading="lazy" decoding="async">';
        }).join('') + '</div></div>');
    }

    var version = (window.SOLYARKA_SITE || {}).version || '2.0';
    parts.push('<div class="modal__foot">' +
      '<a class="btn btn--quiet" href="#download">К разделу загрузки</a>' +
      '<span class="modal__foot-note">Функция доступна в приложении, версия ' +
      ui.escape(version) + '</span></div>');

    return parts.join('');
  }

  function openFeature(id) {
    if (!modal || !modalBody) return;
    var item = features.filter(function (entry) { return entry.id === id; })[0];
    if (!item) return;

    lastFocused = document.activeElement;
    if (modalCategory) modalCategory.textContent = CATEGORIES[item.cat] || '';
    modalBody.innerHTML = featureMarkup(item);

    modal.hidden = false;
    ui.lockScroll();
    window.requestAnimationFrame(function () {
      modal.classList.add('is-open');
      if (modalPanel) modalPanel.focus({ preventScroll: true });
    });
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');
    ui.unlockScroll();
    window.setTimeout(function () {
      if (!modal.classList.contains('is-open')) modal.hidden = true;
    }, 300);
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus({ preventScroll: true });
    }
  }

  if (modal) {
    ui.qsa('.modal__scrim', modal).forEach(function (node) {
      node.addEventListener('click', closeModal);
    });

    ui.qsa('.modal__close', modal).forEach(function (node) {
      node.addEventListener('click', closeModal);
    });

    modal.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
      } else if (modalPanel) {
        ui.trapFocus(modalPanel, event);
      }
    });
  }

  renderFilters();
  renderCards();

  window.SolyarkaCatalog = {
    setFilter: setFilter,
    open: openFeature,
    close: closeModal
  };
})();
