# 绘图源码：必修三 §12.4 图1（用分流带宽表现约四成电能和六成废热，并重排去向及数值）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import text, viewport

def thermal_sankey(fig, _):
    with viewport(fig, 600, 228):
        text(fig, 20, 24, "燃料化学能", 9, align="left", role="heading")
        text(fig, 479, 24, "电能", 9, role="heading")
        fig.rect(21, 46, 75, 143, fig.tint, fig.dark)
        fig.path("M96 46H484V103H96Z", fig.mid, fig.accent)
        fig.path("M96 103L484 132V218L96 189Z", "#f3e3d7", "#9b6847")
        text(fig, 310, 79, "做功", 8.5)
        text(fig, 309, 162, "废热", 8.5)
        text(fig, 58, 211, "100（示意）", 8.5)
        text(fig, 463, 78, "约 40", 8.5, align="right")
        text(fig, 463, 177, "约 60", 8.5, align="right")
        text(fig, 590, 78, "对外供电", 8.3, align="right")
        text(fig, 590, 177, "排入环境", 8.3, align="right")
