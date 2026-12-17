#!/usr/bin/env python3
"""Builds the app from src/ (same layout as kronkoll): head.html, styles.css, body.html and js/*.js joined in name order.

Writes:
  index.html    the app for GitHub Pages and the Android app (fonts bundled, offline)
  sw.js         offline copy for the web app (cache names start with "babiskoll-")
  version.json  build id, compared by the app to show "Ny version finns"
  artifact.html the same app for the Claude artifact (fonts from Google Fonts)
Run it after every change and commit index.html, sw.js and version.json.
"""
import hashlib, json, pathlib

d = pathlib.Path(__file__).parent
s = d / 'src'
rd = lambda p: p.read_text(encoding='utf8')

js = ''.join(rd(f) for f in sorted((s / 'js').glob('*.js')))
head, css, body = rd(s / 'head.html'), rd(s / 'styles.css'), rd(s / 'body.html')
assets = sorted(p for p in (d / 'assets').rglob('*') if p.is_file())

h = hashlib.sha1((head + css + body + js).encode())
for p in assets:
    h.update(p.relative_to(d).as_posix().encode()); h.update(p.read_bytes())
build = h.hexdigest()[:10]

GOOGLE = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap">\n'
assert GOOGLE in head, 'head.html: Google Fonts link changed, update build.py'
W = {400: 'regular', 500: 'medium', 600: 'semibold', 700: 'bold', 800: 'extrabold'}
local = '<style>' + ''.join(
    f'@font-face{{font-family:"Montserrat";font-style:normal;font-weight:{w};font-display:swap;src:url(assets/fonts/montserrat-{n}.woff2) format("woff2")}}'
    for w, n in W.items()) + '</style>\n<link rel="manifest" href="manifest.webmanifest">\n'


def page(head_html, b):
    return ('<!DOCTYPE html>\n<html lang="sv">\n<head>\n<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
            + head_html + '<style>\n' + css + '</style>\n</head>\n<body>\n' + body
            + '<script>\nconst BUILD="' + b + '";\n' + js + '</script>\n</body>\n</html>\n')


(d / 'index.html').write_text(page(head.replace(GOOGLE, local), build), encoding='utf8')
(d / 'artifact.html').write_text(page(head, 'dev'), encoding='utf8')
(d / 'version.json').write_text(json.dumps({'build': build}) + '\n', encoding='utf8')
files = ['./', 'index.html', 'manifest.webmanifest'] + [p.relative_to(d).as_posix() for p in assets]
sw = rd(d / 'sw.template.js').replace('__VERSION__', build).replace('__FILES__', json.dumps(files))
(d / 'sw.js').write_text(sw, encoding='utf8')
print('built', build)
