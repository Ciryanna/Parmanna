# 绘图源码：必修三 §9.2 图1（毛皮标签与图形拉开距离）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, viewport
from drawing import BLUE, RULE

def two_attractions(fig, _):
    with viewport(fig, 600, 243):
        fig.line(300, 10, 300, 194, fig.mid, pt(fig, .40))
        text(fig, 19, 28, "磁石吸铁", 9.1, align="left", role="heading")
        text(fig, 327, 28, "带电体吸纸屑", 9.1, align="left", role="heading")
        fig.path("M33 91L72 61L143 71L152 128L102 156L36 139Z", "#9b9b9e", fig.dark, pt(fig, .85))
        text(fig, 68, 89, "N", 8.5, color="#ffffff")
        text(fig, 98, 143, "S", 8.5, color="#ffffff")
        for y in (90, 112, 134):
            fig.line(156, y, 230, y-8, BLUE)
            fig.circle(231, y-8, 3.2, "#ffffff", BLUE)
        text(fig, 206, 64, "铁针", 8.7, color=BLUE)
        text(fig, 98, 184, "磁石", 8.7)
        fig.rect(333, 81, 242, 25, fig.tint, fig.dark, pt(fig, .85), 5)
        text(fig, 454, 70, "摩擦过的塑料尺", 8.7, color=fig.dark)
        for x in (360, 395, 437, 488, 547):
            fig.circle(x, 118+(x%5), 2.7, "#99683f", "none")
        fig.rect(335, 130, 84, 43, "#ecefee", RULE, pt(fig, .85), 4)
        text(fig, 377, 198, "毛皮", 8.7)
        text(fig, 300, 229, "现象相似，本质不同：一个靠磁力，一个靠静电力。", 8.8, color=fig.dark)
