# 绘图源码：必修一 §4.4 图2（把基本单位、牛顿的定义和三个导出单位排成分支流程）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from math import hypot
from art_common import pt
from drawing import INK, RULE, blend

CONNECTOR = blend(INK, RULE, .46)

def si_units(fig):
    h = fig.h
    arrow(fig, 218, h * .5, 239, h * .5)
    for i, item in enumerate(["J = N·m（功、能）", "W = J/s（功率）", "Pa = N/m^2（压强）"]):
        y = 4 + i * h / 3
        arrow(fig, 391, h * .5, 411, y + h * .14)
        node(fig, 413, y, 183, h * .27, item, 17)
    node(fig, 241, h * .5 - 34, 148, 68, "N = kg·m/s^2\n（力）", 18, True)
    box(fig, 4, 5, 213, h - 11, True)
    fig.lines(110, h * .16, "基本单位（7 个）", 17, fig.dark, "heading")
    fig.lines(110, h * .58, "长度 m　质量 kg　时间 s\n电流 A　温度 K\n物质的量 mol\n发光强度 cd", 15, max_width=201)


def box(fig, x, y, w, h, active=False):
    fig.rect(x, y, w, h, fig.tint if active else "#ffffff",
             fig.accent if active else RULE, pt(fig, .65), radius=pt(fig, 1.15))


def node(fig, x, y, w, h, label, size=18, active=False):
    box(fig, x, y, w, h, active)
    line_count = label.count("\n") + 1
    size = min(max(size, pt(fig, 8.5)), pt(fig, 10), .81*h/(1.22*line_count))
    fig.lines(x + w/2, y + h/2, label, size, fig.dark if active else INK,
              max_width=w - pt(fig, 4), leading=1.22)


def arrow(fig, x, y, u, v, color=CONNECTOR):
    fig.arrow(x, y, u, v, color, pt(fig, .65),
              head=min(pt(fig, 3.35), .68*hypot(u-x, v-y)))
