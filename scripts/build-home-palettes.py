"""Maintain legacy palette URLs after BYHOME adopted one monochrome site."""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
MAIN = ROOT / 'design-motion'
OLD = ['design', 'design-motion-v2', 'design-motion-v3', 'design-motion-v4',
       'design-silver', 'design-sage', 'design-stone', 'design-mono',
       'design-cobalt', 'design-terracotta', 'design-lime']
for folder in OLD:
    dest = ROOT / folder
    if not dest.exists():
        continue
    names = {p.name for p in dest.glob('*.html')}
    if folder == 'design-mono':
        names.update(p.name for p in MAIN.glob('*.html'))
    for name in sorted(names):
        target = '../design-motion/' + name
        script = ('const next=new URL(' + json.dumps(target) + ',location.href);'
                  'next.search=location.search;next.searchParams.set("v","30");'
                  'next.hash=location.hash;location.replace(next);')
        html = ('<!doctype html>\n<html lang="ru"><head><meta charset="utf-8">'
                '<meta name="robots" content="noindex,nofollow">'
                '<meta name="viewport" content="width=device-width, initial-scale=1">'
                '<meta http-equiv="refresh" content="0; url=' + target + '?v=30">'
                '<title>BYHOME</title><script>' + script + '</script></head><body>'
                '<a href="' + target + '?v=30">Открыть сайт BYHOME</a></body></html>\n')
        (dest / name).write_text(html)
print('Legacy addresses point to the BYHOME monochrome site.')
