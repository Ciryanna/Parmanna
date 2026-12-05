# 绘图源码：选必一 §4.1 图2（用统一光路重画入射、反射和折射，标清界面、法线及交点）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import guide, pt, text, vector, viewport
from drawing import INK, RED

def refraction(fig, _):
    with viewport(fig, 600, 478):
        ox, oy = 291, 227
        fig.rect(18, oy, 564, 237, "#e3ecf3", "none")
        fig.line(18, oy, 582, oy, INK, pt(fig, .85))
        guide(fig, ox, 37, ox, 459)
        for a, b in [((45, 83), (ox, oy)), ((ox, oy), (537, 83)), ((ox, oy), (446, 425))]:
            fig.line(*a, *b, RED, pt(fig, 1.10))
            positions = [(a[0] + (b[0]-a[0])*t, a[1] + (b[1]-a[1])*t) for t in (.35, .54)]
            vector(fig, *positions[0], *positions[1], RED)
        for x, y, s in [(45, 60, "介质 1"), (50, 426, "介质 2"), (87, 186, "入射光线"),
                        (488, 64, "反射光线"), (502, 411, "折射光线")]:
            text(fig, x, y, s, 8.8)
        for x, y, s in [(ox,29,"N"),(ox,472,"N′"),(266, 263,"O")]:
            text(fig, x, y, s, 9.5, role="italic")
