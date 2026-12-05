# 绘图源码：必修三 §11.2 图3（共用坐标轴重画两条伏安直线，分别标明导体 A、B）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import BLUE, INK

def conductors(fig, _):
    h = fig.h
    l, b, r = 98, h - 67, 513
    fig.arrow(l, b, r, b, INK, width=3, head=13)
    fig.arrow(l, b, l, 48, INK, width=3, head=13)
    fig.label(l - 8, 32, "U / V", 38, role="italic")
    fig.label(r + 5, b + 15, "I / A", 37, align="left", role="italic")
    fig.label(l - 11, b + 34, "O", 35, role="italic")
    fig.line(l, b, 484, b - 133, fig.accent, 4.2)
    fig.line(l, b, 367, 59, BLUE, 4.2)
    fig.label(493, b - 155, "A", 36, fig.dark, role="italic")
    fig.label(389, 69, "B", 36, BLUE, role="italic")
