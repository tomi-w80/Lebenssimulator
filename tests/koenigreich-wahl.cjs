// Version 34.5: Königreich beim Start wählen (Thronerbe, Monarch, Herzog in Deutschland)
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const fresh = () => {
  const D = device(),
    run = D.run;
  D.run = (c) => run('{' + c + '\n}');
  return D;
};
const form = (D, mode, land, extra = '') =>
  D.run(
    `s=null;render();$('#country').value='DE';updateCities();$('#lifeMode').value='${mode}';${extra}royalSetupMode();` +
      (land ? `$('#imperialLand').value='${land}';imperialSetupLocation16();` : ''),
  );
const field = (D) =>
  D.run(
    "({hidden: $('#imperialLandField').hidden, label: $('#imperialLandLabel').textContent, hint: $('#imperialLandHint').textContent, city: $('#city').value, cities: $('#city').innerHTML})",
  );

// --- Feld erscheint nur für Thronerbe, Monarch und Herzog in Deutschland ---
{
  const D = fresh();
  form(D, 'normal');
  assert.equal(field(D).hidden, true, 'normales Leben: kein Königreich');
  // (Die Kennzeichnung der Felder prüft der Browser-Test; das Testgerät hat kein echtes DOM.)

  form(D, 'heir', 'BY');
  let f = field(D);
  assert.equal(f.hidden, false, 'Thronerbe: Feld sichtbar');
  assert.equal(f.label, 'Königreich deiner Familie');
  assert.match(f.cities, /München[\s\S]*Passau/);
  assert.doesNotMatch(f.cities, /Magdeburg|Berlin/, 'nur Orte in Bayern');
  assert.equal(f.city, 'München');
  assert.match(f.hint, /Prinz von Bayern/);

  D.run("selectGender('w',{parentElement:{querySelectorAll:()=>[]}})");
  assert.match(field(D).hint, /Prinzessin von Bayern/, 'Hinweis folgt dem Geschlecht');
  D.run("selectGender('m',{parentElement:{querySelectorAll:()=>[]}})");

  form(D, 'monarch', 'SN');
  f = field(D);
  assert.equal(f.label, 'Dein Königreich');
  assert.match(f.hint, /König von Sachsen/);
  assert.match(f.cities, /Dresden/);

  form(D, 'duke', 'NI');
  f = field(D);
  assert.equal(f.label, 'Dein Herzogtum liegt in');
  assert.match(f.hint, /Herzog von Niedersachsen/);

  // Anderes Land: kein Feld, die normalen Orte des Landes
  D.run("$('#country').value='AT';updateCities()");
  f = field(D);
  assert.equal(f.hidden, true, 'Österreich: kein Feld');
  assert.match(f.cities, /Wien/);

  // Zurück zum normalen Leben: wieder alle deutschen Orte
  form(D, 'heir', 'BY');
  D.run("$('#lifeMode').value='normal';royalSetupMode()");
  f = field(D);
  assert.equal(f.hidden, true);
  assert.match(f.cities, /Berlin[\s\S]*München/, 'alle Orte wieder da');

  // Kaiserwahl-Modus mit schon gewähltem Land: direkt nach dem Umschalten nur dessen Orte
  D.run(
    "$('#lifeMode').value='heir';royalSetupMode();$('#imperialLand').value='HH';$('#lifeMode').value='imperial';royalSetupMode()",
  );
  assert.doesNotMatch(field(D).cities, /München|Berlin/, 'nur Hamburg nach dem Umschalten');
  // Kaiserwahl-Modus: eigener Hinweis, nur Orte des Landes
  form(D, 'imperial', 'HE');
  f = field(D);
  assert.equal(f.hidden, false);
  assert.match(f.hint, /200 Mio/);
  assert.match(f.cities, /Wiesbaden/);
  assert.doesNotMatch(f.cities, /München/);
}

// --- Erstes Öffnen übernimmt das Land des bisherigen Geburtsorts ---
{
  const D = fresh();
  D.run(
    "s=null;render();$('#country').value='DE';updateCities();$('#city').value='Wernigerode';$('#lifeMode').value='heir';royalSetupMode()",
  );
  assert.equal(D.run("$('#imperialLand').value"), 'ST');
  assert.equal(D.run("$('#city').value"), 'Wernigerode', 'Ort bleibt erhalten');
}

// --- Beim Start wird das Land fest vermerkt ---
{
  const D = fresh();
  D.run(
    "s=newLife({name:'Sophie Wettin',country:'DE',city:'Leipzig',cash:0,age:0,gender:'w',royalMode:'heir',royalLand:'SN'});ensureLife(s)",
  );
  assert.equal(D.run('s.royal.region16'), 'SN');
  assert.equal(D.run('royalTitle(s)'), 'Prinzessin von Sachsen');
  assert.ok(
    D.run("s.log.some(x=>x.text.includes('Dein Titel: Prinzessin von Sachsen.'))"),
    'Lebenslauf nennt das Land',
  );
  assert.ok(
    D.run("s.family.filter(p=>['mother','father'].includes(p.role)).every(p=>p.region16==='SN')"),
    'Eltern im selben Land',
  );

  // Eigener Geburtsort („Thale“) – das Land kommt aus der Auswahl, nicht aus dem Ort
  D.run(
    "s=newLife({name:'Karl Anhalt',country:'DE',city:'Thale',cash:0,age:20,gender:'m',royalMode:'monarch',royalLand:'ST'});ensureLife(s);save()",
  );
  assert.equal(D.run('s.royal.region16'), 'ST');
  assert.equal(D.run('royalTitle(s)'), 'König von Sachsen-Anhalt');
  assert.ok(
    D.run("s.log.some(x=>x.text.includes('Dein Titel: König von Sachsen-Anhalt.'))"),
    'Lebenslauf nennt das gewählte Land',
  );
  // Nach einem Neustart bleibt das Land
  const D2 = device(D.storage);
  assert.equal(D2.run('royalTitle(s)'), 'König von Sachsen-Anhalt');

  // Über das Startformular (Feld „Dein Königreich“)
  D.run(
    "s=null;render();$('#name').value='Ludwig Wittelsbach';$('#country').value='DE';updateCities();$('#lifeMode').value='heir';royalSetupMode();$('#imperialLand').value='BY';imperialSetupLocation16();$('#cityCustom').value='Starnberg';cityCustom29();$('#age').value='0';$('#cash').value='0'",
  );
  D.run("$('#start-form').onsubmit({preventDefault(){}})");
  assert.equal(D.run('s.name'), 'Ludwig Wittelsbach');
  assert.equal(D.run('s.city'), 'Starnberg');
  assert.equal(D.run('s.royal.region16'), 'BY', 'Formular übergibt das Königreich');
  assert.equal(D.run('royalLand34'), null, 'Auswahl danach zurückgesetzt');

  // Ohne Auswahl wie bisher: Land aus dem Geburtsort
  D.run(
    "s=newLife({name:'Anna X',country:'DE',city:'Erfurt',cash:0,age:5,gender:'w',royalMode:'heir'});ensureLife(s)",
  );
  assert.equal(D.run('s.royal.region16'), 'TH');
  // Andere Länder und normale Leben bleiben unberührt
  D.run(
    "s=newLife({name:'Franz X',country:'AT',city:'Wien',cash:0,age:5,gender:'m',royalMode:'heir',royalLand:'BY'});ensureLife(s)",
  );
  assert.ok(!D.run('s.royal.region16'), 'Österreich ohne deutsches Königreich');
  D.run(
    "s=newLife({name:'Max X',country:'DE',city:'Berlin',cash:0,age:5,gender:'m',royalLand:'BY'});ensureLife(s)",
  );
  assert.ok(!D.run('s.royal'), 'normales Leben bleibt bürgerlich');
}

console.log('PASS: Version 34.5 – Königreich beim Start wählen.');
