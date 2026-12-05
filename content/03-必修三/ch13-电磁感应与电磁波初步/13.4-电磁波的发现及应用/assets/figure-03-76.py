# 绘图源码：必修三 §13.4 图2（重新绘制发射振子、火花间隙、电磁波和有缺口的接收振子）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import angles, arc, pt, text, viewport
from drawing import INK, RED, RULE

def hertz_setup(fig, _):
    with viewport(fig, 600, 232):
        fig.rect(14, 62, 71, 98, fig.tint, fig.dark, pt(fig, .85))
        for y in range(77, 148, 17):
            fig.line(27, y, 72, y, RULE)
        fig.path("M85 90H153V108H184M85 141H153V128H184", stroke=INK)
        for y in (105, 133):
            fig.circle(185, y, 7.5, "#f4ddd4", RED)
        fig.path("M185 113l-4 8 7 -4 -3 8", stroke=RED)
        for i in range(3):
            y = 105 + i*15
            fig.path(f"M212 {y}Q234 {y-12} 258 {y}T306 {y}T354 {y}T402 {y}",
                     stroke=fig.accent, width=pt(fig, .65))
        arc(fig, 517, 113, 48, 48, -73, 253, fig.dark, .85)
        for angle in (-73, 253):
            x, y = angles(517, 113, 48, 48, angle, angle)[0]
            fig.circle(x, y, 4.2, "#f9e6cf", "#9a6b45")
        for x, y, s in [(55, 188, "感应圈"), (166, 164, "发射振子"), (193, 74, "火花间隙"),
                        (301, 83, "电磁波"), (517, 194, "接收振子（缺口）")]:
            text(fig, x, y, s, 8.6)
