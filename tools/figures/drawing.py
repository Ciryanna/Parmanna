"""独立 SVG 制图。字号与线宽按最终缩放后的纸上尺寸设置。"""

import math
import os
import re
from functools import lru_cache
from pathlib import Path
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont


ACCENTS = ("#1f7f7d", "#356e98", "#806496", "#965665", "#8e603f", "#5c7a5a")
INK = "#283137"
RULE = "#899497"
GRID = "#dce2e2"
RED = "#a64846"
BLUE = "#365f8c"
SVG = "http://www.w3.org/2000/svg"
XLINK = "http://www.w3.org/1999/xlink"
STROKE_WIDTHS = (.40, .65, .85, 1.10)

ET.register_namespace("", SVG)
ET.register_namespace("xlink", XLINK)


def blend(a, b, amount):
    first, second = (bytes.fromhex(value.lstrip("#")) for value in (a, b))
    return "#" + bytes(round(x * (1 - amount) + y * amount) for x, y in zip(first, second)).hex()


PROJECT_FONTS = Path(__file__).resolve().parents[2] / "字体"
FONT_DIRS = [Path(p) for p in os.environ.get("XIAO_FONTS", "").split(os.pathsep) if p] + [
    PROJECT_FONTS, Path.home() / "AppData/Local/Microsoft/Windows/Fonts", Path("C:/Windows/Fonts")]


def find_font(name):
    """字体按顺序查找：环境变量 XIAO_FONTS、项目根目录的“字体”文件夹、用户字体、系统字体。"""
    for folder in FONT_DIRS:
        if (folder / name).is_file():
            return folder / name
    raise FileNotFoundError(f"找不到字体 {name}；请放进项目根目录的“字体”文件夹，或设置环境变量 XIAO_FONTS")


@lru_cache(maxsize=None)
def face(role, char):
    if role == "italic":
        return load_font(find_font("STIXTwoText-Italic.ttf"))
    if role == "math":
        return load_font(find_font("STIXTwoMath-Regular.ttf"))
    if "⺀" <= char <= "￿":
        path = find_font("NotoSansSC-VF.ttf" if role == "heading" else "NotoSerifSC-VF.ttf")
        return load_font(path, 550 if role == "heading" else 400)
    return load_font(find_font("STIXTwoText-SemiBold.ttf" if role == "heading" else "STIXTwoText-Regular.ttf"))


@lru_cache(maxsize=None)
def load_font(path, weight=None):
    font = TTFont(path, lazy=True)
    units = font["head"].unitsPerEm
    return font.getBestCmap(), font.getGlyphSet(location={"wght": weight} if weight else None), units


@lru_cache(maxsize=8192)
def glyph(char, role):
    cmap, glyphs, units = face(role, char)
    if ord(char) not in cmap:
        cmap, glyphs, units = face("math", char)
    if ord(char) not in cmap:
        raise ValueError(f"缺字形 {char!r} (U+{ord(char):04X})")
    name = cmap[ord(char)]
    pen = SVGPathPen(glyphs, ntos=lambda x: f"{x:.3f}".rstrip("0").rstrip(".") if x else "0")
    glyphs[name].draw(pen)
    bounds = BoundsPen(glyphs)
    glyphs[name].draw(bounds)
    return pen.getCommands(), glyphs[name].width / units, units, bounds.bounds


def clean(n):
    return f"{n:.3f}".rstrip("0").rstrip(".")


def transform_scale(value):
    """Area scale for nonuniform groups, exact for rotation and uniform scale."""
    factor = 1.0
    for kind, args in re.findall(r"(scale|matrix)\(([^)]+)\)", value):
        nums = [float(item) for item in re.split(r"[\s,]+", args.strip())]
        if kind == "scale":
            determinant = nums[0] * nums[-1]
        else:
            a, b, c, d = nums[:4]
            determinant = a*d - b*c
        factor *= math.sqrt(abs(determinant))
    return factor


def normalize_strokes(node, scale):
    if node.get("data-math") or node.tag in {f"{{{SVG}}}defs", f"{{{SVG}}}clipPath"}:
        return
    transform = node.get("transform")
    if transform and ("scale(" in transform or "matrix(" in transform):
        scale *= transform_scale(transform)
    value = node.get("stroke-width")
    if value and scale and node.get("stroke") != "none":
        old = float(value) * scale
        if 0 < old < 1.85:
            standard = min(STROKE_WIDTHS, key=lambda width: abs(width-old))
            node.set("stroke-width", clean(standard / scale))
    for child in node:
        normalize_strokes(child, scale)


UNITS = {"m", "cm", "mm", "km", "nm", "μm", "s", "ms", "V", "A", "mA", "μA", "N", "J", "W", "kg", "g",
         "Hz", "kHz", "K", "T", "eV", "Pa", "C", "mC", "μF", "F", "mol", "cd", "h", "min"}
PLAIN_WORDS = {"sin", "cos", "tan", "ln", "log", "min", "max", "eV", "Hz", "kg", "mol", "cd", "Pa", "cm", "mm", "km", "nm"}
NO_AUTO_ITALIC = {"01-22", "01-31", "01-52"}
ITALIC_ALL = {"03-27", "03-68", "06-14"}
PERIOD_T = {"04-17", "06-43"}  # 横轴 T、2T、3T 是周期，不是特斯拉
SYMBOL_PRODUCTS = {"mg", "mv", "qB", "kma", "pV", "qE", "qU", "Ed", "qEd", "Ir", "IR", "vt"}  # 物理量乘积，整体斜体
SUBSUP = re.compile(r"[\^_](?:\{[^{}]+\}|[\w+−\-])")


def char_roles(value, role, figure=""):
    """逐字决定字体：单个拉丁字母变量用斜体，数字或斜杠后的单位用正体。"""
    roles = [role] * len(value)
    if role == "plain" or value.strip() in ("N", "S"):
        return roles
    if role not in ("body", "heading", "italic") or figure in NO_AUTO_ITALIC:
        return roles
    inside = [False] * len(value)
    for m in SUBSUP.finditer(value):
        for i in range(m.start(), m.end()):
            inside[i] = True
        sub = m.group()[1:].strip("{}")
        if role == "italic" and len(sub) >= 2 and sub.isascii() and sub.isalpha():
            # max、out、cc 这类缩写下标用正体
            for i in range(m.start() + 1, m.end()):
                if value[i] not in "{}":
                    roles[i] = "body"
        if sub in ("x", "y", "z"):
            for i in range(m.start() + 1, m.end()):
                if value[i] not in "{}":
                    roles[i] = "italic"
    upright = "body" if role == "italic" else role
    for m in re.finditer(r"[A-Za-zμ]+", value):
        start, end = m.span()
        if inside[start]:
            continue
        token = m.group()
        before = value[:start].rstrip()
        after = value[end:]
        last = before[-1] if before else ""
        slash_unit = False
        if last == "/":
            earlier = before[:-1].rstrip()
            slash_unit = bool(earlier) and (earlier[-1].isalpha() or earlier[-1] == ")")
        digit_unit = last.isdigit() and (value[start - 1] == " " or token in UNITS)
        ratio_unit = token in UNITS and re.match(r"/\s*(?:" + "|".join(sorted(UNITS, key=len, reverse=True)) + r")(?![A-Za-zμ])", after) is not None
        unit = token in UNITS and (slash_unit or digit_unit or last == "·" or ratio_unit)
        if token in UNITS and last == "/" and slash_unit:
            unit = True
        if token == "T" and figure in PERIOD_T:
            unit = False
        if unit and figure not in ITALIC_ALL:
            kind = upright
        elif role == "italic":
            kind = "italic"
        elif figure in ITALIC_ALL and token not in PLAIN_WORDS:
            kind = "italic"
        elif len(token) == 1 and token.isascii():
            keep = last in ("°", "(", "（") and after[:1] in (")", "）") or last == "°" or re.match(r"\s*(极|射|型|形)", after) is not None
            kind = upright if keep else "italic"
        elif token in SYMBOL_PRODUCTS or (token == "μF" and after[:1] == "_"):
            kind = "italic"
        else:
            continue
        for i in range(start, end):
            roles[i] = kind
    if role == "italic":
        # 斜体量里的数字与括号、斜线、运算符保持正体（v²/(2a) 里的 2 不斜）
        for i, ch in enumerate(value):
            if roles[i] == "italic" and (ch.isdigit() or ch in "()（）/+−-=,.·"):
                roles[i] = upright
    return roles


def line_layout(value, size, role, figure=""):
    roles = char_roles(value, role, figure)
    runs, pen_x, cursor = [], 0.0, 0
    for piece in re.split(r"([\^_](?:\{[^{}]+\}|[\w+−\-]))", value):
        if not piece:
            continue
        subscript, superscript = piece.startswith("_"), piece.startswith("^")
        offset = 0
        if subscript or superscript:
            offset = 1
            part = piece[1:]
            if part.startswith("{"):
                offset, part = 2, part[1:-1]
        else:
            part = piece
        em = size * (0.68 if subscript or superscript else 1)
        raised = size * (-0.19 if subscript else 0.43 if superscript else 0)
        for k, char in enumerate(part):
            outline, advance, units, bounds = glyph(char, roles[cursor + offset + k])
            if outline:
                runs.append((outline, pen_x, raised, em / units, bounds))
            pen_x += advance * em
        cursor += len(piece)
    return runs, pen_x


class Drawing:
    def __init__(self, row, width=600):
        self.row = row
        self.w = width
        self.h = self.w * row["pixels"][1] / row["pixels"][0]
        self.accent = ACCENTS[int(row["id"][:2]) - 1]
        self.dark = blend(self.accent, INK, 0.42)
        self.tint = blend(self.accent, "#ffffff", 0.89)
        self.mid = blend(self.accent, "#ffffff", 0.62)
        self.paper_units = self.w / (row["width_mm"] * 72 / 25.4)
        self.line_width = 0.65 * self.paper_units
        self.items = []

    def add(self, item):
        self.items.append(item)

    def group(self, transform):
        self.add(f'<g transform="{transform}">')

    def end(self):
        self.add("</g>")

    def finish(self, path):
        title = escape(f'{self.row["id"]} §{self.row["section"]} {self.row["number"]}')
        width, height = clean(self.w), clean(self.h)
        contents = "\n".join(self.items)
        root = ET.fromstring(
            f'<svg xmlns="{SVG}" xmlns:xlink="{XLINK}" width="{width}" height="{height}" viewBox="0 0 {width} {height}">\n'
            f"<title>{title}</title>\n{contents}\n</svg>"
        )
        normalize_strokes(root, 1 / self.paper_units)
        path.write_text(ET.tostring(root, encoding="unicode") + "\n", encoding="utf-8")

    def style(self, fill="none", stroke=INK, width=None, dash=None):
        attr = f'fill="{fill}"'
        if stroke != "none":
            w = self.line_width if width is None else width
            attr += f' stroke="{stroke}" stroke-width="{clean(w)}" stroke-linecap="round" stroke-linejoin="round"'
        if dash:
            attr += f' stroke-dasharray="{dash}"'
        return attr

    def path(self, d, fill="none", stroke=INK, width=None, dash=None):
        self.add(f'<path d="{d}" {self.style(fill, stroke, width, dash)}/>')

    def rect(self, x, y, w, h, fill="none", stroke=INK, width=None, radius=0):
        self.add(f'<rect x="{clean(x)}" y="{clean(y)}" width="{clean(w)}" height="{clean(h)}" rx="{clean(radius)}" {self.style(fill, stroke, width)}/>')

    def circle(self, x, y, r, fill="none", stroke=INK, width=None):
        self.add(f'<circle cx="{clean(x)}" cy="{clean(y)}" r="{clean(r)}" {self.style(fill, stroke, width)}/>')

    def ellipse(self, x, y, rx, ry, fill="none", stroke=INK, width=None):
        self.add(f'<ellipse cx="{clean(x)}" cy="{clean(y)}" rx="{clean(rx)}" ry="{clean(ry)}" {self.style(fill, stroke, width)}/>')

    def line(self, x, y, u, v, color=INK, width=None, dash=None):
        self.path(f"M{clean(x)} {clean(y)}L{clean(u)} {clean(v)}", stroke=color, width=width, dash=dash)

    def polyline(self, points, stroke=INK, width=None, dash=None, fill="none"):
        tags = " ".join(f"{clean(x)},{clean(y)}" for x, y in points)
        tag = "polygon" if fill != "none" else "polyline"
        self.add(f'<{tag} points="{tags}" {self.style(fill, stroke, width, dash)}/>')

    def arrow(self, x, y, u, v, color=INK, width=None, head=7, dash=None):
        angle = math.atan2(v - y, u - x)
        a, b = math.cos(angle), math.sin(angle)
        tail_x, tail_y = u - a * head * 0.9, v - b * head * 0.9
        self.line(x, y, tail_x, tail_y, color, width, dash)
        self.polyline([(u, v), (tail_x - b * head * 0.43, tail_y + a * head * 0.43),
                       (tail_x + b * head * 0.43, tail_y - a * head * 0.43)], "none", fill=color)

    def label(self, x, y, value, size=20, color=INK, align="middle", role="body", max_width=None, rotate=0):
        if role == "body" and re.fullmatch(r"[A-Za-z]{1,2}(_\w|_\{\w+\})?", value) and value not in {"N", "S", "NS", "SN"}:
            role = "italic"  # 单个拉丁字母变量一律斜体，与正文一致
        runs, length = line_layout(value, size, role, self.row["id"])
        scale = min(1, max_width / length) if max_width and length else 1
        # 纸上字号不低于 6.8 pt（不处理 04-23 这类按像素定尺的图）
        floor = 6.8 * self.paper_units
        if 2 < size and size * scale < floor and size * scale > floor * 0.5 and self.row["id"] != "04-23":
            scale = floor / size
        hshift = {"left": 0, "middle": length / 2, "right": length}[align]
        if rotate:
            self.group(f"rotate({clean(rotate)} {clean(x)} {clean(y)})")
        self.add(f'<g fill="{color}" aria-label="{escape(value, {chr(34): "&quot;"})}">')
        for outline, pen_x, raised, em, _ in runs:
            at_x = clean(x + (pen_x - hshift) * scale)
            at_y = clean(y - raised * scale)
            actual = em * scale
            self.add(f'<path d="{outline}" transform="translate({at_x} {at_y}) scale({actual:.7f} {-actual:.7f})"/>')
        self.end()
        if rotate:
            self.end()

    def lines(self, x, y, value, size=20, color=INK, role="body", max_width=None,
              align="middle", leading=1.26):
        lines = value.split("\n")
        top = y - (len(lines) - 1) * size * leading / 2 + size * 0.35
        for i, line in enumerate(lines):
            self.label(x, top + i * size * leading, line, size, color, align, role, max_width)

    def card(self, x, y, w, h, value, size=18, active=False, fill=None):
        self.rect(x, y, w, h, fill or (self.tint if active else "#ffffff"),
                  self.accent if active else RULE, radius=3)
        self.lines(x + w / 2, y + h / 2, value, size, self.dark if active else INK, max_width=w - 12)
