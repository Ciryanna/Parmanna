# 绘图源码：选必一 §4.3 图3（重画双缝和屏幕，增加清晰区分的波前、光路和 P₀ 标记）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import arc, guide, pt, text, vector, viewport
from drawing import INK, RED

def double_slit(fig, _):
    with viewport(fig, 600, 557):
        plane, screen = 137, 463
        for y in (179, 384):
            vector(fig, 36, y, plane-13, y, RED, size=.85)
        fig.path("M137 88V170M137 188V375M137 393V485M463 66V479", stroke=INK, width=pt(fig, .85))
        for source, y in [("S_1", 179), ("S_2", 384)]:
            fig.circle(plane, y, 4.5, RED, "none")
            vector(fig, plane, y, screen-10, 280, RED, size=.65)
            text(fig, 98, y+39, source, 9, role="italic")
            for radius in range(48, 300, 43):
                arc(fig, plane, y, radius, radius, -32, 32, RED, .40, dash="7 5")
        fig.rect(screen+6, 274, 26, 12, fig.accent, "none")
        guide(fig, plane+18, 280, screen-16, 280)
        text(fig, 72, 114, "单色光", 9, role="heading")
        text(fig, plane, 536, "挡板", 9)
        text(fig, screen, 536, "屏幕", 9)
        text(fig, 523, 317, "P_0", 9, role="italic")
