# 绘图源码：必修三 §13.4 图1（画出由近及远展开的波前）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from math import hypot
from art_common import arc, pt, text, viewport
from drawing import INK, RULE, blend
from math_labels import formula

CONNECTOR = blend(INK, RULE, .46)

def maxwell(fig):
    with viewport(fig, 600, 206):
        node(fig, 9, 47, 123, 66, "周期性变化\n的电场", active=True)
        node(fig, 207, 47, 120, 66, "周期性变化\n的磁场", active=True)
        arrow(fig, 136, 59, 203, 59)
        arrow(fig, 203, 99, 136, 99)
        text(fig, 170, 45, "激发", 8.5)
        text(fig, 170, 123, "激发", 8.5)
        arrow(fig, 345, 81, 485, 81, fig.accent)
        for r in (22, 40, 58):
            arc(fig, 386, 81, r, r, -90, 90, fig.accent, .85)
        text(fig, 544, 49, "电磁波", 9.6, role="heading", color=fig.dark)
        formula(fig, 544, 82, "c = lambda f", 10.0, color=fig.dark)
        text(fig, 544, 112, "不需介质", 8.7)
        text(fig, 434, 164, "波前由近及远传播", 9, color=fig.dark)
        text(fig, 167, 164, "变化的电场与磁场相互激发", 8.6)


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
