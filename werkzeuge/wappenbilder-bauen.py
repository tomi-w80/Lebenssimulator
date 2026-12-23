#!/usr/bin/env python3
"""Baut dist/js/75-wappenbilder-daten.js aus den Wappenbildern (Charges) von Armoria.

Quelle: https://github.com/Azgaar/Armoria (static/charges). Die meisten Wappenbilder stammen
von WappenWiki (wappenwiki.org) und stehen unter CC BY-NC-SA 3.0 (nur nicht-kommerziell,
Namensnennung, Weitergabe unter gleichen Bedingungen); einige sind von Azgaar und gemeinfrei (CC0).
Die Lizenz jedes Bildes wird aus seinen Metadaten übernommen und mit ausgegeben.

Aufruf: python3 werkzeuge/wappenbilder-bauen.py PFAD/ZU/armoria/static/charges
"""
import json
import os
import re
import sys

# Spiel-Schlüssel -> Armoria-Datei
BILDER = {
    'loewe': 'lionRampant', 'adler': 'eagle', 'baer': 'bearRampant', 'hirsch': 'stagPassant',
    'ross': 'horseRampant', 'drache': 'dragonPassant', 'lilie': 'fleurDeLis', 'burg': 'castle',
    'krone': 'crown', 'schluessel': 'key', 'stern': 'mullet', 'greif': 'griffinRampant',
    'stier': 'bullHeadCaboshed', 'fisch': 'pike', 'henne': 'cock', 'rose': 'rose',
    'doppeladler': 'eagleTwoHeads',
}
ZIEL = os.path.join(os.path.dirname(__file__), '..', 'dist', 'js', '75-wappenbilder-daten.js')


def lesen(pfad):
    t = open(pfad, encoding='utf-8').read()
    meta = re.search(r'<metadata([^>]*)/?>', t)
    attrs = dict(re.findall(r'(\w+)="([^"]*)"', meta.group(1))) if meta else {}
    vb = re.search(r'viewBox="([^"]+)"', t).group(1)
    inner = re.sub(r'^.*?<metadata[^>]*/>', '', t, flags=re.S)
    inner = re.sub(r'^<svg[^>]*>', '', inner.strip(), flags=re.S)
    inner = re.sub(r'</svg>\s*$', '', inner.strip())
    inner = re.sub(r'\s+id="[^"]*"', '', inner)
    # (keine Kürzung: relative Pfadangaben summieren Rundungsfehler)
    inner = re.sub(r'>\s+<', '><', inner).strip()
    # Manche Quelldateien schließen eine Gruppe zu viel – ausgleichen, sonst endet unser Schild-Ausschnitt zu früh
    zu_viel = inner.count('</g>') - len(re.findall(r'<g\b', inner))
    for _ in range(max(0, zu_viel)):
        inner = inner[: inner.rindex('</g>')] + inner[inner.rindex('</g>') + 4:]
    lic = attrs.get('license', '')
    return {
        'vb': vb,
        'svg': inner,
        'quelle': attrs.get('source', '') or ('Azgaar (Armoria)' if attrs.get('author') == 'Azgaar' else ''),
        'lizenz': 'CC0 1.0' if 'zero' in lic else 'CC BY-NC-SA 3.0' if 'by-nc-sa' in lic else lic,
    }


def main():
    ordner = sys.argv[1]
    daten = {k: lesen(os.path.join(ordner, f + '.svg')) for k, f in BILDER.items()}
    kopf = ('// Erzeugt mit werkzeuge/wappenbilder-bauen.py – nicht von Hand bearbeiten.\n'
            '// Wappenbilder aus Armoria (github.com/Azgaar/Armoria); Herkunft und Lizenz je Bild in "quelle"/"lizenz".\n'
            '// Bilder von WappenWiki: CC BY-NC-SA 3.0 (nicht-kommerziell, Namensnennung, gleiche Bedingungen).\n')
    js = kopf + 'const CHARGE_SVG31 = ' + json.dumps(daten, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(ZIEL, 'w', encoding='utf-8').write(js)
    print('Geschrieben:', ZIEL, len(daten), 'Bilder', len(js) // 1024, 'KB')
    for k, v in daten.items():
        print(' ', k, v['lizenz'], len(v['svg']) // 1024, 'KB')


if __name__ == '__main__':
    main()
