/* Version 32, Etappe 3 – Porträts nach Stand und Epoche (historischer Modus).
 *  - Stand: Bauernfamilien tragen bis ins 19. Jahrhundert Leinenhemd mit Weste bzw. Mieder und Brusttuch
 *    statt der Mode des Adels; Bürger behalten die Mode der Zeit; Adelige Männer tragen in Renaissance,
 *    Barock und Biedermeier eine goldene Gnadenkette.
 *  - Barockperücke (Allongeperücke) für adelige Männer 1650–1790, ab etwa 1715 gepudert.
 *  - Bärte nach Epoche für Männer, die das Spiel erzeugt: Vollbart im Mittelalter und der Renaissance,
 *    glatt rasiert im Barock, Schnurrbart in der Kaiserzeit. Selbst eingestellte Bärte bleiben.
 * Vereinfachte, spielerische Darstellung. Baut auf portraitExtrasV27 (js/48-optik.js) auf. */

let portraitEstateV32 = null;

// Stand des Spielers im historischen Modus: low (Bauern), mid (Bürger), high (Adel und Herrscher)
function estateClass32(l = typeof s !== 'undefined' ? s : null) {
  if (!l || typeof isHist26 !== 'function' || !isHist26(l) || !l.hist26) return null;
  const e = l.hist26.estate;
  return e === 'peasant' ? 'low' : e === 'burgher' ? 'mid' : 'high';
}
const PEASANT_DRESS32 = new Set(['mittelalter', 'renaissance', 'barock', 'biedermeier']);
function wigYear32() {
  const y = typeof dressYear27 === 'function' ? dressYear27() : null;
  return y != null && y >= 1650 && y < 1790 ? y : null;
}

// --- Bärte nach Epoche (nur vom Spiel erzeugte Männer) ---
const ERA_BEARDS32 = {
  mittelalter: ['full', 'longbeard', 'circle', 'full'],
  renaissance: ['full', 'circle', 'goatee', 'full'],
  barock: ['none', 'none', 'none', 'mustache'],
  biedermeier: ['none', 'none', 'full', 'mustache'],
  kaiserzeit: ['mustache', 'mustache', 'full', 'circle'],
  nachkrieg: ['none', 'none', 'none', 'mustache'],
};
const npcAppearanceV32e = npcAppearance;
npcAppearance = function (p) {
  const a = npcAppearanceV32e(p);
  if (!a || !p || p.appearance || p.gender !== 'm' || !(p.age >= 20) || typeof dressStyle27 !== 'function')
    return a;
  const dress = dressStyle27(dressYear27());
  const list = dress && ERA_BEARDS32[dress];
  if (!list) return a;
  let h = 11;
  for (const ch of String(p.id)) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
  return { ...a, beard: list[h % list.length] };
};

// --- Stand im Cache-Schlüssel und beim Zeichnen ---
const portraitKeyV32e = portraitKeyV27;
portraitKeyV27 = function () {
  const wy = portraitEstateV32 === 'high' ? wigYear32() : null;
  return (
    portraitKeyV32e() +
    (portraitEstateV32 ? '|e' + portraitEstateV32 : '') +
    (wy != null ? (wy >= 1715 ? '|wp' : '|wb') : wigOnV32 ? (wigPowdered32() ? '|wop' : '|wob') : '')
  );
};
const portraitV32e = portrait;
let wigOnV32 = false;
portrait = function (raw, age = 18, rank = null) {
  const prev = portraitEstateV32,
    prevWig = wigOnV32;
  try {
    portraitEstateV32 = Number.isInteger(rank) && rank >= 0 && rank <= 4 ? 'high' : estateClass32();
    wigOnV32 = raw?.wig === 'on';
    return portraitV32e(raw, age, rank);
  } finally {
    portraitEstateV32 = prev;
    wigOnV32 = prevWig;
  }
};

const portraitExtrasV32e = portraitExtrasV27;
portraitExtrasV27 = function (c, a, age, rank) {
  const dress = portraitDressV27,
    est = portraitEstateV32,
    woman =
      portraitSexV27 === 'w' || (!portraitSexV27 && /long|bob|wavy|braids|ponytail/.test(a.styles || '')),
    grown = age >= 6;
  const peasant = est === 'low' && grown && PEASANT_DRESS32.has(dress);
  if (peasant) {
    // Falten und Alter aus dem Grundbild, Kleidung des Adels weglassen
    const prevDress = portraitDressV27;
    portraitDressV27 = null;
    try {
      portraitExtrasV32e(c, a, age, rank);
    } finally {
      portraitDressV27 = prevDress;
    }
    peasantDress32(c, a, woman);
    if (a.wig === 'on' && !woman && age >= 16) wig32(c, a, wigDrawYear32(), Number.isInteger(rank));
    return;
  }
  portraitExtrasV32e(c, a, age, rank);
  // Perücke: „Nach Epoche“ (Adel 1650–1790), „Perücke“ immer, „Keine Perücke“ nie
  const wig = a.wig || 'auto';
  if (!woman && age >= 16 && wig !== 'none') {
    if (wig === 'on') wig32(c, a, wigDrawYear32(), Number.isInteger(rank));
    else if (dress && est === 'high' && wigYear32() != null) wig32(c, a, wigYear32(), Number.isInteger(rank));
  }
  if (!dress || !grown || est !== 'high' || woman) return;
  const ruler = rank === 0 || rank === 1;
  if (!ruler && ['renaissance', 'barock', 'biedermeier'].includes(dress)) chain32(c);
};

function shape32(c, fill, draw, stroke, w = 1) {
  c.beginPath();
  draw(c);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = w;
    c.lineCap = 'round';
    c.stroke();
  }
}
const oval32 = (c, x, y, rx, ry, fill, stroke, w) =>
  shape32(c, fill, (q) => q.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2), stroke, w);

// Leinenhemd mit Weste (Männer) bzw. Mieder mit Brusttuch (Frauen)
function peasantDress32(c, a, woman) {
  c.save();
  const linen = '#e3d7bf',
    seam = '#b9a989',
    cloth = woman ? shadeV11(a.clothes || '#7a3b2e', -0.25) : '#6b4e33',
    clothDark = shadeV11(cloth, -0.35);
  shape32(
    c,
    linen,
    (q) => {
      q.moveTo(15, 220);
      q.bezierCurveTo(21, 190, 43, 182, 89, 177);
      q.lineTo(131, 177);
      q.bezierCurveTo(177, 181, 199, 191, 205, 220);
      q.closePath();
    },
    seam,
    1,
  );
  if (woman) {
    // Mieder mit Schnürung
    shape32(c, cloth, (q) => {
      q.moveTo(76, 220);
      q.lineTo(84, 196);
      q.quadraticCurveTo(110, 204, 136, 196);
      q.lineTo(144, 220);
      q.closePath();
    });
    for (let y = 202; y < 220; y += 5)
      shape32(
        c,
        null,
        (q) => {
          q.moveTo(103, y);
          q.lineTo(117, y + 4);
          q.moveTo(117, y);
          q.lineTo(103, y + 4);
        },
        '#efe6d2',
        1,
      );
    // Brusttuch über den Schultern
    shape32(
      c,
      '#f2ecdf',
      (q) => {
        q.moveTo(40, 204);
        q.quadraticCurveTo(70, 182, 92, 178);
        q.quadraticCurveTo(110, 200, 128, 178);
        q.quadraticCurveTo(150, 182, 180, 204);
        q.quadraticCurveTo(150, 200, 128, 198);
        q.lineTo(110, 210);
        q.lineTo(92, 198);
        q.quadraticCurveTo(70, 200, 40, 204);
        q.closePath();
      },
      seam,
      0.8,
    );
  } else {
    // Offener Hemdkragen mit Schnürung, Weste darüber
    shape32(c, '#cdbfa3', (q) => {
      q.moveTo(100, 177);
      q.lineTo(110, 200);
      q.lineTo(120, 177);
      q.closePath();
    });
    for (let y = 182; y < 198; y += 5)
      shape32(
        c,
        null,
        (q) => {
          q.moveTo(104 + (y - 177) * 0.25, y);
          q.lineTo(116 - (y - 177) * 0.25, y + 3);
        },
        '#8a6d4a',
        0.9,
      );
    for (const side of [-1, 1])
      shape32(
        c,
        cloth,
        (q) => {
          q.moveTo(110 + side * 18, 180);
          q.lineTo(110 + side * 10, 220);
          q.lineTo(110 + side * 58, 220);
          q.bezierCurveTo(110 + side * 52, 198, 110 + side * 40, 186, 110 + side * 26, 180);
          q.closePath();
        },
        clothDark,
        1,
      );
    for (const y of [204, 214]) oval32(c, 98, y, 1.6, 1.6, '#3b2a1a');
  }
  c.restore();
}

// Goldene Gnadenkette mit Anhänger
function chain32(c) {
  c.save();
  const gold = '#e3c169',
    goldDark = '#8a6a2a';
  for (let i = 0; i <= 16; i++) {
    const t = i / 16,
      x = 68 + t * 84,
      y = 184 + Math.sin(t * Math.PI) * 22;
    oval32(c, x, y, 2.4, 1.8, gold, goldDark, 0.6);
  }
  oval32(c, 110, 211, 6, 7, gold, goldDark, 1);
  oval32(c, 110, 211, 2.4, 2.8, '#b8233a');
  c.restore();
}

// Allongeperücke: lange Locken zu beiden Seiten, oben nur ohne Krone
function wig32(c, a, year, crowned) {
  c.save();
  const powdered = year >= 1715,
    base = powdered ? '#ece7dc' : shadeV11(a.hair || '#5a3b22', 0.05),
    shade = powdered ? '#c9c1b1' : shadeV11(a.hair || '#5a3b22', -0.3);
  for (const side of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const x = 110 + side * (47 + (i % 2) * 7 + Math.min(i, 4) * 1.5),
        y = 66 + i * 15;
      oval32(c, x, y, 11, 10, base, shade, 1);
      shape32(c, null, (q) => q.arc(x, y, 5, 0.3, 2.6), shade, 1);
    }
  if (!crowned)
    for (let i = 0; i < 7; i++) {
      const t = i / 6,
        x = 72 + t * 76,
        y = 46 - Math.sin(t * Math.PI) * 12;
      oval32(c, x, y, 12, 10, base, shade, 1);
    }
  c.restore();
}

// --- Version 32.3: Erben behalten ihr eigenes Aussehen ---
// Bisher bekam ein Erbe beim Weiterspielen das Aussehen vom Startbildschirm (das der ersten Spielfigur):
// So trug ein Sohn plötzlich die langen Haare seiner Mutter. Jetzt übernimmt er das Gesicht, das er als
// Kind in der Familie hatte – mit Frisur passend zum Geschlecht.
const LONG_LOOK32 = ['long', 'wavy', 'bob', 'bun', 'ponytail', 'braids'],
  SHORT_LOOK32 = ['short', 'buzz', 'bald', 'spiky', 'undercut'];
const lookMismatch32 = (a, gender) =>
  !!a &&
  (gender === 'w' ? SHORT_LOOK32.includes(a.styles) : gender === 'm' && LONG_LOOK32.includes(a.styles));
function heirLook32(p, gender) {
  const a = npcAppearance({ ...p, gender, appearance: p.appearance || null });
  if (!lookMismatch32(a, gender)) return validAppearance(a, gender);
  // Selbst eingestellte, aber unpassende Frisur bleibt; sonst passende Standardfrisur
  if (p.appearance) return validAppearance(a, gender);
  return validAppearance({ ...a, styles: gender === 'w' ? 'long' : 'swept' }, gender);
}
const continueChildV32e = continueChild;
continueChild = function (pid, ...args) {
  const child = s?.family?.find((x) => x.id === pid);
  const copy = child ? JSON.parse(JSON.stringify(child)) : null;
  const r = continueChildV32e(pid, ...args);
  if (copy && s && s.name === copy.name && !copy.appearance) {
    s.appearance = heirLook32(copy, s.gender);
    s.look32 = 1;
  }
  return r;
};
// Einmalige Reparatur bestehender Spielstände: Erben mit vererbter, unpassender Frisur
const ensureLifeV32e = ensureLife;
ensureLife = function (l, ...args) {
  const r = ensureLifeV32e(l, ...args);
  if (l && !l.look32) {
    l.look32 = 1;
    if ((l.generation || 1) > 1 && lookMismatch32(l.appearance, l.gender)) {
      l.appearance = validAppearance(
        { ...l.appearance, styles: l.gender === 'w' ? 'long' : 'swept', beard: l.appearance.beard },
        l.gender,
      );
    }
  }
  return r;
};

// --- Version 32.4: Perücke wählbar ---
// Die Barockperücke kam bisher automatisch und ließ sich nicht abwählen. Im Aussehen-Editor (Haare) gibt es
// jetzt „Nach Epoche“, „Keine Perücke“ und „Perücke“.
APPEARANCE.wig = [
  ['auto', 'Nach Epoche'],
  ['none', 'Keine Perücke'],
  ['on', 'Perücke'],
];
function wigDrawYear32() {
  const y = typeof dressYear27 === 'function' ? dressYear27() : null;
  return y ?? 1720;
}
function wigPowdered32() {
  return wigDrawYear32() >= 1715;
}
function lookGender32() {
  if (typeof lookMode !== 'undefined' && lookMode === 'setup') return setupGender;
  const p =
    typeof lookContactId !== 'undefined' && lookContactId
      ? s?.family?.find((x) => x.id === lookContactId)
      : null;
  return p ? p.gender : s?.gender;
}
const lookShapeFieldV32w = lookShapeField;
lookShapeField = function (key, title) {
  const html = lookShapeFieldV32w(key, title);
  if (key !== 'styles' || lookGender32() !== 'm' || lookAge < 16) return html;
  if (!appearanceDraft.wig) appearanceDraft.wig = 'auto';
  return (
    html +
    lookShapeFieldV32w('wig', 'Perücke') +
    '<p class="small">„Nach Epoche“: Adelige Männer tragen von 1650 bis 1790 eine Allongeperücke, ab etwa 1715 gepudert.</p>'
  );
};
const randomLookV32w = randomLook;
randomLook = function () {
  const keep = appearanceDraft?.wig;
  randomLookV32w();
  if (appearanceDraft) {
    appearanceDraft.wig = keep || 'auto';
    renderLookEditor();
  }
};
