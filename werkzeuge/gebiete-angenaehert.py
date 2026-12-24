#!/usr/bin/env python3
"""Umrisse für Herrschaften, die in OpenHistoricalMap fehlen.

Setzt den Umriss aus heutigen Verwaltungsgrenzen zusammen (Eurostat GISCO LAU/NUTS 2024,
© EuroGeographics für die Verwaltungsgrenzen) und trägt ihn in dist/data/gebiete.json ein.
Nach werkzeuge/gebiete-bauen.py ausführen.

Aufruf: python3 werkzeuge/gebiete-angenaehert.py PFAD/ZU/eu-nuts-lau
(Repository euraf/eu-nuts-lau; gebraucht werden aus v1/ die LAU-Dateien der genannten Kreise,
die NUTS3-Dateien und v1/DE/DE_NUTS1_…)

NAEHERUNG: Herrschaften, deren Gebiet ungefähr heutigen Gemeinden oder Kreisen entspricht.
Sie werden mit "a": 1 („angenähert“) eingetragen und gestrichelt gezeichnet.
GENAU: Länder, deren Grenzen heutigen Verwaltungsgrenzen entsprechen (Bundesländer, die
französischen Départements des früheren Reichslands Elsaß-Lothringen) – ohne "a".

Teile: "Gemeindename" (LAU_NAME, eindeutig), "KREIS/Gemeindename" bei gleichen Namen,
"NUTS:ID" für einen ganzen Kreis oder ein ganzes Land.
"""
import glob
import json
import os
import sys

from shapely.geometry import shape
from shapely.ops import unary_union

NAEHERUNG = {
    # Grafschaft Wernigerode: Wernigerode mit Drübeck, Darlingerode, Ilsenburg, Silstedt,
    # Reddeber, Langeln, Wasserleben und Veckenstedt (Ämter- und Schoßliste 1543/44,
    # Wikipedia „Grafschaft Wernigerode“). Heute Wernigerode, Ilsenburg (Harz) und Nordharz;
    # Nordharz umfasst zusätzlich einige Nachbardörfer.
    'wernigerode': ['Wernigerode, Stadt', 'Ilsenburg (Harz), Stadt', 'Nordharz'],
    # Grafschaft Stolberg: Stolberg, Rottleberode, Breitenstein, Hayn, Schwenda, Uftrungen u. a. –
    # heute fast vollständig die Gemeinde Südharz.
    'stolberg': ['Südharz'],
    # Grafschaft Mansfeld: das Mansfelder Land um Mansfeld, Eisleben und Hettstedt (ohne das
    # sächsische Amt Allstedt und die Goldene Aue um Sangerhausen/Kelbra).
    'mansfeld': [
        'Mansfeld, Stadt', 'Eisleben, Lutherstadt', 'Hettstedt, Stadt', 'Gerbstedt, Stadt',
        'Arnstein, Stadt', 'Klostermansfeld', 'Helbra', 'Benndorf', 'Hergisdorf', 'Wimmelburg',
        'Ahlsdorf', 'Blankenheim', 'Bornstedt', 'Seegebiet Mansfelder Land',
    ],
    # Grafschaft Regenstein (Blankenburg): Blankenburg mit Heimburg, Cattenstedt, Hüttenrode,
    # Timmenrode, Wienrode und Derenburg – heute die Stadt Blankenburg (Harz).
    'regenstein': ['Blankenburg (Harz), Stadt'],
    # Reichsstift Quedlinburg: die Stadt mit Ditfurt und wenigen Dörfern. Die heutige Stadt
    # umfasst auch das früher anhaltische Gernrode und Bad Suderode.
    'quedlinburg': ['Quedlinburg, Welterbestadt', 'Ditfurt'],
    # Hochstift Halberstadt: Halberstadt, Huy, Osterwieck, Gröningen, Kroppenstedt, Oschersleben
    # und Wegeleben (Ämter des Fürstentums Halberstadt).
    'halberstadt': [
        'Halberstadt, Stadt', 'Huy', 'Groß Quenstedt', 'Schwanebeck, Stadt', 'Wegeleben, Stadt',
        'Harsleben / Harschlewe', 'Hedersleben', 'Osterwieck, Stadt', 'Gröningen, Stadt',
        'Kroppenstedt, Stadt', 'Oschersleben (Bode), Stadt',
    ],
    # Reichsstift Gandersheim: Gandersheim und Umgebung – heute die Stadt Bad Gandersheim.
    'gandersheim': ['Bad Gandersheim, Stadt'],
    # Reichsstift Herford: die Stadt Herford.
    'herford': ['Herford, Hansestadt'],
    # Grafschaft Hoya: Hoya, Nienburg, Stolzenau, Uchte, Liebenau – heute im Wesentlichen der
    # Landkreis Nienburg (Weser).
    'hoya': ['NUTS:DE927'],
    # Grafschaft Oettingen: das Nördlinger Ries um Oettingen und Wallerstein (ohne die
    # Reichsstadt Nördlingen und das Donaugebiet um Donauwörth und Rain).
    'oettingen': [
        'Oettingen i.Bay., St', 'Wallerstein, M', 'Ehingen a.Ries', 'Fremdingen', 'Hainsfarth',
        'Megesheim', 'Munningen', 'Wechingen', 'Alerheim', 'Deiningen', 'Hohenaltheim',
        'Maihingen', 'Marktoffingen', 'Mönchsdeggingen', 'Möttingen', 'Reimlingen', 'Ederheim',
        'Forheim', 'Amerdingen', 'Auhausen', 'Harburg (Schwaben), St', 'Huisheim',
    ],
    # Reichsstadt Nördlingen, Reichsstadt Schwäbisch Hall, Reichsstadt Konstanz: die heutigen
    # Städte (die Hall'sche Landheg reichte weiter ins Umland).
    'noerdlingen': ['Nördlingen, GKSt'],
    'schwaebischhall': ['Schwäbisch Hall, Stadt'],
    'konstanz': ['Konstanz, Universitätsstadt'],
    # Hochstift Konstanz: Meersburg (Residenz), Markdorf, Hagnau und die Reichenau.
    'konstanzstift': [
        'Meersburg, Stadt', 'Markdorf, Stadt', 'Hagnau am Bodensee', 'Daisendorf', 'Stetten',
        'Bermatingen', 'Reichenau',
    ],
    # Hochstift Augsburg: Dillingen (Residenz) mit dem Umland und das Allgäuer Pflegamt Füssen
    # mit Marktoberdorf – stark verstreut, nur die Kerngebiete.
    'augsburgstift': [
        'Dillingen a.d.Donau, GKSt', 'Wittislingen, M', 'Ziertheim', 'Mödingen', 'Finningen',
        'Zöschingen', 'Bachhagel', 'DE277/Holzheim', 'Füssen, St', 'Marktoberdorf, St', 'Schwangau',
        'Pfronten', 'Nesselwang, M',
    ],
    # Pfalz-Neuburg: Neuburg an der Donau mit Burgheim und Rennertshofen sowie Lauingen,
    # Gundelfingen und Höchstädt (ohne das bayerische Schrobenhausen).
    'pfalzneuburg': [
        'Neuburg a.d.Donau, GKSt', 'Burgheim, M', 'Rennertshofen, M', 'Bergheim', 'Rohrenfels',
        'Oberhausen', 'Ehekirchen', 'Weichering', 'Lauingen (Donau), St',
        'Gundelfingen a.d.Donau, St', 'Höchstädt a.d.Donau, St',
    ],
    # Grafschaft Fürstenberg (Baar): Donaueschingen, Hüfingen, Blumberg, Löffingen, Vöhrenbach.
    'fuerstenberg': [
        'Donaueschingen, Stadt', 'Hüfingen, Stadt', 'Blumberg, Stadt', 'Löffingen, Stadt',
        'Vöhrenbach, Stadt', 'Brigachtal',
    ],
    # Grafschaft Katzenelnbogen (Niedergrafschaft): Katzenelnbogen, Braubach, St. Goarshausen,
    # Nastätten und das Einrich. Die Obergrafschaft um Darmstadt fehlt.
    'katzenelnbogen': [
        'Katzenelnbogen, Stadt', 'Klingelbach', 'Ergeshausen', 'Allendorf', 'Berghausen',
        'Dörsdorf', 'Ebertshausen', 'Eisighofen', 'Mittelfischbach', 'Oberfischbach', 'Herold',
        'Reckenroth', 'Rettert', 'Schönborn', 'Berndroth', 'Biebrich', 'Braubach, Stadt',
        'Sankt Goarshausen, Loreleystadt, Stadt', 'Nastätten, Stadt', 'Miehlen', 'Bogel',
        'Reichenberg', 'Patersberg', 'Dachsenhausen', 'Gemmerich', 'Kehlbach', 'Ruppertshofen',
        'Marienfels', 'Himmighofen', 'Oberwallmenach', 'Niederwallmenach', 'Lipporn', 'Strüth',
        'Hunzel', 'Holzhausen an der Haide', 'Pohl', 'Lautert', 'Diethardt', 'Kasdorf', 'Buch',
    ],
    # Grafschaft Wied: Neuwied und Altwied mit Rengsdorf, Dierdorf und dem Wiedtal.
    'wied': [
        'Neuwied, Stadt', 'Rengsdorf', 'Melsbach', 'Anhausen', 'Meinborn', 'Rüscheid',
        'Thalhausen', 'Hardert', 'Kurtscheid', 'Ehlscheid', 'Straßenhaus', 'Dierdorf, Stadt',
        'Niederbreitbach', 'Waldbreitbach',
    ],
    # Landgrafschaft Leuchtenberg: Leuchtenberg und Pfreimd (Residenz) mit Wernberg, Tännesberg,
    # Moosbach, Waidhaus und Pleystein.
    'leuchtenberg': [
        'Leuchtenberg, M', 'Pfreimd, St', 'Wernberg-Köblitz, M', 'Tännesberg, M', 'Moosbach, M',
        'Waidhaus, M', 'Pleystein, St',
    ],
    # Hochstift Brixen: Brixen mit dem Eisack- und Pustertaler Kern bis Bruneck.
    'brixen': [
        'Bressanone/Brixen', 'Varna/Vahrn', 'Naz-Sciaves/Natz-Schabs', 'Luson/Lüsen',
        'Funes/Villnöß', 'Chiusa/Klausen', 'Velturno/Feldthurns', 'Rodengo/Rodeneck',
        'Rio di Pusteria/Mühlbach', 'Brunico/Bruneck',
    ],
    # Hochstift Trient: ungefähr die heutige Provinz Trient (etwas größer).
    'trient': ['NUTS:ITH20'],
    # Grafschaft bzw. Herzogtum Jülich: heute ungefähr die Kreise Düren und Heinsberg.
    'juelich': ['NUTS:DEA26', 'NUTS:DEA29'],
    # Erzstift Trier: Trier und das Moseltal bis Koblenz.
    'trier': ['NUTS:DEB21', 'NUTS:DEB25', 'NUTS:DEB22', 'NUTS:DEB1C', 'NUTS:DEB17', 'NUTS:DEB11'],
    # Kurpfalz (rheinischer Teil): Heidelberg, Mannheim, das Neckartal und die Vorderpfalz um
    # Neustadt, Frankenthal und Bad Dürkheim. Die Oberpfalz um Amberg fehlt.
    'pfalz': [
        'NUTS:DE125', 'NUTS:DE126', 'NUTS:DE128', 'NUTS:DEB34', 'NUTS:DEB31', 'NUTS:DEB3I',
        'NUTS:DEB36', 'NUTS:DEB3C',
    ],
}

GENAU = {
    # Reichsland Elsaß-Lothringen 1871–1918: Bezirke Unterelsass, Oberelsass und Lothringen =
    # die heutigen Départements Bas-Rhin, Haut-Rhin und Moselle.
    'elsasslothringen': ['NUTS:FRF11', 'NUTS:FRF12', 'NUTS:FRF33'],
    'nrw': ['NUTS:DEA'],
    'niedersachsen': ['NUTS:DE9'],
    'saarland': ['NUTS:DEC'],
}

ZIEL = os.path.join(os.path.dirname(__file__), '..', 'dist', 'data', 'gebiete.json')


def ringe(geom, flaeche):
    teile = [geom] if geom.geom_type == 'Polygon' else list(geom.geoms)
    out = []
    for p in teile:
        if p.area < flaeche * 0.002:
            continue
        for ring in [p.exterior, *p.interiors]:
            out.append([[round(x, 3), round(y, 3)] for x, y in ring.coords])
    return out


def laden(wurzel):
    gemeinden, doppelt, nuts = {}, set(), {}
    for datei in glob.glob(os.path.join(wurzel, 'v1', '*', '*_LAU_*.geojson')):
        for f in json.load(open(datei, encoding='utf-8'))['features']:
            p, g = f['properties'], shape(f['geometry'])
            name = p['LAU_NAME']
            gemeinden[p['NUTS3_ID'] + '/' + name] = g
            if name in gemeinden:
                doppelt.add(name)
            gemeinden[name] = g
    for datei in glob.glob(os.path.join(wurzel, 'v1', '*', '*_NUTS*.geojson')):
        for f in json.load(open(datei, encoding='utf-8'))['features']:
            nuts[f['properties']['NUTS_ID']] = shape(f['geometry'])
    return gemeinden, doppelt, nuts


def teil(name, gemeinden, doppelt, nuts):
    if name.startswith('NUTS:'):
        if name[5:] not in nuts:
            sys.exit('NUTS-Gebiet nicht gefunden: ' + name)
        return nuts[name[5:]]
    if name in doppelt:
        sys.exit('Gemeindename mehrdeutig, bitte mit Kreis angeben: ' + name)
    if name not in gemeinden:
        sys.exit('Gemeinde nicht gefunden: ' + name)
    return gemeinden[name]


def main():
    gemeinden, doppelt, nuts = laden(sys.argv[1])
    daten = json.load(open(ZIEL, encoding='utf-8'))
    for gid, namen, ungefaehr in [(k, v, True) for k, v in NAEHERUNG.items()] + [
        (k, v, False) for k, v in GENAU.items()
    ]:
        if gid in daten['gebiete'] and not all(v.get('a') for v in daten['gebiete'][gid]):
            print(gid, 'hat schon einen Umriss aus OpenHistoricalMap – übersprungen')
            continue
        # Kleine Lücken zwischen den Teilen schließen (fehlende Splitter, Flussläufe)
        g = unary_union([teil(n, gemeinden, doppelt, nuts) for n in namen]).buffer(0.006).buffer(-0.006)
        a = g.area
        g = g.simplify(max(0.0008, min(0.012, (a ** 0.5) * 0.006)), preserve_topology=True)
        eintrag = {'f': None, 't': None, 'r': ringe(g, a)}
        if ungefaehr:
            eintrag['a'] = 1
        daten['gebiete'][gid] = [eintrag]
        print(gid, 'angenähert' if ungefaehr else 'genau', '–', len(namen), 'Teil(e),',
              sum(len(r) for r in eintrag['r']), 'Punkte')
    daten['quelle_angenaehert'] = 'Heutige Verwaltungsgrenzen: Eurostat GISCO LAU/NUTS 2024, © EuroGeographics'
    json.dump(daten, open(ZIEL, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main()
