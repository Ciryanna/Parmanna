# 绘图源码：选必一 §2.3 图3（重画斜面、振子和沿斜面的弹簧，保留倾角与光滑条件）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import arc, pt, spring, text, viewport
from drawing import BLUE, RULE

def spring_slope(fig, _):
    with viewport(fig, 600, 410):
        fig.path("M45 354L546 79V354Z", "#f4f5f4", fig.dark, pt(fig, .85))
        for x in range(58, 550, 17):
            fig.line(x, 356, x-8, 373, RULE, pt(fig, .4))
        p, q = (133.2, 265.7), (529.2, 48.3)       # 球心（球与斜面相切）、弹簧与挡板的连接点
        spring(fig, 164, 249, *q, turns=18, radius=11)
        top, foot = (507.5, 8.9), (546, 79)         # 垂直于斜面的挡板
        fig.line(*foot, *top, fig.dark, pt(fig, 1.1))
        for i in range(1, 8):
            x, y = foot[0] + (top[0] - foot[0]) * i / 8, foot[1] + (top[1] - foot[1]) * i / 8
            fig.line(x, y, x + 19, y - 11, RULE, pt(fig, .4))
        fig.circle(*p, 35, fig.mid, fig.dark, pt(fig, .85))
        arc(fig, 45, 354, 123, 123, -28.75, 0, BLUE, .65)
        for x, y, s in [(177, 339, "θ"), (106, 224, "m"), (330, 122, "k")]:
            text(fig, x, y, s, 9, role="italic")
        text(fig, 384, 274, "光滑", 9)
