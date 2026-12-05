# 绘图源码：必修三 §13.2 图2（重建磁场线和垂直于磁场的平面，重排面积与磁通量标注）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, vector, viewport
from drawing import RULE

def flux_plane(fig, _):
    with viewport(fig, 600, 571):
        text(fig, 300, 54, "磁通量", 10, role="heading")
        text(fig, 300, 109, "B 与平面垂直", 9)
        for x in range(74, 560, 66):
            vector(fig, x, 489, x, 149, RULE, size=.65)
        fig.rect(108, 325, 384, 26, fig.mid, fig.dark, pt(fig, .85), 2)
        fig.rect(212, 288, 176, 32, "#ffffff", "none")
        text(fig, 300, 316, "Φ = BS", 10, color=fig.dark, role="italic")
        text(fig, 302, 541, "平面面积为 S", 9)
        text(fig, 497, 145, "B", 8.5, role="italic")
