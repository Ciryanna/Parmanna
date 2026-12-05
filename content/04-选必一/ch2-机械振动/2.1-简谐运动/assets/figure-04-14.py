# 绘图源码：选必一 §2.1 图2（重画弹簧伸长、平衡和压缩三个位置，共用平衡位置参考线）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import guide, pt, spring, text, vector, viewport
from drawing import INK, RULE

def spring_positions(fig, _):
    with viewport(fig, 600, 496):
        ref = 356
        guide(fig, ref, 52, ref, 420, fig.accent)
        for y, x in [(104, ref), (228, 433), (354, 281)]:
            fig.line(82, y, 516, y, RULE, pt(fig, .4))
            for x0 in (82, 516):
                fig.line(x0, y-23, x0, y+23, fig.dark, pt(fig, .85))
            spring(fig, 87, y, x-16, y, turns=19, radius=8)
            fig.circle(x, y, 16, fig.mid, fig.dark, pt(fig, .85))
        vector(fig, 82, 423, 530, 423, INK, size=.65)
        text(fig, ref, 465, "O", 9.5, role="italic")
        text(fig, 549, 446, "x", 9.5, role="italic")
