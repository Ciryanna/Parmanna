# 绘图源码：必修三 §12.2 图2（重画路端电压直线，分别标出电动势、负斜率和横轴截距）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import INK, RED, RULE

def terminal_voltage(fig, _):
    h = fig.h
    l, b, r, t = 54, h - 41, 557, 53
    axes(fig, l, b, r, 42, "I", "U")
    intercept = 482
    fig.line(l, t, intercept, b, fig.accent, 3)
    x = 300
    y = t + (x - l) * (b - t) / (intercept - l)
    fig.path(f"M{l} {y}H{x}V{b}", stroke=RULE, width=1.4, dash="5 5")
    fig.circle(x, y, 4.4, RED, "#ffffff", 1)
    for xx, yy, mark in [(33, t + 9, "E"), (34, y + 6, "U"), (x, b + 23, "I"), (intercept, b + 24, "E/r")]:
        fig.label(xx, yy, mark, 21, role="italic")
    fig.label(275, 58, "U = E − Ir", 25, fig.dark, role="italic")
    fig.label(195, b - 39, "斜率 = −r", 22, fig.dark)


def axes(fig, left, bottom, right, top, x_label, y_label, x_units="left"):
    fig.arrow(left, bottom, right, bottom, INK, head=7)
    fig.arrow(left, bottom, left, top, INK, head=7)
    fig.label(right + (7 if x_units == "left" else -2), bottom + (5 if x_units == "left" else 21),
              x_label, 21, align=x_units, role="italic")
    fig.label(left + 6, top - 5, y_label, 21, align="left", role="italic")
