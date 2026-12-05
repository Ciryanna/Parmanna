# 绘图源码：选必三 §2.1 图1（重画球形储气容器、细管和液面，标明升温时液面方向）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, vector, viewport
from drawing import RED, RULE

def gas_thermometer(fig, _):
    with viewport(fig, 600, 613):
        fig.path("M92 455V558H516V455", stroke=fig.dark, width=pt(fig, .85))
        fig.rect(93, 486, 422, 70, "#b6d4e6", "none")
        fig.path("M273 239V535M325 239V535", stroke=fig.dark, width=pt(fig, .85))
        fig.circle(299, 155, 88, "#fff", fig.dark, pt(fig, .85))
        fig.rect(276, 404, 46, 131, "#a5cadd", "none")
        text(fig, 300, 168, "空气", 9.5)
        text(fig, 133, 533, "水", 9)
        vector(fig, 236, 329, 236, 400, RED, size=.85)
        fig.lines(128, 355, "温度升高\n液面下降", pt(fig, 8.7), RED)
        for a, b, label in [((381, 126), (424, 100), "圆球"), ((325, 283), (424, 259), "细管"),
                             ((323, 403), (424, 420), "液面")]:
            fig.line(*a, *b, RULE)
            text(fig, b[0]+10, b[1]+8, label, 8.6, align="left")
