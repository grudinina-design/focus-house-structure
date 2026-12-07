"""Build homepage-only color studies; share all existing assets/behavior."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
source = (ROOT / 'design-motion/index.html').read_text()
for palette, title in [('sage', 'Шалфей'), ('stone', 'Камень'),
                       ('cobalt', 'Кобальт'), ('terracotta', 'Терракота'), ('lime', 'Лайм')]:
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
    if palette in ('cobalt', 'terracotta', 'lime'):
        text = text.replace('</head>', '<link rel="stylesheet" href="../design-palettes/bright.css?v=28"><script src="../design-palettes/bright.js?v=28" defer></script></head>')
    (dest / 'index.html').write_text(text)
    print(f'Built design-{palette}/index.html')
