/* V11: contextual, non-repeating decisions with persistent consequences. */
const ensureEventsV11Base = ensureLife;
ensureLife = function (l) {
  ensureEventsV11Base(l);
  if (l) {
    l.eventSeen ??= {};
    l.eventCount ??= 0;
  }
};
const oldStageEventsV11 = stageEvents;
function eventV11(key, category, title, text, opts) {
  return { key, category, title, text, opts: opts.map((o) => ({ ...o, desc: o.desc || o.label + '.' })) };
}
function stageEventsV11(l) {
  const age = l.age,
    items = [],
    add = (...args) => items.push(eventV11(...args)),
    cost = (n) => price(l, n),
    partner = currentPartner(l),
    children = l.family.filter((p) => p.alive && p.role === 'child'),
    pets = l.pets.filter((p) => p.alive),
    hasHouse = l.assets.some((a) => a.kind === 'house'),
    hasCar = l.assets.some((a) => a.kind === 'car');
  if (age < 6) {
    add('firstdrawing', 'Kindheit', 'Dein erstes Kunstwerk', 'Du findest bunte Stifte und Papier.', [
      { label: 'Ein Familienbild malen', edu: 3, rel: 4, happy: 4 },
      { label: 'Farben ausprobieren', edu: 5 },
      { label: 'Mit Bausteinen weiterspielen', happy: 4 },
    ]);
    add('playmate', 'Kindheit', 'Ein neues Spielkind', 'Auf dem Spielplatz ist jemand in deinem Alter.', [
      { label: 'Zusammen spielen', friend: true, happy: 6, skill: 'social', gain: 4 },
      { label: 'Bei deiner Familie bleiben', rel: 3, happy: 4 },
    ]);
    add(
      'picturebook',
      'Kindheit',
      'Ein besonderer Vorlesenachmittag',
      'Jemand zeigt dir ein neues Bilderbuch.',
      [
        { label: 'Fragen zu den Bildern stellen', edu: 5, rel: 2 },
        { label: 'Die Geschichte nacherzählen', edu: 3, skill: 'social', gain: 5 },
        { label: 'Ein Lied dazu singen', skill: 'singing', gain: 5, happy: 5 },
      ],
    );
    add('firstnature', 'Kindheit', 'Entdeckung im Garten', 'Du kannst einen Nachmittag draußen verbringen.', [
      { label: 'Pflanzen entdecken', edu: 3, health: 3 },
      { label: 'Verstecken spielen', happy: 5, health: 3 },
      { label: 'Mit der Familie picknicken', happy: 4, rel: 4 },
    ]);
  }
  if (age >= 6 && age < 18) {
    const subject = pick(subjectList(l)),
      cid = pick(l.school.classmates || []);
    add(
      'schoolcontest',
      'Schule',
      'Ein Schulwettbewerb',
      'Deine Schule veranstaltet einen Wissenswettbewerb.',
      [
        { label: 'Dich gründlich vorbereiten', sub: subject.id, delta: 8, schoolRep: 6, happy: 2 },
        { label: 'Mitmachen und Spaß haben', sub: subject.id, delta: 4, happy: 5 },
        { label: 'Zuschauen und andere anfeuern', schoolRep: 2, happy: 2 },
      ],
    );
    add('forgotproject', 'Schule', 'Projektfrist vergessen', 'Eine wichtige Aufgabe ist morgen fällig.', [
      { label: 'Einen Plan machen und Hilfe erbitten', sub: subject.id, delta: 4, happy: -1 },
      { label: 'Ehrlich um eine Verlängerung bitten', schoolRep: 1, sub: subject.id, delta: 1 },
      { label: 'Die Aufgabe unfertig abgeben', sub: subject.id, delta: -5, happy: -2 },
    ]);
    add('sportsday', 'Schule', 'Sportfest', 'Deine Klasse nimmt an einem Sportfest teil.', [
      { label: 'Beim Teamwettbewerb mitmachen', skill: 'sport', gain: 7, health: 4, schoolRep: 3 },
      { label: 'Die Organisation übernehmen', skill: 'social', gain: 6, schoolRep: 5 },
      { label: 'Anfeuern und entspannt zuschauen', happy: 4 },
    ]);
    add(
      'library',
      'Schule',
      'Neue Bücher in der Schulbibliothek',
      'Die Bibliothek hat neue Sachbücher und Geschichten bekommen.',
      [
        { label: 'Ein Sachbuch ausleihen', edu: 6, sub: subject.id, delta: 3 },
        { label: 'Einen Roman lesen', happy: 5, edu: 3 },
        { label: 'Die Bücher gemeinsam entdecken', skill: 'social', gain: 4, happy: 4 },
      ],
    );
    add(
      'schoolconflict',
      'Schule',
      'Streit in deiner Gruppe',
      'Zwei Mitschüler haben unterschiedliche Vorstellungen von eurer Gruppenarbeit.',
      [
        { label: 'Einen fairen Kompromiss suchen', schoolRep: 6, skill: 'social', gain: 6 },
        { label: 'Eine Lehrkraft um Hilfe bitten', schoolRep: 3, edu: 2 },
        { label: 'Dich aus dem Streit heraushalten', happy: 1, schoolRep: -2 },
      ],
    );
    if (cid)
      add(
        'schoolinvite',
        'Freundschaft',
        cid.name + ' lädt dich ein',
        'Ein Mitglied deiner Klasse organisiert einen gemeinsamen Nachmittag.',
        [
          { label: 'Mitgehen', mate: cid.id, relationship: 10, happy: 5 },
          { label: 'Ein anderes Treffen vorschlagen', mate: cid.id, relationship: 4 },
          { label: 'Freundlich absagen', happy: 2 },
        ],
      );
    if (age >= 13)
      add(
        'oddjob',
        'Jugend',
        'Auftrag in der Nachbarschaft',
        'Ein Nachbar sucht Hilfe beim Garten oder beim Einkaufen.',
        [
          { label: 'Helfen und Taschengeld verdienen', cash: cost(45), rep: 3, happy: 2 },
          { label: 'Freiwillig helfen', rep: 5, happy: 4 },
          { label: 'Heute lieber frei haben', happy: 3 },
        ],
      );
    if (age >= 16)
      add(
        'careerday',
        'Zukunft',
        'Berufsorientierungstag',
        'Du kannst verschiedene berufliche Richtungen kennenlernen.',
        [
          { label: 'Mit einer Lehrkraft über Studiengänge reden', edu: 6, schoolRep: 3 },
          { label: 'Praktische Berufe kennenlernen', skill: 'social', gain: 5, edu: 3 },
          { label: 'Einen Unternehmensworkshop besuchen', rep: 4, edu: 4 },
        ],
      );
  }
  if (age >= 10) {
    add(
      'neighbor',
      'Alltag',
      'Ein Nachbarschaftsprojekt',
      'Dein Viertel lädt zu einer gemeinsamen Aufräumaktion ein.',
      [
        { label: 'Mit anpacken', health: 3, rep: 5, happy: 3 },
        { label: 'Die Helfer unterstützen', skill: 'social', gain: 4, rep: 3 },
        { label: 'Andere Pläne verfolgen', happy: 2 },
      ],
    );
    add(
      'hobbysuccess',
      'Freizeit',
      'Ein kleiner Erfolg',
      'Jemand ermutigt dich, dein Hobby öffentlich vorzustellen.',
      [
        { label: 'Dich trauen und teilnehmen', skill: 'social', gain: 6, rep: 5, happy: 4 },
        { label: 'Mit einer vertrauten Person gemeinsam teilnehmen', rel: 4, happy: 5 },
        { label: 'Das Hobby privat genießen', happy: 3 },
      ],
    );
  }
  if (age >= 18) {
    add(
      'utilities',
      'Finanzen',
      'Unerwartete Haushaltsrechnung',
      'Eine zusätzliche Ausgabe fällt in diesem Jahr an.',
      [
        { label: 'Sofort bezahlen · ' + money(l, cost(240)), fee: cost(240), happy: -1 },
        {
          label: 'Eine günstigere Lösung aushandeln · ' + money(l, cost(120)),
          fee: cost(120),
          skill: 'social',
          gain: 3,
        },
        { label: 'Eine notwendige Ausgabe verschieben', happy: -3 },
      ],
    );
    add(
      'budgetbonus',
      'Finanzen',
      'Ein günstiges Angebot',
      'Du kannst einen alltäglichen Vertrag günstiger abschließen.',
      [
        { label: 'Angebote vergleichen und sparen', cash: cost(180), edu: 2 },
        { label: 'Den aktuellen Vertrag behalten', happy: 2 },
      ],
    );
    add(
      'community',
      'Alltag',
      'Ein Fest in deiner Stadt',
      'Ein Verein veranstaltet ein Fest und sucht Unterstützung.',
      [
        { label: 'Freiwillig organisieren', rep: 6, skill: 'social', gain: 5, happy: 3 },
        { label: 'Mit Angehörigen besuchen · ' + money(l, cost(45)), fee: cost(45), rel: 6, happy: 6 },
        { label: 'Zu Hause entspannen', health: 2, happy: 3 },
      ],
    );
    add('workshop', 'Freizeit', 'Kreativkurs', 'Du kannst ein neues Talent ausprobieren.', [
      {
        label: 'Musik-Workshop besuchen · ' + money(l, cost(60)),
        fee: cost(60),
        skill: 'singing',
        gain: 9,
        happy: 5,
      },
      {
        label: 'Theater-Workshop besuchen · ' + money(l, cost(60)),
        fee: cost(60),
        skill: 'acting',
        gain: 9,
        happy: 5,
      },
      { label: 'Kostenlos zu Hause üben', edu: 2, happy: 3 },
    ]);
    add('news', 'Alltag', 'Ein neues Thema interessiert dich', 'Du hörst von einer spannenden Entdeckung.', [
      { label: 'Sachlich recherchieren', edu: 5, rep: 2 },
      { label: 'Mit Freunden darüber sprechen', skill: 'social', gain: 4, happy: 4 },
      { label: 'Dich anderen Dingen widmen', happy: 2 },
    ]);
    if (l.job) {
      add(
        'recruiter',
        'Karriere',
        'Anfrage von einem Personalvermittler',
        'Ein anderer Arbeitgeber ist auf deine Leistung aufmerksam geworden.',
        [
          {
            label: 'Das Angebot als Anlass für ein Gehaltsgespräch nutzen',
            jobPerformance: 7,
            raisePct: 3,
            rep: 3,
          },
          { label: 'Beim aktuellen Arbeitgeber bleiben', jobPerformance: 5, happy: 3 },
          { label: 'Unverbindlich Erfahrungen austauschen', skill: 'social', gain: 5, edu: 2 },
        ],
      );
      add('deadline', 'Karriere', 'Enger Zeitplan', 'Ein wichtiges Projekt steht kurz vor der Abgabe.', [
        {
          label: 'Aufgaben priorisieren und das Team einbinden',
          jobPerformance: 9,
          skill: 'social',
          gain: 4,
          happy: -1,
        },
        { label: 'Frühzeitig um Unterstützung bitten', jobPerformance: 6, health: 2 },
        { label: 'Ohne Plan weitermachen', jobPerformance: -5, happy: -3 },
      ]);
      add(
        'mentor',
        'Karriere',
        'Eine neue Kollegin',
        'Eine Person aus deinem Team bittet um Unterstützung beim Einstieg.',
        [
          { label: 'Als Mentor helfen', jobPerformance: 8, rep: 5, skill: 'social', gain: 5 },
          { label: 'Nützliche Informationen weitergeben', jobPerformance: 4, rep: 3 },
          { label: 'Auf deine eigenen Aufgaben konzentrieren', jobPerformance: 2 },
        ],
      );
    }
    if (l.study) {
      add(
        'research',
        'Studium',
        'Ein Forschungsprojekt',
        'Eine Lehrperson sucht Unterstützung für ein kleines Projekt.',
        [
          { label: 'Regelmäßig mitarbeiten', studyPerformance: 10, edu: 5, rep: 4 },
          { label: 'Eine kompakte Recherche übernehmen', studyPerformance: 6, edu: 3 },
          { label: 'Dich auf Prüfungen konzentrieren', studyPerformance: 4, health: 2 },
        ],
      );
      add(
        'scholarship',
        'Studium',
        'Förderprogramm',
        'Du kannst dich für eine kleine fiktive Studienförderung bewerben.',
        [
          {
            label: 'Eine Bewerbung vorbereiten',
            cash: cost(l.edu >= 70 ? 800 : 200),
            studyPerformance: 4,
            rep: 2,
          },
          { label: 'Lieber für Prüfungen lernen', studyPerformance: 8, edu: 4 },
        ],
      );
      add(
        'studygroup',
        'Studium',
        'Lerngruppe vor den Prüfungen',
        'Andere Studierende treffen sich zur Vorbereitung.',
        [
          { label: 'Die Lerngruppe organisieren', studyPerformance: 8, skill: 'social', gain: 5 },
          { label: 'Teilnehmen', studyPerformance: 6, happy: 3 },
          { label: 'Alleine vorbereiten', studyPerformance: 4 },
        ],
      );
    }
    if (partner && partner.alive) {
      const name = partner.name;
      add(
        'partnerplan',
        'Beziehung',
        'Zukunftspläne mit ' + name,
        name + ' möchte über eure gemeinsamen Ziele sprechen.',
        [
          {
            label: 'Zuhören und gemeinsam planen',
            target: partner.id,
            relationDelta: 8,
            trustDelta: 7,
            happy: 4,
          },
          { label: 'Deine Wünsche ruhig erklären', target: partner.id, relationDelta: 5, trustDelta: 4 },
          { label: 'Ein Gespräch für später verabreden', target: partner.id, trustDelta: -2, happy: 1 },
        ],
      );
      add('partnerbirthday', 'Beziehung', 'Ein besonderer Tag', name + ' möchte Zeit mit dir verbringen.', [
        {
          label: 'Ein kostenloses Picknick organisieren',
          target: partner.id,
          relationDelta: 8,
          trustDelta: 3,
          happy: 5,
        },
        {
          label: 'Eine kleine Überraschung vorbereiten · ' + money(l, cost(age < 18 ? 8 : 40)),
          fee: cost(age < 18 ? 8 : 40),
          target: partner.id,
          relationDelta: 10,
          happy: 6,
        },
        { label: 'Persönlich gratulieren', target: partner.id, relationDelta: 4, happy: 2 },
      ]);
      if (l.married)
        add(
          'marriedbudget',
          'Ehe',
          'Gemeinsamer Haushaltsplan',
          'Ihr besprecht die zukünftigen Ausgaben und Sparziele.',
          [
            {
              label: 'Zusammen ein Budget erstellen',
              target: partner.id,
              relationDelta: 6,
              trustDelta: 8,
              edu: 2,
            },
            { label: 'Eine gemeinsame Aktivität planen', rel: 3, happy: 5 },
            { label: 'Das Gespräch vertagen', target: partner.id, trustDelta: -4 },
          ],
        );
    }
    if (children.length) {
      const p = pick(children);
      add(
        'childsupport',
        'Familie',
        p.name + ' braucht Unterstützung',
        p.name + ' erzählt von einer Herausforderung im Alltag.',
        [
          { label: 'Zuhören und gemeinsam nach Lösungen suchen', target: p.id, relationDelta: 9, happy: 4 },
          { label: 'Gemeinsam etwas Schönes unternehmen', target: p.id, relationDelta: 6, happy: 5 },
          { label: 'Ein späteres Gespräch vereinbaren', target: p.id, relationDelta: 2 },
        ],
      );
    }
    if (pets.length) {
      const p = pick(pets);
      add(
        'petevent',
        'Haustier',
        p.name + ' möchte Beschäftigung',
        'Dein Haustier wirkt neugierig und sucht Aufmerksamkeit.',
        [
          { label: 'Gemeinsam spielen und trainieren', pet: p.id, petDelta: 10, happy: 4 },
          { label: 'Einen ruhigen Nachmittag verbringen', pet: p.id, petDelta: 5, happy: 5 },
          {
            label: 'Ein neues Spielzeug kaufen · ' + money(l, cost(20)),
            fee: cost(20),
            pet: p.id,
            petDelta: 12,
          },
        ],
      );
    }
    if (hasHouse)
      add('housework', 'Besitz', 'Eine kleine Reparatur', 'An deinem Eigentum ist eine Reparatur nötig.', [
        {
          label: 'Eine Fachkraft beauftragen · ' + money(l, cost(350)),
          fee: cost(350),
          propertyDelta: cost(200),
          happy: 2,
        },
        {
          label: 'Kostenvoranschläge einholen · ' + money(l, cost(200)),
          fee: cost(200),
          propertyDelta: cost(100),
          edu: 2,
        },
        { label: 'Die nicht dringende Reparatur verschieben', propertyDelta: -cost(150), happy: -2 },
      ]);
    if (hasCar)
      add('carservice', 'Besitz', 'Fahrzeugwartung', 'Eine planmäßige Wartung steht an.', [
        { label: 'Wartung durchführen lassen · ' + money(l, cost(180)), fee: cost(180), happy: 2 },
        { label: 'Werkstattangebote vergleichen · ' + money(l, cost(120)), fee: cost(120), edu: 2 },
        { label: 'Die freiwillige Zusatzwartung auslassen', happy: -1 },
      ]);
    if (l.company && age >= 18) {
      const b = l.company;
      add(
        'bigorder',
        'Unternehmen',
        'Große Geschäftsanfrage',
        'Ein Geschäftspartner interessiert sich für ' +
          b.name +
          '. Das geplante Auftragsvolumen würde die Nachfrage erhöhen.',
        [
          { label: 'Ein solides Angebot ausarbeiten', companyDemand: 7, companyPerf: 4, rep: 3 },
          { label: 'Nur einen kleineren Auftrag annehmen', companyDemand: 3, companyMorale: 3 },
          { label: 'Beim bisherigen Plan bleiben', companyPerf: 1 },
        ],
      );
      add(
        'teamchange',
        'Unternehmen',
        'Gespräch mit der Belegschaft',
        'Dein Team wünscht sich eine bessere Arbeitsorganisation.',
        [
          { label: 'Vorschläge prüfen und Arbeitsabläufe verbessern', companyMorale: 9, companyPerf: 4 },
          {
            label: 'Ein Teamtreffen organisieren · ' + money(l, cost(400)),
            companyFee: cost(400),
            companyMorale: 13,
          },
          { label: 'Beim bestehenden Ablauf bleiben', companyMorale: -5 },
        ],
      );
      add(
        'productquality',
        'Unternehmen',
        'Kundenfeedback',
        'Ein Kunde berichtet von einem Problem bei einem deiner Produkte.',
        [
          { label: 'Qualität sorgfältig prüfen', companyFee: cost(600), companyQuality: 7, companyPerf: 4 },
          { label: 'Die Rückmeldung mit dem Lieferanten besprechen', companyQuality: 3, companyPerf: 2 },
          { label: 'Auf weitere Rückmeldungen warten', companyDemand: -4, companyQuality: -2 },
        ],
      );
      add('competition', 'Unternehmen', 'Neuer Wettbewerber', 'Ein Anbieter eröffnet in deiner Branche.', [
        {
          label: 'Service und Produktqualität verbessern',
          companyFee: cost(500),
          companyDemand: 5,
          companyQuality: 3,
        },
        { label: 'Das Angebot gezielt überprüfen', companyPerf: 5, edu: 2 },
        { label: 'Bisherige Strategie beibehalten', companyDemand: -5 },
      ]);
    }
    if (l.politics.rank >= 1)
      add(
        'council',
        'Politik',
        'Diskussion im Ausschuss',
        'Es gibt unterschiedliche Vorstellungen über ein fiktives kommunales Projekt.',
        [
          { label: 'Eine überprüfbare Kompromisslösung erarbeiten', politicalSupport: 6, rep: 4 },
          { label: 'Weitere Fachinformationen einholen', edu: 4, politicalSupport: 3 },
          { label: 'Vertagung beantragen', politicalSupport: -2 },
        ],
      );
    if (age >= 67) {
      add(
        'seniorclub',
        'Ruhestand',
        'Ein neues Angebot im Ruhestand',
        'Ein Begegnungszentrum organisiert regelmäßige Aktivitäten.',
        [
          { label: 'Einen Kurs besuchen', edu: 4, happy: 6, skill: 'social', gain: 4 },
          { label: 'Erfahrungen ehrenamtlich weitergeben', rel: 3, rep: 6, happy: 4 },
          { label: 'Die freie Zeit genießen', happy: 5, health: 2 },
        ],
      );
      add('memoir', 'Ruhestand', 'Familiengeschichte bewahren', 'Du findest alte Fotos und Erinnerungen.', [
        { label: 'Eine Sammlung für deine Familie erstellen', rel: 9, happy: 5 },
        { label: 'Einige Erinnerungen aufschreiben', edu: 3, happy: 5 },
        { label: 'Gemeinsam alte Geschichten erzählen', rel: 6, happy: 7 },
      ]);
    }
  }
  return items;
}
stageEvents = function (l) {
  const newItems = stageEventsV11(l),
    oldItems = oldStageEventsV11(l).map((x) => ({ ...x, key: 'classic:' + x.title, category: 'Alltag' }));
  let pool = [...newItems, ...oldItems];
  let fresh = pool.filter((x) => l.eventSeen[x.key] === undefined || l.age - l.eventSeen[x.key] >= 5);
  if (fresh.length < 2)
    fresh = pool
      .sort((a, b) => (l.eventSeen[a.key] ?? -100) - (l.eventSeen[b.key] ?? -100))
      .slice(0, Math.max(2, Math.ceil(pool.length / 2)));
  return fresh;
};
const oldApplyV11 = applyEvent;
function eventAffordableV11(l, o) {
  return !(o.fee && l.cash < o.fee) && !(o.companyFee && (!l.company || l.company.cash < o.companyFee));
}
applyEvent = function (l, i) {
  const e = l.event,
    o = e?.opts?.[i];
  if (!o || !eventAffordableV11(l, o)) return;
  const key = e.key;
  oldApplyV11(l, i);
  if (e.kind === 'notice') return;
  if (key) {
    l.eventSeen[key] = l.age;
    l.eventCount++;
  }
  if (o.fee) spend(l, o.fee, 'Ereignis · ' + e.title);
  if (o.target) {
    const p = l.family.find((v) => v.id === o.target && v.alive);
    if (p) {
      p.relation = clamp(p.relation + (o.relationDelta || 0));
      p.trust = clamp((p.trust ?? 70) + (o.trustDelta || 0));
    }
  }
  if (o.pet) {
    const p = l.pets.find((v) => v.id === o.pet && v.alive);
    if (p) {
      p.happy = clamp(p.happy + (o.petDelta || 0));
      p.training = clamp((p.training ?? 15) + Math.round((o.petDelta || 0) / 2));
    }
  }
  if (o.propertyDelta) {
    const a = l.assets.find((x) => x.kind === 'house');
    if (a) a.value = Math.max(0, a.value + o.propertyDelta);
  }
  if (o.raisePct && l.job) l.job.salary = Math.round(l.job.salary * (1 + o.raisePct / 100));
  if (l.company) {
    const b = l.company;
    if (o.companyFee) b.cash -= o.companyFee;
    b.demand = clamp(b.demand + (o.companyDemand || 0), 40, 95);
    b.morale = clamp(b.morale + (o.companyMorale || 0));
    b.performance = clamp(b.performance + (o.companyPerf || 0));
    if (o.companyQuality) b.products.forEach((p) => (p.customer = clamp(p.customer + o.companyQuality)));
  }
  if (l.history.length) {
    const h = l.history[l.history.length - 1];
    if (h.age === l.age) {
      h.cash = l.cash;
      h.wealth = netWorth(l);
    }
  }
};
const oldEventModalV11 = eventModal;
eventModal = function () {
  const e = s.event;
  if (!e || !e.key || e.kind === 'notice') {
    oldEventModalV11();
    return;
  }
  modal(
    e.title,
    '<div class="event-kicker"><span class="pill green">' +
      esc(e.category || 'Alltag') +
      '</span><span class="small">' +
      s.age +
      ' Jahre' +
      (s.eventQueue?.length ? ' · ' + s.eventQueue.length + ' weitere' : '') +
      '</span></div><p class="event-story">' +
      esc(e.text) +
      '</p><div class="event-choices">' +
      e.opts
        .map(
          (o, i) =>
            '<button class="option" onclick="resolveEvent(' +
            i +
            ')"' +
            disabled(!eventAffordableV11(s, o)) +
            '>' +
            esc(o.label) +
            (eventAffordableV11(s, o) ? '' : ' <small> · Nicht genug Guthaben</small>') +
            '</button>',
        )
        .join('') +
      '</div>',
    { locked: true },
  );
};
