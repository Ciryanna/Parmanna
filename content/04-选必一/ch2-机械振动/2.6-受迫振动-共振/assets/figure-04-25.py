# 绘图源码：选必一 §2.6 图2（重画振幅随驱动频率变化的曲线，并标出峰值和共振频率）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import axis, guide, pt, text, viewport
from drawing import INK, RED

def resonance(fig, _):
    with viewport(fig, 600, 475):
        l, r, bottom, top = 101, 551, 390, 82
        axis(fig, l, bottom, 576, 65)
        for i in range(7):
            val = .5*i
            y = bottom - (bottom-top)*val/3
            fig.line(l-8, y, l, y, INK, pt(fig, .45))
            if i:
                fig.line(l, y, r, y, fig.mid, pt(fig, .4))
            text(fig, l-13, y+9, f"{val:.1f}", 8, align="right")
        fig.path("M116 346C235 341 290 304 316 194C329 140 334 80 344 81"
                 "C355 82 355 126 368 184C395 301 440 357 547 373",
                 stroke=fig.accent, width=pt(fig, 1.10))
        guide(fig, 344, 84, 344, bottom, RED)
        fig.circle(344, 82, 4, RED, "none")
        text(fig, 296, 31, "振幅与驱动力频率的关系", 9.5, role="heading")
        text(fig, 24, 52, "振幅 A", 8.5, align="left")
        text(fig, 343, 430, "f_0", 9, role="italic")
        text(fig, 570, 465, "驱动力频率 f", 8.5, align="right")
        text(fig, 441, 126, "共振", 9, color=RED, role="heading")
        fig.lines(474, 212, "f_驱 = f_固\n振幅最大", pt(fig, 8.5), fig.dark)
