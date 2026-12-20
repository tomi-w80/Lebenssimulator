/* Version 25 · Etappe 2: Eigenständige Lebensgeschichten
   Jede Figur in deinem Umfeld führt ein eigenes Leben: Schule, Ausbildung oder Studium, Beruf,
   Beförderungen, Arbeitslosigkeit, Liebe, Ehe, Kinder, Umzüge, Auswanderung, Krankheit, Ruhestand
   und Tod. Alles passt sich der Epoche an (Berufe, Studium, Rente, Auswanderung).
   Gespeichert wird pro Person in p.story25 = { ev: [...], edu, city, spouse, kids, ... }.
   Kinder und Enkel behalten ihre Laufbahn aus js/33 (career23) und ihre Ehen aus js/28;
   deren Änderungen werden hier nur beobachtet und in die Lebensgeschichte geschrieben. */

const STORY_MAX25 = 30;
const STORY_LOG_LIMIT25 = 3;
const CLOSE_ROLES25 = [
  'mother',
  'father',
  'gmom',
  'gdad',
  'sibling',
  'child',
  'grandchild',
  'partner',
  'inlaw',
];
// Rollen, deren Laufbahn hier entsteht (Kinder und Enkel haben js/33).
const OWN_CAREER25 = ['mother', 'father', 'gmom', 'gdad', 'sibling', 'friend', 'partner', 'ex', 'inlaw'];
// Rollen, die hier heiraten und Kinder bekommen können (alle anderen haben eigene Systeme).
const OWN_LOVE25 = ['sibling', 'friend', 'ex'];
// Berufe, die nur durch Ruhm oder besondere Wege erreichbar sind.
const NPC_JOB_BLOCK25 = new Set([
  'actor',
  'singer',
  'athlete',
  'creator',
  'eliteathlete',
  'filmstar',
  'executive',
  'privateequity',
  'business',
]);

const royalish25 = (p) => p.royalRank != null || !!p.royalConsort || !!p.retiredCrown22;
const storyYear25 = (l) => (typeof eraYear === 'function' ? eraYear(l) : birthYear(l));
const stateName25 = (k, year) =>
  (ERA_COUNTRIES[k] && byYear(ERA_COUNTRIES[k].names, year)?.[1]) || COUNTRIES[k]?.name || k;
const founded25 = (k, year) => (ERA_COUNTRIES[k]?.founded ?? 0) <= year;

function story25(p) {
  p.story25 ??= { ev: [] };
  p.story25.ev ??= [];
  return p.story25;
}

// Ein Eintrag in der Lebensgeschichte. notable = auch in deiner Chronik erwähnen.
let storyLogged25 = 0;
function storyAdd25(l, p, icon, text, notable = false, year = storyYear25(l), age = p.age) {
  const st = story25(p);
  st.ev.push({ y: year, a: age, i: icon, t: text });
  // Die ersten drei (Rückblick: Geburt, Schule, Ausbildung) bleiben immer erhalten.
  if (st.ev.length > STORY_MAX25) st.ev.splice(3, st.ev.length - STORY_MAX25);
  if (!notable || !p.alive || l !== s) return;
  const close = CLOSE_ROLES25.includes(p.role) || p.relation >= 60;
  if (!close) return;
  storyLogged25++;
  if (storyLogged25 <= STORY_LOG_LIMIT25) addLog(l, icon + ' ' + p.name + ' ' + text, 'Familie');
  else if (storyLogged25 === STORY_LOG_LIMIT25 + 1)
    addLog(l, '📖 Weitere Neuigkeiten aus deinem Umfeld stehen in den Lebensgeschichten.', 'Familie');
}

// --- Berufe für Figuren: aus dem Katalog, passend zum Jahr des Berufseinstiegs ---
// Vor 1900 arbeiten Figuren ohne Studium in den Berufen ihrer Zeit (plus wenige zeitlose Handwerke).
const TIMELESS25 = new Set(['cook', 'carpenter23', 'garden23']);
function npcJobs25(l, study, at = storyYear25(l)) {
  const isStudy = (j) => (j.requires || []).some((k) => STUDIES.find((d) => d.id === k));
  const exists = (j) =>
    at >= (j.from25 ?? (typeof JOB_FROM !== 'undefined' ? JOB_FROM[j.id] : null) ?? -Infinity) &&
    at < (j.to25 ?? Infinity);
  const pool = (JOBS.all25 || JOBS).filter(
    (j) =>
      !NPC_JOB_BLOCK25.has(j.id) &&
      (j.salary || 0) <= 140000 &&
      exists(j) &&
      (study == null || isStudy(j) === study),
  );
  if (at >= 1900 || study) return pool;
  const old = pool.filter((j) => j.id.endsWith('25') || TIMELESS25.has(j.id));
  return old.length ? old : pool;
}
function studyChance25(l, p, at = storyYear25(l)) {
  if (p.gender === 'w' && at < 1900) return 0;
  return at < 1800 ? 0.05 : at < 1900 ? 0.12 : at < 1950 ? 0.2 : at < 2000 ? 0.35 : 0.5;
}
function jobLevels25(j) {
  return j.levels?.length ? j.levels : [j.name];
}
function setCareerJob25(l, p) {
  const c = p.career25,
    j = c?.job ? JOBS.find((x) => x.id === c.job) : null;
  if (!c || !j) return;
  const levels = jobLevels25(j);
  c.level = Math.min(c.level || 0, levels.length - 1);
  p.job = levels[c.level];
  p.income = salary(l, (j.salary || 30000) * (1 + c.level * 0.2));
}
// Bildungsweg zu einem Beruf. Nur Studien und Ausbildungen, die es in der Epoche gibt
// (STUDIES/TRAINING sind gefiltert); sonst eine allgemeine Bezeichnung.
function trainingName25(j, at) {
  const req = j.requires || [];
  const ok = (from, id) => at == null || at >= (from[id] ?? -Infinity);
  for (const k of req) {
    const st = (STUDIES.all25 || STUDIES).find((d) => d.id === k);
    if (st && ok(STUDY_FROM, k)) return { kind: 'Studium', name: st.name, years: rand(4, 5) };
    const tr = (TRAINING.all25 || TRAINING).find((d) => d.id === k);
    if (tr && ok(TRAINING_FROM, k)) return { kind: 'Ausbildung', name: tr.name, years: tr.years || 3 };
  }
  if (req.some((k) => STUDIES.find((d) => d.id === k)))
    return { kind: 'Studium', name: 'Universität', years: rand(4, 5) };
  if (req.length) return { kind: 'Ausbildung', name: 'Lehre als ' + j.name, years: 3 };
  return null;
}
// Bildungsweg wählen (mit 16): Lehre/Ausbildung oder Studium, passend zur Epoche.
function chooseCareer25(l, p, at = storyYear25(l)) {
  const study = Math.random() < studyChance25(l, p, at);
  let pool = npcJobs25(l, study, at);
  if (!pool.length) pool = npcJobs25(l, null, at);
  // Zwischen 1900 und 1950 arbeiten noch viele in den alten Berufen.
  const old = pool.filter((j) => j.id.endsWith('25'));
  if (old.length && at < 1950 && !study && Math.random() < 0.5) pool = old;
  if (!pool.length) return null;
  const j = pick(pool),
    path = trainingName25(j, at);
  return { job: j.id, level: 0, since: at, path };
}
function matchCareer25(p) {
  const name = String(p.job || '');
  const j = JOBS.find((x) => x.name === name || jobLevels25(x).includes(name));
  if (!j) return null;
  return { job: j.id, level: Math.max(0, jobLevels25(j).indexOf(name)), since: null };
}

// --- Rückblick für Figuren, die schon vor Version 25 existierten oder neu entstehen ---
function storyBackfill25(l, p) {
  const st = story25(p),
    now = storyYear25(l),
    born = now - p.age;
  if (st.done) return;
  st.done = 1;
  const place = stateName25(l.country, born);
  st.born = born;
  st.ev.unshift({ y: born, a: 0, i: '👶', t: 'wird geboren (' + place + ').' });
  if (p.age >= 6) {
    const school = ERA_SCHOOLS.find((x) => born + 6 < x.until);
    const name = school ? school.primary : 'Grundschule';
    st.ev.push({ y: born + 6, a: 6, i: '🏫', t: 'kommt in die ' + name + '.' });
  }
  if (p.age < 18 || !OWN_CAREER25.includes(p.role) || royalish25(p)) return;
  // Laufbahn: vorhandenen Beruf übernehmen (Gegenwart), sonst einen zur Epoche passenden wählen.
  const historic = typeof isHistoric === 'function' && isHistoric(l);
  const matched = historic ? null : matchCareer25(p);
  const c = matched || chooseCareer25(l, p, born + 16);
  if (!c) return;
  const j = JOBS.find((x) => x.id === c.job);
  if (!matched) c.level = Math.max(0, Math.min(jobLevels25(j).length - 1, Math.floor((p.age - 22) / 9)));
  c.since = born + (c.path?.kind === 'Studium' ? 23 : 19);
  c.until = c.since - born;
  p.career25 = c;
  if (c.path) {
    st.edu = c.path.kind + ': ' + c.path.name;
    st.ev.push({
      y: born + 16,
      a: 16,
      i: c.path.kind === 'Studium' ? '🎓' : '🧰',
      t:
        (c.path.kind === 'Studium' ? 'beginnt ein Studium: ' : 'beginnt eine Ausbildung: ') +
        c.path.name +
        '.',
    });
  } else st.edu = 'Lernt im Beruf';
  st.ev.push({ y: c.since, a: c.until, i: '💼', t: 'arbeitet als ' + j.name + '.' });
  if (p.age >= 65) {
    c.retired = born + 65;
    st.ev.push({
      y: born + 65,
      a: 65,
      i: '🌅',
      t: c.retired >= 1889 ? 'geht in den Ruhestand.' : 'übergibt die Arbeit an die Jüngeren.',
    });
    p.job = storyJob25(p);
  } else if (!matched) setCareerJob25(l, p);
}
// Eltern und Großeltern sind miteinander verheiratet; ihre Kinder sind du und deine Geschwister.
function storyCouples25(l) {
  const f = l.family,
    find = (r, side) => f.find((x) => x.role === r && (side == null || x.side === side));
  const link = (a, b, kids) => {
    if (!a || !b) return;
    const sa = story25(a),
      sb = story25(b);
    if (!sa.spouse && !a.marriage20)
      sa.spouse = { id: b.id, name: b.name, y: sa.born ? sa.born + rand(20, 28) : null };
    if (!sb.spouse && !b.marriage20) sb.spouse = { id: a.id, name: a.name, y: sa.spouse?.y ?? null };
    sa.kids ??= kids;
    sb.kids ??= kids;
  };
  const siblings = f.filter((x) => x.role === 'sibling').length;
  link(find('mother'), find('father'), siblings + 1);
  for (const side of ['Mütterlicherseits', 'Väterlicherseits'])
    link(find('gmom', side), find('gdad', side), rand(1, 4));
}
function initStories25(l) {
  if (!l?.family) return;
  // Historische Berufe müssen im Gesamtkatalog stehen, auch wenn dieses Leben noch nicht aktiv ist.
  if (!historicJobsAdded25) {
    syncEraCatalogs(l);
    catalogKey25 = '';
  }
  let fresh = false;
  for (const p of l.family) {
    if (p.story25?.done) continue;
    fresh = true;
    storyBackfill25(l, p);
    // Ereignisse aus Version 19 übernehmen.
    for (const e of (p.lifeEvents19 || []).slice().reverse())
      story25(p).ev.push({ y: e.year, a: p.age - (storyYear25(l) - e.year), i: '📝', t: e.text });
    p.lifeEvents19 = [];
  }
  if (fresh) storyCouples25(l);
}

// --- Das Jahr einer Figur ---
function storyCareerYear25(l, p) {
  const st = story25(p),
    year = storyYear25(l);
  let c = p.career25;
  if (!c && p.age >= 16 && p.age < 60) {
    c = p.career25 = chooseCareer25(l, p);
    if (!c) return;
    const j = JOBS.find((x) => x.id === c.job);
    if (p.age >= 19) {
      // Erwachsene ohne bisherige Laufbahn steigen direkt ein.
      c.until = p.age;
      st.edu ??= c.path ? c.path.kind + ': ' + c.path.name : 'Lernt im Beruf';
    } else if (c.path) {
      st.edu = c.path.kind + ': ' + c.path.name;
      c.until = p.age + c.path.years;
      storyAdd25(
        l,
        p,
        c.path.kind === 'Studium' ? '🎓' : '🧰',
        (c.path.kind === 'Studium' ? 'beginnt ein Studium: ' : 'beginnt eine Ausbildung: ') +
          c.path.name +
          '.',
      );
      return;
    } else {
      c.until = p.age + 1;
      st.edu = 'Lernt im Beruf';
      storyAdd25(l, p, '🧰', 'lernt bei der Arbeit als ' + j.name + '.');
      return;
    }
  }
  if (!c || p.age < 16) return;
  const j = c.job ? JOBS.find((x) => x.id === c.job) : null;
  if (p.age < (c.until ?? 0)) {
    p.job = c.path?.kind === 'Studium' ? 'Studium' : 'Ausbildung';
    p.income = 0;
    return;
  }
  if (p.age === c.until && j) {
    c.since = year;
    setCareerJob25(l, p);
    storyAdd25(
      l,
      p,
      '💼',
      (c.path
        ? 'schließt ' + (c.path.kind === 'Studium' ? 'das Studium' : 'die Ausbildung') + ' ab und '
        : '') +
        'arbeitet jetzt als ' +
        p.job +
        '.',
      true,
    );
    return;
  }
  if (c.retired) return;
  // Ruhestand: Rente gibt es erst seit 1889 (Deutsches Reich); davor arbeitet man, solange es geht.
  if (year >= 1889 ? p.age >= 65 : p.age >= 62 && Math.random() < 0.15) {
    c.retired = year;
    p.job = year >= 1889 ? 'Im Ruhestand' : 'Altenteil';
    p.income = j ? Math.round(salary(l, j.salary || 30000) * (year >= 1889 ? 0.48 : 0.15)) : 0;
    storyAdd25(
      l,
      p,
      '🌅',
      year >= 1889 ? 'geht in den Ruhestand.' : 'übergibt die Arbeit an die Jüngeren.',
      true,
    );
    return;
  }
  // Arbeitslosigkeit
  if (c.out) {
    c.out--;
    if (!c.out) {
      const next = pick(npcJobs25(l, c.path?.kind === 'Studium' ? true : null)) || j;
      if (next) {
        c.job = next.id;
        c.level = 0;
        c.since = year;
        setCareerJob25(l, p);
        storyAdd25(l, p, '🤝', 'findet eine neue Stelle als ' + p.job + '.');
      }
    }
    return;
  }
  if (!j) return;
  const crisis = typeof cycleV11 === 'function' && cycleV11(l)?.name === 'Rezession';
  const levels = jobLevels25(j);
  const promote = (p.trait19 === 'Ehrgeizig' ? 0.2 : 0.1) * (crisis ? 0.5 : 1);
  if (Math.random() < (crisis ? 0.07 : 0.025)) {
    c.out = rand(1, 2);
    p.job = 'Arbeitssuchend';
    p.income = year >= 1927 ? Math.round(p.income * 0.6) : 0;
    storyAdd25(
      l,
      p,
      '📉',
      crisis ? 'verliert in der Wirtschaftskrise die Arbeit.' : 'verliert die Arbeit.',
      true,
    );
  } else if (year - (c.since ?? year) >= 2 && c.level < levels.length - 1 && Math.random() < promote) {
    c.level++;
    c.since = year;
    setCareerJob25(l, p);
    storyAdd25(l, p, '📈', 'wird befördert: ' + p.job + '.', c.level === levels.length - 1);
  } else if (Math.random() < 0.025) {
    const next = pick(npcJobs25(l, c.path?.kind === 'Studium' ? true : false).filter((x) => x.id !== j.id));
    if (next) {
      c.job = next.id;
      c.level = 0;
      c.since = year;
      setCareerJob25(l, p);
      storyAdd25(l, p, '🔀', 'wechselt den Beruf und arbeitet jetzt als ' + p.job + '.');
    }
  } else setCareerJob25(l, p);
}
function divorceChance25(year) {
  return year < 1900 ? 0.001 : year < 1970 ? 0.006 : 0.018;
}
function storyLoveYear25(l, p) {
  const st = story25(p),
    year = storyYear25(l);
  if (p.age < 18) return;
  if (st.spouse && !st.spouse.gone) {
    const spouse = st.spouse.id ? l.family.find((x) => x.id === st.spouse.id) : null;
    if (spouse && !spouse.alive) {
      st.spouse.gone = 'verwitwet';
      storyAdd25(l, p, '🕯️', 'ist jetzt verwitwet.');
      return;
    }
    if (!spouse && p.age > 60 && Math.random() < 0.025 + (p.age - 60) * 0.002) {
      st.spouse.gone = 'verwitwet';
      storyAdd25(l, p, '🕯️', 'trauert um ' + st.spouse.name + ' und ist jetzt verwitwet.', true);
      return;
    }
    if (!spouse && Math.random() < divorceChance25(year)) {
      st.spouse.gone = 'geschieden';
      storyAdd25(l, p, '💔', 'lässt sich von ' + st.spouse.name + ' scheiden.', true);
      return;
    }
    // Kinder (nur für Figuren ohne eigenes Kindersystem)
    if (
      ['friend', 'ex'].includes(p.role) &&
      p.age <= 42 &&
      (st.kids || 0) < (year < 1900 ? 6 : 4) &&
      Math.random() < 0.12
    ) {
      st.kids = (st.kids || 0) + 1;
      const g = pick(['m', 'w']);
      storyAdd25(
        l,
        p,
        '👶',
        'bekommt ein Kind: ' + makeName(l.country, g, p.name.split(' ').pop()).split(' ')[0] + '.',
        true,
      );
    }
    return;
  }
  if (!OWN_LOVE25.includes(p.role) || p.age > 60) return;
  if (st.dating) {
    if (Math.random() < 0.35) {
      st.spouse = { name: st.dating, y: year };
      delete st.dating;
      storyAdd25(l, p, '💍', 'heiratet ' + st.spouse.name + '.', true);
    } else if (Math.random() < 0.25) {
      storyAdd25(l, p, '💔', 'trennt sich von ' + st.dating + '.');
      delete st.dating;
    }
    return;
  }
  const chance = year < 1900 ? (p.age < 30 ? 0.25 : 0.06) : p.age < 40 ? 0.14 : 0.05;
  if (Math.random() < chance) {
    const g = p.gender === 'm' ? 'w' : 'm';
    st.dating = makeName(l.country, g);
    storyAdd25(l, p, '❤️', 'hat sich in ' + st.dating + ' verliebt.');
  }
}
function storyLifeYear25(l, p) {
  const st = story25(p),
    year = storyYear25(l);
  if (p.age === 6) {
    const school = ERA_SCHOOLS.find((x) => year < x.until);
    storyAdd25(l, p, '🏫', 'kommt in die ' + (school ? school.primary : 'Grundschule') + '.');
  }
  if (p.age < 18) return;
  // Krankheit und Genesung
  if (st.sick) {
    if (p.health > 45 || Math.random() < 0.6) {
      delete st.sick;
      p.health = clamp(p.health + rand(8, 18));
      storyAdd25(l, p, '💚', 'ist wieder gesund.');
    }
  } else if (Math.random() < 0.02 + Math.max(0, p.age - 50) * 0.001) {
    st.sick = year;
    p.health = clamp(p.health - rand(10, 25));
    const what =
      year < 1900
        ? pick(['einem schweren Fieber', 'der Schwindsucht', 'einer Lungenentzündung'])
        : pick([
            'einer schweren Grippe',
            'einem Bandscheibenvorfall',
            'einer Herzschwäche',
            'einer Lungenentzündung',
          ]);
    storyAdd25(l, p, '🤒', 'erkrankt an ' + what + '.', true);
  }
  // Umzug oder Auswanderung
  const home = p.home19 || l.country;
  if (Math.random() < (p.trait19 === 'Abenteuerlustig' ? 0.03 : 0.006) && p.age < 50) {
    const wave = year >= 1840 && year <= 1914 && founded25('US', year) && l.country !== 'US';
    const options = Object.keys(COUNTRIES).filter((k) => k !== home && founded25(k, year));
    const dest = wave && Math.random() < 0.6 ? 'US' : pick(options);
    if (dest) {
      p.home19 = dest;
      st.city = pick(COUNTRIES[dest].cities || [COUNTRIES[dest].name]);
      storyAdd25(
        l,
        p,
        '🧳',
        (dest === 'US' && wave ? 'wandert nach Amerika aus' : 'wandert aus nach ' + stateName25(dest, year)) +
          ' (' +
          st.city +
          ').',
        true,
      );
    }
  } else if (Math.random() < 0.025) {
    const cities = (COUNTRIES[home]?.cities || []).filter((c) => c !== st.city);
    if (cities.length) {
      st.city = pick(cities);
      storyAdd25(l, p, '🏠', 'zieht nach ' + st.city + '.');
    }
  }
  // Persönliches nach Charakter
  if (Math.random() < 0.05) {
    const by = {
      Ehrgeizig: ['wird für besondere Leistungen ausgezeichnet.', 'bildet sich in Abendkursen weiter.'],
      Kreativ: [
        'stellt eigene Bilder aus.',
        'schreibt Gedichte und liest sie im Freundeskreis vor.',
        'lernt ein Instrument.',
      ],
      Gesellig: ['gründet einen Verein.', 'organisiert ein großes Familienfest.'],
      Fürsorglich: ['pflegt einen kranken Angehörigen.', 'engagiert sich für Bedürftige.'],
      Ruhig: ['legt einen eigenen Garten an.', 'sammelt Bücher und liest viel.'],
      Abenteuerlustig: ['unternimmt eine lange Reise.', 'lernt eine fremde Sprache.'],
    };
    const recent = st.ev.slice(-4).map((e) => e.t);
    const lines = (by[p.trait19] || by.Ruhig).filter((t) => !recent.includes(t));
    if (lines.length) storyAdd25(l, p, '✨', pick(lines));
    if (p.trait19 === 'Gesellig' || p.trait19 === 'Fürsorglich') p.relation = clamp(p.relation + 3);
  }
  if (year >= 1955 && p.age >= 18 && Math.random() < 0.002) {
    const win = salary(l, rand(20000, 250000));
    p.wealth = Math.round(p.wealth + win);
    storyAdd25(l, p, '🍀', 'gewinnt im Lotto ' + money(l, win) + '.', true);
  }
}
// Änderungen aus anderen Systemen (Kinder-Laufbahn js/33, Ehen js/28, Thronfolge) mitschreiben.
function storyObserve25(l, p) {
  const st = story25(p),
    snap = st.snap || {};
  const spouse = typeof marriagePartner20 === 'function' ? marriagePartner20(l, p) : null;
  const kids = typeof childrenOf20 === 'function' ? childrenOf20(l, p.id).length : 0;
  const now = { job: p.job, spouse: spouse?.name || null, kids: Math.max(kids, p.kids || 0) };
  if (st.snap) {
    if (now.spouse && now.spouse !== snap.spouse) storyAdd25(l, p, '💍', 'heiratet ' + now.spouse + '.');
    if (now.kids > (snap.kids || 0)) {
      st.kids = Math.max(st.kids || 0, now.kids);
      storyAdd25(
        l,
        p,
        '👶',
        now.kids === 1 ? 'bekommt das erste Kind.' : 'bekommt ein weiteres Kind (' + now.kids + ').',
      );
    }
    if (
      now.job !== snap.job &&
      !p.career25 &&
      p.age >= 18 &&
      now.job &&
      !/^(Kind|Baby|Schüler\/in|Studium.*)$/.test(now.job)
    )
      storyAdd25(l, p, royalish25(p) ? '👑' : '💼', 'ist jetzt ' + now.job + '.');
  }
  st.snap = now;
}
function storyWorldYear25(l) {
  if (!l?.family || !l.alive) return;
  initStories25(l);
  storyLogged25 = 0;
  for (const p of [...l.family]) {
    if (!p.alive) continue;
    story25(p);
    if (OWN_CAREER25.includes(p.role) && !royalish25(p)) storyCareerYear25(l, p);
    if (!royalish25(p) && p.id !== l.partner) storyLoveYear25(l, p);
    storyLifeYear25(l, p);
    storyObserve25(l, p);
  }
}
// Die alten, einfachen Ereignisse aus Version 19 werden durch die Lebensgeschichten ersetzt.
autonomous19 = function (l) {
  storyWorldYear25(l);
};

// Tod: letzter Eintrag in der Lebensgeschichte.
const inheritStoryBase25 = inherit;
inherit = function (l, p) {
  if (p?.alive) {
    story25(p);
    storyAdd25(l, p, '🕯️', 'stirbt mit ' + p.age + ' Jahren.', false);
    p.story25.died = storyYear25(l);
  }
  return inheritStoryBase25(l, p);
};

const ensureLifeStoryBase25 = ensureLife;
ensureLife = function (l, ...rest) {
  const r = ensureLifeStoryBase25(l, ...rest);
  try {
    initStories25(l);
  } catch (e) {
    console.error(e);
  }
  return r;
};

// --- Anzeige ---
function storyJob25(p) {
  const c = p.career25;
  if (c?.retired) return c.retired >= 1889 ? 'Im Ruhestand' : 'Altenteil';
  if (p.age < 6) return 'Kind';
  if (p.age < 16) return 'Schüler/in';
  return p.job || '–';
}
function storyFacts25(p) {
  const st = story25(p),
    l = s,
    year = storyYear25(l);
  const born = st.born ?? year - p.age;
  const spouse = typeof marriagePartner20 === 'function' ? marriagePartner20(l, p) : null;
  let family;
  if (p.id === l.partner) family = l.married ? 'Mit dir verheiratet' : 'Mit dir zusammen';
  else if (spouse)
    family = typeof childMaritalLabel20 === 'function' ? childMaritalLabel20(l, p) : 'Verheiratet';
  else if (st.spouse)
    family = st.spouse.gone
      ? (st.spouse.gone === 'verwitwet' ? 'Verwitwet' : 'Geschieden') + ' · ' + st.spouse.name
      : 'Verheiratet mit ' + st.spouse.name;
  else if (st.dating) family = 'In einer Beziehung mit ' + st.dating;
  else family = p.age < 18 ? 'Noch minderjährig' : 'Ledig';
  const kids = Math.max(
    st.kids || 0,
    p.kids || 0,
    typeof childrenOf20 === 'function' ? childrenOf20(l, p.id).length : 0,
  );
  const home = p.home19 && p.home19 !== l.country ? stateName25(p.home19, year) : null;
  const facts = [
    ['🎂', 'Geboren', String(born) + (p.alive ? '' : ' · gestorben ' + (st.died ?? '–'))],
    ['🎓', 'Bildung', st.edu || (p.age < 16 ? 'Schule' : '–')],
    ['💼', 'Beruf', p.alive ? storyJob25(p) : '–'],
    ['💍', 'Familienstand', family],
    ['👶', 'Kinder', kids ? String(kids) : 'Keine'],
    ['🏠', 'Wohnort', [st.city, home].filter(Boolean).join(', ') || 'In deiner Nähe'],
  ];
  return (
    '<dl class="story-facts">' +
    facts
      .map((f) => '<div><dt>' + f[0] + ' ' + esc(f[1]) + '</dt><dd>' + esc(f[2]) + '</dd></div>')
      .join('') +
    '</dl>'
  );
}
function storyTimeline25(p, limit) {
  const ev = story25(p)
    .ev.slice()
    .sort((a, b) => b.y - a.y || b.a - a.a);
  const list = limit ? ev.slice(0, limit) : ev;
  if (!list.length) return '<p class="muted">Noch keine Einträge.</p>';
  return (
    '<ul class="era-timeline story-timeline">' +
    list
      .map(
        (e) =>
          '<li class="done"><b>' +
          e.y +
          '</b><span>' +
          e.i +
          ' ' +
          esc(eraText(s, p.name.split(' ')[0] + ' ' + e.t)) +
          (e.a != null ? ' <small>(' + e.a + ' J.)</small>' : '') +
          '</span></li>',
      )
      .join('') +
    '</ul>'
  );
}
function storyCard25(p) {
  return (
    '<section class="simple-group story-card"><h2>Lebensgeschichte</h2>' +
    storyFacts25(p) +
    storyTimeline25(p, 5) +
    (story25(p).ev.length > 5
      ? btn('Ganze Lebensgeschichte', 'storyModal25(' + JSON.stringify(p.id) + ')', 'secondary')
      : '') +
    '</section>'
  );
}
function storyModal25(pid) {
  const p = s?.family.find((x) => x.id === pid);
  if (!p) return;
  modal(
    'Lebensgeschichte · ' + p.name,
    storyFacts25(p) +
      storyTimeline25(p) +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()', 'primary') +
      '</div>',
  );
}
// Alle Neuigkeiten aus dem Umfeld, neueste zuerst.
function storyOverviewModal25() {
  if (!s) return;
  initStories25(s);
  const year = storyYear25(s);
  const rows = s.family
    .flatMap((p) =>
      story25(p)
        .ev.filter((e) => e.y >= year - 10 && e.a > 0)
        .map((e) => ({ p, e })),
    )
    .sort((a, b) => b.e.y - a.e.y)
    .slice(0, 30);
  modal(
    'Lebensgeschichten',
    '<p>Was die Menschen in deinem Umfeld in den letzten zehn Jahren erlebt haben. Tippe auf eine Person für ihre ganze Geschichte.</p>' +
      (rows.length
        ? simpleGroup(
            '',
            rows.map(({ p, e }) =>
              simpleItem(
                e.i,
                p.name,
                e.y + ' · ' + eraText(s, e.t.charAt(0).toUpperCase() + e.t.slice(1)),
                'storyModal25(' + JSON.stringify(p.id) + ')',
              ),
            ),
          )
        : '<p class="muted">Noch keine Neuigkeiten.</p>') +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()', 'primary') +
      '</div>',
  );
}

const contactPageStoryBase25 = contactPage;
contactPage = function () {
  const html = contactPageStoryBase25(),
    p = contactById(selectedContact);
  if (!p) return html;
  return html + storyCard25(p);
};
// Verstorbene Personen öffnen weiterhin ein Fenster: dort die Lebensgeschichte anhängen.
let storyModalPerson25 = null;
const modalStoryBase25 = modal;
modal = function (title, html, ...rest) {
  const p = storyModalPerson25;
  storyModalPerson25 = null;
  return modalStoryBase25(title, p && typeof html === 'string' ? html + storyCard25(p) : html, ...rest);
};
const personModalStoryBase25 = personModal;
personModal = function (pid) {
  const p = s?.family.find((x) => x.id === pid);
  storyModalPerson25 = p && !p.alive ? p : null;
  try {
    return personModalStoryBase25(pid);
  } finally {
    storyModalPerson25 = null;
  }
};
const simpleFamilyStoryBase25 = simpleFamily;
simpleFamily = function (...args) {
  return (
    simpleFamilyStoryBase25(...args) +
    simpleGroup('Umfeld', [
      simpleItem(
        '📖',
        'Lebensgeschichten',
        'Was deine Familie und Freunde gerade erleben',
        'storyOverviewModal25()',
      ),
    ])
  );
};
