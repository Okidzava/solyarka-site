/* =========================================================
   Форма отзыва: проверка полей, счётчик символов, честная
   отправка только при настроенном backend.
   ========================================================= */

(function () {
  'use strict';

  var ui = window.SolyarkaUI;
  var site = window.SOLYARKA_SITE || {};
  var config = site.feedback || {};
  var form = document.querySelector('[data-feedback-form]');
  if (!form) return;

  var endpoint = typeof config.endpoint === 'string' && config.endpoint.trim()
    ? config.endpoint.trim()
    : null;
  var maxLength = Number(config.maxLength) || 1000;
  var minLength = Number(config.minLength) || 10;

  var nameInput = form.querySelector('#fb-name');
  var textInput = form.querySelector('#fb-text');
  var honeypot = form.querySelector('#fb-website');
  var counter = form.querySelector('[data-counter]');
  var counterBox = form.querySelector('#fb-text-counter');
  var submitButton = form.querySelector('[data-submit]');
  var result = form.querySelector('[data-form-result]');
  var banner = form.querySelector('[data-form-banner]');

  if (banner && endpoint) {
    banner.classList.add('is-ready');
    banner.innerHTML = '<strong>Приём отзывов подключён.</strong> ' +
      'Отзыв отправляется на сервер и появляется на сайте только после проверки.';
  }

  /* ---------------- Счётчик символов ---------------- */

  function updateCounter() {
    if (!textInput) return;
    var length = textInput.value.length;
    if (counter) counter.textContent = String(length);
    if (counterBox) counterBox.classList.toggle('is-warn', length > maxLength - 80);
  }

  function clearError(field) {
    var node = form.querySelector('[data-error-for="' + field + '"]');
    if (node) node.textContent = '';
    var input = form.querySelector('#fb-' + field);
    if (input) input.removeAttribute('aria-invalid');
    if (field === 'rating') {
      ui.qsa('.rating__star', form).forEach(function (star) {
        star.classList.remove('is-invalid');
      });
    }
  }

  function setError(field, message) {
    var node = form.querySelector('[data-error-for="' + field + '"]');
    if (node) node.textContent = message;
    var input = form.querySelector('#fb-' + field);
    if (input) input.setAttribute('aria-invalid', 'true');
    if (field === 'rating') {
      ui.qsa('.rating__star', form).forEach(function (star) {
        star.classList.add('is-invalid');
      });
    }
  }

  function setResult(message, type) {
    if (!result) return;
    result.className = 'form__result' + (type ? ' is-' + type : '');
    result.textContent = message;
  }

  if (textInput) {
    updateCounter();
    textInput.addEventListener('input', function () {
      updateCounter();
      clearError('text');
    });
  }

  if (nameInput) {
    nameInput.addEventListener('input', function () { clearError('name'); });
  }

  form.addEventListener('change', function (event) {
    if (event.target && event.target.name === 'rating') clearError('rating');
  });

  /* ---------------- Проверка ---------------- */

  function validate() {
    var errors = [];
    var name = nameInput ? nameInput.value.trim() : '';
    var text = textInput ? textInput.value.trim() : '';
    var ratingInput = form.querySelector('input[name="rating"]:checked');
    var rating = ratingInput ? Number(ratingInput.value) : 0;

    ['name', 'rating', 'text'].forEach(clearError);

    if (name.length < 2) {
      setError('name', 'Укажите имя или псевдоним — минимум 2 символа.');
      errors.push(nameInput);
    } else if (name.length > 40) {
      setError('name', 'Имя не должно быть длиннее 40 символов.');
      errors.push(nameInput);
    }

    if (!rating || rating < 1 || rating > 5) {
      setError('rating', 'Выберите оценку от 1 до 5.');
      errors.push(form.querySelector('input[name="rating"]'));
    }

    if (text.length === 0) {
      setError('text', 'Напишите текст отзыва.');
      errors.push(textInput);
    } else if (text.length < minLength) {
      setError('text', 'Слишком короткий отзыв — нужно минимум ' + minLength + ' символов.');
      errors.push(textInput);
    } else if (text.length > maxLength) {
      setError('text', 'Текст длиннее ' + maxLength + ' символов — сократите его.');
      errors.push(textInput);
    }

    return { errors: errors, name: name, text: text, rating: rating };
  }

  function focusFirst(list) {
    var node = list.filter(Boolean)[0];
    if (node && typeof node.focus === 'function') node.focus();
  }

  /* ---------------- Отправка ---------------- */

  function setBusy(busy) {
    if (!submitButton) return;
    submitButton.disabled = busy;
    submitButton.classList.toggle('is-busy', busy);
    submitButton.innerHTML = busy
      ? '<span class="btn__spinner" aria-hidden="true"></span> Отправляем…'
      : 'Отправить отзыв';
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var data = validate();
    if (data.errors.length) {
      setResult('Проверьте поля формы — часть данных заполнена неверно.', 'error');
      focusFirst(data.errors);
      return;
    }

    /* Скрытое поле-ловушка: заполнено — это бот, отправку не выполняем */
    if (honeypot && honeypot.value.trim() !== '') {
      setResult('Отправка отклонена: сработала защита от автоматических сообщений.', 'blocked');
      return;
    }

    /* Честное состояние: backend не настроен — ничего не имитируем */
    if (!endpoint) {
      setResult('Приём отзывов пока не подключён: поля проверены, но отзыв никуда не сохраняется. ' +
        'Как только появится серверная часть, сообщения начнут приниматься здесь же.', 'blocked');
      return;
    }

    setBusy(true);
    setResult('Отправляем отзыв…', '');

    fetch(endpoint, {
      method: config.method || 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: data.name,
        rating: data.rating,
        text: data.text,
        website: ''
      })
    })
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json().catch(function () { return {}; });
      })
      .then(function () {
        form.reset();
        updateCounter();
        setResult('Спасибо! Отзыв получен и будет опубликован после проверки.', 'ok');
      })
      .catch(function () {
        setResult('Не удалось отправить отзыв — сервер не ответил. Попробуйте позже.', 'error');
      })
      .then(function () {
        setBusy(false);
      });
  });
})();
