/* =========================================================
   Небольшие общие утилиты: выборки, экранирование,
   форматирование дат, блокировка прокрутки.
   Без внешних зависимостей.
   ========================================================= */

(function (global) {
  'use strict';

  var ui = {};

  ui.qs = function (selector, root) {
    return (root || document).querySelector(selector);
  };

  ui.qsa = function (selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  };

  /* Экранирование текста перед вставкой через innerHTML */
  ui.escape = function (value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  ui.formatDate = function (value) {
    if (!value) return '';
    var date = new Date(value);
    if (isNaN(date.getTime())) return String(value);
    try {
      return date.toLocaleDateString('ru-RU', {
        day: 'numeric', month: 'long', year: 'numeric'
      });
    } catch (error) {
      return date.toISOString().slice(0, 10);
    }
  };

  ui.prefersReducedMotion = function () {
    return typeof global.matchMedia === 'function' &&
      global.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  /* Блокировка прокрутки фона при открытых окнах и меню */
  var scrollLockCount = 0;
  ui.lockScroll = function () {
    scrollLockCount += 1;
    document.body.style.overflow = 'hidden';
  };
  ui.unlockScroll = function () {
    scrollLockCount = Math.max(0, scrollLockCount - 1);
    if (scrollLockCount === 0) document.body.style.overflow = '';
  };

  /* Плавная прокрутка к секции с учётом фиксированного хедера */
  ui.scrollToSection = function (id, options) {
    var target = document.getElementById(id);
    if (!target) return;
    var header = document.getElementById('site-header');
    var offset = header ? header.getBoundingClientRect().height : 0;
    var top = target.getBoundingClientRect().top + global.pageYOffset - offset + 1;
    var reduce = ui.prefersReducedMotion();
    global.scrollTo({ top: Math.max(top, 0), behavior: reduce ? 'auto' : 'smooth' });

    if (options && options.focus) {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  };

  /* Простейшая «ловушка» фокуса внутри контейнера */
  ui.trapFocus = function (container, event) {
    if (event.key !== 'Tab') return;
    var focusable = ui.qsa(
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    ).filter(function (node) {
      return node.offsetParent !== null || node === document.activeElement;
    });
    if (!focusable.length) return;

    var first = focusable[0];
    var last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  global.SolyarkaUI = ui;
})(window);
