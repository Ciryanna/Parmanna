# 绘图源码：必修三 §12.1 图5（总电压标上方，电阻两端电压标下方）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import dimension, guide, pt, vector, viewport
from drawing import INK, RULE
from math_labels import formula

def motor_equivalent(fig, _):
    with viewport(fig, 600, 415):
        for y, kind in [(121, "M"), (292, "M′")]:
            fig.line(53, y, 547, y, INK)
            vector(fig, 88, y, 147, y, fig.accent, size=.85)
            fig.circle(221, y, 32, "#ffffff", fig.dark)
            formula(fig, 221, y, kind, 9)
            formula(fig, 111, y+37, "I", 8.8)
            for x in (155, 502):
                guide(fig, x, y-21, x, y-68)
            dimension(fig, 155, y-57, 502, y-57, RULE)
            formula(fig, 327, y-78, "U", 9.3)
        resistor(fig, 365, 276, 114, 32)
        formula(fig, 422, 292, "R", 8.8, color=fig.dark)
        for x in (365, 479):
            guide(fig, x, 311, x, 358, fig.accent)
        dimension(fig, 365, 354, 479, 354, fig.accent)
        formula(fig, 422, 382, "U_R", 8.8, color=fig.dark)


def resistor(fig, x, y, w, h):
    fig.rect(x, y, w, h, fig.tint, fig.dark, pt(fig, .85))
