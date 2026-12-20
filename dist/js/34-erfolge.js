/* Erfolge: Meilensteine, die über alle Leben auf diesem Gerät gesammelt werden.
 *
 * - Jeder Erfolg prüft nur den Spielstand (lesend); er verändert das Spiel nicht.
 * - Freigeschaltete Erfolge stehen pro Leben in `s.achievements` und geräteweit in
 *   localStorage unter ACHIEVEMENT_KEY (bleibt bei „Neues Leben“ und Spielstandwechsel erhalten).
 * - Geprüft wird nach jedem `render()`; neue Erfolge erscheinen als eigene Einblendung.
 * - Geldgrenzen werden mit `salary()` in die Landeswährung umgerechnet.
 */
const ACHIEVEMENT_KEY = 'lebensmanager-erfolge-v1';

const ACHIEVEMENT_GROUPS = ['Leben', 'Bildung & Beruf', 'Geld', 'Familie', 'Ruhm & Macht'];

const achAlive = (l, role) => l.family.filter((p) => p.alive && p.role === role).length;
const achAll = (l, role) => l.family.filter((p) => p.role === role).length;
const achWealth = (l, eur) => netWorth(l) >= salary(l, eur);

// [id, Gruppe, Symbol, Titel, Beschreibung, Bedingung]
const ACHIEVEMENTS = [
  ['adult', 'Leben', '🎂', 'Volljährig', 'Werde 18 Jahre alt.', (l) => l.age >= 18],
  ['eighty', 'Leben', '🧓', 'Ein langes Leben', 'Werde 80 Jahre alt.', (l) => l.age >= 80],
  ['hundred', 'Leben', '💯', 'Hundert Kerzen', 'Werde 100 Jahre alt.', (l) => l.age >= 100],
  [
    'fit',
    'Leben',
    '💪',
    'Kerngesund',
    'Habe mit 60 Jahren oder älter mindestens 90 % Gesundheit.',
    (l) => l.alive && l.age >= 60 && l.health >= 90,
  ],
  ['pet', 'Leben', '🐾', 'Tierfreund', 'Hab ein Haustier.', (l) => (l.pets || []).some((p) => p.alive)],
  ['home', 'Leben', '🏠', 'Eigene vier Wände', 'Wohne in deiner eigenen Immobilie.', (l) => !!l.homeAsset],
  [
    'degree',
    'Bildung & Beruf',
    '🎓',
    'Akademisch',
    'Schließe ein Studium ab.',
    (l) => (l.degrees || []).length >= 1,
  ],
  [
    'degrees2',
    'Bildung & Beruf',
    '📚',
    'Wissensdurst',
    'Schließe zwei Studiengänge ab.',
    (l) => (l.degrees || []).length >= 2,
  ],
  ['job', 'Bildung & Beruf', '💼', 'Der erste Job', 'Tritt eine Festanstellung an.', (l) => !!l.job],
  [
    'promoted',
    'Bildung & Beruf',
    '📈',
    'Karriereleiter',
    'Werde befördert.',
    (l) => (l.job?.level || 0) >= 1,
  ],
  [
    'top',
    'Bildung & Beruf',
    '🏢',
    'Chefetage',
    'Erreiche die höchste Stufe deines Berufs.',
    (l) => (l.job?.level || 0) >= 2,
  ],
  ['founder', 'Bildung & Beruf', '🚀', 'Gründergeist', 'Gründe ein eigenes Unternehmen.', (l) => !!l.company],
  [
    'holding',
    'Bildung & Beruf',
    '🏦',
    'Konzern',
    'Besitze drei Firmen in deiner Holding.',
    (l) => (l.holding23?.companies || []).length >= 3,
  ],
  ['retired', 'Bildung & Beruf', '🌅', 'Ruhestand', 'Geh in Rente.', (l) => !!l.retired],
  ['saver', 'Geld', '🐷', 'Sparfuchs', 'Besitze ein Vermögen von 100.000 €.', (l) => achWealth(l, 1e5)],
  ['million', 'Geld', '💰', 'Millionär', 'Besitze ein Vermögen von 1 Million €.', (l) => achWealth(l, 1e6)],
  [
    'tenmillion',
    'Geld',
    '💎',
    'Multimillionär',
    'Besitze ein Vermögen von 10 Millionen €.',
    (l) => achWealth(l, 1e7),
  ],
  [
    'billion',
    'Geld',
    '🛥️',
    'Milliardär',
    'Besitze ein Vermögen von 1 Milliarde €.',
    (l) => achWealth(l, 1e9),
  ],
  ['love', 'Familie', '💕', 'Verliebt', 'Geh eine feste Beziehung ein.', (l) => achAlive(l, 'partner') >= 1],
  ['married', 'Familie', '💍', 'Ja, ich will', 'Heirate.', (l) => !!l.married],
  ['parent', 'Familie', '👶', 'Familienglück', 'Bekomme ein Kind.', (l) => achAll(l, 'child') >= 1],
  ['bigfamily', 'Familie', '👨‍👩‍👧‍👦', 'Großfamilie', 'Bekomme vier Kinder.', (l) => achAll(l, 'child') >= 4],
  [
    'grandparent',
    'Familie',
    '👵',
    'Großeltern',
    'Erlebe dein erstes Enkelkind.',
    (l) => achAll(l, 'grandchild') >= 1,
  ],
  [
    'dynasty',
    'Familie',
    '🌳',
    'Dynastie',
    'Spiele die dritte Generation deiner Familie.',
    (l) => (l.generation || 1) >= 3,
  ],
  [
    'dynasty5',
    'Familie',
    '🏛️',
    'Ahnenreihe',
    'Spiele die fünfte Generation deiner Familie.',
    (l) => (l.generation || 1) >= 5,
  ],
  ['famous', 'Ruhm & Macht', '⭐', 'Berühmt', 'Erreiche 80 % Bekanntheit.', (l) => (l.fame || 0) >= 80],
  [
    'mandate',
    'Ruhm & Macht',
    '🗳️',
    'Volksvertreter',
    'Zieh als Abgeordnete/r ins Parlament ein.',
    (l) => (l.politics?.rank ?? -1) >= 2,
  ],
  [
    'headofgov',
    'Ruhm & Macht',
    '🏛',
    'An der Spitze',
    'Führe die Regierung deines Landes.',
    (l) => (l.politics?.rank ?? -1) >= 5,
  ],
  ['noble', 'Ruhm & Macht', '🎖️', 'Adelsstand', 'Trage einen Adelstitel.', (l) => !!l.royal],
  [
    'crown',
    'Ruhm & Macht',
    '👑',
    'Gekrönt',
    'Regiere als König oder Königin.',
    (l) => !!l.royal && l.royal.rank === 0,
  ],
  [
    'emperor',
    'Ruhm & Macht',
    '🦅',
    'Kaiserkrone',
    'Werde zum Kaiser oder zur Kaiserin gewählt.',
    (l) => !!l.royal?.imperial?.emperor?.player,
  ],
].map(([id, group, icon, title, desc, test]) => ({ id, group, icon, title, desc, test }));

const ACHIEVEMENT_BY_ID = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));

function readAchievements() {
  try {
    const data = JSON.parse(localStorage.getItem(ACHIEVEMENT_KEY));
    if (data && typeof data.unlocked === 'object' && !Array.isArray(data.unlocked)) return data;
  } catch (e) {}
  return { unlocked: {} };
}
function writeAchievements(data) {
  try {
    localStorage.setItem(ACHIEVEMENT_KEY, JSON.stringify(data));
  } catch (e) {}
}

const ensureAchievementsBase = ensureLife;
ensureLife = function (l) {
  ensureAchievementsBase(l);
  if (!Array.isArray(l.achievements)) l.achievements = [];
  l.achievements = l.achievements.filter((id) => typeof id === 'string');
};

/** Prüft alle Erfolge für das Leben `l` und gibt die neu freigeschalteten zurück. */
function checkAchievements(l) {
  if (!l || !Array.isArray(l.family)) return [];
  const fresh = [];
  for (const a of ACHIEVEMENTS) {
    if (l.achievements.includes(a.id)) continue;
    let ok = false;
    try {
      ok = !!a.test(l);
    } catch (e) {}
    if (ok) {
      l.achievements.push(a.id);
      fresh.push(a);
    }
  }
  if (!fresh.length) return fresh;
  const data = readAchievements();
  let firstTime = false;
  for (const a of fresh) {
    if (data.unlocked[a.id]) continue;
    data.unlocked[a.id] = { name: l.name, age: l.age, date: new Date().toISOString().slice(0, 10) };
    firstTime = true;
  }
  if (firstTime) writeAchievements(data);
  return fresh;
}

// --- Einblendung für neue Erfolge ---
let achievementQueue = [];
let achievementTimer = null;
function announceAchievements(list) {
  if (!list.length) return;
  if (list.length > 3) {
    achievementQueue.push({
      icon: '🏆',
      title: list.length + ' Erfolge freigeschaltet',
      desc: list.map((a) => a.title).join(' · '),
    });
  } else achievementQueue.push(...list);
  if (!achievementTimer) showNextAchievement();
}
function showNextAchievement() {
  const el = $('#achievementToast');
  const a = achievementQueue.shift();
  if (!el || !a) {
    achievementTimer = null;
    if (el) el.classList.remove('show');
    return;
  }
  el.innerHTML =
    '<span class="achievement-icon" aria-hidden="true">' +
    a.icon +
    '</span><span><small>Erfolg freigeschaltet</small><b>' +
    esc(a.title) +
    '</b><span>' +
    esc(a.desc) +
    '</span></span>';
  el.className = 'achievement-toast show';
  achievementTimer = setTimeout(() => {
    el.classList.remove('show');
    achievementTimer = setTimeout(showNextAchievement, 350);
  }, 4200);
}

const renderAchievementsBase = render;
render = function () {
  renderAchievementsBase();
  if (!s) return;
  const fresh = checkAchievements(s);
  if (fresh.length) {
    save();
    updateRegion('gameHeader', headerPanel());
    announceAchievements(fresh);
  }
};

// --- Übersicht ---
function achievementButton() {
  const total = ACHIEVEMENTS.length,
    got = ACHIEVEMENTS.filter((a) => readAchievements().unlocked[a.id]).length;
  return (
    '<button class="ghost achievement-trigger" onclick="achievementsModal()" aria-label="Erfolge: ' +
    got +
    ' von ' +
    total +
    '" title="Erfolge">🏆<span>' +
    got +
    '</span></button>'
  );
}
function achievementsModal() {
  const unlocked = readAchievements().unlocked,
    mine = new Set(s?.achievements || []),
    got = ACHIEVEMENTS.filter((a) => unlocked[a.id]).length,
    pct = Math.round((got / ACHIEVEMENTS.length) * 100);
  const groups = ACHIEVEMENT_GROUPS.map((g) => {
    const items = ACHIEVEMENTS.filter((a) => a.group === g)
      .map((a) => {
        const u = unlocked[a.id];
        return (
          '<li class="achievement' +
          (u ? ' done' : '') +
          '"><span class="achievement-icon" aria-hidden="true">' +
          (u ? a.icon : '🔒') +
          '</span><span><b>' +
          esc(a.title) +
          (mine.has(a.id) ? ' <em class="pill green">dieses Leben</em>' : '') +
          '</b><span class="small">' +
          esc(a.desc) +
          '</span>' +
          (u
            ? '<span class="small achievement-by">' +
              esc(u.name) +
              ' mit ' +
              u.age +
              ' Jahren' +
              (u.date ? ' · ' + u.date.split('-').reverse().join('.') : '') +
              '</span>'
            : '') +
          '</span></li>'
        );
      })
      .join('');
    return '<h3 class="achievement-group">' + esc(g) + '</h3><ul class="achievement-list">' + items + '</ul>';
  }).join('');
  modal(
    'Erfolge',
    '<p>' +
      got +
      ' von ' +
      ACHIEVEMENTS.length +
      ' Erfolgen freigeschaltet. Erfolge zählen für alle Leben auf diesem Gerät.</p><div class="progress"><i style="width:' +
      pct +
      '%"></i></div>' +
      groups +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()', 'primary') +
      '</div>',
  );
}

const deathAchievementsBase = deathView;
deathView = function () {
  const html = deathAchievementsBase();
  const list = (s?.achievements || []).map((id) => ACHIEVEMENT_BY_ID[id]).filter(Boolean);
  if (!list.length) return html;
  return (
    html +
    '<section class="card achievement-summary"><div class="section-title"><h2>Erfolge in diesem Leben</h2><span class="pill green">' +
    list.length +
    '</span></div><p>' +
    list.map((a) => '<span class="pill">' + a.icon + ' ' + esc(a.title) + '</span>').join(' ') +
    '</p>' +
    btn('Alle Erfolge ansehen', 'achievementsModal()', 'secondary') +
    '</section>'
  );
};
