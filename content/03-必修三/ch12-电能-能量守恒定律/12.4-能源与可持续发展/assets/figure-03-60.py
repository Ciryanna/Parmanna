# 绘图源码：必修三 §12.4 图2（重建一次、二次能源的分支，将可再生和不可再生能源分两格列出）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt
from drawing import INK, RULE, blend

CONNECTOR = blend(INK, RULE, .46)

def energy_classification(fig):
    h = fig.h
    branch(fig, 84, 107, h * .47, [h * .24, h * .72])
    branch(fig, 303, 333, h * .24, [h * .12, h * .36])
    branch(fig, 303, 333, h * .72, [h * .72])
    node(fig, 4, h * .47 - 19, 80, 38, "能源", 21, True)
    node(fig, 107, h * .24 - 21, 196, 42, "一次能源\n（自然界直接取得）")
    node(fig, 107, h * .72 - 21, 196, 42, "二次能源\n（由一次能源转化）")
    for pos, value in [(.12, "可再生能源\n水能、风能、太阳能、生物质能"),
                       (.36, "不可再生能源\n煤、石油、天然气、核燃料"), (.72, "电力、氢能等")]:
        node(fig, 333, h * pos - 22, 263, 44, value, 16, pos != .72)
    fig.label(464, h - 7, "使用后大部分转化为环境的内能", 14, fig.dark)


def box(fig, x, y, w, h, active=False):
    fig.rect(x, y, w, h, fig.tint if active else "#ffffff",
             fig.accent if active else RULE, pt(fig, .65), radius=pt(fig, 1.15))


def node(fig, x, y, w, h, label, size=18, active=False):
    box(fig, x, y, w, h, active)
    line_count = label.count("\n") + 1
    size = min(max(size, pt(fig, 8.5)), pt(fig, 10), .81*h/(1.22*line_count))
    fig.lines(x + w/2, y + h/2, label, size, fig.dark if active else INK,
              max_width=w - pt(fig, 4), leading=1.22)


def branch(fig, start_x, end_x, y, ys):
    mid_x = (start_x + end_x) / 2
    fig.line(start_x, y, mid_x, y, CONNECTOR)
    fig.line(mid_x, min(y, *ys), mid_x, max(y, *ys), CONNECTOR)
    for yy in ys:
        fig.line(mid_x, yy, end_x, yy, CONNECTOR)
