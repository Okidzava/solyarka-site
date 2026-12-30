/* =========================================================
   Основной слой сайта: хедер, боковое меню, плавные переходы,
   появление секций, данные автора и футера.
   ========================================================= */

(function () {
  'use strict';

  var ui = window.SolyarkaUI;
  var site = window.SOLYARKA_SITE || {};
  var features = window.SOLYARKA_FEATURES || [];
  var releases = window.SOLYARKA_RELEASES || {};
  var header = document.getElementById('site-header');

  /* ---------------- Текущий год ---------------- */

  ui.qsa('[data-year]').forEach(function (node) {
    node.textContent = String(new Date().getFullYear());
  });

  /* ---------------- Хедер при прокрутке ---------------- */

  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* ---------------- Боковое меню ---------------- */

  var menuButton = document.getElementById('menu-toggle');
  var drawer = document.getElementById('site-menu');
  var scrim = document.getElementById('drawer-scrim');
  var main = document.getElementById('main');
  var footer = document.getElementById('footer');
  var menuOpen = false;

  function setDrawerState(open) {
    if (!drawer || !menuButton) return;
    if (open === menuOpen) return;
    menuOpen = open;

    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));

    if (scrim) {
      if (open) {
        scrim.hidden = false;
        window.requestAnimationFrame(function () { scrim.classList.add('is-open'); });
      } else {
        scrim.classList.remove('is-open');
        window.setTimeout(function () {
          if (!menuOpen) scrim.hidden = true;
        }, 240);
      }
    }

    if (open) {
      ui.lockScroll();
      var firstLink = ui.qs('.drawer__link', drawer);
      if (firstLink) firstLink.focus({ preventScroll: true });
    } else {
      ui.unlockScroll();
    }

    /* Скрываем основное содержимое от скринридеров и табуляции */
    [main, footer].forEach(function (node) {
      if (!node) return;
      if (open) node.setAttribute('inert', '');
      else node.removeAttribute('inert');
    });
  }

  if (menuButton && drawer) {
    menuButton.addEventListener('click', function () {
      setDrawerState(!menuOpen);
    });

    ui.qsa('[data-close-menu]').forEach(function (node) {
      node.addEventListener('click', function () { setDrawerState(false); });
    });

    drawer.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setDrawerState(false);
        menuButton.focus();
      } else {
        ui.trapFocus(drawer, event);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuOpen) {
        setDrawerState(false);
        menuButton.focus();
      }
    });

    ui.qsa('.drawer__link', drawer).forEach(function (link) {
      link.addEventListener('click', function () {
        setDrawerState(false);
      });
    });
  }

  /* ---------------- Плавные переходы по якорям ---------------- */

  document.addEventListener('click', function (event) {
    var link = event.target.closest ? event.target.closest('a[href^="#"]') : null;
    if (!link) return;

    var href = link.getAttribute('href');
    if (!href || href === '#') return;
    var id = href.slice(1);
    if (!document.getElementById(id)) return;

    event.preventDefault();
    if (menuOpen) setDrawerState(false);
    ui.scrollToSection(id);

    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', '#' + id);
    }
  });

  /* ---------------- Появление блоков при прокрутке ---------------- */

  var revealNodes = ui.qsa('[data-reveal]');

  function showRevealGroups(nodes) {
    nodes.forEach(function (node, index) {
      node.style.setProperty('--reveal-delay', Math.min(index, 8) * 55 + 'ms');
    });
  }

  if ('IntersectionObserver' in window && !ui.prefersReducedMotion()) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });

    showRevealGroups(revealNodes);
    revealNodes.forEach(function (node) { revealObserver.observe(node); });
  } else {
    revealNodes.forEach(function (node) { node.classList.add('is-visible'); });
  }

  /* ---------------- Активный пункт меню ---------------- */

  var navMap = {};
  ui.qsa('.drawer__link').forEach(function (link) {
    navMap[link.getAttribute('data-nav')] = link;
  });

  function setActiveNav(id) {
    Object.keys(navMap).forEach(function (key) {
      navMap[key].classList.toggle('is-active', key === id);
    });
  }

  if ('IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        setActiveNav(entry.target.getAttribute('data-section'));
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    ['home', 'about-app', 'features', 'download', 'about-author'].forEach(function (id) {
      var node = document.querySelector('[data-section="' + id + '"]');
      if (node) sectionObserver.observe(node);
    });
  }

  /* ---------------- Счётчики каталога ---------------- */

  function plural(value, forms) {
    var n = Math.abs(value) % 100;
    var n1 = n % 10;
    if (n > 10 && n < 20) return forms[2];
    if (n1 > 1 && n1 < 5) return forms[1];
    if (n1 === 1) return forms[0];
    return forms[2];
  }

  ui.qsa('[data-catalog-count]').forEach(function (node) {
    node.textContent = String(features.length);
  });

  ui.qsa('[data-count-for]').forEach(function (node) {
    var cat = node.getAttribute('data-count-for');
    var count = features.filter(function (item) { return item.cat === cat; }).length;
    node.textContent = count + ' ' + plural(count, ['функция', 'функции', 'функций']);
  });

  /* Переход из блока «Что такое Солярка» к нужной категории каталога */
  ui.qsa('[data-jump-category]').forEach(function (button) {
    button.addEventListener('click', function () {
      var cat = button.getAttribute('data-jump-category');
      if (window.SolyarkaCatalog && typeof window.SolyarkaCatalog.setFilter === 'function') {
        window.SolyarkaCatalog.setFilter(cat);
      }
      ui.scrollToSection('features');
    });
  });

  /* ---------------- Автор ---------------- */

  var author = site.author || {};
  var authorName = ui.qs('.author-card__name');
  var authorRole = ui.qs('.author-card__role');
  var authorBio = ui.qs('.author-card__bio');
  var authorAvatar = ui.qs('.author-card__avatar');

  if (authorName && author.name) authorName.textContent = author.name;
  if (authorRole && author.role) authorRole.textContent = author.role.toUpperCase();
  if (authorBio && author.bio) authorBio.textContent = author.bio;

  if (authorAvatar && author.photo) {
    authorAvatar.innerHTML = '';
    var photo = document.createElement('img');
    photo.src = author.photo;
    photo.alt = author.photoAlt || 'Фотография автора';
    photo.width = 84;
    photo.height = 84;
    photo.loading = 'lazy';
    photo.decoding = 'async';
    photo.className = 'author-card__photo';
    authorAvatar.appendChild(photo);
    authorAvatar.classList.add('author-card__avatar--photo');

    var photoNote = ui.qs('.author-card__note');
    if (photoNote) photoNote.remove();
  }

  /* ---------------- Контакты и юридические ссылки ---------------- */

  var contacts = Array.isArray(site.contacts) ? site.contacts : [];
  var externalAttrs = ' target="_blank" rel="noopener"';

  function contactMarkup(item, className) {
    if (!item.href) {
      return '<p class="' + className + '">' + ui.escape(item.label ? item.label + ': ' : '') +
        ui.escape(item.text || '') + '</p>';
    }
    var attrs = /^https?:/i.test(item.href) ? externalAttrs : '';
    return '<p class="' + className + '">' +
      (item.label ? ui.escape(item.label) + ': ' : '') +
      '<a href="' + ui.escape(item.href) + '"' + attrs + '>' +
      ui.escape(item.text || item.href) + '</a></p>';
  }

  var footerContacts = ui.qs('[data-footer-contacts]');
  if (footerContacts) {
    footerContacts.innerHTML = contacts.length
      ? contacts.map(function (item) { return contactMarkup(item, 'footer__muted'); }).join('')
      : '<p class="footer__muted">Контакты пока не указаны.</p>';
  }

  var introContacts = ui.qs('[data-contacts]');
  if (introContacts) {
    introContacts.innerHTML = contacts.length
      ? contacts.map(function (item) { return contactMarkup(item, 'contact-line'); }).join('')
      : '<p class="contact-line contact-line--muted">Контакт для связи пока не указан — ' +
        'он появится здесь, когда будет добавлен.</p>';
  }

  var legal = Array.isArray(site.legal) ? site.legal : [];
  var legalBox = ui.qs('[data-footer-legal]');
  if (legalBox && legal.length) {
    legalBox.innerHTML = legal.map(function (item) {
      return '<a class="footer__link" href="' + ui.escape(item.href) + '">' +
        ui.escape(item.label) + '</a>';
    }).join('');
  }

  /* ---------------- Сводка о сборке в футере ---------------- */

  var footerRelease = ui.qs('[data-footer-release]');
  if (footerRelease) {
    var current = releases.current || {};
    var version = current.version || site.version || '';
    footerRelease.textContent = current.downloadUrl
      ? 'Сборка ' + version + ' · доступна для скачивания'
      : 'Сборка ' + version + ' · скоро появится';
  }
})();
