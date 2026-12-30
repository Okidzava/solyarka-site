/* =========================================================
   Секция отзывов. Показывает только реальные одобренные отзывы,
   а при их отсутствии — честное пустое состояние.
   ========================================================= */

(function () {
  'use strict';

  var ui = window.SolyarkaUI;
  var config = window.SOLYARKA_REVIEWS || {};
  var listBox = document.getElementById('reviews-list');
  if (!listBox) return;

  var STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M12 2.5l2.95 5.98 6.6.96-4.78 4.65 1.13 6.57L12 17.56l-5.9 3.1 1.13-6.57L2.45 9.44l6.6-.96z"/></svg>';

  function initials(name) {
    var clean = String(name || '').trim();
    if (!clean) return '?';
    var first = clean.replace(/[^\p{L}\p{N}]+/u, '');
    return (first.charAt(0) || '?').toUpperCase();
  }

  function starsMarkup(rating) {
    var value = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    var html = '<span class="review__stars" aria-label="Оценка ' + value + ' из 5">';
    for (var i = 1; i <= 5; i += 1) {
      html += i <= value ? STAR : STAR.replace('<svg', '<svg class="is-off"');
    }
    return html + '</span>';
  }

  function reviewMarkup(item) {
    return '<article class="review">' +
      '<div class="review__head">' +
        '<span class="review__avatar" aria-hidden="true">' + ui.escape(initials(item.name)) + '</span>' +
        '<div class="review__meta">' +
          '<p class="review__name">' + ui.escape(item.name || 'Гость') + '</p>' +
          '<p class="review__date">' + ui.escape(ui.formatDate(item.date)) + '</p>' +
        '</div>' +
      '</div>' +
      (item.rating ? starsMarkup(item.rating) : '') +
      '<p class="review__text">' + ui.escape(item.text || '') + '</p>' +
      '</article>';
  }

  function emptyMarkup() {
    return '<div class="reviews__empty">' +
      '<span class="reviews__empty-mark" aria-hidden="true"></span>' +
      '<h3 class="reviews__empty-title">Первые впечатления ещё впереди</h3>' +
      '<p class="reviews__empty-text">Попробуйте Солярку и поделитесь своим мнением. ' +
      'Здесь появятся только реальные отзывы, прошедшие проверку — мы не добавляем ' +
      'выдуманные имена и оценки.</p>' +
      '<a class="btn btn--quiet" href="#feedback">Оставить отзыв</a>' +
      '</div>';
  }

  function render(items) {
    var list = Array.isArray(items) ? items.filter(function (item) {
      return item && item.text && String(item.text).trim().length > 0;
    }) : [];

    if (!list.length) {
      listBox.innerHTML = emptyMarkup();
      return;
    }

    listBox.innerHTML = list.map(reviewMarkup).join('') +
      '<div class="reviews__empty" style="padding:0;border:0;background:none">' +
      '<a class="btn btn--quiet" href="#feedback">Оставить отзыв</a></div>';
  }

  function renderError(message) {
    listBox.innerHTML = emptyMarkup() +
      '<p class="reviews__error">' + ui.escape(message) + '</p>';
  }

  /* Отзывы из статического файла */
  render(config.items);

  /* Если подключён backend — забираем одобренные отзывы */
  if (config.source === 'backend' && config.endpoint) {
    fetch(config.endpoint, { headers: { Accept: 'application/json' } })
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      })
      .then(function (payload) {
        render(payload && Array.isArray(payload.items) ? payload.items : []);
      })
      .catch(function () {
        renderError('Не удалось загрузить отзывы с сервера — показаны только сохранённые локально.');
      });
  }
})();
