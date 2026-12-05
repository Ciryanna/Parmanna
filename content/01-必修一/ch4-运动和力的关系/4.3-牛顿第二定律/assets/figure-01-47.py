# 绘图源码：必修一 §4.3 图3（把比例实验、单位选择和牛顿的定义排成三步流程）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from math import hypot
from art_common import pt
from drawing import INK, RULE, blend

CONNECTOR = blend(INK, RULE, .46)

def force_unit(fig):
    centered(fig, ["实验：a ∝ F，a ∝ 1/m\n→ F = kma", "k 由力的单位决定\n换单位，k 就变",
                   "定义 1 N = 1 kg·m/s^2\n→ k = 1"],
             5, fig.h * .58, footer="k = 1 不是推导出来的，是在定义单位时定下来的", active=(0, 2))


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


def centered(fig, boxes, y, h, title=None, footer=None, active=(), gap=15):
    w = (fig.w - 8 - gap * (len(boxes) - 1)) / len(boxes)
    xs = [4 + i * (w + gap) for i in range(len(boxes))]
    for i in range(len(boxes) - 1):
        arrow(fig, xs[i] + w + 2, y + h / 2, xs[i + 1] - 2, y + h / 2)
    for i, item in enumerate(boxes):
        node(fig, xs[i], y, w, h, item, min(18, h / 3.0), i in active)
    if title:
        fig.label(fig.w / 2, y * 0.70, title, 16, fig.dark, role="heading", max_width=fig.w - 12)
    if footer:
        fig.lines(fig.w / 2, y + h + (fig.h - y - h) / 2, footer, 15, fig.dark, max_width=fig.w - 12)
    return xs, w
