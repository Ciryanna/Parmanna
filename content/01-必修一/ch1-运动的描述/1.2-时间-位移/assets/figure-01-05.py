# 绘图源码：必修一 §1.2 图2（将位移的直线箭头和原路径的曲线分开，重新标注起终点）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import RED, RULE

def displacement(fig, _):
    h = fig.h
    a, b = (29, h * .72), (564, h * .20)
    fig.path(f"M{a[0]} {a[1]} C174 {h*.35}, 425 {h*.94}, {b[0]} {b[1]}", stroke=fig.accent, width=2.5)
    fig.line(a[0], a[1], a[0], b[1], RULE, 1.15, "4 5")
    fig.line(a[0], b[1], b[0], b[1], RULE, 1.15, "4 5")
    fig.arrow(*a, *b, RED, width=2.1, head=9)
    fig.label(a[0] - 7, a[1] + 16, "A", 23, role="italic")
    fig.label(b[0] + 16, b[1] + 7, "B", 23, role="italic")
    fig.label(291, h * .145, "位移 Δx：只由始末位置决定", 21, RED)
    fig.label(82, h * .84, "路程 s：沿轨迹的长度", 20, fig.dark, "left")
    fig.label(570, h - 10, "位移大小 |Δx| ≤ s", 19, align="right")
