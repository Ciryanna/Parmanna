# 绘图源码：必修二 §8.4 图3（重画两侧斜面的轮廓，标齐 A、B 与等高虚线）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import guide, pt, text, viewport
from drawing import INK

def paired_slopes(fig, _):
    with viewport(fig, 600, 355):
        fig.path("M20 18L213 304Q270 382 336 298L584 18", stroke=INK, width=pt(fig, 1.1))
        guide(fig, 37, 133, 531, 133)
        for x, y, v in [(121, 133, "A"), (467, 152, "B")]:
            fig.circle(x, y, 22, fig.tint, fig.dark, pt(fig, .85))
            text(fig, x + (-25 if v == "A" else 38), y + 52, v, 10, role="italic")
