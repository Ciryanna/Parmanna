# 绘图源码：必修三 §13.3 图2（将导体、电磁场方向和运动方向画为相互垂直，对应导体切割磁感线的演示）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, vector, viewport
from drawing import BLUE, INK, RED, blend

def inductor_rails(fig, _):
    with viewport(fig, 600, 308):
        fig.path("M57 100H114V245H290V100H347V280H57Z", "#d7dce0", fig.dark, pt(fig, .85))
        for x, label, color in [(57, "N", RED), (290, "S", BLUE)]:
            fig.rect(x, 100, 57, 36, blend(color, "#ffffff", .78), color)
            text(fig, x+28, 126, label, 9, color=color)
        for y in (135, 163, 191):
            vector(fig, 125, y, 282, y, BLUE, size=.65, dash="7 6")
        fig.path("M201 103V41H509V132M201 220V234H509V184", stroke=INK)
        fig.line(201, 103, 201, 220, "#ffffff", pt(fig, 2.0))
        fig.line(201, 103, 201, 220, fig.dark, pt(fig, 1.10))
        for y in (103, 220):
            point(fig, 201, y)
        meter(fig, 509, 158, 26, "G")
        text(fig, 151, 122, "B", color=BLUE, role="italic")
        text(fig, 183, 100, "a", 8.5, role="italic")
        text(fig, 183, 222, "b", 8.5, role="italic")
        fig.circle(221, 211, 7, "#ffffff", RED, pt(fig, .65))
        fig.circle(221, 211, 2.4, RED, "none")
        text(fig, 308, 73, "⊙ v 垂直纸面向外", 8.5, color=RED)
        text(fig, 202, 302, "蹄形磁铁", 9)
        text(fig, 552, 164, "电流计", 9, align="left", max_width=47)


def meter(fig, x, y, r, label):
    fig.circle(x, y, r, "#fff", fig.dark, pt(fig, .85))
    text(fig, x, y + pt(fig, 3), label, color=fig.dark)


def point(fig, x, y, filled=True):
    fig.circle(x, y, pt(fig, 1.15), INK if filled else "#fff", INK)
