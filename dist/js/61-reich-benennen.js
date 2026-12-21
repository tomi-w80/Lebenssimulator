/* Version 28.1 – Das eigene Reich benennen und ältere Heiratsbündnisse nachtragen.
 *
 * Wer mehrere Länder durch Heirat vereint hat, kann dem Reich unter „Reich“ → „Meine Herrschaft“ einen eigenen Namen
 * geben, z. B. „Osten“: Das Reich heißt dann „Königreich Osten“ (die Art richtet sich nach dem ranghöchsten Land),
 * der Titel „König von Osten“, die Kinder „Kronprinz von Osten“ bzw. „Prinzessin von Osten“. Der Name bleibt über die
 * Generationen erhalten und lässt sich jederzeit ändern oder zurücksetzen. Fiktiver Spielverlauf.
 * Zustand: l.hist26.realm28 = 'Osten' (ohne Art).
 *
 * Einmalig für ältere Spielstände (l.hist26.fix281): Heiratsbündnisse der Kinder mit kleineren Ländern, die bis 28.0
 * nicht vereint wurden (z. B. Österreich mit dem Königreich Böhmen), werden jetzt nachgetragen.
 */
const REALM_MAX28 = 30;
// „Königreich“, „Erzherzogtum“ … nach dem ranghöchsten Land
const realmKind28 = (l) => {
  if (l.hist26?.emp29) return 'Kaiserreich';
  const top = unitedLands27(l)[0];
  return top ? typeOf26(top).label : 'Reich';
};
const realmFull28 = (l) => (l.hist26?.realm28 ? realmKind28(l) + ' ' + l.hist26.realm28 : '');
// Eingabe bereinigen: Art vorne entfernen („Königreich Osten“ → „Osten“), nur Buchstaben, Leerzeichen, Bindestrich
function cleanRealm28(raw) {
  let n = String(raw || '')
    .replace(/[^\p{L}\s'-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
  n = n.replace(
    /^(Kaiserreich|Königreich|Erzherzogtum|Großherzogtum|Herzogtum|Kurfürstentum|Fürstentum|Markgrafschaft|Landgrafschaft|Grafschaft|Reich)\s+/i,
    '',
  );
  return n.slice(0, REALM_MAX28).trim();
}
function realmNameModal28() {
  const l = s;
  if (!isHist26(l) || !isUnited27(l) || !iRule26(l))
    return toast('Erst mit mehreren vereinten Ländern möglich.');
  const kind = realmKind28(l),
    cur = l.hist26.realm28 || '',
    word = l.hist26.emp29
      ? l.gender === 'w'
        ? 'Kaiserin'
        : 'Kaiser'
      : rulerTitle26(unitedLands27(l)[0], l.gender, histYear26(l)).split(' von ')[0].split(' in ')[0];
  modal(
    '✏️ Reich benennen',
    '<p class="small">Deine vereinten Länder: ' +
      esc(unitedNames27(l)) +
      '. Mit einem eigenen Namen wird aus dem langen Titel ein kurzer – die Länder bleiben alle deine.</p>' +
      '<div class="field"><label for="realmname28">Name des ' +
      esc(kind) +
      's</label><input id="realmname28" maxlength="' +
      REALM_MAX28 +
      '" value="' +
      esc(cur) +
      '" placeholder="z. B. Osten" autocomplete="off"></div>' +
      '<p class="small">Vorschau: <b id="realmprev28">' +
      esc(kind + ' ' + (cur || '…')) +
      '</b> · Titel: <b id="realmtitle28">' +
      esc(word + ' von ' + (cur || '…')) +
      '</b></p>' +
      '<p class="era-note">Fiktiver Spielverlauf: Den Namen trägt das Reich auch unter deinen Erben.</p>' +
      '<div class="button-row">' +
      btn('Speichern', 'saveRealmName28()', 'primary') +
      (cur && !l.hist26.emp29 ? btn('Alle Ländernamen zeigen', 'saveRealmName28(true)', 'secondary') : '') +
      btn('Abbrechen', 'closeModal()', 'secondary') +
      '</div>',
  );
  const inp = typeof document !== 'undefined' ? document.getElementById?.('realmname28') : null;
  if (inp?.addEventListener)
    inp.addEventListener('input', () => {
      const pv = document.getElementById('realmprev28');
      const n = cleanRealm28(inp.value) || '…',
        tv = document.getElementById('realmtitle28');
      if (pv) pv.textContent = kind + ' ' + n;
      if (tv) tv.textContent = word + ' von ' + n;
    });
}
function saveRealmName28(reset, value) {
  const l = s;
  if (!isHist26(l) || !isUnited27(l) || !iRule26(l)) return;
  const h = l.hist26,
    before = myTitle26(l);
  if (reset) {
    if (h.emp29) return toast('Ein Kaiserreich braucht einen eigenen Namen.');
    delete h.realm28;
  } else {
    const raw = value ?? (typeof $ === 'function' ? $('#realmname28')?.value : '');
    const n = cleanRealm28(raw);
    if (n.length < 2) return toast('Bitte einen Namen mit mindestens zwei Buchstaben eingeben.');
    if (n === h.realm28) return closeModal();
    h.realm28 = n;
  }
  const after = myTitle26(l),
    text = reset
      ? 'Das Reich trägt wieder die Namen aller Länder: ' + unitedNames27(l) + '.'
      : 'Die vereinten Länder (' +
        unitedNames27(l) +
        ') heißen nun ' +
        realmFull28(l) +
        '. (Fiktiver Spielverlauf.)';
  chronOwn28(l, '✏️', text);
  addLog(l, '✏️ ' + text, l.adv27 ? 'Abenteuer' : 'Herrschaft', 'good');
  const p = l.married && currentPartner(l);
  if (p && /von /.test(p.job || '')) p.job = unitedTitle27(l, p.gender);
  forceClose();
  finish(before === after ? 'Gespeichert.' : 'Du bist jetzt ' + after + '.');
}

// „Meine Herrschaft“: großer Titel und Knopf zum Benennen
const myRealmModalName28 = myRealmModal26;
myRealmModal26 = function () {
  const r = myRealmModalName28();
  const l = s;
  if (!isHist26(l) || !isUnited27(l) || !iRule26(l) || typeof $ !== 'function') return r;
  const d = $('#dialogs');
  if (!d?.innerHTML || !d.innerHTML.includes('Meine Herrschaft')) return r;
  const block =
    '<div class="dip26"><b>' +
    esc(realmFull28(l) || unitedNames27(l)) +
    '</b><span class="small">' +
    esc(myTitle26(l)) +
    (l.hist26.realm28 ? ' · ' + esc(unitedNames27(l)) : '') +
    '</span>' +
    btn(l.hist26.realm28 ? '✏️ Umbenennen' : '✏️ Reich benennen', 'realmNameModal28()', 'secondary') +
    '</div>';
  const i = d.innerHTML.indexOf('</p>');
  if (i >= 0) d.innerHTML = d.innerHTML.slice(0, i + 4) + block + d.innerHTML.slice(i + 4);
  return r;
};

// Einmalig: Heiratsbündnisse mit kleineren Ländern nachtragen (bis 28.0 nur gleich große oder größere)
const ensureLifeName28 = ensureLife;
ensureLife = function (l, ...args) {
  const r = ensureLifeName28(l, ...args);
  const h = l?.hist26;
  if (h?.w?.t && !h.fix281 && Array.isArray(l.family)) {
    h.fix281 = true;
    if (iRule26(l))
      for (const c of l.family.filter((p) => p.role === 'child' && p.alive && p.married26?.tid)) {
        const tid = c.married26.tid,
          st = h.w.t[tid];
        if (st?.r && !st.r.me && !st.r.fam && unionOk27(l, { key: 'k:' + tid, tid }))
          uniteLands27(l, tid, null, rulerName26(st.r));
      }
  }
  return r;
};
