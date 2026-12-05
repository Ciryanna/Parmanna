# 绘图源码：选必一 §1.2 图1（重画变力曲线及时间微元，突出图线下的冲量面积）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import axis, dimension, pt, text, viewport
from drawing import RULE

def impulse_area(fig, _):
    with viewport(fig, 600, 488):
        x0, y0 = 93, 417
        axis(fig, x0, y0, 561, 55)
        text(fig, 65, 62, "F", 10, role="italic")
        text(fig, 567, 451, "t", 10, role="italic")
        text(fig, 62, 457, "O", 9, role="italic")
        points = [(144, 250), (173, 243), (202, 236), (231, 226), (260, 217), (289, 205),
                  (318, 193), (347, 188), (376, 185), (405, 190), (434, 201), (463, 222)]
        fig.polyline([(points[0][0], y0), *points, (points[-1][0], y0)], "none", fill=fig.tint)
        (xa, ya), (xb, yb) = points[7], points[8]
        fig.polyline([(xa, ya), (xb, yb), (xb, y0), (xa, y0)], "none", fill=fig.mid)
        for j, (x, y) in enumerate(points[:-1]):
            fig.line(x, y, x, y0, fig.accent if j in (7, 8) else RULE, pt(fig, .65 if j in (7, 8) else .4), None if j in (7, 8) else "6 5")
        fig.line(points[-1][0], points[-1][1], points[-1][0], y0, RULE, pt(fig, .4))
        fig.polyline(points, fig.accent, pt(fig, 1.10))
        dimension(fig, 347, 436, 376, 436, fig.accent)
        text(fig, 362, 478, "Δt", 10, color=fig.accent, role="italic")
        text(fig, 316, 125, "面积表示冲量", 9, role="heading")
