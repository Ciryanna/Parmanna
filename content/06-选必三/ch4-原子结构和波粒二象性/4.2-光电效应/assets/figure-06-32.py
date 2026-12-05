# 绘图源码：选必三 §4.2 图1（长方形窗口完整描边，两侧管壁用同一方向延伸）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from art_common import pt, text, vector, viewport
from drawing import BLUE, INK, RED, RULE
from math_labels import formula

def photoelectric_circuit(fig, _):
    with viewport(fig, 600, 601):
        cx, cy, tilt = 178, 84, 32
        dx, dy = math.cos(math.radians(tilt)), math.sin(math.radians(tilt))
        depth, half_height, shoulder = 10.5, 42, 154
        upper, lower = [(cx+depth*dx-offset*dy, cy+depth*dy+offset*dx)
                        for offset in (-half_height, half_height)]
        upper_join, lower_join = (x+(shoulder-y)*dx/dy for x, y in (upper, lower))
        fig.path(f"M153 {shoulder}H{lower_join:.3f}L{lower[0]:.3f} {lower[1]:.3f}"
                 f"L{upper[0]:.3f} {upper[1]:.3f}L{upper_join:.3f} {shoulder}"
                 "H429Q452 154 452 170V268H153Z",
                 "#e5eef6", BLUE, pt(fig, .85))
        fig.line(173, 174, 173, 242, INK, pt(fig, 1.1))
        fig.line(430, 174, 430, 242, INK, pt(fig, 1.1))
        for y, x in [(193, 357), (223, 385)]:
            fig.circle(x, y, 10, "#efd5da", RED)
            text(fig, x, y+5, "−", 6.8, color=RED)
            vector(fig, x-14, y, x-62, y, BLUE, size=.65)
        fig.group(f"translate({cx} {cy}) rotate({tilt})")
        for y in (-12, 12):
            fig.line(-111, y, -depth, y, RED, pt(fig, .85))
            vector(fig, depth, y, 163, y, RED, size=.85)
        fig.rect(-depth, -half_height, depth*2, half_height*2, "#c0d7e8", BLUE, pt(fig, .85))
        fig.end()
        fig.path("M173 206H43V530H264M430 206H539V258M539 330V393H296V423"
                 "M43 349H261M325 349H539M43 447H253M353 447H539V530H397M274 530H347",
                 stroke=INK, width=pt(fig, .85))
        battery(fig, 269, 530)
        fig.line(347, 530, 397, 511, INK)
        fig.circle(539, 294, 36, "#ffffff", fig.dark, pt(fig, .85))
        formula(fig, 539, 294, '"µA"', 7.6, max_width=52, color=fig.dark)
        meter(fig, 293, 349, 32, "V")
        resistor(fig, 253, 432, 100, 29)
        vector(fig, 296, 408, 296, 431, fig.accent, size=.65)
        for x, y, label in [(62, 86, "光束"), (257, 49, "窗口"), (207, 198, "A"), (408, 197, "K")]:
            text(fig, x, y, label, 8.2)
        fig.line(228, 45, upper[0]-9, upper[1]+2, RULE, pt(fig, .40))


def meter(fig, x, y, r, label):
    fig.circle(x, y, r, "#fff", fig.dark, pt(fig, .85))
    text(fig, x, y + pt(fig, 3), label, color=fig.dark)


def resistor(fig, x, y, w, h):
    fig.rect(x, y, w, h, fig.tint, fig.dark, pt(fig, .85))


def battery(fig, x, y, vertical=False):
    fig.group(f"translate({x} {y}) rotate({90 if vertical else 0})")
    fig.line(-5, -19, -5, 19, INK)
    fig.line(5, -12, 5, 12, INK, pt(fig, 1.1))
    fig.end()
