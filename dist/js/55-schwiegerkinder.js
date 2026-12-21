/* V27.7: Schwiegerkinder als echte Personen.
   Bisher gab es für die Ehen der Kinder drei getrennte Wege: das Familiensystem (V20, echte Schwiegerkinder),
   das Heiratsbündnis der Diplomatie (V26, nur ein Vermerk `married26`) und die Lebensgeschichten (V25, Ehepartner
   nur als Name). Ab jetzt wird jede Ehe eines Kindes ein echtes Schwiegerkind mit Name, Alter und – bei einem
   Heiratsbündnis – Adelstitel („Ludmila von Böhmen · Schwiegertochter · Prinzessin von Böhmen“). Das Profil des
   Kindes, die Familienliste („Schwiegerkinder“) und die Lebensgeschichte zeigen dieselbe Person.
   Ältere Spielstände werden beim ersten Laden einmalig nachgebessert. */

const opposite27 = (g) => (g === 'w' ? 'm' : 'w');
const nobleTitle27 = (l, p) => {
  const t = p?.noble27?.tid && l?.hist26 ? terrAt26(p.noble27.tid, histYear26(l)) : null;
  return t ? kidTitle26(t, p.gender) : '';
};
// Name in der Lebensgeschichte: adelig „Ludmila, Prinzessin von Böhmen“, sonst der volle Name
const storyName27 = (l, sp) => {
  const title = nobleTitle27(l, sp);
  return title ? sp.name.split(' von ')[0] + ', ' + title : sp.name;
};

function linkStorySpouse27(l, c, sp) {
  if (typeof story25 !== 'function') return;
  const st = story25(c),
    y = c.marriage20?.year ?? storyYear25(l);
  st.spouse = { id: sp.id, name: storyName27(l, sp), y };
  delete st.dating;
  const ss = story25(sp);
  ss.spouse = { id: c.id, name: c.name, y };
  delete ss.dating;
}

// Adelige Schwiegerkinder wachsen am Hof auf – keine Bauern- oder Handwerkerlaufbahn
function nobleStory27(l, sp) {
  if (typeof story25 !== 'function') return;
  const st = story25(sp),
    now = storyYear25(l),
    born = now - sp.age,
    t = l.hist26 ? terrAt26(sp.noble27.tid, born) || terrAt26(sp.noble27.tid, histYear26(l)) : null,
    court = t ? 'am Hof von ' + shortName26(t.n) : 'am Hof';
  st.done = 1;
  st.born = born;
  st.edu = 'Privatlehrer ' + court;
  st.ev = [
    { y: born, a: 0, i: '👶', t: 'wird ' + court + ' geboren.' },
    ...(sp.age >= 6
      ? [{ y: born + 6, a: 6, i: '📜', t: 'erhält Unterricht bei Privatlehrern ' + court + '.' }]
      : []),
  ];
}
const storyCareerNoble27 = storyCareerYear25;
storyCareerYear25 = function (l, p) {
  if (p?.noble27) return;
  return storyCareerNoble27(l, p);
};
// Familienstand des Schwiegerkinds (bisher stand dort fälschlich „Unverheiratet“)
const maritalInlaw27 = childMaritalLabel20;
childMaritalLabel20 = function (l, p) {
  if (p?.role !== 'inlaw') return maritalInlaw27(l, p);
  const rel = getPerson20(l, p.spouseOf20);
  if (!rel) return 'Verheiratet';
  if (p.former27) return 'Ehe annulliert · ' + rel.name;
  return rel.alive ? 'Verheiratet mit ' + rel.name : 'Verwitwet · ' + rel.name;
};

// Ein Schwiegerkind anlegen und mit dem Kind verheiraten (Familiensystem V20 + Lebensgeschichte)
function addInlaw27(l, c, { name, age, year, wealth, noble }) {
  ensureFamily20(l);
  const g = opposite27(c.gender),
    sp = person(l, 'inlaw', g, Math.max(16, Math.round(age)), name, wealth, {
      relation: rand(65, 90),
      spouseOf20: c.id,
      trait19: pick(TRAITS19),
      lifeEvents19: [],
    });
  if (noble) {
    sp.noble27 = noble;
    sp.income = 0;
    sp.job = g === 'w' ? 'Adelige' : 'Adeliger';
    nobleStory27(l, sp);
  }
  l.family.push(sp);
  c.marriage20 = { spouseId: sp.id, year, realm: null, mode: 'normal', phase: 'married' };
  l.family20.marriageHistory.push({ year, child: c.name, spouse: sp.name, realm: null, mode: 'normal' });
  linkStorySpouse27(l, c, sp);
  return sp;
}

// Heiratsbündnis (Diplomatie) → adeliges Schwiegerkind
function allianceInlaw27(l, c) {
  const m = c?.married26;
  if (!m || c.role !== 'child') return null;
  const cur = marriagePartner20(l, c);
  if (cur?.noble27?.tid === m.tid) return cur;
  const y = eraYear(l),
    st = l.hist26?.w?.t?.[m.tid],
    first = String(m.n || '').split(' von ')[0],
    k = st?.r?.k?.find((x) => x.mar === 'kid' && !x.p27 && x.n === first);
  // Doppelte Ehe aus älteren Versionen: Das Heiratsbündnis hat Vorrang, die andere Ehe gilt als annulliert.
  if (cur && cur.alive) {
    cur.former27 = true;
    if (typeof story25 === 'function') {
      const ss = story25(cur);
      if (ss.spouse && !ss.spouse.gone) ss.spouse.gone = 'geschieden';
    }
    addLog(
      l,
      'Die Ehe von ' + c.name + ' mit ' + cur.name + ' wurde annulliert – das Heiratsbündnis hat Vorrang.',
      'Familie',
    );
  }
  const sp = addInlaw27(l, c, {
    name: m.n,
    age: k ? y - k.b : Math.max(18, c.age + rand(-4, 3)),
    year: m.y ?? y,
    wealth: price(l, rand(40000, 150000)),
    noble: { tid: m.tid },
  });
  if (k) k.p27 = sp.id;
  return sp;
}

// Ehe aus der Lebensgeschichte (nur ein Name) → echtes Schwiegerkind
function storyInlaw27(l, c) {
  const sp = c?.story25?.spouse;
  if (c?.role !== 'child' || !sp || sp.gone || sp.id || c.marriage20) return null;
  return addInlaw27(l, c, {
    name: sp.name,
    age: Math.max(18, c.age + rand(-4, 3)),
    year: sp.y ?? storyYear25(l),
    wealth: price(l, rand(3000, 35000)),
  });
}

// Heiratsbündnis: statt nur eines Vermerks ein echtes Schwiegerkind (wird von 53-landesvereinigung.js aufgerufen)
spouseStory27 = function (l, c, log) {
  if (!c?.married26) return;
  const had = marriagePartner20(l, c)?.noble27?.tid === c.married26.tid,
    sp = allianceInlaw27(l, c);
  if (log && sp && !had && typeof storyAdd25 === 'function')
    storyAdd25(l, c, '💍', 'heiratet ' + storyName27(l, sp) + ' (Heiratsbündnis).', true);
};

// Lebensgeschichten der Kinder: Ehen laufen über das Familiensystem, damit Profil und Familienliste stimmen
const storyLoveBase27 = storyLoveYear25;
storyLoveYear25 = function (l, p) {
  if (p?.role !== 'child') return storyLoveBase27(l, p);
  if (p.married26) allianceInlaw27(l, p);
  if (p.marriage20) {
    const sp = marriagePartner20(l, p),
      st = story25(p);
    if (!sp) return;
    if (!sp.alive) {
      if (st.spouse && !st.spouse.gone) {
        st.spouse.gone = 'verwitwet';
        storyAdd25(l, p, '🕯️', 'ist jetzt verwitwet.');
      }
      return;
    }
    if (!st.spouse || st.spouse.id !== sp.id || st.spouse.gone) linkStorySpouse27(l, p, sp);
    return;
  }
  const r = storyLoveBase27(l, p);
  storyInlaw27(l, p);
  return r;
};

// Verheiratete Kinder (auch freiwillige Ehen) stehen nicht mehr für Heiratsbündnisse zur Wahl
myMatchKid26 = function (l, tid) {
  const st = l.hist26.w.t[tid],
    year = eraYear(l);
  if (!st?.r || st.r.me || st.r.fam || !st.r.k) return null;
  for (const c of l.family.filter(
    (p) =>
      p.role === 'child' &&
      p.alive &&
      p.age >= 18 &&
      !p.married26 &&
      !p.spouse &&
      !marriagePartner20(l, p)?.alive &&
      !(p.story25?.spouse && !p.story25.spouse.gone),
  )) {
    const i = st.r.k.findIndex(
      (k) => !k.d && !k.mar && k.g !== c.gender && year - k.b >= 18 && year - k.b <= 40,
    );
    if (i >= 0) return { c, i };
  }
  return null;
};

// Titel adeliger Schwiegerkinder; annullierte Ehen als „Frühere Schwiegertochter“
const roleInlaw27 = role;
role = function (p) {
  if (p?.role === 'inlaw' && p.former27) return 'Frühere ' + kinLabel20(p) + (p.alive ? '' : ' · Verstorben');
  const base = roleInlaw27(p);
  if (p?.role !== 'inlaw' || !p.noble27 || !s) return base;
  const title = nobleTitle27(s, p);
  return title && !base.includes(title) ? base + ' · ' + title : base;
};

// Einmalig für ältere Spielstände
const ensureLifeInlaw27 = ensureLife;
ensureLife = function (l, ...args) {
  const r = ensureLifeInlaw27(l, ...args);
  if (l && !l.fix277 && Array.isArray(l.family)) {
    l.fix277 = true;
    for (const c of l.family.filter((p) => p.role === 'child')) {
      if (c.married26 && l.hist26?.w?.t) allianceInlaw27(l, c);
      else if (c.alive) storyInlaw27(l, c);
      const sp = marriagePartner20(l, c);
      if (sp?.alive && typeof story25 === 'function' && story25(c).spouse?.id !== sp.id)
        linkStorySpouse27(l, c, sp);
    }
  }
  return r;
};
