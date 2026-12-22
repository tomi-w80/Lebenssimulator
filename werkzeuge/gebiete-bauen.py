#!/usr/bin/env python3
"""Baut dist/data/gebiete.json: echte historische Umrisse einzelner Herrschaften aus OpenHistoricalMap.

Daten: OpenHistoricalMap-Mitwirkende, CC0 1.0 (https://www.openhistoricalmap.org).
Für jede Herrschaft im Spiel (Id wie in js/41-reich-daten.js) werden die passenden OHM-Grenzrelationen
(boundary=administrative) mit start_date/end_date geladen, zu Flächen zusammengesetzt und vereinfacht.

Aufruf:  python3 werkzeuge/gebiete-bauen.py      (braucht pip install shapely und Zugriff auf
         overpass-api.openhistoricalmap.org)
"""
import json, os, re, sys, time, urllib.parse, urllib.request
from shapely.geometry import LineString, Polygon
from shapely.ops import polygonize, unary_union

API = 'https://overpass-api.openhistoricalmap.org/api/interpreter'
ZIEL = os.path.join(os.path.dirname(__file__), '..', 'dist', 'data', 'gebiete.json')

# Spiel-Id -> Namen der Grenzrelationen in OpenHistoricalMap
M = {
 'bohemia':['Ducatus Bohemiæ','Čechy','Země Koruny české'], 'austria':['Herzogtum Österreich','Österreich unter der Enns'],
 'saxony':['Kurfürstentum Sachsen','Kurfürstentum Sachsen(-Wittenberg)','Sachsen-Wittenberg','Herzogtum Sachsen'],
 'brandenburg':['Kurfürstentum Brandenburg','Brandenburg','Brandenburg-Preußen','Königreich Preußen'],
 'bavaria':['Herzogthum Baiern','Churfürstenthum Baiern','Herzogtum Bayern'], 'mainz':['Kurfürstentum Mainz'], 'koeln':['Kurfürstentum Köln'],
 'regensburg':['Fürstentum Regensburg'], 'hanover':['Herzogtum Braunschweig-Lüneburg','Hannover'], 'salzburg':['Erzstift Salzburg','Kurfürstentum Salzburg'],
 'baden':['Markgrafschaft Baden','Markgrafschaft Baden-Durlach'], 'hessenkassel':['Hessen-Kassel','Kurhessen'], 'hessendarmstadt':['Hessen-Darmstadt'],
 'schwaben':['Herzogtum Schwaben'], 'lothringen':['Duché de Lorraine','Lorraine et Barrois'], 'kaernten':['Herzogtum Kärnten','Kärnten'], 'steiermark':['Steiermark'], 'tirol':['Tirol'],
 'meissen':['Mark Misni'], 'thueringen':['Herzogtum Thüringen'],
 'schwarzburgrudolstadt':['Grafschaft Schwarzburg-Rudolstadt','Fürstentum Schwarzburg-Rudolstadt'], 'schwarzburgsondershausen':['Fürstentum Schwarzburg-Sondershausen','Grafschaft Schwarzburg'],
 'henneberg':['Grafschaft Henneberg-Schleusingen'], 'anhalt':['Fürstentum Anhalt-Dessau','Herzogtum Anhalt-Dessau'],
 'braunschweig':['Braunschweig-Wolfenbüttel'], 'mecklenburg':['Herzogtum Mecklenburg-Schwerin'], 'mecklenburgstrelitz':['Herzogtum Mecklenburg-Strelitz'],
 'pommern':['Herzogtum Pommern','Herzogtum Pommern-Stettin'], 'holstein':['Herzogtum Schleswig-Holstein-Gottorp'],
 'oldenburg':['Grafschaft Oldenburg','Herzogtum Oldenburg'], 'ostfriesland':['Grafschaft Ostfriesland','Fürstentum Ostfriesland'], 'lippe':['Lippe'],
 'schaumburglippe':['Schaumburg-Lippe'], 'waldeck':['Waldeck'], 'nassau':['Nassau-Weilburg'], 'ansbach':['Fürstentum Ansbach'], 'bayreuth':['Fürstentum Bayreuth'],
 'hanau':['Grafschaft Hanau','Hanau-Lichtenberg'], 'kleve':['Herzogtum Kleve'], 'berg':['Herzogtum Berg'], 'liechtenstein':['Liechtenstein'],
 'hohnstein':['Grafschaft Hohnstein'], 'magdeburg':['Erzstift Magdeburg','Herzogtum Magdeburg'], 'bremenstift':['Erzbistum Bremen'],
 'muenster':['Hochstift Münster'], 'paderborn':['Hochstift Paderborn','Fürstentum Paderborn'], 'osnabrueck':['Hochstift Osnabrück'], 'hildesheim':['Hochstift Hildesheim','Fürstentum Hildesheim'],
 'wuerzburg':['Hochstift Würzburg'], 'bamberg':['Hochstift Bamberg'], 'passau':['Hochstift Passau'], 'fulda':['Reichskloster Fulda','Hochstift Fulda'], 'kempten':['Fürststift Kempten'],
 'nuernberg':['Freie Reichsstadt Nürnberg'], 'augsburg':['Freie Reichsstadt Augsburg'], 'ulm':['Freie Reichsstadt Ulm'], 'regensburgstadt':['Freie Reichsstadt Regensburg'],
 'koelnstadt':['Freie Reichsstadt Cöln'], 'aachen':['Freie Reichsstadt Aachen'], 'dortmund':['Freie Reichsstadt Dortmund'], 'goslar':['Reichsstadt Goslar'],
 'nordhausen':['Freie Reichsstadt Nordhausen'], 'muehlhausen':['Freie Reichsstadt Mühlhausen'], 'luebeck':['Freie und Hansestadt Lübeck','Lubeke'],
 'schlesien':['Schlesien'], 'maehren':['Morava'], 'krain':['Herzogtum Krain'], 'goerz':['Görz und Gradisca'], 'luxemburg':['Herzogtum Luxemburg'],
 'sachsenlauenburg':['Herzogtum Sachsen-Lauenburg'], 'pfalzzweibruecken':['Herzogtum Pfalz-Zweibrücken'], 'hohenlohe':['Grafschaft Hohenlohe','Fürstentum Hohenlohe'],
 'bentheim':['Grafschaft Bentheim'], 'tecklenburg':['Grafschaft Tecklenburg'], 'mark':['Grafschaft Mark'], 'schaumburg':['Grafschaft Schaumburg','Grafschaft Schaumburg und Holstein-Pinneberg'],
 'erbach':['Grafschaft Erbach'], 'saarbruecken':['Grafschaft Nassau-Saarbrücken'], 'hohenzollernhech':['Hohenzollern-Hechingen'], 'luettich':['Principatus episcopalis Leodiensis'],
 'speyerstift':['Hochstift Speyer'], 'eichstaett':['Hochstift Eichstätt'], 'freising':['Hochstift Freising'], 'minden':['Fürstbistum Minden','Fürstentum Minden'], 'verden':['Hochstift Verden','Fürstentum Verden'],
 'corvey':['Reichsabtei Corvey'], 'essen':['Stift Essen'], 'strassburg':['Freie Reichsstadt Straßburg'], 'speyer':['Freie Reichsstadt Speyer'], 'worms':['Freie Reichsstadt Worms'],
 'wetzlar':['Freie Reichsstadt Wetzlar'], 'noerdlingen':[], 'rothenburg':['Freie Reichsstadt Rothenburg'], 'memmingen':['Memmingen'], 'heilbronn':['Freie Reichsstadt Heilbronn'], 'dinkelsbuehl':['Freie Reichsstadt Dinkelsbühl'],
}
# Spätere Stände (19./20. Jahrhundert)
for gid, extra in {
    'wuerttemberg': ['Württemberg'], 'frankfurt': ['Frankfurt'], 'hessenhomburg': ['Hessen-Homburg'],
    'nassau': ['Nassau'], 'bremen': ['Bremen'], 'hamburg': ['Freie und Hansestadt Hamburg', 'Hamburg'],
    'sachsenweimar': ['Sachsen-Weimar-Eisenach', 'Freistaat Sachsen-Weimar-Eisenach'],
    'sachsenmeiningen': ['Sachsen-Meiningen', 'Freistaat Sachsen-Meiningen'],
    'sachsenaltenburg': ['Sachsen-Altenburg', 'Freistaat Sachsen-Altenburg'],
    'sachsengotha': ['Sachsen-Coburg und Gotha'],
    'reussgreiz': ['Fürstentum Reuß-Greiz', 'Fürstentum Reuß älterer Linie', 'Reuß-Greiz', 'Volksstaat Reuß'],
    'reussgera': ['Fürstentum Reuß-Gera', 'Fürstentum Reuß jüngerer Linie', 'Reuß-Gera'],
    'mecklenburg': ['Großherzogtum Mecklenburg-Schwerin', 'Freistaat Mecklenburg-Schwerin', 'Land Mecklenburg',
                    'Mecklenburg-Vorpommern'],
    'mecklenburgstrelitz': ['Großherzogtum Mecklenburg-Strelitz', 'Freistaat Mecklenburg-Strelitz'],
    'schwarzburgrudolstadt': ['Freistaat Schwarzburg-Rudolstadt'],
    'schwarzburgsondershausen': ['Freistaat Schwarzburg-Sondershausen'],
    'thueringen20': ['Thüringen'], 'sachsenanhalt': ['Sachsen-Anhalt'], 'schleswigholstein': ['Schleswig-Holstein'],
    'rheinlandpfalz': ['Rheinland-Pfalz'], 'bawue': ['Baden-Württemberg'], 'hohenzollernsig': ['Hohenzollern-Sigmaringen'],
    'holstein': ['Herzogtum Holstein'], 'brandenburg': ['Freistaat Preußen'],
}.items():
    M[gid] = M.get(gid, []) + extra


def jahr(s):
    m = re.match(r'-?\d{1,4}', s or '')
    return int(m.group()) if m else None


def overpass(q):
    for versuch in range(4):
        try:
            req = urllib.request.Request(API, data=urllib.parse.urlencode({'data': q}).encode(),
                                         headers={'User-Agent': 'curl/8.5.0'})
            return json.load(urllib.request.urlopen(req, timeout=300))['elements']
        except Exception as e:  # Überlastung: kurz warten
            print('  erneut:', e, file=sys.stderr)
            time.sleep(15)
    raise SystemExit('Overpass nicht erreichbar')


def ringe(e):
    wege = [m for m in e.get('members', []) if m['type'] == 'way' and len(m.get('geometry') or []) > 1]
    linie = lambda m: LineString([(p['lon'], p['lat']) for p in m['geometry']])
    aussen = [linie(m) for m in wege if m.get('role') != 'inner']
    innen = [linie(m) for m in wege if m.get('role') == 'inner']
    flaechen = list(polygonize(unary_union(aussen))) if aussen else []
    if not flaechen:
        return []
    g = unary_union(flaechen)
    if innen:
        loecher = list(polygonize(unary_union(innen)))
        if loecher:
            g = g.difference(unary_union(loecher))
    if g.is_empty:
        return []
    a = g.area
    g = g.simplify(max(0.0006, min(0.025, (a ** 0.5) * 0.008)), preserve_topology=True)
    out = []
    for p in [g] if g.geom_type == 'Polygon' else list(g.geoms):
        if p.area < a * 0.002:
            continue
        c = p.centroid  # Kolonien außerhalb Europas (z. B. Brandenburg in Afrika) weglassen
        if not (2 < c.x < 25 and 43 < c.y < 58):
            continue
        out.append([[round(x, 3), round(y, 3)] for x, y in p.exterior.coords])
        for h in p.interiors:
            if Polygon(h).area > a * 0.01:
                out.append([[round(x, 3), round(y, 3)] for x, y in h.coords])
    return out


def main():
    namen = sorted({n for v in M.values() for n in v})
    rx = '^(' + '|'.join(re.escape(n) for n in namen) + ')$'
    print('Suche', len(namen), 'Namen …')
    rel = overpass('[out:json][timeout:280];rel["boundary"="administrative"]["name"~"%s"](45.0,4.0,56.0,19.5);out ids tags;' % rx.replace('"', '\\"'))
    ids = [str(e['id']) for e in rel]
    print(len(ids), 'Relationen')
    els = []
    for i in range(0, len(ids), 25):
        els += overpass('[out:json][timeout:280];rel(id:%s);out geom;' % ','.join(ids[i:i + 25]))
    nach_name = {}
    for e in els:
        nach_name.setdefault(e['tags'].get('name'), []).append(e)
    gebiete = {}
    for gid, liste in M.items():
        vers = []
        for n in liste:
            for e in nach_name.get(n, []):
                r = ringe(e)
                if r:
                    vers.append({'f': jahr(e['tags'].get('start_date')), 't': jahr(e['tags'].get('end_date')), 'r': r})
        vers.sort(key=lambda v: v['f'] if v['f'] is not None else -9999)
        # Aufeinanderfolgende Stände mit gleichem Umriss zusammenfassen
        merged = []
        for v in vers:
            if merged and merged[-1]['r'] == v['r'] and merged[-1]['t'] == v['f']:
                merged[-1]['t'] = v['t']
            else:
                merged.append(v)
        if merged:
            gebiete[gid] = merged
    out = {'quelle': 'OpenHistoricalMap-Mitwirkende, CC0 1.0', 'gebiete': gebiete}
    with open(ZIEL, 'w') as f:
        json.dump(out, f, separators=(',', ':'), ensure_ascii=False)
    print('Geschrieben:', ZIEL, len(gebiete), 'Herrschaften', os.path.getsize(ZIEL) // 1024, 'KB')


if __name__ == '__main__':
    main()
