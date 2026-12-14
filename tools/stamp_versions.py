#!/usr/bin/env python3
"""Cache-busting: zet achter elk lokaal script en elke stijl een versie (?v=hash van dat bestand).

GitHub Pages laat browsers bestanden 10 minuten cachen. Met een versie per bestand haalt de
browser na een update meteen de nieuwe versie op, en alleen van de bestanden die veranderd zijn.

Gebruik (vóór elke commit van bram-lab):  python3 tools/stamp_versions.py
De naamsite-build (tools/build-naamsite.py) gebruikt stamp() zelf.
"""
import hashlib, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGES = ["index.html", "experimenten/in-beweging/index.html", "experimenten/kopstuk/index.html"]
REF = re.compile(r'((?:src|href)=")((?![a-z]+:|//)[^"?#]+\.(?:js|css))(?:\?v=[0-9a-f]+)?(")')


def stamp(html, base):
    """Geef html terug met ?v=<hash> achter elk lokaal .js/.css-bestand dat bestaat."""
    def sub(m):
        f = (base / m.group(2)).resolve()
        if not f.is_file():
            return m.group(0)
        v = hashlib.sha1(f.read_bytes()).hexdigest()[:8]
        return f"{m.group(1)}{m.group(2)}?v={v}{m.group(3)}"
    return REF.sub(sub, html)


def main():
    for rel in PAGES:
        p = ROOT / rel
        old = p.read_text()
        new = stamp(old, p.parent)
        if new != old:
            p.write_text(new)
            print("bijgewerkt:", rel)


if __name__ == "__main__":
    sys.exit(main())
