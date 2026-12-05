# 绘图源码：选必三 §5.5 图2（将强子、轻子、媒介子与希格斯粒子重排为并列分支）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt
from drawing import INK, RULE, blend

CONNECTOR = blend(INK, RULE, .46)

def particles(fig):
    h = fig.h
    ys = [h * (.15 + i * .235) for i in range(4)]
    branch(fig, 112, 195, h / 2, ys)
    node(fig, 5, h / 2 - 24, 107, 48, "粒子", 23, True)
    fig.label(6, 18, "按相互作用把粒子分成几类（示意）", 15, fig.dark, "left", "heading", max_width=185)
    descriptions = [
        ("强子：参与强相互作用", "介子（2 个夸克）、重子（3 个夸克）"),
        ("轻子：不参与强相互作用", "电子、μ 子、中微子"),
        ("媒介子：传递相互作用", "光子、胶子、W 与 Z 玻色子"),
        ("希格斯粒子：赋予质量", "2012 年由大型强子对撞机发现"),
    ]
    for y, (head, detail) in zip(ys, descriptions):
        height = h * .193
        box(fig, 196, y - height / 2, 398, height, True)
        fig.label(211, y - 3, head, 17, fig.dark, "left", "heading")
        fig.label(211, y + 18, detail, 16, INK, "left")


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
