"""Build homepage-only color studies; share all existing assets/behavior."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
source = (ROOT / 'design-motion/index.html').read_text()
for palette, title in [('sage', 'Шалфей'), ('stone', 'Камень'),
                       ('mono', 'Чёрно-белый'), ('terracotta', 'Терракота'), ('lime', 'Лайм')]:
    dest = ROOT / f'design-{palette}'
    dest.mkdir(exist_ok=True)
    text = source.replace('<html lang="ru">', f'<html lang="ru" data-palette="{palette}">')
    # All normal internal pages remain in the approved design-motion version.
    # Anchor-only and home links are kept in this study by palette.js.
    text = text.replace('<head>', '<head><base href="../design-motion/">', 1)
    text = text.replace('<title>', f'<title>{title} — ', 1)
    # Neutral base styles already present in the silver study, without its
    # metallic finish. Original scripts, photos, plans and prices are shared.
    text = re.sub(r'href="([\w-]+\.css)(?:\?[^\"]*)?"',
                  r'href="../design-silver/\1?v=27"', text)
    text = text.replace('</head>', '<link rel="stylesheet" href="../design-palettes/palettes.css?v=27"><script src="../design-palettes/palette.js?v=27" defer></script></head>')
    if palette in ('mono', 'terracotta', 'lime'):
        text = text.replace('</head>', '<link rel="stylesheet" href="../design-palettes/bright.css?v=29"><script src="../design-palettes/bright.js?v=29" defer></script></head>')
    (dest / 'index.html').write_text(text)
    print(f'Built design-{palette}/index.html')

# Keep old shared cobalt links usable after its replacement in the comparison.
(ROOT / 'design-cobalt/index.html').write_text('''<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="refresh" content="0; url=../design-mono/?v=29"><title>Чёрно-белая версия — Focus House</title></head><body><a href="../design-mono/?v=29">Открыть чёрно-белую версию</a></body></html>''')
