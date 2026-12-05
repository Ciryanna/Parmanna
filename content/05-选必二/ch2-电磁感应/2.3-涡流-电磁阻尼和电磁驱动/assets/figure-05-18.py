# 绘图源码：选必二 §2.3 图1（重画锅、线圈、玻璃面板及磁场线，将器件名称分开引注）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, vector, viewport
from drawing import BLUE, RULE

def induction_cooktop(fig, _):
    with viewport(fig, 600, 296):
        fig.path("M67 42H338L323 119H80Z", "#d8e5ed", fig.dark, pt(fig, .85))
        fig.path("M69 49H53Q33 49 33 60Q33 71 54 71H69M337 49H353Q374 49 374 60Q374 71 351 71H337",
                 stroke=fig.dark)
        fig.rect(26, 121, 348, 15, "#f1e6d4", "#907a5d", pt(fig, .85))
        for x in range(55, 360, 37):
            fig.circle(x, 158, 11, "#fff4e5", "#9d6540")
            fig.path(f"M{x-6} 152l12 12m0 -12l-12 12", stroke="#9d6540", width=pt(fig, .65))
        for xl, xr, yt, yb in [(77, 326, 75, 262), (122, 284, 90, 240), (168, 241, 106, 213)]:
            fig.path(f"M{xl+13} {yt}H{xr-13}Q{xr} {yt} {xr} {yt+13}V{yb-13}"
                     f"Q{xr} {yb} {xr-13} {yb}H{xl+13}Q{xl} {yb} {xl} {yb-13}V{yt+13}"
                     f"Q{xl} {yt} {xl+13} {yt}Z", stroke=BLUE, width=pt(fig, .4), dash="5 4")
            vector(fig, xl, 150, xl, 132, BLUE, size=.65)
            vector(fig, xr, 131, xr, 150, BLUE, size=.65)
        for x, y, u, v, s in [(330, 56, 428, 33, "铁质锅"), (367, 130, 428, 107, "陶瓷玻璃面板"),
                               (351, 159, 428, 170, "线圈"), (323, 254, 428, 242, "磁感线")]:
            fig.line(x, y, u, v, RULE)
            text(fig, 437, v+5, s, 8.5, align="left", max_width=155)
