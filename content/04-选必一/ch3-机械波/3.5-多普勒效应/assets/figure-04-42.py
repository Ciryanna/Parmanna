# 绘图源码：选必一 §3.5 图3（重画移动波源的连续波前，移开波源文字与指向线的重叠）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, vector, viewport
from drawing import BLUE, RED, RULE

def doppler(fig, _):
    with viewport(fig, 600, 386):
        x, y = 335, 197
        for n in range(1, 7):
            center = x-13*n
            fig.circle(center, y, 23*n, "none", fig.accent, pt(fig, .65))
        fig.circle(x, y, 7, RED, "none")
        vector(fig, x+9, y, 443, y, BLUE, size=.85)
        text(fig, 453, 190, "波源运动方向", 8.3, align="left")
        fig.path(f"M{x} {y+11}L{x+55} 254H{x+78}", stroke=RULE, width=pt(fig, .40))
        text(fig, x+86, 258, "波源", 8.5, align="left", color=RED)
        text(fig, 469, 106, "前方密集，频率高", 8.5, color=RED)
        text(fig, 128, 364, "后方稀疏，频率低", 8.5)
