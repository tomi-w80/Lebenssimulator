/* Version 29 – Geburtsort frei wählen.
 *
 * Beim Start eines Lebens steht unter „Geburtsort“ ein zusätzliches Feld „…oder eigener Ort“: Was dort steht,
 * wird der Geburtsort (z. B. „Thale“), in jedem Modus. Im historischen Modus enthält die Liste außerdem die
 * Städte der gewählten Herrschaft, die es im Geburtsjahr schon gab (Daten in Modul 62), statt nur der Hauptstadt.
 */
const CITY_MAX29 = 40;
const cleanCity29 = (raw) =>
  String(raw || '')
    .replace(/[^\p{L}\s.'()-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, CITY_MAX29)
    .trim();
const customCity29 = () => cleanCity29(typeof $ === 'function' ? $('#cityCustom')?.value : '');
// Eigenen Ort als erste Option eintragen und auswählen
function applyCustomCity29() {
  const sel = typeof $ === 'function' ? $('#city') : null,
    v = customCity29();
  if (!sel || !v) return;
  const opt = '<option value="' + esc(v) + '" data-custom29="1">✏️ ' + esc(v) + '</option>';
  sel.innerHTML =
    opt + String(sel.innerHTML || '').replace(/<option[^>]*data-custom29="1"[^>]*>.*?<\/option>/g, '');
  sel.value = v;
}
// Eingabe im Feld: Liste neu aufbauen (eigener Ort vorne) bzw. ohne Eingabe die normale Liste zeigen
function cityCustom29() {
  if ($('#lifeMode')?.value === 'hist26') histSetupRefresh26(true);
  else if ($('#lifeMode')?.value === 'imperial' && typeof imperialSetupLocation16 === 'function')
    imperialSetupLocation16();
  else updateCities();
  applyCustomCity29();
}

// Historischer Modus: alle Städte der Herrschaft im Geburtsjahr
const histSetupRefreshTowns29 = histSetupRefresh26;
histSetupRefresh26 = function (keepName) {
  const r = histSetupRefreshTowns29(keepName);
  const box = $('#hist26Field'),
    sel = $('#city');
  if (!box || box.hidden || !sel) return r;
  const year =
      clamp(Number($('#hist26Birth')?.value) || 1500, HIST_MIN_YEAR26, 1950) +
      (Number($('#age')?.value) || 0),
    t = terrAt26($('#hist26Terr')?.value, year);
  if (t) {
    const chosen = sel.value,
      towns = townsOf29(t.id, year),
      list = [...towns, 'ein Dorf bei ' + t.c, 'ein Gut bei ' + t.c];
    sel.innerHTML = list.map((x) => '<option value="' + esc(x) + '">' + esc(x) + '</option>').join('');
    sel.value = list.includes(chosen) ? chosen : list[0];
  }
  applyCustomCity29();
  return r;
};
const updateCitiesCustom29 = updateCities;
updateCities = function (...args) {
  const r = updateCitiesCustom29(...args);
  applyCustomCity29();
  return r;
};
if (typeof imperialSetupLocation16 === 'function') {
  const imperialSetupLocationCustom29 = imperialSetupLocation16;
  imperialSetupLocation16 = function (...args) {
    const r = imperialSetupLocationCustom29(...args);
    if ($('#lifeMode')?.value === 'imperial') applyCustomCity29();
    return r;
  };
}

// Feld unter „Geburtsort“ einfügen
const setupCity29 = setup;
setup = function (...args) {
  const r = setupCity29(...args);
  const field = $('#city')?.closest?.('.field');
  if (field?.insertAdjacentHTML && !$('#cityCustom')?.isConnected)
    field.insertAdjacentHTML(
      'afterend',
      '<div class="field"><label for="cityCustom">…oder eigener Geburtsort</label><input id="cityCustom" maxlength="' +
        CITY_MAX29 +
        '" placeholder="z. B. Thale" autocomplete="off" oninput="cityCustom29()"></div>',
    );
  return r;
};
