"""Build an isolated palette study from design-motion, sharing its media/fonts.

Run from any directory. The approved design-motion files are read-only inputs.
Only top-level web text files are mirrored; no photos/renders are duplicated.
"""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'design-motion'
DEST = ROOT / 'design-silver'
DEST.mkdir(exist_ok=True)

# Preserve established roles, alpha and geometry, replace the chromatic ramps.
PALETTE = {
    '0b2a25': '191919', 'fbc001': 'c5c7ca', '609b8e': '757575',
    '13100d': '121212', 'f3f6f4': 'f4f4f4', '52615a': '595959',
    'dce3de': 'dedede', 'd5ded8': 'd8d8d8', '7b8d82': '858585',
    '9caea2': '999999', 'aabbb0': 'ababab', 'bac9c2': 'bdbdbd',
    '8ba79b': '8a8a8a', 'e7b100': 'b4b6b9', '17453b': '333333',
    'c4d9d0': 'd5d5d5', '45645c': '5b5b5b', '718b82': '858585',
    'e4eee8': 'ededed', 'e6eee8': 'ededed', 'e1eae4': 'e8e8e8',
    'e1e9e4': 'e6e6e6', 'e9f0ec': 'eeeeee', 'c7d4cb': 'd0d0d0',
    'e6eeeb': 'ececec', 'bf9400': '777777', 'bdcfc5': 'c8c8c8',
    'f7f9f6': 'f8f8f8', '315e4c': '4d4d4d', '9c2821': '333333',
}

def recolor(match):
    value = match.group(1).lower()
    if len(value) not in (6, 8):
        return match.group(0)
    return '#' + PALETTE.get(value[:6], value[:6]) + value[6:]

for path in sorted(SOURCE.iterdir()):
    if path.suffix not in ('.html', '.css', '.js', '.svg'):
        continue
    text = path.read_text()
    text = text.replace('media/', '../design-motion/media/')
    text = text.replace(r'^media\/', r'^\.\.\/design-motion\/media\/')
    text = text.replace('fonts/', '../design-motion/fonts/')
    text = text.replace('v=25', 'v=26')
    # Data files keep the exact business values; only CSS/inline guide swatches
    # and cursor vector colors are converted, never photograph pixels.
    if path.suffix in ('.css', '.svg') or path.name == 'app.js':
        text = re.sub(r'#([0-9a-fA-F]{3,8})\b', recolor, text)
        text = text.replace('rgb(11 42 37 /', 'rgb(25 25 25 /')
    if path.suffix == '.html':
        text = text.replace('<title>', '<title>Серебристая палитра — ', 1)
        text = text.replace('</head>', '<link rel="stylesheet" href="silver.css?v=26"><script src="silver.js?v=26" defer></script></head>')
    if path.name == 'app.js':
        text = text.replace('Фирменный SVG-логотип, Onest и пять цветов брендбука — общая основа всех страниц.', 'Пробная монохромная палитра: белый фон, графитовый текст и серебристые акценты. Шрифт Onest и геометрия логотипа сохранены.')
        text = text.replace('Сохраняем пропорции, геометрию и фирменные цвета.', 'Сохраняем пропорции и геометрию. В этой версии логотип показан монохромно; исходный SVG не изменён.')
        text = text.replace("['Forest','#191919'", "['Graphite','#191919'")
        text = text.replace("['Yellow','#c5c7ca','Главное действие и выбранные элементы подбора.']", "['Silver','#C5C7CA','Серебристые поверхности главных кнопок и небольшие акценты.']")
        text = text.replace("['Sage','#757575','Вспомогательный акцент и видимый фокус.']", "['Gray','#757575','Вспомогательные элементы и видимый фокус.']")
        text = text.replace('Они дополняют фирменную палитру.', 'Они поддерживают пробную монохромную палитру. Фотографии сохраняют естественные цвета.')
        text = text.replace('На светлом фоне — исходный вектор без подложки.', 'На светлом фоне — монохромное отображение исходного вектора.')
        text = text.replace('Forest', 'Graphite')
        text = text.replace('Жёлтая кнопка', 'Серебристая кнопка')
        text = text.replace('жёлтый квадрат', 'серебристый квадрат')
        text = text.replace('тёмно-зелёный фон', 'графитовый фон')
        text = text.replace('с прозрачностью 60%', 'с прозрачностью 64%')
        text = text.replace('Дополнительный тёмный цвет брендбука.', 'Глубокий чёрный для дополнительных тёмных деталей.')
    (DEST / path.name).write_text(text)

print(f'Built {DEST.relative_to(ROOT)} from {SOURCE.relative_to(ROOT)}; shared media and fonts.')
