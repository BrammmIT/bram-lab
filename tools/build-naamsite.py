#!/usr/bin/env python3
"""Bouwt een losse naamsite uit het experiment 'In beweging'.

Gebruik:  python3 tools/build-naamsite.py rafaela /pad/naar/uitvoer

Leest naamsites/<naam>/config.js (woord, scènes, verzen, teksten) en eventueel
naamsites/<naam>/CNAME. De code komt altijd uit experimenten/in-beweging en engine/,
zodat verbeteringen aan BRAM met één nieuwe build ook op de naamsite landen.
"""
import re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXP = ROOT / "experimenten" / "in-beweging"
POSTER_FONTS = ["Anton-Regular.woff2", "SpaceGrotesk-Variable.woff2",
                "InstrumentSerif-Regular.woff2", "InstrumentSerif-Italic.woff2", "OFL.txt"]
# Beelden per scène (moet overeenkomen met 'need' in bram.js)
IMAGES = {15: ["riviera"], 0: ["air", "star", "blue", "ring", "ball"], 1: ["fur"], 2: ["metal"], 4: ["jelly"],
          6: ["day", "night"], 9: ["garden"]}  # Sonar tekent de zee zelf als het woord niet BRAM is


def main(name, out):
    src = ROOT / "naamsites" / name
    cfg = (src / "config.js").read_text()
    word = re.search(r'word:\s*"([^"]+)"', cfg).group(1).upper()
    scenes = [int(x) for x in re.search(r"scenes:\s*\[([^\]]*)\]", cfg).group(1).split(",")]
    out = Path(out)
    if out.exists():
        for p in out.iterdir():
            if p.name in (".git", "CNAME"):
                continue
            shutil.rmtree(p) if p.is_dir() else p.unlink()
    out.mkdir(parents=True, exist_ok=True)
    (out / "engine").mkdir(exist_ok=True)
    (out / "fonts").mkdir(exist_ok=True)

    for f in ["bram.js", "style.css"]:
        shutil.copy(EXP / f, out / f)
    shutil.copytree(EXP / "sounds", out / "sounds")
    for i in scenes:
        for img in IMAGES.get(i, []):
            shutil.copy(EXP / f"{img}.webp", out / f"{img}.webp")
    if (src / "beelden").is_dir():          # eigen beelden van de naamsite gaan voor
        for f in (src / "beelden").iterdir():
            shutil.copy(f, out / f.name)
    for f in ["i18n.js", "poster.js", "sound.js"]:
        shutil.copy(ROOT / "engine" / f, out / "engine" / f)
    for f in POSTER_FONTS:
        shutil.copy(ROOT / "fonts" / f, out / "fonts" / f)
    shutil.copy(src / "config.js", out / "config.js")
    if (src / "tijdlijn").is_dir():         # extra pagina's van de naamsite
        shutil.copytree(src / "tijdlijn", out / "tijdlijn", ignore=shutil.ignore_patterns("*.json"))
    for extra in src.iterdir():
        if extra.name not in ("config.js",) and extra.is_file():  # o.a. CNAME
            shutil.copy(extra, out / extra.name)

    html = (EXP / "index.html").read_text()
    html = html.replace("../../engine/", "engine/")
    html = html.replace('<script defer src="bram.js"></script>',
                        '<script defer src="config.js"></script>\n<script defer src="bram.js"></script>')
    html = re.sub(r"<title>.*?</title>", f"<title>{word}</title>", html)
    html = re.sub(r'<meta name="description"[^>]*>',
                  f'<meta name="description" content="{word} in beweging.">\n<meta name="robots" content="noindex,nofollow">', html)
    html = re.sub(r'<h1><a href="../../".*?</a></h1>',
                  f'<h1><span class="home"><span id="mark" aria-hidden="true"></span>{word}</span></h1>', html, flags=re.S)
    if (src / "tijdlijn").is_dir():
        html = html.replace('<div id="lang"></div>',
            '<a class="tl-link" href="tijdlijn/" data-i18n="exp.timeline">Tijdlijn</a>\n<div id="lang"></div>')
        html = html.replace("</head>", "<style>.tl-link{font:600 12px/1 inherit;letter-spacing:.08em;text-transform:uppercase;"
            "color:inherit;text-decoration:none;padding:8px 12px;border-radius:99px;border:1.5px solid currentColor;opacity:.85}"
            ".tl-link:hover{opacity:1}@media(max-width:600px){.tl-link{padding:6px 8px;font-size:10px}}</style>\n</head>")
    html = re.sub(r"%3EB%3C/text%3E", f"%3E{word[0]}%3C/text%3E", html)
    if True:
        html = re.sub(r'<link rel="preload" as="image" href="deep.webp">\n?', "", html)
    # Cache-busting: elke build krijgt een versie (hash van de scripts en stijl), zodat browsers
    # na een update niet tien minuten de oude config.js/bram.js van GitHub Pages blijven gebruiken.
    import hashlib
    ver = hashlib.sha1(b"".join(f.read_bytes() for f in sorted(out.rglob("*")) if f.suffix in (".js", ".css") and "tijdlijn" not in f.parts)).hexdigest()[:8]
    html = re.sub(r'((?:src|href)=")((?:engine/)?[\w.-]+\.(?:js|css))(")', r"\1\2?v=" + ver + r"\3", html)
    (out / "index.html").write_text(html)
    (out / "robots.txt").write_text("User-agent: *\nDisallow: /\n")
    (out / ".nojekyll").write_text("")
    (out / "README.md").write_text(
        f"# {word}\n\nGegenereerd uit BRAM lab (BrammmIT/bram-lab) met `tools/build-naamsite.py {name}`.\n"
        "Pas niets hier direct aan: wijzig de bron en bouw opnieuw.\n")
    print(f"{word}: {len(scenes)} scènes → {out}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
