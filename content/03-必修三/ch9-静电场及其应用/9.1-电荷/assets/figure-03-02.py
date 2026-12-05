# 绘图源码：必修三 §9.1 图2（重新排版 A、B 两半及其他标注）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import dimension, guide, pt, text, viewport
from drawing import RED, RULE
from math_labels import formula

def conductor(fig, _):
    with viewport(fig, 600, 315):
        text(fig, 179, 31, "枕形导体（A、B 两半）", 9.4)
        fig.line(108, 42, 108, 96, RULE)
        for x, top, bottom in [(124, 162, 272), (287, 162, 272), (492, 173, 272)]:
            fig.rect(x-10, top, 20, bottom-top, "#e8ebed", RULE)
            fig.ellipse(x, bottom, 48, 10, "#51545b", "none")
        fig.rect(25, 95, 351, 78, fig.mid, fig.dark, pt(fig, .85), 38)
        guide(fig, 201, 100, 201, 168, fig.dark)
        for x, char in [(113, "A"), (287, "B")]:
            formula(fig, x, 135, char, 10.3)
        fig.path("M424 140V166C424 194 562 194 562 166V140Z", "#c5cbd0", fig.dark)
        fig.ellipse(493, 140, 69, 20, "#e8ecef", fig.dark, pt(fig, .85))
        guide(fig, 376, 105, 376, 88, RULE)
        guide(fig, 424, 127, 424, 88, RULE)
        dimension(fig, 378, 92, 422, 92, RED)
        text(fig, 400, 75, "不接触", 8.8, color=RED)
        text(fig, 507, 40, "金属盘", 9)
        fig.line(498, 51, 495, 114, RULE)
        text(fig, 178, 304, "绝缘支架", 9)
        fig.line(159, 286, 134, 248, RULE)
