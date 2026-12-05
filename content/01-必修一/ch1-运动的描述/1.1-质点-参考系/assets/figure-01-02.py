# 绘图源码：必修一 §1.1 图2（分别绘制地面视角和车厢视角中的乘客、雨线、车身及运动方向）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import INK, RULE

def rain_reference(fig, _):
    h = fig.h
    brown = "#945022"
    ground = h - 5
    fig.line(5, ground, 595, ground, INK, 2.2)
    for x, y in [(15, 21), (45, 29), (12, 72), (43, 95), (187, 18), (215, 58), (291, 52)]:
        fig.line(x, y, x + 14, y + 46, fig.accent, 1.6, "4 3")
    fig.path("M44 91Q72 66 108 91Z", fig.tint, INK, 1.7)
    fig.path("M57 91L76 77L97 91M76 77V118L62 129", stroke=INK, width=1.6)
    fig.circle(61, 112, 9, "#ffffff", INK, 1.6)
    fig.path(f"M61 122V{ground-25}L49 {ground}M61 {ground-25}L74 {ground}", stroke=INK, width=1.8)
    fig.arrow(259, 34, 244, 78, fig.accent, 2.2, 9)
    fig.label(257, 24, "雨滴速度", 17, fig.dark)
    fig.rect(321, 65, 256, 90, "#ffffff", INK, 2, 7)
    for x in [341, 467]:
        fig.rect(x, 79, 82, 41, fig.tint, fig.accent, 1.3, 5)
    for x in [368, 527]:
        fig.circle(x, ground - 11, 11, "#ffffff", INK, 1.8)
        fig.circle(x, ground - 11, 3, fig.accent, "none")
    fig.line(448, 67, 448, 153, RULE, 1.25, "4 4")
    fig.circle(379, 91, 7.5, "#ffffff", fig.dark, 1.5)
    fig.path("M366 112Q369 100 380 100Q392 100 394 112", stroke=fig.dark, width=1.6)
    fig.path("M342 4H552Q558 4 558 10V38Q558 44 552 44H342Q336 44 336 38V10Q336 4 342 4Z",
             "#ffffff", brown, 1.45, "5 4")
    fig.line(383, 44, 383, 78, brown, 1.3)
    fig.label(448, 29, "在车厢里看，雨滴怎么落？", 16.5, brown, role="heading", max_width=205)
    fig.arrow(492, 54, 550, 54, brown, 2, 8)
    fig.label(481, 59, "v", 18, brown, role="italic")
