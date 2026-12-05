# 绘图源码：选必三 §1.4 图3（重画两个分子与分子间距，分开绘制引力和斥力方向）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import dimension, guide, pt, text, vector, viewport
from drawing import BLUE, RED

def molecule_forces(fig, _):
    with viewport(fig, 600, 334):
        for x, r, s, color in [(96, 46, "A", "#e9c9a1"), (381, 34, "B", fig.mid)]:
            fig.circle(x, 103, r, color, fig.dark, pt(fig, .85))
            text(fig, x, 113, s, 10, role="italic")
            guide(fig, x, 156, x, 216)
        vector(fig, 342, 100, 189, 100, BLUE)
        vector(fig, 420, 130, 493, 130, RED)
        text(fig, 264, 78, "引力 F", 9, color=BLUE)
        text(fig, 499, 169, "斥力 F", 9, color=RED)
        dimension(fig, 96, 213, 381, 213)
        text(fig, 238, 199, "r", 9, role="italic")
        text(fig, 300, 273, "r > r_0 时，引力大于斥力，合力为引力", 9, role="heading")
        text(fig, 300, 318, "r 越小，斥力增大得越快", 8.8)
