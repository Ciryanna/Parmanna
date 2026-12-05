# 绘图源码：必修二 §5.1 图5（重画程序转弯轨迹，在起飞、转弯、入轨位置分别标出速度和重力方向）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, vector, viewport
from drawing import BLUE, INK, RED

def rocket_turn(fig, _):
    with viewport(fig, 600, 218):
        fig.rect(10, 198, 580, 9, "#e5e8e9", "none")
        fig.line(10, 198, 590, 198, INK)
        fig.path("M32 198C77 119 143 68 226 43C307 18 445 17 585 17", stroke=fig.accent, width=pt(fig, 1.1))
        for (x, y, u, v) in [(72, 142, 101, 111), (225, 43, 268, 29), (505, 18, 550, 17)]:
            fig.circle(x, y, 4.3, "#fff", fig.dark)
            vector(fig, x, y, u, v, BLUE)
            vector(fig, x, y+5, x, y+35, RED)
        for x, y in [(106,114), (274,33), (559,23)]:
            text(fig, x, y, "v", 8.5, color=BLUE, role="italic")
        for x, y in [(82,179), (236,81), (516,55)]:
            text(fig, x, y, "g", 8.5, color=RED, role="italic")
        text(fig, 35, 36, "起飞段", role="heading", align="left")
        text(fig, 35, 56, "速度近竖直向上", 8.5, align="left")
        text(fig, 238, 123, "程序转弯段", role="heading", align="left")
        text(fig, 238, 143, "重力使速度方向逐渐偏转", 8.5, align="left")
        text(fig, 532, 112, "入轨段", role="heading")
        text(fig, 532, 133, "速度接近水平", 8.5)
