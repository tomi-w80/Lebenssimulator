/* Version 34.5 – Königreich beim Start wählen.
 *
 * Wer in Deutschland als Thronerbe, Monarch oder Herzog beginnt, gehört zu einem der 16 fiktiven Königreiche
 * (Modul 24). Bisher ergab sich das Land nur unsichtbar aus dem gewählten Geburtsort. Jetzt erscheint beim Start
 * das Feld „Dein Königreich“ (wie im Kaiserwahl-Modus): Die Orte richten sich nach dem gewählten Land, und das
 * Land wird fest im Spielstand vermerkt – auch bei einem selbst eingetragenen Geburtsort.
 * In anderen Ländern ist das Land selbst das Königreich; dort bleibt alles wie bisher.
 */
const ROYAL_LAND_MODES34 = ['heir', 'monarch', 'duke'];
let royalLand34 = null;

function royalLandActive34() {
  return ROYAL_LAND_MODES34.includes($('#lifeMode')?.value) && $('#country')?.value === 'DE';
}
function royalLandRank34(mode) {
  return mode === 'monarch' ? 0 : mode === 'duke' ? 2 : 1;
}
// Orte des gewählten Königreichs in die Geburtsort-Liste
function royalLandCities34() {
  const k = land16($('#imperialLand')?.value),
    sel = $('#city');
  if (!k || !sel) return;
  const chosen = sel.value,
    list = k.slice(2);
  sel.innerHTML = list.map((c) => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('');
  sel.value = list.includes(chosen) ? chosen : list[0];
  if (typeof applyCustomCity29 === 'function') applyCustomCity29();
}
function royalLandHint34() {
  const mode = $('#lifeMode')?.value,
    k = $('#imperialLand')?.value,
    hint = $('#imperialLandHint');
  if (!hint) return;
  hint.textContent =
    mode === 'imperial'
      ? 'Einheitliches Startkapital: 200 Mio. € plus Bankguthaben und Schlösser.'
      : 'Dein Titel: ' +
        localTitle16(royalLandRank34(mode), setupGender, k) +
        '. Der Geburtsort liegt in diesem Land.';
}
function royalLandRefresh34() {
  const mode = $('#lifeMode')?.value,
    box = $('#imperialLandField'),
    label = $('#imperialLandLabel'),
    sel = $('#imperialLand');
  if (!box) return;
  if (mode === 'imperial') {
    if (label) label.textContent = 'Dein Königreich';
    // Auch hier nur Orte des gewählten Königreichs (bisher stand direkt nach dem Umschalten die ganze Liste da)
    royalLandCities34();
    royalLandHint34();
    return;
  }
  const on = royalLandActive34();
  box.hidden = !on;
  if (!on) {
    // Zurück zum normalen Leben: wieder alle Orte des Landes anbieten
    if (box.dataset.royalLandOn34 && mode !== 'hist26') updateCitiesLand34();
    delete box.dataset.royalLandOn34;
    return;
  }
  box.dataset.royalLandOn34 = '1';
  if (label)
    label.textContent =
      mode === 'duke'
        ? 'Dein Herzogtum liegt in'
        : mode === 'heir'
          ? 'Königreich deiner Familie'
          : 'Dein Königreich';
  // Erstes Öffnen: das Land des bisherigen Geburtsorts vorauswählen
  if (sel && !box.dataset.royalLand34) {
    const k = cityKey16($('#city')?.value);
    if (k) sel.value = k;
    box.dataset.royalLand34 = '1';
  }
  royalLandCities34();
  royalLandHint34();
}

// Kennzeichnung der Felder (Modul 24 legt sie für den Kaiserwahl-Modus an)
const setupRoyalLand34 = setup;
setup = function (...args) {
  const r = setupRoyalLand34(...args);
  const box = $('#imperialLandField');
  if (box && typeof box.innerHTML === 'string' && !box.innerHTML.includes('imperialLandHint'))
    box.innerHTML = box.innerHTML
      .replace('<label for="imperialLand">', '<label for="imperialLand" id="imperialLandLabel">')
      .replace('<p class="small">', '<p class="small" id="imperialLandHint">');
  const form = $('#start-form'),
    submit = form?.onsubmit;
  if (form && submit && !submit.royalLand34) {
    form.onsubmit = function (e) {
      royalLand34 = royalLandActive34() ? $('#imperialLand')?.value || null : null;
      try {
        return submit.call(this, e);
      } finally {
        royalLand34 = null;
      }
    };
    form.onsubmit.royalLand34 = true;
  }
  royalLandRefresh34();
  return r;
};
const royalSetupModeLand34 = royalSetupMode;
royalSetupMode = function (...args) {
  const r = royalSetupModeLand34(...args);
  royalLandRefresh34();
  return r;
};
const updateCitiesLand34 = updateCities;
updateCities = function (...args) {
  const r = updateCitiesLand34(...args);
  royalLandRefresh34();
  return r;
};
const imperialSetupLocationLand34 = imperialSetupLocation16;
imperialSetupLocation16 = function (...args) {
  if ($('#lifeMode')?.value !== 'imperial') {
    royalLandCities34();
    royalLandHint34();
    return;
  }
  return imperialSetupLocationLand34(...args);
};
const selectGenderLand34 = selectGender;
selectGender = function (...args) {
  const r = selectGenderLand34(...args);
  if (royalLandActive34()) royalLandHint34();
  return r;
};

// Beim Anlegen das Land fest vermerken
const newLifeRoyalLand34 = newLife;
newLife = function (cfg) {
  const k = cfg?.royalLand ?? royalLand34;
  const l = newLifeRoyalLand34(cfg);
  if (land16(k) && l?.royal && l.country === 'DE' && !l.royal.imperial) {
    l.royal.region16 = k;
    regionalSync16(l);
    const entry = l.log.find((x) => x.text.includes('Dein Titel:'));
    if (entry) entry.text = entry.text.split('Dein Titel:')[0] + 'Dein Titel: ' + royalTitle(l) + '.';
  }
  return l;
};
