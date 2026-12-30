/* =========================================================
   Данные о версиях приложения.

   Чтобы опубликовать новую сборку, достаточно изменить этот файл:
   - name        — название релиза, например 'Солярка 5.0'
   - version     — версия приложения, например '5.0'
   - downloadUrl — прямая ссылка на APK (например, из GitHub Releases)
   - date        — дата публикации в формате '2026-12-30'
   - sizeText    — размер файла, например '18,4 МБ'
   - changelog   — список изменений (массив строк)
   - channels.googlePlay — ссылка на страницу в Google Play (появится только
     после реальной публикации; пока null — показывается «не опубликовано»)
   - channels.other — массив { name, url } официальных зеркал

   Пока downloadUrl === null, на сайте честно показывается состояние
   «Скоро появится» и неактивная кнопка — нерабочих ссылок нет.
   ========================================================= */

window.SOLYARKA_RELEASES = {
  current: {
    name: 'Солярка 5.0',
    version: '5.0',
    versionCode: 3,
    date: '2026-12-30',
    sizeText: '18,4 МБ',
    platform: 'Android 8.0+',
    minSdk: 26,
    downloadUrl: 'https://github.com/Okidzava/solyarka-releases/releases/download/v5.0/Solyarka-v5.0-release.apk',
    sha256: '397e27ed7fb7a1b2fc238a73b3b94d8969981053cd16fe610d8eb8e22302e73c',
    changelog: [],                   /* список изменений текущей сборки */
    channels: {
      apk: null,                     /* заполняется автоматически из downloadUrl */
      googlePlay: null,              /* ссылка на Google Play после публикации */
      other: []                      /* [{ name: 'Зеркало', url: 'https://...' }] */
    }
  },

  /* Архив предыдущих версий: { version, date, sizeText, url, note } */
  archive: []
};
