#!/usr/bin/env python3
"""Builds index.html from src/ (same layout as kronkoll): head.html, styles.css, body.html, js/*.js joined in name order."""
import pathlib
d=pathlib.Path(__file__).parent;s=d/'src'
rd=lambda p:p.read_text(encoding='utf8')
js=''.join(rd(f) for f in sorted((s/'js').glob('*.js')))
html='<!DOCTYPE html>\n<html lang="sv">\n<head>\n<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+rd(s/'head.html')+'<style>\n'+rd(s/'styles.css')+'</style>\n</head>\n<body>\n'+rd(s/'body.html')+'<script>\n'+js+'</script>\n</body>\n</html>\n'
(d/'index.html').write_text(html,encoding='utf8');print('built',len(html))
