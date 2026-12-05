# 绘图源码：选必三 §3.3 图2（重排抽水蓄能的四步流程，另用箭头标记两处损耗）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from math import hypot
from art_common import pt
from drawing import INK, RED, RULE, blend

CONNECTOR = blend(INK, RULE, .46)

def pumped_storage(fig):
    h = fig.h
    xs, w = centered(fig, ["富余电能\n（夜间低谷）", "抽水到上库\n重力势能增加",
        "放水发电\n势能 → 电能", "返回电网\n（用电高峰）"], h * .22, h * .42,
        "存进去的电能 > 放出来的电能", active=(0, 3))
    for x, label in [(xs[0] + w + 7, "损耗（泵、管路）"),
                     (xs[1] + w + 7, "损耗（水轮机、发电机）")]:
        arrow(fig, x, h * .63, x, h * .84, RED)
        fig.label(x, h - 4, label, 14, RED)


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
