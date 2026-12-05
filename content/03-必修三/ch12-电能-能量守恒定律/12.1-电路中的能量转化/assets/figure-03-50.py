# 绘图源码：必修三 §12.1 图2（重建等电量符号、电荷移动方向和始末端电势差标记）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import dimension, guide, pt, text, vector, viewport
from drawing import INK, RED

def charge_work(fig, _):
    with viewport(fig, 600, 278):
        fig.path("M46 125Q153 49 268 121T548 119", stroke=fig.mid, width=31)
        fig.path("M46 125Q153 49 268 121T548 119", stroke=fig.accent, width=pt(fig, .85))
        for x, y, u, v in [(159, 90, 201, 95), (300, 140, 345, 153), (405, 155, 453, 148)]:
            vector(fig, x, y, u, v, fig.accent, size=.65)
        for x in (49, 548):
            fig.circle(x, 124, 24, "#fff5f2", RED, pt(fig, .85))
            text(fig, x, 136, "+", 9, color=RED)
            text(fig, x, 78, "q", 9.5, role="italic")
            guide(fig, x, 151, x, 240)
        dimension(fig, 49, 239, 548, 239, INK)
        text(fig, 300, 218, "U", 9.5, role="italic")
