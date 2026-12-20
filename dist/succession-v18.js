/* V18: the monarch can designate any living son or daughter as regional heir.
   Crown succession is independent from personal inheritance and the elected imperial office. */
const eldestRoyalHeir18 = royalHeir;
function selectedRoyalHeir18(l) {
  if (l?.royal?.rank !== 0 || !l.royal.heirId18) return null;
  return l.family.find((p) => p.id === l.royal.heirId18 && p.alive && p.role === 'child') || null;
}
royalHeir = function (l) {
  return selectedRoyalHeir18(l) || eldestRoyalHeir18(l);
};
function heirLabel18(p) {
  return p.gender === 'w' ? 'Thronerbin' : p.gender === 'm' ? 'Thronerbe' : 'Thronfolgende Person';
}
function heirCrown18(l, p) {
  return localTitle16(0, p.gender, region16(l));
}
function heirChoices18(l) {
  return l.family
    .filter((p) => p.alive && p.role === 'child')
    .slice()
    .sort((a, b) => b.age - a.age);
}
const roleBase18 = role;
role = function (p) {
  const label = roleBase18(p);
  if (s?.royal?.rank === 0 && s.alive && p.role === 'child' && p.alive && royalHeir(s)?.id === p.id)
    return label + ' · ' + heirLabel18(p);
  return label;
};
function designateHeir18(pid) {
  if (!s?.alive || s.royal?.rank !== 0) return false;
  const child = heirChoices18(s).find((p) => p.id === pid);
  if (!child) return false;
  if (s.royal.heirId18 === pid) return true;
  s.royal.heirId18 = pid;
  addLog(
    s,
    'Du hast ' +
      child.name +
      ' als ' +
      heirLabel18(child) +
      ' bestimmt. Nach deinem Tod übernimmt das Kind die Krone als ' +
      heirCrown18(s, child) +
      '.',
    'Königshaus',
    'good',
  );
  forceClose();
  finish('Thronnachfolge gespeichert.');
  royalSuccessionModal();
  return true;
}
function resetHeir18() {
  if (!s?.alive || s.royal?.rank !== 0 || !s.royal.heirId18) return;
  delete s.royal.heirId18;
  const eldest = royalHeir(s);
  addLog(
    s,
    'Du kehrst zur automatischen Thronfolge zurück.' +
      (eldest ? ' ' + eldest.name + ' steht an erster Stelle.' : ''),
    'Königshaus',
  );
  forceClose();
  finish('Automatische Thronfolge gespeichert.');
  royalSuccessionModal();
}
const successionBase18 = royalSuccessionModal;
royalSuccessionModal = function () {
  if (!s?.royal || s.royal.rank !== 0 || !s.alive) return successionBase18();
  const children = heirChoices18(s),
    heir = royalHeir(s),
    selected = selectedRoyalHeir18(s),
    k = region16(s),
    empire = !!s.royal.imperial;
  modal(
    'Thronfolge bestimmen',
    '<p>Als ' +
      esc(royalTitle(s)) +
      ' kannst du eines deiner lebenden Kinder als Nachfolger bestimmen – unabhängig vom Alter oder Geschlecht.</p>' +
      (heir
        ? '<section class="heir-current18"><span class="heir-portrait18">' +
          portraitFor(heir) +
          '</span><div><h3>' +
          esc(heir.name) +
          '</h3><p>' +
          esc(heirLabel18(heir)) +
          ' · ' +
          heir.age +
          ' Jahre</p><p>' +
          esc(selected ? 'Persönlich bestimmt' : 'Automatisch: ältestes lebendes Kind') +
          '</p></div></section>'
        : '<p class="muted">Du hast noch keine lebenden Kinder. Sobald du Kinder hast, kannst du hier deine Thronfolge festlegen.</p>') +
      (children.length
        ? simpleGroup(
            'Nachfolger auswählen',
            children.map((p) =>
              simpleItem(
                portraitFor(p),
                p.name,
                p.age +
                  ' Jahre · ' +
                  (heir?.id === p.id ? 'Aktuelle Thronfolge' : 'Würde ' + heirCrown18(s, p)),
                'designateHeir18(' + JSON.stringify(p.id) + ')',
                false,
                heir?.id === p.id ? 'Ausgewählt' : '',
              ),
            ),
          )
        : '') +
      (selected ? btn('Automatische Thronfolge wiederherstellen', 'resetHeir18()') : '') +
      '<p class="small">Deine Auswahl gilt für die regionale Krone. Wird dein Kind minderjährig König oder Königin, regiert bis zum 18. Geburtstag eine Regentschaft. Dein Testament und die privaten Erbanteile bleiben unverändert.' +
      (empire ? ' Die Kaiserwürde wird separat von den 16 Königreichen gewählt und nicht vererbt.' : '') +
      '</p>' +
      btn('Schließen', 'closeModal()', 'primary'),
  );
};
const pageBase18 = royalPageV12;
royalPageV12 = function () {
  const html = pageBase18();
  if (s.royal.rank !== 0) return html;
  return html
    .replace('Ältestes lebendes Kind:', 'Thronfolge:')
    .replace('>Thronfolge</b>', '>Thronnachfolger auswählen</b>');
};
const previousYear18 = yearAdvance;
yearAdvance = function (l, opts) {
  const chosen = selectedRoyalHeir18(l),
    age = l.age;
  previousYear18(l, opts);
  if (l.royal && l.age !== age && chosen && !chosen.alive) {
    delete l.royal.heirId18;
    const h = royalHeir(l);
    addLog(
      l,
      chosen.name +
        ' ist verstorben und kann die Thronfolge nicht mehr antreten.' +
        (h
          ? ' ' + h.name + ' steht nun automatisch an erster Stelle.'
          : ' Es gibt derzeit kein lebendes Kind als Nachfolger.'),
      'Königshaus',
      'bad',
    );
  }
};
const deathBase18 = deathView;
deathView = function () {
  const html = deathBase18();
  if (s?.royal?.rank !== 0) return html;
  const h = royalHeir(s);
  if (!h) return html;
  return (
    '<section class="imperial-panel16 heir-legacy18"><h2>👑 Die Krone geht an ' +
    esc(h.name) +
    '</h2><p>' +
    esc(h.name) +
    ' übernimmt die regionale Krone als ' +
    esc(heirCrown18(s, h)) +
    '.' +
    (h.age < 18 ? ' Eine Regentschaft übernimmt die Regierung bis zum 18. Geburtstag.' : '') +
    '</p>' +
    '<p class="small">Wenn du mit einem anderen Kind weiterspielst, bleibt dieses Prinz oder Prinzessin. Die privaten Erbanteile werden separat berechnet.</p>' +
    btn(
      'Als ' + esc(h.name) + ' weiterspielen',
      'continueChild(' + JSON.stringify(h.id).replace(/"/g, '&quot;') + ')',
      'primary',
    ) +
    '</section>' +
    html
  );
};
const continueBase18 = continueChild;
continueChild = function (pid) {
  const old = s,
    wasMonarch = old?.royal?.rank === 0 && !old.alive,
    chosen = wasMonarch ? royalHeir(old) : null;
  if (!wasMonarch) return continueBase18(pid);
  const p = old.family.find((x) => x.id === pid && x.alive && x.role === 'child');
  if (!p) return;
  const w = old.royal.imperial;
  if (w && chosen)
    w.rulers[w.state] = {
      id: chosen.id,
      name: chosen.name,
      gender: chosen.gender,
      age: chosen.age,
      respect: 65,
      royalRank: 0,
      alive: true,
    };
  continueBase18(pid);
  if (s === old || !s.royal || !chosen) return;
  // The current life may continue as another child, but the chosen sibling still receives the throne.
  if (chosen.id !== pid) {
    const sibling = s.family.find((x) => x.id === chosen.id && x.alive);
    if (sibling) {
      sibling.royalRank = 0;
      sibling.job = sibling.age < 18 ? 'Königliche Regentschaft' : heirCrown18(old, chosen);
    }
    s.royal.parentId = null;
    s.royal.succession = false;
    addLog(
      s,
      chosen.name + ' hat die regionale Krone erhalten. Du spielst als ' + royalTitle(s) + ' weiter.',
      'Königshaus',
    );
  } else
    addLog(
      s,
      'Du hast die regionale Krone entsprechend der festgelegten Thronfolge übernommen.',
      'Königshaus',
      'good',
    );
  delete s.royal.heirId18;
  finish();
};
