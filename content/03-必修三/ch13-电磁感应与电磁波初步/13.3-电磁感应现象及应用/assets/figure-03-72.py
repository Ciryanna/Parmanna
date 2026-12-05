# 绘图源码：必修三 §13.3 图3（重建磁通量变化、回路闭合与否的判定流程，区分电流和电动势）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from math import hypot
from art_common import pt
from drawing import INK, RULE, blend

CONNECTOR = blend(INK, RULE, .46)

def induction(fig):
    h = fig.h
    node(fig, 5, h * .36, 148, h * .34, "穿过回路的磁通量\nΦ 是否变化？", 16, True)
    node(fig, 203, h * .07, 143, h * .30, "回路是否闭合？", 16)
    node(fig, 203, h * .67, 143, h * .29, "无感应电流", 16)
    node(fig, 414, h * .07, 180, h * .30, "产生感应电流", 16, True)
    node(fig, 414, h * .61, 180, h * .30, "只有感应电动势", 16)
    for a, b, c, d, text in [(153, .47, 203, .22, "是"), (153, .59, 203, .81, "否"),
                               (346, .22, 414, .22, "是"), (346, .31, 414, .76, "否")]:
        arrow(fig, a + 2, b * h, c - 2, d * h)
        fig.label((a + c) / 2 + (0 if b == d else 4), (b + d) / 2 * h - 8, text, 14, fig.dark)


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
