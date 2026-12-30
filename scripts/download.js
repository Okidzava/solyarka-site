/* =========================================================
   Раздел загрузки: версия, дата, размер, список изменений,
   кнопка скачивания, каналы распространения и архив.
   Все данные берутся из scripts/data/releases.data.js.
   ========================================================= */

(function () {
  'use strict';

  var ui = window.SolyarkaUI;
  var releases = window.SOLYARKA_RELEASES || {};
  var current = releases.current || {};

  function setText(selector, value) {
    var node = ui.qs(selector);
    if (node) node.textContent = value;
  }

  /* Компактный формат дат релиза: ДД.ММ.ГГГГ (например, 30.12.2026) */
  function pad2(value) {
    return value < 10 ? '0' + value : String(value);
  }

  function shortDate(value) {
    if (!value) return '—';
    var text = String(value);
    var iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(text);
    if (iso) return iso[3] + '.' + iso[2] + '.' + iso[1];
    var date = new Date(text);
    if (isNaN(date.getTime())) return text;
    return pad2(date.getDate()) + '.' + pad2(date.getMonth() + 1) + '.' + date.getFullYear();
  }

  var hasFile = Boolean(current.downloadUrl);

  /* ---------------- Основные данные ---------------- */

  /* Название релиза: если в данных оно не указано, остаётся текст из разметки */
  if (current.name) setText('[data-release-name]', current.name);

  setText('[data-release-version]', current.version || '—');
  setText('[data-release-date]', shortDate(current.date));
  setText('[data-release-size]', current.sizeText || '—');
  setText('[data-release-platform]', current.platform || 'Android 8.0+');

  var status = ui.qs('[data-release-status]');
  if (status) {
    status.textContent = hasFile ? 'Доступно' : 'Скоро появится';
    status.classList.toggle('status--pending', !hasFile);
    status.classList.toggle('status--ready', hasFile);
  }

  /* ---------------- Список изменений ---------------- */

  var changelogBox = ui.qs('[data-release-changelog]');
  var changelog = Array.isArray(current.changelog) ? current.changelog : [];
  if (changelogBox) {
    changelogBox.hidden = false;
    changelogBox.innerHTML = '<p class="release__changelog-title">Список изменений</p>' +
      (changelog.length
        ? '<ul>' + changelog.map(function (line) {
            return '<li>' + ui.escape(line) + '</li>';
          }).join('') + '</ul>'
        : '<p class="release__hint">Список изменений для сборки ' +
          ui.escape(current.version || '') + ' пока не опубликован.</p>');
  }

  /* ---------------- Кнопка скачивания ---------------- */

  var actionsBox = ui.qs('[data-release-actions]');
  if (actionsBox) {
    if (hasFile) {
      var checksum = current.sha256
        ? '<p class="release__checksum">SHA-256: ' + ui.escape(current.sha256) + '</p>'
        : '';
      /* Файл лежит во внешнем хранилище (GitHub Releases) или на самом сайте */
      var isExternal = /^https?:/i.test(current.downloadUrl);
      var sourceNote = isExternal
        ? 'Файл загружается из официального релиза на GitHub. '
        : 'Файл загружается напрямую с сайта. ';
      actionsBox.innerHTML =
        '<a class="btn btn--primary" href="' + ui.escape(current.downloadUrl) + '" download>' +
        'Скачать APK · ' + ui.escape(current.version || '') + '</a>' +
        '<p class="release__hint">' + sourceNote +
        'Перед установкой Android может запросить разрешение на установку приложения ' +
        'из этого источника.</p>' +
        checksum;
    } else {
      actionsBox.innerHTML =
        '<span class="btn btn--primary is-disabled" aria-disabled="true">' +
        'Скачать APK — скоро появится</span>' +
        '<p class="release__hint">Установочный файл ещё не опубликован. ' +
        'Ссылка появится здесь сразу после того, как сборка будет выложена — ' +
        'нерабочих кнопок на сайте нет.</p>';
    }
  }

  /* ---------------- Каналы распространения ---------------- */

  var channelsBox = ui.qs('[data-release-channels]');
  if (channelsBox) {
    var channels = current.channels || {};
    var other = Array.isArray(channels.other) ? channels.other : [];
    var rows = [];

    rows.push(channelRow('Android APK', current.downloadUrl, current.downloadUrl ? 'Доступно' : 'готовится'));
    rows.push(channelRow('Google Play', channels.googlePlay, channels.googlePlay ? 'опубликовано' : 'не опубликовано'));

    if (other.length) {
      other.forEach(function (item) {
        rows.push(channelRow(item.name || 'Источник', item.url, 'доступно'));
      });
    } else {
      rows.push(channelRow('Другие источники', null, 'нет ссылок'));
    }

    channelsBox.innerHTML = rows.join('');
  }

  function channelRow(name, url, stateText) {
    var stateClass = url ? 'channel__state channel__state--ready' : 'channel__state channel__state--pending';
    var nameMarkup = url
      ? '<a class="channel__name" href="' + ui.escape(url) + '"' +
        (/^https?:/i.test(url) ? ' target="_blank" rel="noopener"' : ' download') + '>' +
        ui.escape(name) + ' ↗</a>'
      : '<span class="channel__name">' + ui.escape(name) + '</span>';
    return '<li class="channel">' + nameMarkup +
      '<span class="' + stateClass + '">' + ui.escape(stateText) + '</span></li>';
  }

  /* ---------------- Архив версий ---------------- */

  var archiveBox = ui.qs('[data-release-archive]');
  var archive = Array.isArray(releases.archive) ? releases.archive : [];
  if (archiveBox) {
    if (!archive.length) {
      archiveBox.innerHTML = '<p class="archive__empty">Проверенных файлов предыдущих версий пока нет. ' +
        'Когда они появятся, список отобразится здесь.</p>';
    } else {
      archiveBox.innerHTML = archive.map(function (item) {
        var meta = [item.date ? shortDate(item.date) : null, item.sizeText || null]
          .filter(Boolean).join(' · ');
        var link = item.url
          ? '<a href="' + ui.escape(item.url) + '" download>Скачать</a>'
          : '<span class="archive__meta">файл недоступен</span>';
        return '<div class="archive__item">' +
          '<span>Версия ' + ui.escape(item.version || '') + '</span>' +
          '<span class="archive__meta">' + ui.escape(meta) + '</span>' +
          link + '</div>';
      }).join('');
    }
  }
})();
