/* Customizable original illustrated characters. Compatible with all version-three saves. */
APPEARANCE.skin.push(
  ['#f8e6d6', 'Elfenbein'],
  ['#edc3ac', 'Rosé'],
  ['#d8a478', 'Goldbeige'],
  ['#c98e62', 'Honig'],
  ['#aa7048', 'Kupfer'],
  ['#75492e', 'Kastanie'],
  ['#3d2922', 'Espresso'],
);
APPEARANCE.hair.push(
  ['#f0dbab', 'Hellblond'],
  ['#e9c950', 'Goldblond'],
  ['#a37a3c', 'Dunkelblond'],
  ['#795031', 'Hellbraun'],
  ['#41302b', 'Dunkelbraun'],
  ['#6d3525', 'Kastanienbraun'],
  ['#c06f35', 'Kupfer'],
  ['#c54635', 'Rostrot'],
  ['#e18a43', 'Orange'],
  ['#7c3d76', 'Violett'],
  ['#405b9f', 'Blau'],
  ['#d27a9f', 'Rosa'],
);
APPEARANCE.eyes.push(
  ['#233b78', 'Dunkelblau'],
  ['#70b3ce', 'Hellblau'],
  ['#48706c', 'Blaugrün'],
  ['#9baf72', 'Hellgrün'],
  ['#98713e', 'Haselnuss'],
  ['#8c542d', 'Bernstein'],
  ['#30201e', 'Dunkelbraun'],
  ['#b7bfc6', 'Silbergrau'],
  ['#754c96', 'Violett'],
);
APPEARANCE.styles.push(
  ['spiky', 'Strubbelig'],
  ['fringe', 'Pony'],
  ['wavy', 'Wellig'],
  ['bob', 'Bob'],
  ['bun', 'Dutt'],
  ['ponytail', 'Zopf'],
  ['afro', 'Dichte Locken'],
  ['braids', 'Flechtfrisur'],
  ['undercut', 'Undercut'],
);
APPEARANCE.clothes.push(
  ['#f1e7d3', 'Creme'],
  ['#a66a42', 'Braun'],
  ['#4b536b', 'Schiefer'],
  ['#de8cba', 'Rosa'],
);
APPEARANCE.brows = [
  ['soft', 'Natürlich'],
  ['straight', 'Gerade'],
  ['arched', 'Gebogen'],
  ['thick', 'Kräftig'],
  ['fine', 'Schmal'],
  ['none', 'Keine'],
];
APPEARANCE.browColor = [
  ['auto', 'Wie Haare'],
  ['#261f22', 'Schwarz'],
  ['#583725', 'Braun'],
  ['#a04c2d', 'Rot'],
  ['#d5a649', 'Blond'],
  ['#a6a6a6', 'Grau'],
  ['#e0d9ce', 'Weiß'],
];
APPEARANCE.beard = [
  ['none', 'Glatt rasiert'],
  ['stubble', 'Stoppeln'],
  ['mustache', 'Schnurrbart'],
  ['goatee', 'Kinnbart'],
  ['circle', 'Rundbart'],
  ['full', 'Vollbart'],
  ['longbeard', 'Langer Bart'],
];
APPEARANCE.beardColor = [['auto', 'Wie Haare'], ...APPEARANCE.hair];
APPEARANCE.face = [
  ['oval', 'Oval'],
  ['round', 'Rund'],
  ['square', 'Eckig'],
  ['long', 'Länglich'],
  ['heart', 'Herzförmig'],
];
APPEARANCE.eyeShape = [
  ['almond', 'Mandelförmig'],
  ['round', 'Rund'],
  ['narrow', 'Schmal'],
];
APPEARANCE.glasses = [
  ['none', 'Keine'],
  ['round', 'Rund'],
  ['square', 'Eckig'],
  ['dark', 'Sonnenbrille'],
];
APPEARANCE.mouth = [
  ['smile', 'Lächeln'],
  ['neutral', 'Neutral'],
  ['grin', 'Breites Lächeln'],
];
const EXTRA_LOOK_DEFAULTS = {
  brows: 'soft',
  browColor: 'auto',
  beard: 'none',
  beardColor: 'auto',
  face: 'oval',
  eyeShape: 'almond',
  glasses: 'none',
  mouth: 'smile',
};
validAppearance = function (a, gender = 'm') {
  const def = { ...defaultAppearance(gender), ...EXTRA_LOOK_DEFAULTS };
  for (const [k, choices] of Object.entries(APPEARANCE))
    if (choices.some((x) => x[0] === a?.[k])) def[k] = a[k];
  return def;
};
portrait = function (a, age = 18) {
  a = validAppearance(a);
  const style = age < 2 ? 'buzz' : a.styles,
    beard = age < 14 ? 'none' : a.beard;
  return (
    '<span class="portrait portrait-v2 ' +
    style +
    (age < 6 ? ' little' : '') +
    ' face-' +
    a.face +
    ' brows-' +
    a.brows +
    ' beard-' +
    beard +
    ' eyes-' +
    a.eyeShape +
    ' glasses-' +
    a.glasses +
    ' mouth-' +
    a.mouth +
    (age >= 65 ? ' senior' : '') +
    '" style="--skin:' +
    a.skin +
    ';--hair:' +
    a.hair +
    ';--eye:' +
    a.eyes +
    ';--shirt:' +
    a.clothes +
    ';--brow:' +
    (a.browColor === 'auto' ? a.hair : a.browColor) +
    ';--beard:' +
    (a.beardColor === 'auto' ? a.hair : a.beardColor) +
    '" aria-hidden="true"><span class="portrait-backhair"></span><span class="portrait-body"></span><span class="portrait-neck"></span><span class="portrait-ear l"></span><span class="portrait-ear r"></span><span class="portrait-head"><i class="portrait-brow l"></i><i class="portrait-brow r"></i><i class="portrait-eye l"></i><i class="portrait-eye r"></i><i class="portrait-nose"></i><i class="portrait-beard"></i><i class="portrait-mustache"></i><i class="portrait-mouth"></i><i class="portrait-glasses l"></i><i class="portrait-glasses r"></i><i class="portrait-bridge"></i></span><span class="portrait-hair"></span></span>'
  );
};
function npcAppearance(p) {
  let hash = 0;
  for (const ch of p.id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return validAppearance(
    p.appearance || {
      skin: APPEARANCE.skin[hash % 5][0],
      hair: APPEARANCE.hair[p.age >= 65 ? 4 : (hash >>> 3) % 4][0],
      eyes: APPEARANCE.eyes[(hash >>> 7) % 4][0],
      styles:
        p.gender === 'w'
          ? ['long', 'curl', 'swept', 'bob'][hash % 4]
          : ['swept', 'short', 'curl', 'buzz'][(hash >>> 10) % 4],
      clothes: APPEARANCE.clothes[(hash >>> 12) % 6][0],
      beard:
        p.age >= 25 && p.gender === 'm' ? ['none', 'stubble', 'mustache', 'full'][(hash >>> 8) % 4] : 'none',
      face: ['oval', 'round', 'square', 'heart'][(hash >>> 5) % 4],
    },
    p.gender,
  );
}
portraitFor = function (p) {
  return p.alive ? portrait(npcAppearance(p), p.age, p.royalRank) : '🕊️';
};
const LOOK_CATEGORIES = [
  ['face', 'Gesicht'],
  ['skin', 'Haut'],
  ['eyes', 'Augen'],
  ['brows', 'Augenbrauen'],
  ['hair', 'Haare'],
  ['beard', 'Bart'],
  ['accessories', 'Accessoires'],
  ['clothes', 'Kleidung'],
];
function setupCrownRankV14() {
  const mode = $('#lifeMode')?.value;
  return mode === 'monarch' ? 0 : mode === 'heir' ? 1 : mode === 'duke' ? 2 : null;
}
let lookMode = 'player',
  lookCategory = 'face',
  lookContactId = null,
  lookAge = 18,
  lookScoreDraft = 0;
function appearanceModal(isSetup = false) {
  lookMode = isSetup ? 'setup' : 'player';
  lookContactId = null;
  lookCategory = 'face';
  lookAge = isSetup ? Math.max(14, Number($('#age')?.value) || 18) : s.age;
  lookScoreDraft = s?.looks ?? 70;
  appearanceDraft = validAppearance(
    isSetup ? setupAppearance : s.appearance,
    isSetup ? setupGender : s.gender,
  );
  renderLookEditor();
}
function editContactAppearance(pid) {
  const p = s.family.find((x) => x.id === pid && x.alive);
  if (!p) return;
  lookMode = 'contact';
  lookContactId = pid;
  lookAge = p.age;
  lookCategory = 'face';
  appearanceDraft = npcAppearance(p);
  renderLookEditor();
}
function setLookCategory(k) {
  if (LOOK_CATEGORIES.some((x) => x[0] === k)) {
    lookCategory = k;
    renderLookEditor();
  }
}
function lookColorField(key, title) {
  return (
    '<div class="look-control"><h3>' +
    title +
    '</h3><div class="look-colors">' +
    APPEARANCE[key]
      .map(
        ([value, label]) =>
          '<button type="button" class="look-color ' +
          (appearanceDraft[key] === value ? 'selected' : '') +
          '" title="' +
          esc(label) +
          '" aria-label="' +
          esc(title + ': ' + label) +
          '" aria-pressed="' +
          (appearanceDraft[key] === value) +
          '" onclick="selectLook(\'' +
          key +
          "','" +
          value +
          '\')"><i style="background:' +
          (value === 'auto' ? appearanceDraft.hair : value) +
          '"></i><span>' +
          esc(label) +
          '</span></button>',
      )
      .join('') +
    '</div></div>'
  );
}
function lookShapeField(key, title) {
  const options = APPEARANCE[key],
    selected = options.find((x) => x[0] === appearanceDraft[key]);
  return (
    '<div class="look-control"><div class="look-control-title"><h3>' +
    title +
    '</h3><span class="small">' +
    esc(selected?.[1] || '') +
    '</span></div><div class="look-shape-options">' +
    options
      .map(
        ([value, label]) =>
          '<button type="button" class="look-shape ' +
          (appearanceDraft[key] === value ? 'selected' : '') +
          '" aria-pressed="' +
          (appearanceDraft[key] === value) +
          '" onclick="selectLook(\'' +
          key +
          "','" +
          value +
          '\')">' +
          esc(label) +
          '</button>',
      )
      .join('') +
    '</div></div>'
  );
}
function selectLook(k, v) {
  if (!APPEARANCE[k]?.some((x) => x[0] === v) || !appearanceDraft) return;
  appearanceDraft[k] = v;
  renderLookEditor(true);
}
function randomLook() {
  if (!appearanceDraft) return;
  for (const k of Object.keys(APPEARANCE)) appearanceDraft[k] = pick(APPEARANCE[k])[0];
  if (lookAge < 14) appearanceDraft.beard = 'none';
  renderLookEditor();
}
function renderLookEditor(keepScroll = false) {
  const scrollPos = keepScroll ? document.querySelector('.modal')?.scrollTop || 0 : 0;
  const p = lookContactId ? s.family.find((x) => x.id === lookContactId) : null,
    title = p ? 'Aussehen von ' + p.name : 'Dein Charakter-Editor';
  let panel = '';
  if (lookCategory === 'face')
    panel =
      lookShapeField('face', 'Gesichtsform') +
      lookShapeField('nose', 'Nasenform') +
      lookShapeField('mouth', 'Mimik') +
      lookShapeField('details', 'Gesichtsdetails');
  if (lookCategory === 'skin') panel = lookColorField('skin', 'Hautton');
  if (lookCategory === 'eyes')
    panel = lookColorField('eyes', 'Augenfarbe') + lookShapeField('eyeShape', 'Augenform');
  if (lookCategory === 'brows')
    panel = lookShapeField('brows', 'Augenbrauenform') + lookColorField('browColor', 'Augenbrauenfarbe');
  if (lookCategory === 'hair')
    panel = lookShapeField('styles', 'Frisur') + lookColorField('hair', 'Haarfarbe');
  if (lookCategory === 'beard')
    panel =
      lookAge < 14
        ? '<p class="detail-card">Bartstile werden ab 14 Jahren sichtbar.</p>'
        : lookShapeField('beard', 'Bartstil') + lookColorField('beardColor', 'Bartfarbe');
  if (lookCategory === 'accessories') panel = lookShapeField('glasses', 'Brille');
  if (lookCategory === 'clothes') panel = lookColorField('clothes', 'Kleidungsfarbe');
  const active = LOOK_CATEGORIES.find((x) => x[0] === lookCategory)?.[1];
  modal(
    title,
    '<div class="look-studio"><div class="look-preview"><span class="look-portrait" id="appearancePreview">' +
      portrait(
        appearanceDraft,
        lookAge,
        lookMode === 'setup' ? setupCrownRankV14() : p ? p.royalRank : s?.royal?.rank,
      ) +
      '</span><div class="look-preview-caption"><b>' +
      esc(p?.name || s?.name || 'Deine Spielfigur') +
      '</b><small>' +
      (lookMode === 'setup' ? 'Vorschau der späteren Figur' : lookAge + ' Jahre · ' + active) +
      '</small></div></div><div class="look-toolbar"><span>Merkmale</span>' +
      btn('Zufälliger Look', 'randomLook()', 'secondary') +
      '</div><div class="look-tabs" role="group" aria-label="Merkmale">' +
      LOOK_CATEGORIES.map(
        ([k, label]) =>
          '<button class="' +
          (lookCategory === k ? 'active' : '') +
          '" type="button" onclick="setLookCategory(\'' +
          k +
          '\')" aria-pressed="' +
          (lookCategory === k) +
          '">' +
          label +
          '</button>',
      ).join('') +
      '</div><div class="look-panel">' +
      panel +
      '</div>' +
      (lookMode === 'player'
        ? '<div class="field look-score"><label>Auftritt (separater Spielwert) · <b id="lookValue">' +
          lookScoreDraft +
          '%</b></label><input id="lookScore" type="range" min="0" max="100" step="1" value="' +
          lookScoreDraft +
          "\" oninput=\"lookScoreDraft=Number(this.value);document.getElementById('lookValue').textContent=this.value+'%'\"></div>"
        : '') +
      '<div class="look-save">' +
      btn('Speichern', 'saveLook()', 'primary') +
      '</div></div>',
  );
  const dialog = document.querySelector('.modal');
  if (keepScroll && dialog) dialog.scrollTop = scrollPos;
}
function saveLook() {
  if (!appearanceDraft) return;
  const a = validAppearance(appearanceDraft);
  if (lookMode === 'setup') {
    setupAppearance = a;
    const el = document.querySelector('.appearance-launch .mini-portrait');
    if (el) el.innerHTML = portrait(a, lookAge, setupCrownRankV14());
    forceClose();
    toast('Aussehen gespeichert.');
  } else if (lookMode === 'contact') {
    const p = s.family.find((x) => x.id === lookContactId && x.alive);
    if (!p) return;
    p.appearance = a;
    forceClose();
    finish('Aussehen gespeichert.');
    personModal(p.id);
  } else {
    s.appearance = a;
    s.looks = clamp(lookScoreDraft);
    forceClose();
    finish('Aussehen gespeichert.');
  }
}
const oldContactPageLook = contactPage;
contactPage = function () {
  const html = oldContactPageLook(),
    p = contactById(selectedContact);
  if (!p?.alive) return html;
  return html.replace(
    '</section>',
    btn('Aussehen bearbeiten', "editContactAppearance('" + p.id + "')", 'secondary') + '</section>',
  );
};
