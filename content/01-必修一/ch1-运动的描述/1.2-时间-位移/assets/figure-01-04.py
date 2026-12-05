# 绘图源码：必修一 §1.2 图1（重画驿站路线与手机导航，重排里程、时刻和位置示例）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import INK

def old_and_new_navigation(fig, _):
    fig.label(5, 21, "古代驿传：只有里程与时刻", 18, fig.dark, "left", "heading")
    fig.label(343, 21, "今日导航：里程、时刻与位置", 18, fig.dark, "left", "heading", max_width=248)
    fig.line(15, 194, 322, 194, INK, 2)
    fig.line(19, 70, 19, 194, INK, 1.7)
    fig.polyline([(19, 70), (60, 85), (19, 101)], "none", fill="#9c5031")
    for x in [106, 190, 274]:
        fig.rect(x - 13, 176, 26, 18, "#ffffff", INK, 1.7)
        fig.polyline([(x - 19, 176), (x, 161), (x + 19, 176)], fig.dark, 1.7, fill=fig.tint)
        fig.label(x, 225, "驿", 19, fig.dark)
    fig.arrow(190, 146, 108, 146, fig.accent, 1.8, 8)
    fig.arrow(190, 146, 272, 146, fig.accent, 1.8, 8)
    fig.label(191, 135, "三百里", 19, fig.dark)
    fig.label(187, 109, "日行百里，换马不换人", 17, INK)
    fig.rect(343, 39, 109, 173, "#ffffff", INK, 2, 9)
    fig.rect(351, 48, 93, 154, fig.tint, fig.accent, 1.2, 4)
    path = [(368, 182), (393, 151), (378, 122), (408, 97), (433, 66)]
    fig.polyline(path, fig.accent, 2.9)
    for x, y in [path[0], path[-1]]:
        fig.circle(x, y, 5, fig.accent, "#ffffff", 1.1)
    for x, y, title, value in [(468, 64, "① 里程", "3.2 km"), (468, 100, "② 耗时", "12 min"),
                               (468, 137, "③ 位置", "39.9° N")]:
        fig.label(x, y, title, 17, INK, "left", "heading")
        fig.label(593, y, value, 18, INK, "right")
    fig.label(593, 157, "116.4° E", 18, INK, "right")
    fig.label(469, 191, "三样齐全，", 17, fig.dark, "left")
    fig.label(469, 215, "才说得清位移", 17, fig.dark, "left")
