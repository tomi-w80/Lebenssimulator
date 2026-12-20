/* Version 27, Etappe 2 – Geschichten im Abenteuermodus.
 * Nur aktiv, solange ein Abenteuer läuft (s.adv27 ohne Ende):
 *  - Weggefährten mit Charakter (treu, klug, ehrgeizig, leichtsinnig) und ein Rivale mit Namen,
 *  - Ereignisketten: Entscheidungen von heute kommen Jahre später zurück,
 *  - Intrigen des Rivalen (am Fürstenhof: Hofintrigen), Gegenmaßnahmen und Bloßstellung.
 * Zustand: s.adv27.story = { cast, chains, seen, pend, n }.
 * Alle Personen sind erfundene Spielfiguren. */

const advLive28 = (l) => !!l?.adv27 && !l.adv27.end && l.alive;
const advEur28 = (l, eur) => advMoney27(l, eur);
// Betrag der Epochenwährung in heutigen Euro (Grundlage aller Spielwerte)
const advInEur28 = (l, v) => (v * 1e6) / Math.max(1e-9, advMoney27(l, 1e6));
// In alten Währungen sind Beträge oft Bruchteile eines Guldens oder Talers: auf Hundertstel rechnen, nicht runden.
function advPay28(l, amt, why) {
  amt = round2(Math.max(0, amt || 0));
  l.cash = round2(l.cash - amt);
  if (why && amt) (l.yearFinance ||= []).push({ label: why, value: -amt });
}
function advGet28(l, amt, why) {
  amt = round2(Math.max(0, amt || 0));
  l.cash = round2(l.cash + amt);
  l.totalEarned = round2((l.totalEarned || 0) + amt);
  if (why && amt) (l.yearFinance ||= []).push({ label: why, value: amt });
}

function advStory28(l) {
  const a = l.adv27;
  a.story ??= { cast: [], chains: [], seen: {}, pend: [], n: 0 };
  const st = a.story;
  st.cast ??= [];
  st.chains ??= [];
  st.seen ??= {};
  st.pend ??= [];
  st.n ??= 0;
  return st;
}
const advCast28 = (l, id) => advStory28(l).cast.find((c) => c.id === id);
const advFriends28 = (l) => advStory28(l).cast.filter((c) => c.k === 'friend' && c.alive);
const advRival28 = (l) => advStory28(l).cast.find((c) => c.k === 'rival' && c.alive && !c.fallen);
const advHe28 = (c) => (c.g === 'w' ? 'sie' : 'er');
const advHim28 = (c) => (c.g === 'w' ? 'ihr' : 'ihm');
const advHis28 = (c) => (c.g === 'w' ? 'ihre' : 'seine');

// --- Charaktere ---
const ADV_TRAITS28 = {
  treu: { t: 'treu', i: '🤝', d: 'hält zu dir, auch wenn es schwer wird' },
  klug: { t: 'klug', i: '🦉', d: 'gibt gute Ratschläge und hält Wort' },
  ehrgeizig: { t: 'ehrgeizig', i: '🔥', d: 'will selbst nach oben – manchmal auf deine Kosten' },
  leichtsinnig: { t: 'leichtsinnig', i: '🎲', d: 'lebenslustig, aber unzuverlässig mit Geld' },
};
const ADV_RIVAL_TRAITS28 = {
  gerissen: { t: 'gerissen', i: '🦊', d: 'spinnt Intrigen im Verborgenen' },
  skrupellos: { t: 'skrupellos', i: '🗡️', d: 'schadet dir offen an Geld und Ansehen' },
  stolz: { t: 'stolz', i: '🦚', d: 'erträgt keinen Rivalen, lässt sich aber versöhnen' },
};
// Rollen und Färbung je Szenario
const ADV_WORLD28 = {
  bauer: {
    friend: 'Jugendfreund aus dem Dorf',
    friendW: 'Jugendfreundin aus dem Dorf',
    rival: 'Amtmann des Grafen',
    rivalW: 'Amtmännin des Grafen',
    secret: 'zweigt heimlich Abgaben der Bauern in die eigene Tasche ab',
    rumor: 'du hättest deinen Aufstieg mit Wucher und Betrug erkauft',
    disaster: 'Ein Feuer zerstört halb Rottleberode im Nachbartal',
    stranger: 'Ein erschöpfter Wanderbursche bittet um Brot und ein Lager im Stall.',
    whoAcc: 'einen Wanderburschen',
    who: 'der Wanderbursche',
    pupil: 'ein aufgewecktes Hirtenkind',
  },
  fuerst: {
    friend: 'Jugendfreund und Kammerjunker',
    friendW: 'Jugendfreundin und Hofdame',
    rival: 'Oberhofmarschall',
    rivalW: 'Oberhofmeisterin',
    secret: 'führt geheime Briefe mit einem fremden Hof und verspricht ihm Vorteile',
    rumor: 'du verschwendest die Staatskasse für Feste, während das Land hungert',
    disaster: 'Ein Hochwasser der Mulde verwüstet Dörfer im Land',
    stranger: 'Ein mittelloser Gelehrter bittet bei Hof um Unterkunft und eine Anstellung.',
    whoAcc: 'einen mittellosen Gelehrten',
    who: 'der Gelehrte',
    pupil: 'ein begabter Sohn eines Gärtners',
  },
  hanse: {
    friend: 'Schiffer und alter Freund',
    friendW: 'Kauffrau und alte Freundin',
    rival: 'Kaufmann und Ratsherr',
    rivalW: 'Kauffrau aus einem alten Ratsgeschlecht',
    secret: 'verkauft mit falschen Gewichten und fälscht Frachtbriefe',
    rumor: 'deine Ware sei schlecht und deine Bücher gefälscht',
    disaster: 'Ein Brand im Hafenviertel vernichtet Speicher und Häuser',
    stranger: 'Ein schiffbrüchiger Seemann aus Bergen bittet um Obdach.',
    whoAcc: 'einen schiffbrüchigen Seemann',
    who: 'der Seemann',
    pupil: 'ein Schreiberjunge mit flinkem Kopf',
  },
  krieg: {
    friend: 'Nachbar und Bäckermeister',
    friendW: 'Nachbarin und Bäckermeisterin',
    rival: 'Ratsherr und Kriegsgewinnler',
    rivalW: 'Kaufmannswitwe und Kriegsgewinnlerin',
    secret: 'hortet Getreide und verkauft es den Soldaten zu Wucherpreisen',
    rumor: 'du hättest den Schweden Quartiere verraten',
    disaster: 'Ein Feuer wütet nach einem Durchzug in der Vorstadt',
    stranger: 'Eine geflohene Familie vom Land bittet um ein Dach über dem Kopf.',
    whoAcc: 'eine geflohene Familie',
    who: 'die Familie',
    pupil: 'ein Waisenkind aus der Vorstadt',
  },
  million: {
    friend: 'Mitbewohner aus der WG',
    friendW: 'Mitbewohnerin aus der WG',
    rival: 'Geschäftskonkurrent',
    rivalW: 'Geschäftskonkurrentin',
    secret: 'hat Bilanzen geschönt und Fördergelder erschlichen',
    rumor: 'du hättest Kunden betrogen – in den Bewertungen hagelt es Kritik',
    disaster: 'Ein Hochwasser trifft die Läden in deinem Viertel',
    stranger: 'Ein junger Mann ohne Wohnung fragt, ob er ein paar Nächte auf deinem Sofa schlafen darf.',
    whoAcc: 'einen jungen Mann ohne Wohnung',
    who: 'der junge Mann',
    pupil: 'eine talentierte Schülerin aus der Nachbarschaft',
  },
};
const advWorld28 = (l) => ADV_WORLD28[l.adv27.id] || ADV_WORLD28.million;

// Keine Verwechslung: Figuren bekommen einen anderen Familiennamen als du und die übrigen Figuren
function advName28(l, g, age) {
  const last = (n) => String(n).split(' ').pop(),
    taken = new Set([l.name, ...advStory28(l).cast.map((c) => c.name)].map(last));
  let p = person(l, 'friend', g, age, null, 0);
  for (let i = 0; i < 8 && taken.has(last(p.name)); i++) p = person(l, 'friend', g, age, null, 0);
  return p.name;
}
function advNewCast28(l, k, g, age, extra = {}) {
  const st = advStory28(l),
    w = advWorld28(l),
    p = { name: extra.name || advName28(l, g, age) };
  delete extra.name;
  const c = {
    id: 'c' + ++st.n,
    k,
    name: p.name,
    g,
    age,
    alive: true,
    since: eraYear(l),
    role: k === 'rival' ? (g === 'w' ? w.rivalW : w.rival) : g === 'w' ? w.friendW : w.friend,
    ...extra,
  };
  if (k === 'friend') {
    c.trait ??= pick(Object.keys(ADV_TRAITS28));
    c.rel ??= rand(58, 72);
  } else {
    c.trait ??= pick(Object.keys(ADV_RIVAL_TRAITS28));
    c.power ??= rand(35, 50);
    c.proof ??= 0;
    c.truce ??= false;
  }
  st.cast.push(c);
  return c;
}
// Beim ersten Jahr (oder bei alten Abenteuer-Spielständen) die Figuren anlegen
function advCastInit28(l) {
  const st = advStory28(l);
  if (st.init) return;
  st.init = true;
  const other = l.gender === 'w' ? 'm' : 'w';
  advNewCast28(l, 'friend', pick([l.gender, l.gender, other]), Math.max(16, l.age + rand(-2, 3)));
  advNewCast28(l, 'rival', pick(['m', 'm', 'w']), Math.max(25, l.age + rand(4, 16)));
}

// --- Ereignisse ---
function advEvent28(l, title, text, opts, extra = {}) {
  const st = advStory28(l);
  return {
    kind: 'adv28',
    id28: 'e' + ++st.n,
    category: 'Abenteuer',
    icon: extra.icon || '📖',
    title,
    text,
    d: extra.d || {},
    opts: opts.map((o) => ({ ...o, desc: o.desc || o.label + '.' })),
  };
}
function advQueue28(l, e) {
  const st = advStory28(l);
  // Geschichten zuerst zeigen; die Liste "pend" stellt sie wieder her, falls "wenige Ereignisse" sie aussortiert.
  if (l.event) l.eventQueue = [l.event, ...(l.eventQueue || [])];
  l.event = e;
  st.pend.push(e);
}
function advChain28(l, k, inYears, d = {}) {
  advStory28(l).chains.push({ k, due: eraYear(l) + inYears, d });
}
const advCostOk28 = (l, o) => !o.cost || l.cash >= advEur28(l, o.cost);

// Wirkungen der Antworten. Jede Funktion gibt den Chroniktext zurück.
const ADV_FX28 = {
  none: (l, o) => o.log || '',
  // Der Fremde
  fremdAuf: (l) => {
    advRep27(l, 1);
    advChain28(l, 'fremder2', rand(8, 13), { how: 'auf' });
    return 'Du nimmst den Fremden auf und teilst dein Essen mit ihm.';
  },
  fremdArbeit: (l) => {
    advChain28(l, 'fremder2', rand(5, 9), { how: 'arbeit' });
    return 'Du gibst dem Fremden Arbeit und ein Bett.';
  },
  fremdNein: () => 'Du schickst den Fremden weiter.',
  fremdGeschenk: (l, o) => {
    advGet28(l, advEur28(l, o.p), 'Dank eines alten Gastes');
    return 'Der einstige Fremde zeigt sich dankbar und schenkt dir ein Vermögen.';
  },
  fremdBund: (l, o) => {
    l.adv27.st.cap = (l.adv27.st.cap || 0) + advEur28(l, o.p);
    advRep27(l, 5);
    return 'Ihr werdet Geschäftspartner – dein Betriebskapital wächst.';
  },
  fremdLass: (l, o, e) => {
    advPay28(l, e.d.lost || 0, 'Diebstahl');
    return 'Du lässt den Dieb laufen.';
  },
  fremdDieb: (l, o, e) => {
    advPay28(l, e.d.lost || 0, 'Diebstahl');
    if (Math.random() < 0.5) {
      advGet28(l, round2(e.d.lost * 0.8), 'Zurückgeholtes Diebesgut');
      return 'Der Dieb wird gefasst, das meiste Geld bekommst du zurück.';
    }
    return 'Der Dieb bleibt verschwunden.';
  },
  // Darlehen an einen Freund
  leih: (l, o, e) => {
    const c = advCast28(l, e.d.c);
    if (!c) return '';
    c.rel = clamp(c.rel + 6);
    advChain28(l, 'darlehen2', rand(3, 5), { c: c.id, amt: advEur28(l, o.cost) });
    return 'Du leihst ' + c.name + ' das Geld.';
  },
  leihNein: (l, o, e) => {
    const c = advCast28(l, e.d.c);
    if (c) c.rel = clamp(c.rel - 15);
    return 'Du lehnst ab. ' + (c ? c.name + ' ist enttäuscht.' : '');
  },
  zurueck: (l, o, e) => {
    const c = advCast28(l, e.d.c);
    advGet28(l, e.d.back || 0, 'Zurückgezahltes Darlehen');
    if (c) c.rel = clamp(c.rel + 8);
    return (c ? c.name : 'Dein Freund') + ' hat das Darlehen zurückgezahlt.';
  },
  erlass: (l, o, e) => {
    const c = advCast28(l, e.d.c);
    if (c) c.rel = clamp(c.rel + 20);
    advRep27(l, 2);
    return 'Du erlässt ' + (c ? c.name : 'deinem Freund') + ' die Schuld. Das spricht sich herum.';
  },
  mahnen: (l, o, e) => {
    const c = advCast28(l, e.d.c);
    if (c) c.rel = clamp(c.rel - 20);
    if (Math.random() < 0.5) {
      advGet28(l, round2(e.d.amt * 0.5), 'Teilweise zurückgezahltes Darlehen');
      return 'Mit Druck bekommst du die Hälfte zurück – die Freundschaft leidet.';
    }
    return 'Trotz Mahnung bekommst du nichts zurück – und die Freundschaft leidet.';
  },
  // Geheimnis des Rivalen
  enthuell: (l, o) => {
    const r = advRival28(l);
    if (!r) return '';
    if (Math.random() < (o.p ?? 0.55) + l.adv27.rep / 250)
      return advFall28(l, r, 'Du machst den Betrug öffentlich.');
    advRep27(l, -6);
    r.power = clamp(r.power + 10);
    return 'Ohne Beweise glaubt dir niemand. ' + r.name + ' nennt dich einen Verleumder.';
  },
  beweise: (l) => {
    const r = advRival28(l);
    if (!r) return '';
    r.proof = clamp(r.proof + rand(30, 45));
    return 'Du lässt im Stillen Beweise gegen ' + r.name + ' sammeln (' + r.proof + ' %).';
  },
  druck: (l) => {
    const r = advRival28(l);
    if (!r) return '';
    advRep27(l, -2);
    if (Math.random() < 0.7) {
      r.truce = true;
      r.power = clamp(r.power - 10);
      return r.name + ' weiß, dass du es weißt – und lässt dich künftig in Ruhe.';
    }
    r.power = clamp(r.power + 12);
    return r.name + ' lacht dich aus und schwört Rache.';
  },
  schweig: (l) => {
    advRep27(l, 1);
    return 'Du behältst das Wissen für dich.';
  },
  // Schützling
  foerdern: (l) => {
    advChain28(l, 'schuetzling2', rand(6, 9), { g: l.adv27.story.pupilG || 'm' });
    return 'Du bezahlst Lehre und Unterricht deines Schützlings.';
  },
  brief: (l) => {
    advChain28(l, 'schuetzling2', rand(7, 10), { g: l.adv27.story.pupilG || 'm', small: true });
    return 'Du schreibst ein Empfehlungsschreiben.';
  },
  schuetzling: (l, o, e) => {
    const d = e.d,
      c = advNewCast28(l, 'friend', d.g || 'm', rand(20, 26), {
        name: d.name,
        trait: d.small ? 'klug' : pick(['treu', 'klug']),
        rel: d.small ? 65 : 85,
        role: 'einstiger Schützling',
      });
    advRep27(l, d.small ? 2 : 5);
    if (!d.small && l.adv27.st.cap > 0) l.adv27.st.cap = round2(l.adv27.st.cap * 1.15);
    if (!d.small && l.adv27.id === 'fuerst') advSat28(l, 4);
    return c.name + ' wird ein Weggefährte.';
  },
  dank: (l) => {
    advRep27(l, 6);
    advGet28(l, advEur28(l, 5000), 'Dank der Nachbarschaft');
    if (l.adv27.id === 'fuerst') advSat28(l, 4);
    return 'Deine Hilfe von damals zahlt sich aus.';
  },
  teilhaberEnde: (l, o, e) => {
    const c = advCast28(l, e.d.c),
      good = !!e.d.good;
    l.adv27.st.cap = round2((l.adv27.st.cap || 0) * (good ? 1.2 : 0.85));
    if (!good && c) c.rel = clamp(c.rel - 15);
    return good
      ? 'Die Partnerschaft trägt Früchte.'
      : (c ? c.name : 'Dein Partner') + ' hat dich ausgenutzt.';
  },
  // Unglück in der Nachbarschaft
  hilfGross: (l) => {
    advRep27(l, 3);
    advChain28(l, 'dank2', rand(4, 8), { big: true });
    if (l.adv27.id === 'fuerst') advSat28(l, 6);
    return 'Du hilfst großzügig beim Wiederaufbau.';
  },
  hilfKlein: (l) => {
    advRep27(l, 1);
    return 'Du gibst eine kleine Spende.';
  },
  hilfNein: (l) => {
    if (l.adv27.id === 'fuerst') advSat28(l, -4);
    return 'Du hältst dich heraus.';
  },
  // Intrigen
  intrigeAbwehr: (l, o) => {
    const r = advRival28(l);
    if (Math.random() < (o.p ?? 0.75)) {
      if (r) r.proof = clamp(r.proof + 10);
      return (
        'Du entkräftest die Vorwürfe – und erfährst nebenbei mehr über ' + (r ? r.name : 'die Urheber') + '.'
      );
    }
    return advHarm28(l, 0.6, 'Trotz aller Mühe bleibt etwas hängen.');
  },
  gegenintrige: (l) => {
    const r = advRival28(l);
    if (r && Math.random() < 0.5) {
      r.power = clamp(r.power - 15);
      advRep27(l, -1);
      return 'Deine Gegenintrige trifft ' + r.name + ' schwer.';
    }
    return advHarm28(l, 1.2, 'Die Gegenintrige fliegt auf und fällt auf dich zurück.');
  },
  freundHilft: (l, o, e) => {
    const c = advCast28(l, e.d.c);
    if (c) c.rel = clamp(c.rel + 3);
    if (Math.random() < 0.85) return (c ? c.name : 'Dein Freund') + ' hilft dir, der Intrige zuvorzukommen.';
    return advHarm28(l, 0.5, 'Ihr kommt etwas zu spät.');
  },
  ignorier: (l) => advHarm28(l, 1, 'Du lässt die Gerüchte laufen.'),
  // Freunde
  teilhaber: (l, o, e) => {
    const c = advCast28(l, e.d.c);
    l.adv27.st.cap = (l.adv27.st.cap || 0) + advEur28(l, o.p);
    advChain28(l, 'teilhaber2', rand(4, 6), { c: c?.id });
    return (c ? c.name : 'Dein Freund') + ' steigt mit eigenem Geld bei dir ein.';
  },
  teilhaberNein: (l, o, e) => {
    const c = advCast28(l, e.d.c);
    if (c) c.rel = clamp(c.rel - 6);
    return 'Du willst allein entscheiden.';
  },
  gelage: (l, o, e) => {
    const c = advCast28(l, e.d.c);
    if (c) c.rel = clamp(c.rel + 8);
    l.happy = clamp(l.happy + 8);
    if (Math.random() < 0.35) {
      const lost = round2(l.cash * 0.08);
      advPay28(l, lost, 'Verlust beim Glücksspiel');
      return 'Ein rauschendes Fest – am Ende verspielst du einiges Geld.';
    }
    return 'Ein rauschendes Fest, an das ihr euch lange erinnert.';
  },
  gelageNein: (l, o, e) => {
    const c = advCast28(l, e.d.c);
    if (c) c.rel = clamp(c.rel - 5);
    return 'Du bleibst lieber zu Hause.';
  },
  ratNein: (l, o, e) => {
    const c = advCast28(l, e.d.c);
    if (c) c.rel = clamp(c.rel - 4);
    return 'Du hast gerade keinen Kopf dafür.';
  },
  rat: (l, o, e) => {
    const c = advCast28(l, e.d.c);
    if (c) c.rel = clamp(c.rel + 4);
    l.adv27.st.tip28 = true;
    l.edu = clamp(l.edu + 2);
    return 'Du folgst dem Rat – deine nächste Unternehmung wird besser laufen.';
  },
  beistand: (l, o, e) => {
    const c = advCast28(l, e.d.c);
    if (c) c.rel = clamp(c.rel + 5);
    l.health = clamp(l.health + 6);
    l.happy = clamp(l.happy + 6);
    return 'Mit ' + (c ? c.name : 'deinem Freund') + ' an deiner Seite kommst du wieder zu Kräften.';
  },
};
function advSat28(l, d) {
  const t = advState27(l);
  if (t) t.sat = clamp((t.sat ?? 50) + d);
}
// Schaden durch eine Intrige, je nach Szenario
function advHarm28(l, f, why) {
  const r = advRival28(l),
    rep = Math.round(rand(3, 6) * f);
  advRep27(l, -rep);
  let more = '';
  if (l.adv27.id === 'fuerst') {
    advSat28(l, -Math.round(5 * f));
    more = ' Die Zufriedenheit im Land sinkt.';
  } else if (l.adv27.st.cap > 0) {
    const lost = round2(l.adv27.st.cap * 0.1 * f);
    l.adv27.st.cap -= lost;
    more = ' Kunden bleiben weg, dein Betriebskapital schrumpft.';
  } else if (l.cash > 0) {
    advPay28(l, round2(l.cash * 0.05 * f), 'Schaden durch eine Intrige');
    more = ' Das kostet dich Geld.';
  }
  if (r) r.power = clamp(r.power + 4);
  return why + ' Dein Ansehen sinkt um ' + rep + '.' + more;
}
// Ein Rivale wird bloßgestellt und verliert seinen Einfluss
function advFall28(l, r, why) {
  r.fallen = true;
  r.power = 0;
  advRep27(l, 10);
  if (l.adv27.id === 'fuerst') advSat28(l, 5);
  advChain28(l, 'neuerRivale', rand(3, 6), {});
  return why + ' ' + r.name + ' verliert Amt und Einfluss. Dein Ansehen steigt.';
}

// --- Ereignisse, die eine Kette beginnen oder fortsetzen ---
const ADV_STARTS28 = {
  fremder: (l) =>
    advEvent28(
      l,
      'Ein Fremder an der Tür',
      advWorld28(l).stranger,
      [
        {
          label: 'Aufnehmen und versorgen',
          cost: 300,
          fx: 'fremdAuf',
          desc: 'Kostet etwas, vielleicht kommt es zurück.',
        },
        { label: 'Arbeit geben', fx: 'fremdArbeit', desc: 'Eine Hilfe mehr – aber kennst du die Fremden?' },
        { label: 'Abweisen', fx: 'fremdNein' },
      ],
      { icon: '🚪' },
    ),
  darlehen: (l) => {
    const c = advFriends28(l)[0];
    if (!c) return null;
    const amt = Math.max(1000, Math.round(advInEur28(l, l.cash) / 8 / 100) * 100);
    return advEvent28(
      l,
      c.name + ' braucht Geld',
      c.name + ' (' + ADV_TRAITS28[c.trait].t + ') bittet dich um ein Darlehen von ' + advFmt27(l, amt) + '.',
      [
        {
          label: 'Das Geld leihen',
          cost: amt,
          fx: 'leih',
          desc: 'Ob es zurückkommt, hängt vom Charakter ab.',
        },
        { label: 'Die Hälfte leihen', cost: Math.round(amt / 2), fx: 'leih', desc: 'Ein Kompromiss.' },
        { label: 'Ablehnen', fx: 'leihNein', desc: 'Die Freundschaft leidet.' },
      ],
      { icon: '💰', d: { c: c.id } },
    );
  },
  geheimnis: (l) => {
    const r = advRival28(l);
    if (!r || r.truce) return null;
    return advEvent28(
      l,
      'Ein gefährliches Geheimnis',
      'Du erfährst, dass ' + r.name + ' (' + r.role + ') ' + advWorld28(l).secret + '.',
      [
        { label: 'Sofort öffentlich machen', fx: 'enthuell', desc: 'Riskant ohne Beweise.' },
        {
          label: 'Erst Beweise sammeln',
          cost: 2000,
          fx: 'beweise',
          desc: 'Kostet Geld, macht dich später sicher.',
        },
        {
          label: advHim28(r).replace(/^./, (x) => x.toUpperCase()) + ' zeigen, dass du es weißt',
          fx: 'druck',
          desc: 'Vielleicht lässt ' + advHe28(r) + ' dich dann in Ruhe.',
        },
        { label: 'Schweigen', fx: 'schweig' },
      ],
      { icon: '🔍' },
    );
  },
  schuetzling: (l) => {
    const g = pick(['m', 'w']);
    advStory28(l).pupilG = g;
    return advEvent28(
      l,
      'Ein Talent fällt dir auf',
      'Dir fällt ' +
        advWorld28(l).pupil +
        ' auf, das klüger ist als alle anderen – aber die Familie ist arm.',
      [
        {
          label: 'Ausbildung bezahlen',
          cost: 1500,
          fx: 'foerdern',
          desc: 'Eine Investition in die Zukunft.',
        },
        { label: 'Ein Empfehlungsschreiben', fx: 'brief', desc: 'Kostet nichts.' },
        { label: 'Keine Zeit dafür', fx: 'none', log: 'Du hast anderes zu tun.' },
      ],
      { icon: '🌱' },
    );
  },
  unglueck: (l) => {
    const big = Math.max(1000, Math.round(advInEur28(l, l.cash) / 20 / 100) * 100);
    return advEvent28(
      l,
      'Ein Unglück in der Nachbarschaft',
      advWorld28(l).disaster + '. Die Menschen brauchen Hilfe.',
      [
        { label: 'Großzügig helfen', cost: big, fx: 'hilfGross', desc: 'Das vergessen die Leute nicht.' },
        { label: 'Eine kleine Spende', cost: Math.round(big / 5), fx: 'hilfKlein' },
        { label: 'Dich heraushalten', fx: 'hilfNein' },
      ],
      { icon: '🔥' },
    );
  },
  freund: (l) => {
    const c = pick(advFriends28(l));
    if (!c) return null;
    const d = { c: c.id };
    if (c.trait === 'ehrgeizig' && (l.adv27.st.cap > 0 || l.adv27.id === 'million'))
      return advEvent28(
        l,
        c.name + ' will Teilhaber werden',
        c.name + ' möchte eigenes Geld in deine Geschäfte stecken – und mitreden.',
        [
          {
            label: 'Einverstanden',
            fx: 'teilhaber',
            p: 8000,
            desc: 'Mehr Kapital, aber ein ehrgeiziger Partner.',
          },
          { label: 'Lieber nicht', fx: 'teilhaberNein' },
        ],
        { icon: '🤝', d },
      );
    if (c.trait === 'leichtsinnig')
      return advEvent28(
        l,
        c.name + ' lädt zum Fest',
        c.name + ' feiert und will dich unbedingt dabeihaben – mit Würfelspiel bis zum Morgen.',
        [
          { label: 'Mitfeiern', fx: 'gelage', desc: 'Gut für die Laune, schlecht für den Geldbeutel?' },
          { label: 'Absagen', fx: 'gelageNein' },
        ],
        { icon: '🎲', d },
      );
    if (c.trait === 'klug')
      return advEvent28(
        l,
        'Ein Rat von ' + c.name,
        c.name + ' hat sich Gedanken über deine Lage gemacht und will dir etwas erklären.',
        [
          { label: 'Gut zuhören', fx: 'rat', desc: 'Die nächste Unternehmung läuft besser.' },
          { label: 'Keine Zeit', fx: 'ratNein', desc: 'Die Freundschaft leidet etwas.' },
        ],
        { icon: '🦉', d },
      );
    return advEvent28(
      l,
      c.name + ' steht dir bei',
      'In einer schweren Zeit ist ' + c.name + ' für dich da.',
      [{ label: 'Dankbar annehmen', fx: 'beistand' }],
      { icon: '🤝', d },
    );
  },
};
// Fortsetzungen: werden fällig, wenn ihr Jahr erreicht ist
const ADV_FOLLOW28 = {
  fremder2: (l, d) => {
    if (d.how === 'auf' ? Math.random() < 0.75 : Math.random() < 0.55)
      return advEvent28(
        l,
        'Ein Wiedersehen',
        'Vor Jahren hast du ' +
          advWorld28(l).whoAcc +
          (d.how === 'auf' ? ' aufgenommen' : ' eingestellt') +
          '. Inzwischen ist daraus Wohlstand geworden – und man erinnert sich an deine Güte.',
        [
          { label: 'Ein Geschenk annehmen', fx: 'fremdGeschenk', p: 15000 },
          {
            label: 'Eine Partnerschaft vorschlagen',
            fx: 'fremdBund',
            p: 25000,
            desc: 'Mehr Betriebskapital und Ansehen.',
          },
        ],
        { icon: '🎁' },
      );
    const lost = round2(Math.max(l.cash, 0) * 0.12);
    return advEvent28(
      l,
      'Bestohlen!',
      'Eines Nachts fehlen ' +
        fmt(lost) +
        ' in deiner Kasse – und ' +
        advWorld28(l).who +
        ', dem du einst vertraut hast, ist spurlos verschwunden.',
      [
        { label: 'Ihn verfolgen lassen', cost: 800, fx: 'fremdDieb', desc: 'Vielleicht holst du es zurück.' },
        { label: 'Es dabei belassen', fx: 'fremdLass' },
      ],
      { icon: '🦹', d: { lost } },
    );
  },
  darlehen2: (l, d) => {
    const c = advCast28(l, d.c);
    if (!c || !c.alive) return null;
    const pay = { treu: [0.85, 1.3], klug: [0.9, 1.5], ehrgeizig: [0.6, 1.2], leichtsinnig: [0.35, 1] }[
      c.trait
    ];
    if (Math.random() < pay[0]) {
      const back = round2(d.amt * pay[1]);
      return advEvent28(
        l,
        c.name + ' zahlt zurück',
        c.name + ' gibt dir ' + fmt(back) + ' zurück' + (pay[1] > 1 ? ' – mit Zinsen.' : '.'),
        [{ label: 'Schön', fx: 'zurueck' }],
        { icon: '💰', d: { ...d, back } },
      );
    }
    return advEvent28(
      l,
      c.name + ' kann nicht zahlen',
      c.name + ' (' + ADV_TRAITS28[c.trait].t + ') hat das Geld nicht mehr und bittet dich um Nachsicht.',
      [
        { label: 'Die Schuld erlassen', fx: 'erlass', desc: 'Ein Freund fürs Leben.' },
        {
          label: 'Auf Rückzahlung bestehen',
          fx: 'mahnen',
          desc: 'Vielleicht die Hälfte – aber die Freundschaft leidet.',
        },
      ],
      { icon: '💸', d },
    );
  },
  schuetzling2: (l, d) => {
    if (d.small && Math.random() < 0.5) return null;
    const name = advName28(l, d.g || 'm', 22);
    return advEvent28(
      l,
      'Dein Schützling kehrt zurück',
      name +
        ', ' +
        (d.g === 'w' ? 'die' : 'der') +
        ' dir die Ausbildung verdankt, ist heute angesehen – und steht fest an deiner Seite.',
      [{ label: 'Willkommen heißen', fx: 'schuetzling' }],
      { icon: '🌳', d: { ...d, name } },
    );
  },
  dank2: (l) =>
    advEvent28(
      l,
      'Man vergisst es dir nicht',
      'Die Menschen, denen du nach dem Unglück geholfen hast, stehen jetzt zu dir – mit Fürsprache, Aufträgen und Geschenken.',
      [{ label: 'Gerührt danken', fx: 'dank' }],
      { icon: '💐' },
    ),
  teilhaber2: (l, d) => {
    const c = advCast28(l, d.c);
    if (!c?.alive) return null;
    const good = Math.random() < 0.5;
    return advEvent28(
      l,
      good ? 'Eine erfolgreiche Partnerschaft' : 'Ein Partner mit eigenen Plänen',
      good
        ? c.name + ' hat neue Kunden gebracht – dein Kapital wächst um ein Fünftel.'
        : c.name + ' hat heimlich Kunden zu sich herübergezogen. Dein Kapital schrumpft.',
      [{ label: 'Weiter', fx: 'teilhaberEnde' }],
      { icon: good ? '📈' : '📉', d: { c: c.id, good } },
    );
  },
  neuerRivale: (l) => {
    if (advRival28(l)) return null;
    const c = advNewCast28(l, 'rival', pick(['m', 'w']), Math.max(25, l.age + rand(-8, 6)), {
      power: rand(30, 45),
    });
    return advEvent28(
      l,
      'Ein neuer Rivale',
      c.name + ' (' + c.role + ') sieht in dir ein Hindernis und will deinen Platz.',
      [{ label: 'Wachsam bleiben', fx: 'none', log: c.name + ' ist dein neuer Rivale.' }],
      { icon: '⚔️' },
    );
  },
};
// Intrige des Rivalen (am Fürstenhof eine Hofintrige)
function advIntrigue28(l) {
  const r = advRival28(l);
  if (!r) return null;
  const warn = advFriends28(l).find((c) => c.rel >= 60 && (c.trait === 'treu' || c.trait === 'klug')),
    court = l.adv27.id === 'fuerst',
    text =
      (court ? 'Hofintrige: ' : '') +
      r.name +
      ' (' +
      r.role +
      ', ' +
      ADV_RIVAL_TRAITS28[r.trait].t +
      ') streut, ' +
      advWorld28(l).rumor +
      '.' +
      (warn ? ' ' + warn.name + ' hat dich rechtzeitig gewarnt.' : '');
  const opts = [];
  if (warn)
    opts.push({ label: 'Mit ' + warn.name + ' vorbeugen', fx: 'freundHilft', desc: 'Gute Aussichten.' });
  opts.push(
    {
      label: 'Die Vorwürfe entkräften',
      cost: 1500 + l.adv27.rep * 20,
      fx: 'intrigeAbwehr',
      desc: 'Meist erfolgreich.',
    },
    { label: 'Mit einer Gegenintrige antworten', fx: 'gegenintrige', desc: 'Alles oder nichts.' },
    { label: 'Ignorieren', fx: 'ignorier', desc: 'Kostet Ansehen.' },
  );
  return advEvent28(l, court ? 'Intrige am Hof' : 'Eine Intrige gegen dich', text, opts, {
    icon: court ? '🎭' : '🗡️',
    d: { c: warn?.id },
  });
}

// --- Jahreswechsel ---
function advStoryYear28(l, year) {
  const st = advStory28(l);
  advCastInit28(l);
  // Figuren altern, sterben, Freundschaften kühlen ab
  for (const c of st.cast) {
    if (!c.alive) continue;
    c.age++;
    if (c.age > 55 && Math.random() < (c.age - 55) * 0.012) {
      c.alive = false;
      addLog(
        l,
        '🕯️ ' + c.name + ' (' + c.role + ') ist gestorben.',
        'Abenteuer',
        c.k === 'friend' ? 'bad' : 'normal',
      );
      if (c.k === 'rival' && !c.fallen) advChain28(l, 'neuerRivale', rand(2, 4), {});
      continue;
    }
    if (c.k === 'friend') c.rel = clamp(c.rel - 1);
    if (c.k === 'friend' && c.rel < 10) {
      c.alive = false;
      c.gone = true;
      addLog(l, '💔 ' + c.name + ' hat sich von dir abgewandt.', 'Abenteuer', 'bad');
    }
    if (c.k === 'rival' && !c.fallen && c.power < 85) c.power = clamp(c.power + (c.truce ? 1 : rand(1, 4)));
  }
  let shown = 0;
  // Fällige Fortsetzungen
  for (const ch of st.chains.filter((x) => x.due <= year)) {
    st.chains.splice(st.chains.indexOf(ch), 1);
    const e = ADV_FOLLOW28[ch.k]?.(l, ch.d);
    if (e) {
      advQueue28(l, e);
      shown++;
    }
  }
  // Intrige des Rivalen
  const r = advRival28(l);
  if (r && !r.truce && shown < 2) {
    const chance = clamp((r.power - l.adv27.rep / 2) / 180, 0.04, 0.25) * (r.trait === 'gerissen' ? 1.2 : 1);
    if (Math.random() < chance) {
      const e = advIntrigue28(l);
      if (e) {
        advQueue28(l, e);
        shown++;
      }
    }
  }
  // Eine neue Geschichte beginnt
  if (!shown && st.chains.length < 4 && Math.random() < 0.45) {
    const keys = Object.keys(ADV_STARTS28).filter((k) => k === 'freund' || !st.seen[k]);
    for (const k of keys.sort(() => Math.random() - 0.5)) {
      const e = ADV_STARTS28[k](l);
      if (!e) continue;
      if (k !== 'freund') st.seen[k] = year;
      advQueue28(l, e);
      break;
    }
  }
}

// --- Einbindung ---
const yearAdvanceAdv28 = yearAdvance;
yearAdvance = function (l, ...args) {
  const live = advLive28(l),
    before = live ? eraYear(l) : 0;
  if (live) advStory28(l).pend = [];
  const r = yearAdvanceAdv28(l, ...args);
  if (!live || !advLive28(l)) return r;
  const y = eraYear(l);
  for (let year = before + 1; year <= y; year++) advStoryYear28(l, year);
  advCheck27(l);
  return r;
};
// "Wenige Ereignisse" darf Geschichten nicht verschlucken: sie gehören zum Abenteuer.
const advanceYearNowAdv28 = advanceYearNow;
advanceYearNow = function (...args) {
  const r = advanceYearNowAdv28(...args);
  const pend = s?.adv27?.story?.pend;
  if (pend?.length && s.alive) {
    const have = new Set([s.event, ...(s.eventQueue || [])].filter(Boolean).map((e) => e.id28));
    const lost = pend.filter((e) => !have.has(e.id28));
    if (lost.length) {
      const all = [...lost, s.event, ...(s.eventQueue || [])].filter(Boolean);
      s.event = all.shift();
      s.eventQueue = all;
      render();
    }
    s.adv27.story.pend = [];
  }
  return r;
};
const applyEventAdv28 = applyEvent;
applyEvent = function (l, i) {
  const e = l?.event;
  if (e?.kind !== 'adv28') return applyEventAdv28(l, i);
  const o = e.opts?.[i];
  if (!o || !advCostOk28(l, o)) return;
  if (o.cost) advPay28(l, advEur28(l, o.cost), 'Abenteuer · ' + e.title);
  const text = (ADV_FX28[o.fx] || ADV_FX28.none)(l, o, e) || o.log || o.desc;
  addLog(l, e.icon + ' ' + e.title + ': ' + text, 'Abenteuer');
  l.event = l.eventQueue?.shift() || null;
  advCheck27(l);
};
const eventModalAdv28 = eventModal;
eventModal = function () {
  const e = s?.event;
  if (e?.kind !== 'adv28') return eventModalAdv28();
  modal(
    e.icon + ' ' + e.title,
    '<div class="event-kicker"><span class="pill green">Abenteuer · Geschichte</span><span class="small">' +
      eraYear(s) +
      ' · ' +
      s.age +
      ' Jahre' +
      (s.eventQueue?.length ? ' · ' + s.eventQueue.length + ' weitere' : '') +
      '</span></div><p class="event-story">' +
      esc(e.text) +
      '</p><div class="event-choices">' +
      e.opts
        .map((o, i) => {
          const ok = advCostOk28(s, o);
          return (
            '<button class="option adv28-opt" onclick="resolveEvent(' +
            i +
            ')"' +
            disabled(!ok) +
            '><b>' +
            esc(o.label) +
            '</b><small>' +
            (o.cost ? advFmt27(s, o.cost) + ' · ' : '') +
            esc(ok ? o.desc : 'Nicht genug Geld') +
            '</small></button>'
          );
        })
        .join('') +
      '</div>',
    { locked: true },
  );
};
// Ein Rat des klugen Freundes verbessert die nächste Unternehmung
const advVentureAdv28 = advVenture27;
advVenture27 = function (k, frac) {
  const a = s?.adv27,
    tip = !!a?.st.tip28,
    before = s?.cash;
  const r = advVentureAdv28(k, frac);
  if (tip && a && s.cash !== before) {
    delete a.st.tip28;
    const bonus = round2(Math.abs(s.cash - before) * 0.15);
    if (bonus > 0) {
      advGet28(s, bonus, 'Guter Rat');
      toast('🦉 Der gute Rat zahlt sich aus: +' + fmt(bonus));
    }
  }
  return r;
};

// --- Aktionen: Weggefährten und Rivale ---
function advMeet28(id) {
  const c = advCast28(s, id);
  if (!c?.alive || c.k !== 'friend' || advUsed27('meet_' + id)) return;
  advUse27('meet_' + id);
  c.rel = clamp(c.rel + 8);
  s.happy = clamp(s.happy + 2);
  addLog(s, '🤝 Du verbringst Zeit mit ' + c.name + '.', 'Abenteuer', 'good');
  forceClose();
  finish('Ihr seid euch wieder nähergekommen.');
  advModal27();
}
function advProof28() {
  const r = advRival28(s),
    cost = advEur28(s, 2000);
  if (!r || advUsed27('proof') || s.cash < cost) return;
  advUse27('proof');
  advPay28(s, cost, 'Beweise gegen ' + r.name);
  r.proof = clamp(r.proof + rand(15, 30));
  addLog(s, '🔍 Du sammelst Beweise gegen ' + r.name + ' (' + r.proof + ' %).', 'Abenteuer');
  forceClose();
  finish('Beweise: ' + r.proof + ' %');
  advModal27();
}
function advExpose28() {
  const r = advRival28(s);
  if (!r || r.proof < 100) return;
  addLog(
    s,
    '⚖️ ' + advFall28(s, r, 'Mit lückenlosen Beweisen stellst du ' + r.name + ' bloß.'),
    'Abenteuer',
    'good',
  );
  forceClose();
  finish(r.name + ' ist gestürzt!');
  advCheck27(s);
  advModal27();
}
function advPeace28() {
  const r = advRival28(s),
    cost = advEur28(s, 3000);
  if (!r || r.truce || advUsed27('peace') || s.cash < cost) return;
  advUse27('peace');
  advPay28(s, cost, 'Versöhnungsgeschenk an ' + r.name);
  const p = clamp(30 + s.adv27.rep / 3 - r.power / 4 + (r.trait === 'stolz' ? 20 : 0), 5, 85) / 100;
  if (Math.random() < p) {
    r.truce = true;
    addLog(s, '🕊️ ' + r.name + ' nimmt dein Versöhnungsangebot an.', 'Abenteuer', 'good');
    finish('Frieden mit ' + r.name + '.');
  } else {
    r.power = clamp(r.power + 3);
    addLog(s, '🕊️ ' + r.name + ' weist dein Angebot zurück.', 'Abenteuer', 'bad');
    finish(r.name + ' will keinen Frieden.');
  }
  forceClose();
  advModal27();
}
const advBar28 = (v, cls = '') =>
  '<span class="adv28-bar ' + cls + '"><i style="width:' + clamp(v) + '%"></i></span>';
function advCastHTML28(l) {
  const st = advStory28(l),
    live = st.cast.filter((c) => c.alive && !c.fallen);
  if (!live.length) return '';
  return (
    '<h3 class="adv27-h">Weggefährten und Rivalen</h3><div class="adv28-cast">' +
    live
      .map((c) => {
        const t = (c.k === 'friend' ? ADV_TRAITS28 : ADV_RIVAL_TRAITS28)[c.trait];
        if (c.k === 'friend')
          return (
            '<div class="adv28-person"><div><b>' +
            t.i +
            ' ' +
            esc(c.name) +
            '</b><small>' +
            esc(c.role) +
            ' · ' +
            c.age +
            ' Jahre · ' +
            t.t +
            ': ' +
            t.d +
            '</small><span class="small">Freundschaft</span>' +
            advBar28(c.rel) +
            '</div>' +
            btn('Zeit verbringen', "advMeet28('" + c.id + "')", 'secondary', advUsed27('meet_' + c.id)) +
            '</div>'
          );
        return (
          '<div class="adv28-person rival"><div><b>' +
          t.i +
          ' ' +
          esc(c.name) +
          (c.truce ? ' · versöhnt' : '') +
          '</b><small>' +
          esc(c.role) +
          ' · ' +
          c.age +
          ' Jahre · ' +
          t.t +
          ': ' +
          t.d +
          '</small><span class="small">Einfluss</span>' +
          advBar28(c.power, 'bad') +
          '<span class="small">Beweise ' +
          c.proof +
          ' %</span>' +
          advBar28(c.proof, 'gold') +
          '</div><div class="button-row">' +
          (c.proof >= 100
            ? btn('⚖️ Bloßstellen', 'advExpose28()', 'primary')
            : btn(
                'Beweise sammeln (' + advFmt27(l, 2000) + ')',
                'advProof28()',
                'secondary',
                advUsed27('proof') || l.cash < advEur28(l, 2000),
              )) +
          (c.truce
            ? ''
            : btn(
                'Versöhnung anbieten (' + advFmt27(l, 3000) + ')',
                'advPeace28()',
                'secondary',
                advUsed27('peace') || l.cash < advEur28(l, 3000),
              )) +
          '</div></div>'
        );
      })
      .join('') +
    '</div>'
  );
}
const advActionsHTMLAdv28 = advActionsHTML27;
advActionsHTML27 = function (l) {
  if (advLive28(l)) advCastInit28(l);
  return advCastHTML28(l) + advActionsHTMLAdv28(l);
};
