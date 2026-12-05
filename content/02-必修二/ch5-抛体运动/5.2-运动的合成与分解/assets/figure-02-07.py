# 绘图源码：必修二 §5.2 图2（用三个位置展示蜡块上浮、玻璃管横移及两分运动合成的轨迹）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import guide, pt, text, vector, viewport
from drawing import RED, RULE

def wax_tube(fig, _):
    with viewport(fig, 600, 468):
        def tube(x, wax_y, ghost=False):
            fig.path(f"M{x-11} 51Q{x} 28 {x+11} 51V380"
                     f"Q{x} 405 {x-11} 380Z", "#fff" if ghost else fig.tint,
                     RULE if ghost else fig.dark, pt(fig, .85), "8 6" if ghost else None)
            fig.rect(x - 10, wax_y - 9, 20, 18, "#e7ab92", RED, pt(fig, .45))
        tube(70, 62)
        tube(193, 372)
        tube(348, 353)
        tube(481, 224, True)
        text(fig, 30, 71, "A", role="italic")
        for a, b in [((348, 353), (348, 224)), ((348, 353), (481, 353)), ((348, 353), (481, 224))]:
            vector(fig, *a, *b, fig.accent if b[1] == 353 or b[0] == 348 else RED)
        guide(fig, 348, 224, 481, 224)
        guide(fig, 481, 224, 481, 353)
        text(fig, 523, 228, "C", color=RED, role="italic")
        text(fig, 322, 366, "A", role="italic")
        for x, label in [(70, "甲"), (193, "乙"), (408, "丙")]:
            text(fig, x, 445, label, role="heading")
