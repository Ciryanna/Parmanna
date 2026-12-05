# 绘图源码：选必一 §4.2 图1（重画折射、临界与全反射的三条光路，保留已校订的 48.8°）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from drawing import INK, RULE
from math_labels import formula

GREEN = "#2e8b57"
RAY_BLUE = "#2d6cb5"
RAY_RED = "#c0392b"

def critical_angle(fig, _):
    h = fig.h
    origin = (302, h * .44)
    x, y = origin
    n = 1.33
    c = math.asin(1 / n)
    fig.rect(8, y, 584, h * .375, fig.tint, "none")
    fig.line(8, y, 592, y, INK, 2.0)
    fig.line(x, 22, x, h * .815, RULE, 1.3, "6 5")
    fig.label(x + 10, 21, "法线", 20, fig.dark, "left")
    fig.label(17, y - 14, "空气", 20, fig.dark, "left")
    fig.label(17, y + 29, "水", 20, fig.dark, "left")
    for a, color in [(math.radians(24), RAY_BLUE), (c, GREEN), (math.radians(66), RAY_RED)]:
        d = 110
        fig.arrow(x - d * math.sin(a), y + d * math.cos(a), x, y, color, 2.35, 9)
        b = math.pi / 2 if a == c else math.asin(n * math.sin(a)) if a < c else math.pi - a
        d = 145 if a != c else 182
        fig.arrow(x, y, x + d * math.sin(b), y - d * math.cos(b), color, 2.35, 9)
    radius = 45
    left = x - radius * math.sin(c)
    bottom = y + radius * math.cos(c)
    fig.path(f"M{x} {y+radius} A{radius} {radius} 0 0 1 {left:.4f} {bottom:.4f}", stroke=GREEN, width=1.5)
    fig.label(x - 23, y + 62, "C", 22, GREEN, role="italic")
    fig.label(487, y - 9, "掠射", 20, GREEN)
    fig.label(453, y + 86, "全反射", 20, RAY_RED)
    fig.label(x + 78 * math.sin(math.asin(n * math.sin(math.radians(24)))) + 14, y - 78 * math.cos(math.asin(n * math.sin(math.radians(24)))) + 6, "折射", 20, RAY_BLUE, "left")
    formula(fig, 192, h-22, "sin C = frac(1, n)", 9.5, color=fig.dark)
    fig.label(270, h-16, "水中", 17, fig.dark, "left")
    formula(fig, 420, h-22, "n = 1.33 quad C approx 48.8 degree", 9.4, color=fig.dark)
