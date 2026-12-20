/* Version 27, Etappe 4 – Spielmomente (Normal- und Abenteuermodus).
 * Kurze, interaktive Szenen über mehrere Runden statt eines einzelnen Knopfs:
 *  - Turnier: Tjost (vor 1600) oder Fechtturnier – die Haltung des Gegners lesen und passend antworten.
 *  - Heiratsverhandlung: Mitgift bzw. Hochzeitszuschuss mit Angebot, Gegenangebot und der Geduld der Familie.
 *  - Mündliche Prüfung (vor 1800: Disputation): Fachfrage, dann Antworten passend zum Prüfer.
 *  - Verhör: eine Vorladung (bei Hof oder bei der Polizei), drei Fragen, ein Verdachtsmesser.
 * Die laufende Szene steht nur im Speicher; Geld und Folgen werden erst am Ende verbucht. */

const MOMENT29 = { cur: null };
// Beträge in der Währung der Epoche, cent-genau (kleine Beträge würden sonst auf 0 gerundet)
const m29Amt = (eur) => round2((eur * advMoney27(s, 1e6)) / 1e6);
const m29Used = (k) => !!s.used?.['m29_' + k];
const m29Use = (k) => ((s.used ||= {})['m29_' + k] = true);
const m29Rep = (d, why) => {
  if (typeof advLive28 === 'function' && advLive28(s)) advRep27(s, d, why);
};
const m29Name = (g) => person(s, 'npc', g, 35).name;
const m29Old = () => eraYear(s) < 1919;

// --- Szenen-Rahmen ---
function m29Start(scene) {
  MOMENT29.cur = { round: 1, rounds: 3, lines: [], ...scene };
  scene.setup?.(MOMENT29.cur);
  m29Show();
}
function m29Show() {
  const c = MOMENT29.cur;
  if (!c) return;
  const meter29 = c.meter
    ? '<div class="m29-meter' +
      (c.meter.bad ? ' bad' : '') +
      '"><span>' +
      esc(c.meter.label) +
      '</span><i><b style="width:' +
      clamp(Math.round(c.meter.v)) +
      '%"></b></i><span>' +
      clamp(Math.round(c.meter.v)) +
      '</span></div>'
    : '';
  const body = c.done
    ? '<div class="m29-result ' +
      (c.tone || '') +
      '"><span>' +
      c.resultIcon +
      '</span><p>' +
      esc(c.result) +
      '</p></div>' +
      '<div class="button-row">' +
      btn('Weiter', 'm29Close()', 'primary') +
      '</div>'
    : '<p class="m29-prompt">' +
      esc(c.prompt) +
      '</p><div class="event-choices">' +
      c.opts
        .map(
          (o, i) =>
            '<button class="option m29-opt" onclick="m29Pick(' +
            i +
            ')"' +
            disabled(!!o.off) +
            '><b>' +
            esc(o.label) +
            '</b>' +
            (o.desc ? '<small>' + esc(o.desc) + '</small>' : '') +
            '</button>',
        )
        .join('') +
      '</div>';
  modal(
    c.icon + ' ' + c.title,
    '<div class="event-kicker"><span class="pill green">Spielmoment</span><span class="small">' +
      (c.done ? 'Ergebnis' : 'Runde ' + c.round + ' von ' + c.rounds) +
      '</span></div>' +
      (c.sub ? '<p class="muted small">' + esc(c.sub) + '</p>' : '') +
      meter29 +
      (c.lines.length
        ? '<ul class="m29-lines">' +
          c.lines
            .slice(-4)
            .map((x) => '<li class="' + (x.tone || '') + '">' + esc(x.text) + '</li>')
            .join('') +
          '</ul>'
        : '') +
      body,
    { locked: true },
  );
}
function m29Pick(i) {
  const c = MOMENT29.cur;
  if (!c || c.done || !c.opts?.[i] || c.opts[i].off) return;
  c.pick(c, i);
  if (!c.done && c.round > c.rounds) c.end(c);
  if (c.done && !c.booked) {
    c.booked = true;
    c.book?.(c);
    addLog(s, c.icon + ' ' + c.title + ': ' + c.result, c.logType || 'Aktivitäten', c.tone || null);
  }
  m29Show();
}
function m29Close() {
  MOMENT29.cur = null;
  forceClose();
  finish();
}
const m29Line = (c, text, tone) => c.lines.push({ text, tone });
const m29Done = (c, icon, result, tone) => Object.assign(c, { done: true, resultIcon: icon, result, tone });

// --- 1. Turnier ---
const TOURNEY29 = {
  tjost: {
    title: 'Ritterturnier',
    icon: '🏇',
    who: (n) => 'Ritter ' + n,
    opts: [
      ['Auf den Schild zielen', 'Sicher und solide'],
      ['Auf den Helm zielen', 'Riskant – ein Treffer entscheidet'],
      ['Ausweichen und kontern', 'Den Anlauf des Gegners nutzen'],
    ],
    hints: [
      'hält den Schild hoch vor die Brust und reitet verhalten an',
      'legt die Lanze früh ein und gibt dem Pferd die Sporen',
      'reißt am Zügel, sein Pferd tänzelt unruhig',
    ],
    win: [
      'Deine Lanze trifft und splittert – der Gegner wankt im Sattel.',
      'Ein sauberer Treffer am Helm! Der Gegner stürzt in den Sand.',
      'Du weichst aus, er stößt ins Leere – dein Konter sitzt.',
    ],
    lose: 'Die gegnerische Lanze trifft dich hart, du verlierst den Gang.',
  },
  fecht: {
    title: 'Fechtturnier',
    icon: '🤺',
    who: (n) => n,
    opts: [
      ['Parieren und nachsetzen', 'Sicher und solide'],
      ['Ausfall nach vorn', 'Riskant – schnell entschieden'],
      ['Zurückweichen und kontern', 'Den Angriff ins Leere laufen lassen'],
    ],
    hints: [
      'steht tief in der Auslage und wartet ab',
      'drängt sofort nach vorn und sucht den Angriff',
      'schlägt wild und ohne Deckung',
    ],
    win: [
      'Parade, Riposte – Treffer! Der Kampfrichter hebt die Hand für dich.',
      'Dein Ausfall kommt blitzschnell und sitzt.',
      'Er läuft in deinen Konter – Treffer für dich.',
    ],
    lose: 'Die gegnerische Klinge ist schneller – Treffer gegen dich.',
  },
};
// Welche Antwort schlägt welche Haltung: vorsichtig → riskant, angriffslustig → Konter, ungestüm → solide
const TOURNEY_BEST29 = [1, 2, 0];
const tourneyKind29 = () => (eraYear(s) < 1600 ? 'tjost' : 'fecht');
function tourneyLock29() {
  if (!s?.alive) return 'Nicht möglich';
  if (s.age < 16 || s.age > 55) return 'Von 16 bis 55 Jahren';
  if (s.health < 40) return 'Zu wenig Gesundheit';
  if (m29Used('turnier')) return 'Dieses Jahr schon angetreten';
  if (s.cash < m29Amt(250)) return 'Startgeld: ' + fmt(m29Amt(250));
  return '';
}
function tourneyRound29(c) {
  const t = TOURNEY29[c.kind],
    stance = Math.floor(Math.random() * 3),
    // Die Haltung ist nicht immer richtig zu lesen
    shown = Math.random() < 0.75 ? stance : Math.floor(Math.random() * 3);
  c.stance = stance;
  c.prompt = c.foes[c.round - 1] + ' ' + t.hints[shown] + '. Was tust du?';
}
function tourney29() {
  if (tourneyLock29()) return;
  const kind = tourneyKind29(),
    t = TOURNEY29[kind];
  m29Use('turnier');
  advPay28(s, m29Amt(250), 'Startgeld ' + t.title);
  m29Start({
    k: 'turnier',
    kind,
    title: t.title,
    icon: t.icon,
    logType: 'Aktivitäten',
    sub: 'Drei Gegner. Lies ihre Haltung – sie verrät meist, was kommt.',
    wins: 0,
    foes: [m29Name('m'), m29Name('m'), m29Name('m')].map(t.who),
    setup(c) {
      c.opts = t.opts.map(([label, desc]) => ({ label, desc }));
      c.meter = { label: 'Siege', v: 0 };
      tourneyRound29(c);
    },
    pick(c, i) {
      const best = TOURNEY_BEST29[c.stance],
        base = i === best ? 0.78 : i === 0 ? 0.5 : 0.3,
        p = clamp(base + (s.health - 70) / 300 + ((s.skills?.sport || 10) - 20) / 200, 0.05, 0.95);
      if (Math.random() < p) {
        c.wins++;
        m29Line(c, t.win[i], 'good');
      } else {
        m29Line(c, t.lose, 'bad');
        if (Math.random() < 0.3) {
          const hurt = rand(3, 8);
          s.health = clamp(s.health - hurt);
          m29Line(c, 'Du bist verletzt (−' + hurt + ' Gesundheit).', 'bad');
        }
      }
      c.meter.v = Math.round((c.wins / 3) * 100);
      c.round++;
      if (c.round <= c.rounds) tourneyRound29(c);
    },
    end(c) {
      if (c.wins === 3)
        m29Done(c, '🏆', 'Turniersieg! Drei Gegner besiegt – Preisgeld ' + fmt(m29Amt(6000)) + '.', 'good');
      else if (c.wins === 2)
        m29Done(c, '🥈', 'Zwei von drei Gängen gewonnen – Preisgeld ' + fmt(m29Amt(1500)) + '.', 'good');
      else
        m29Done(c, '🩹', c.wins + ' von 3 Gängen gewonnen. Diesmal reicht es nicht für einen Preis.', 'bad');
    },
    book(c) {
      if (s.skills) s.skills.sport = clamp((s.skills.sport || 0) + 2);
      if (c.wins >= 2) advGet28(s, m29Amt(c.wins === 3 ? 6000 : 1500), 'Preisgeld ' + c.title);
      changeStat('happy', c.wins === 3 ? 12 : c.wins === 2 ? 6 : -4);
      if (c.wins === 3 && Number.isFinite(s.fame)) s.fame = clamp(s.fame + 4);
      if (c.wins >= 2) m29Rep(c.wins === 3 ? 6 : 3, c.title);
    },
  });
}

// --- 2. Heiratsverhandlung ---
function weddingTalkLock29() {
  const p = typeof currentPartner === 'function' ? currentPartner() : null;
  if (!p || !adultsTogether() || !s.engaged || s.married) return 'Erst nach einer Verlobung';
  if (s.negotiated29 === p.id) return 'Bereits verhandelt';
  return '';
}
const dowryName29 = () => (eraYear(s) < 1900 ? 'Mitgift' : 'Hochzeitszuschuss');
function weddingStanding29() {
  const wealth = Math.max(0, netWorth(s)) / Math.max(0.01, m29Amt(1000)),
    title =
      s.royal ||
      (typeof isHist26 === 'function' && isHist26(s) && ['ruler', 'heir', 'child'].includes(s.hist26?.role));
  return clamp(
    Math.round(25 + (s.edu || 0) * 0.3 + Math.min(30, Math.log10(1 + wealth) * 12) + (title ? 15 : 0)),
  );
}
function weddingTalk29() {
  if (weddingTalkLock29()) return;
  const p = currentPartner(),
    fam = 'Familie ' + String(p.name).split(' ').slice(-1)[0],
    what = dowryName29(),
    standing = weddingStanding29();
  m29Start({
    k: 'heirat',
    title: 'Heiratsverhandlung',
    icon: '🤝',
    logType: 'Familie',
    sub:
      fam +
      ' verhandelt über ' +
      (what === 'Mitgift' ? 'die Mitgift' : 'einen Zuschuss zur Hochzeit') +
      '. Je höher dein Ansehen, desto eher lassen sie mit sich reden.',
    pid: p.id,
    fam,
    what,
    standing,
    offer: m29Amt(5000 + standing * 250),
    patience: 100,
    setup(c) {
      c.meter = { label: 'Geduld der Familie', v: c.patience };
      c.prompt = fam + ' bietet ' + fmt(c.offer) + ' als ' + what + '.';
      c.opts = this.options(c);
    },
    options(c) {
      return [
        { label: 'Annehmen', desc: fmt(c.offer) },
        { label: 'Etwas mehr verlangen', desc: '+15 % · ' + fmt(round2(c.offer * 1.15)) },
        { label: 'Deutlich mehr verlangen', desc: '+35 % · ' + fmt(round2(c.offer * 1.35)) },
        { label: 'Als Geste verzichten', desc: 'Kein Geld, aber viel Zuneigung' },
      ];
    },
    pick(c, i) {
      if (i === 0) return this.close(c, c.offer);
      if (i === 3) return this.close(c, 0);
      const up = i === 1 ? 1.15 : 1.35,
        chance = i === 1 ? 0.35 + c.standing / 250 : 0.12 + c.standing / 400;
      if (Math.random() < chance) {
        c.offer = round2(c.offer * up);
        c.patience -= rand(5, 12);
        m29Line(c, c.fam + ' willigt ein: ' + fmt(c.offer) + '.', 'good');
      } else {
        c.patience -= i === 1 ? rand(20, 35) : rand(35, 55);
        m29Line(c, c.fam + ' lehnt ab und runzelt die Stirn.', 'bad');
      }
      c.meter.v = Math.max(0, c.patience);
      if (c.patience <= 0) {
        const pp = s.family.find((x) => x.id === c.pid);
        if (pp) pp.relation = clamp(pp.relation - 12);
        m29Done(
          c,
          '🚪',
          c.fam +
            ' bricht die Verhandlung gekränkt ab. Die Hochzeit bleibt möglich, aber ohne ' +
            c.what +
            '.',
          'bad',
        );
        return;
      }
      c.round++;
      c.prompt =
        c.round > c.rounds
          ? ''
          : c.round === c.rounds
            ? 'Letzte Runde: ' + c.fam + ' bleibt bei ' + fmt(c.offer) + '.'
            : c.fam + ' bietet jetzt ' + fmt(c.offer) + '.';
      c.opts = this.options(c);
    },
    // Nach drei Runden gilt das letzte Angebot
    end(c) {
      this.close(c, c.offer);
    },
    close(c, amount) {
      c.amount = amount;
      if (amount > 0)
        m29Done(c, '💍', 'Einigung: ' + c.fam + ' gibt ' + fmt(amount) + ' als ' + c.what + '.', 'good');
      else m29Done(c, '❤️', 'Du verzichtest auf die ' + c.what + ' – ' + c.fam + ' ist gerührt.', 'good');
    },
    book(c) {
      s.negotiated29 = c.pid;
      const pp = s.family.find((x) => x.id === c.pid);
      if (c.amount > 0) {
        advGet28(s, c.amount, c.what);
        if (pp) pp.relation = clamp(pp.relation + 3);
        if (c.amount > m29Amt(5000 + c.standing * 250)) m29Rep(2, 'Geschickt verhandelt');
      } else if (c.amount === 0) {
        if (pp) pp.relation = clamp(pp.relation + 12);
        changeStat('happy', 5);
      }
    },
  });
}

// --- 3. Mündliche Prüfung / Disputation ---
const EXAMINER29 = [
  { k: 'streng', hint: 'mustert dich über die Brille hinweg und notiert jedes Zögern', best: 0 },
  { k: 'zerstreut', hint: 'sucht in seinen Papieren und verliert immer wieder den Faden', best: 1 },
  { k: 'wohlwollend', hint: 'lächelt dir aufmunternd zu und lehnt sich zurück', best: 2 },
];
const EXAM_STYLES29 = [
  ['Sachlich und knapp', 'Genau auf den Punkt'],
  ['Ausführlich mit Beispielen', 'Gründlich und anschaulich'],
  ['Eine mutige eigene These', 'Zeigen, dass du selbst denkst'],
  ['Ehrlich zugeben, was du nicht weißt', 'Sicher, aber ohne Glanz'],
];
const EXAM_FOLLOW29 = [
  'Der Prüfer hakt nach: Wie begründest du das?',
  'Jetzt eine Frage zu einem Randgebiet, das du kaum gelernt hast.',
];
function examLock29() {
  if (s?.study?.kind !== 'university' || typeof academicState !== 'function' || !academicState(s))
    return 'Nur während eines Studiums';
  if (m29Used('pruefung')) return 'Dieses Jahr schon abgelegt';
  return '';
}
const examTitle29 = () => (eraYear(s) < 1800 ? 'Disputation vor der Fakultät' : 'Mündliche Prüfung');
function exam29() {
  if (examLock29()) return;
  m29Use('pruefung');
  const ex = EXAMINER29[Math.floor(Math.random() * 3)],
    shown = Math.random() < 0.8 ? ex : EXAMINER29[Math.floor(Math.random() * 3)],
    info = studyInfo(s),
    qs = academicTrack(info).questions || [],
    q = qs.length ? qs[Math.floor(Math.random() * qs.length)] : null;
  m29Start({
    k: 'pruefung',
    title: examTitle29(),
    icon: '🎓',
    logType: 'Bildung',
    sub: 'Der Prüfer ' + shown.hint + '.',
    points: 0,
    ex,
    q,
    setup(c) {
      c.meter = { label: 'Eindruck', v: 50 };
      if (q) {
        c.prompt = q[0];
        c.opts = q[1].map((label) => ({ label }));
      } else this.follow(c);
    },
    follow(c) {
      c.prompt = EXAM_FOLLOW29[c.round - 2] || EXAM_FOLLOW29[0];
      c.opts = EXAM_STYLES29.map(([label, desc]) => ({ label, desc }));
      c.styleRound = true;
    },
    pick(c, i) {
      let pts = 0;
      if (!c.styleRound) {
        pts = i === q[2] ? 1 : 0;
        m29Line(
          c,
          pts ? 'Richtig – der Prüfer nickt.' : 'Falsch – der Prüfer schüttelt den Kopf.',
          pts ? 'good' : 'bad',
        );
      } else if (i === 3) {
        pts = 0.5;
        m29Line(c, 'Ehrlich, aber blass. Der Prüfer notiert etwas.');
      } else {
        const p = i === c.ex.best ? 0.55 + (s.edu || 0) / 250 : 0.2 + (s.edu || 0) / 400;
        pts = Math.random() < p ? 1 : 0;
        m29Line(
          c,
          pts
            ? 'Das kommt gut an.'
            : i === c.ex.best
              ? 'Der richtige Ton, aber dir fehlen die Worte.'
              : 'Das passt nicht zu diesem Prüfer.',
          pts ? 'good' : 'bad',
        );
      }
      c.points += pts;
      c.meter.v = clamp(50 + (c.points - (c.round - c.points)) * 17);
      c.round++;
      if (c.round <= c.rounds) this.follow(c);
    },
    end(c) {
      const p = c.points,
        [grade, delta] =
          p >= 2.75
            ? ['1,0', 15]
            : p >= 2
              ? ['1,7', 10]
              : p >= 1.5
                ? ['2,3', 5]
                : p >= 1
                  ? ['3,0', 0]
                  : ['4,7', -8];
      c.grade = grade;
      c.delta = delta;
      m29Done(
        c,
        delta > 0 ? '🎓' : delta < 0 ? '📉' : '📝',
        (delta < 0 ? 'Nicht bestanden' : 'Bestanden') +
          ' mit der Note ' +
          grade +
          ' (Studienleistung ' +
          (delta >= 0 ? '+' : '−') +
          Math.abs(delta) +
          ').',
        delta > 0 ? 'good' : delta < 0 ? 'bad' : null,
      );
    },
    book(c) {
      const a = academicState(s);
      a.performance = clamp(a.performance + c.delta);
      if (c.delta >= 10) changeStat('happy', 5);
      if (c.delta >= 10) m29Rep(2, 'Glänzende Prüfung');
    },
  });
}

// --- 4. Verhör ---
const ACCUSE29 = {
  old: [
    'Geld aus der Kasse des Amtes genommen zu haben',
    'schlecht über die Obrigkeit geredet zu haben',
    'gestohlenes Gut verkauft zu haben',
  ],
  new: [
    'Steuern hinterzogen zu haben',
    'gestohlene Ware weiterverkauft zu haben',
    'einen Unfall verursacht und dich entfernt zu haben',
  ],
};
function summons29(l) {
  const old = eraYear(l) < 1919,
    rival =
      typeof advLive28 === 'function' && advLive28(l)
        ? l.adv27.story?.cast?.find((c) => c.k === 'rival' && c.alive && !c.fallen)
        : null;
  return {
    kind: 'moment29',
    icon: '⚖️',
    title: old ? 'Vorladung bei Hof' : 'Vorladung zur Polizei',
    text:
      (rival ? rival.name + ' hat dich angezeigt: ' : 'Jemand hat dich angezeigt: ') +
      'Man wirft dir vor, ' +
      pick(old ? ACCUSE29.old : ACCUSE29.new) +
      '. Du bist unschuldig – doch das musst du ' +
      (old ? 'dem Amtmann' : 'der Kommissarin') +
      ' erst einmal klarmachen.',
    rival: rival?.id || null,
    opts: [
      { label: 'Hingehen und dich verteidigen', desc: 'Drei Fragen, ein Urteil' },
      {
        label: old ? 'Einen Fürsprecher mitnehmen' : 'Mit Anwalt erscheinen',
        desc:
          'Kostet ' + fmt(round2((1500 * advMoney27(l, 1e6)) / 1e6)) + ' · weniger Verdacht von Anfang an',
        cost: 1500,
      },
      { label: 'Nicht erscheinen', desc: 'Das gilt als Schuldeingeständnis' },
    ],
  };
}
const yearAdvanceM29 = yearAdvance;
yearAdvance = function (l, ...args) {
  const r = yearAdvanceM29(l, ...args);
  if (l?.alive && l.age >= 18 && l.age - (l.summons29Age ?? -99) >= 10 && args[0]?.events !== false) {
    const rivalOn =
      typeof advLive28 === 'function' &&
      advLive28(l) &&
      l.adv27.story?.cast?.some((c) => c.k === 'rival' && c.alive && !c.fallen);
    if (Math.random() < (rivalOn ? 0.035 : 0.02)) {
      l.summons29Age = l.age;
      const e = summons29(l);
      if (l.event) (l.eventQueue ||= []).push(e);
      else l.event = e;
    }
  }
  return r;
};
const applyEventM29 = applyEvent;
applyEvent = function (l, i) {
  const e = l?.event;
  if (e?.kind !== 'moment29') return applyEventM29(l, i);
  const o = e.opts?.[i];
  if (!o) return;
  if (o.cost) {
    const c = round2((o.cost * advMoney27(l, 1e6)) / 1e6);
    if (l.cash < c) return;
    advPay28(l, c, o.label);
  }
  if (i === 2) {
    const fine = round2((4000 * advMoney27(l, 1e6)) / 1e6);
    advPay28(l, fine, 'Strafe');
    l.happy = clamp(l.happy - 8);
    if (typeof advLive28 === 'function' && advLive28(l)) advRep27(l, -5, 'Nicht erschienen');
    addLog(
      l,
      '⚖️ ' + e.title + ': Du bist nicht erschienen und wirst zu ' + fmt(fine) + ' Strafe verurteilt.',
      'Recht',
      'bad',
    );
  } else l.pendingTrial29 = { lawyer: i === 1, rival: e.rival };
  l.event = l.eventQueue?.shift() || null;
};
const eventModalM29 = eventModal;
eventModal = function () {
  const e = s?.event;
  if (e?.kind !== 'moment29') return eventModalM29();
  modal(
    e.icon + ' ' + e.title,
    '<div class="event-kicker"><span class="pill green">Spielmoment</span><span class="small">' +
      eraYear(s) +
      ' · ' +
      s.age +
      ' Jahre</span></div><p class="event-story">' +
      esc(e.text) +
      '</p><div class="event-choices">' +
      e.opts
        .map((o, i) => {
          const ok = !o.cost || s.cash >= m29Amt(o.cost);
          return (
            '<button class="option m29-opt" onclick="resolveEvent(' +
            i +
            ')"' +
            disabled(!ok) +
            '><b>' +
            esc(o.label) +
            '</b><small>' +
            esc(ok ? o.desc : 'Nicht genug Geld') +
            '</small></button>'
          );
        })
        .join('') +
      '</div>',
    { locked: true },
  );
};
// Nach der Entscheidung beginnt das Verhör, sobald keine weitere Meldung wartet
const resolveEventM29 = resolveEvent;
resolveEvent = function (i) {
  const r = resolveEventM29(i);
  if (s?.pendingTrial29 && !s.event) trial29();
  return r;
};
const TRIAL_Q29 = [
  {
    q: 'Wo warst du an jenem Abend?',
    a: [
      [
        'Bei Freunden – sie können es bezeugen',
        (c) => (c.witness ? -20 : 15),
        (c) => (c.witness ? 'Deine Zeugen bestätigen es.' : 'Niemand bestätigt deine Geschichte.'),
      ],
      ['Zu Hause, allein', () => 5, () => 'Glaubhaft, aber ohne Beweis.'],
      ['Darauf muss ich nicht antworten', (c) => (c.old ? 15 : 8), () => 'Das macht dich verdächtig.'],
    ],
  },
  {
    q: 'Man hat dich in der Nähe gesehen. Was sagst du dazu?',
    a: [
      [
        'Ruhig erklären, warum du dort warst',
        () => rand(-15, -5),
        () => 'Deine Erklärung klingt vernünftig.',
      ],
      [
        'Empört alles abstreiten',
        () => rand(-15, 15),
        (c, d) => (d < 0 ? 'Deine Empörung wirkt echt.' : 'Zu laut – das wirkt gespielt.'),
      ],
      [
        'Den Zeugen als Lügner hinstellen',
        (c) => (c.proof >= 50 ? -25 : 15),
        (c) =>
          c.proof >= 50
            ? 'Deine Beweise gegen den Ankläger überzeugen.'
            : 'Ohne Beweise wirkt das wie ein Ablenkungsmanöver.',
      ],
    ],
  },
  {
    q: 'Hast du noch etwas zu sagen, bevor entschieden wird?',
    a: [
      ['Um Nachsicht bitten', () => -5, () => 'Das stimmt mild.'],
      [
        'Auf deinen guten Ruf verweisen',
        (c) => -Math.min(20, Math.round(c.name / 5)),
        (c) => (c.name >= 50 ? 'Dein Ruf spricht für dich.' : 'Viel Ruf hast du nicht.'),
      ],
      ['Schweigen', () => 0, () => 'Du schweigst.'],
    ],
  },
];
function trial29() {
  const t = s.pendingTrial29;
  s.pendingTrial29 = null;
  if (!t || !s.alive) return;
  const old = m29Old(),
    rival = t.rival ? s.adv27?.story?.cast?.find((c) => c.id === t.rival) : null;
  m29Start({
    k: 'verhoer',
    title: old ? 'Verhör bei Hof' : 'Verhör bei der Polizei',
    icon: '⚖️',
    logType: 'Recht',
    sub:
      (old ? 'Der Amtmann' : 'Die Kommissarin') +
      ' stellt drei Fragen.' +
      (t.lawyer ? ' Dein Beistand ist an deiner Seite.' : ''),
    old,
    rival,
    witness: s.family.some(
      (p) => p.alive && (p.id === s.partner || ['friend', 'bestfriend'].includes(p.role)),
    ),
    proof: rival?.proof || 0,
    name: s.adv27 && !s.adv27.end ? s.adv27.rep || 0 : Math.round(((s.happy || 0) + (s.edu || 0)) / 2),
    suspicion: t.lawyer ? 35 : 50,
    setup(c) {
      c.meter = { label: 'Verdacht', v: c.suspicion, bad: true };
      this.ask(c);
    },
    ask(c) {
      const q = TRIAL_Q29[c.round - 1];
      c.prompt = q.q;
      c.opts = q.a.map(([label]) => ({ label }));
    },
    pick(c, i) {
      const [, eff, say] = TRIAL_Q29[c.round - 1].a[i],
        d = eff(c);
      c.suspicion = clamp(c.suspicion + d + rand(-3, 3));
      m29Line(c, say(c, d), d < 0 ? 'good' : d > 0 ? 'bad' : null);
      c.meter.v = c.suspicion;
      c.round++;
      if (c.round <= c.rounds) this.ask(c);
    },
    end(c) {
      if (c.suspicion <= 35) {
        c.verdict = 'frei';
        m29Done(c, '🕊️', 'Freispruch! Die Anschuldigung ist vom Tisch.', 'good');
      } else if (c.suspicion <= 65) {
        c.verdict = 'buße';
        m29Done(c, '💰', 'Zweifel bleiben: ' + fmt(m29Amt(2500)) + ' Geldbuße.', 'bad');
      } else {
        c.verdict = 'hart';
        m29Done(
          c,
          '⛓️',
          c.old
            ? 'Schuldig gesprochen: Wochen im Kerker und ' + fmt(m29Amt(6000)) + ' Strafe.'
            : 'Verurteilt: Bewährungsstrafe und ' + fmt(m29Amt(8000)) + ' Geldstrafe.',
          'bad',
        );
      }
    },
    book(c) {
      if (c.verdict === 'frei') {
        changeStat('happy', 5);
        m29Rep(3, 'Freispruch');
        if (c.rival) c.rival.proof = clamp((c.rival.proof || 0) + 15);
      } else if (c.verdict === 'buße') {
        advPay28(s, m29Amt(2500), 'Geldbuße');
        changeStat('happy', -6);
        m29Rep(-3, 'Geldbuße');
      } else {
        advPay28(s, m29Amt(c.old ? 6000 : 8000), 'Strafe');
        changeStat('happy', -15);
        if (c.old) s.health = clamp(s.health - 12);
        m29Rep(-8, 'Verurteilt');
      }
    },
  });
}

// --- Einstieg: Aktivitäten, Hochzeitsplanung, Campus ---
function momentsGroup29() {
  if (!s?.alive) return '';
  const t = TOURNEY29[tourneyKind29()],
    tl = tourneyLock29(),
    wl = weddingTalkLock29(),
    el = examLock29();
  return simpleGroup('🎭 Spielmomente', [
    simpleItem(t.icon, t.title, tl || 'Drei Gänge · Startgeld ' + fmt(m29Amt(250)), 'tourney29()', !!tl),
    s.engaged && !s.married
      ? simpleItem(
          '🤝',
          'Heiratsverhandlung',
          wl || dowryName29() + ' mit der Familie aushandeln',
          'weddingTalk29()',
          !!wl,
        )
      : '',
    s.study?.kind === 'university'
      ? simpleItem('🎓', examTitle29(), el || 'Einmal pro Studienjahr', 'exam29()', !!el)
      : '',
  ]);
}
const simpleActivitiesM29 = simpleActivities;
simpleActivities = function (...args) {
  const html = simpleActivitiesM29(...args),
    g = momentsGroup29(),
    i = html.indexOf('<section class="simple-group">');
  return i < 0 ? html + g : html.slice(0, i) + g + html.slice(i);
};
const activityViewM29 = activityView;
activityView = function (...args) {
  return activityViewM29(...args) + (!tab || tab === 'overview' ? momentsGroup29() : '');
};
// In der Hochzeitsplanung: vorher verhandeln
const weddingModalM29 = weddingModal;
weddingModal = function (...args) {
  const r = weddingModalM29(...args),
    box = typeof $ === 'function' ? $('#dialogs') : null;
  if (box && !weddingTalkLock29() && box.innerHTML.includes('<div class="list">'))
    box.innerHTML = box.innerHTML.replace(
      '<div class="list">',
      '<div class="m29-hint">' +
        btn('🤝 Erst ' + dowryName29() + ' verhandeln', 'weddingTalk29()', 'secondary') +
        '</div><div class="list">',
    );
  return r;
};
