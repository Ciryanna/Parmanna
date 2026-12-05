# 绘图源码：必修一 §3.2 图2（重画静摩擦直线、最大静摩擦点与滑动摩擦平台，重新排注）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import INK, RULE

def friction(fig, _):
    h = fig.h
    o, b, r, t = 30, h - 44, 562, 34
    k, p = 226, h * .37
    axes(fig, o, b, r, t, "F", "f")
    fig.path(f"M{o} {b}L{k} {p}L{k+13} {p+26}H{r-12}", stroke=fig.accent, width=3)
    fig.line(k, p + 1, k, b + 2, RULE, 1.25, "4 4")
    fig.circle(k, p, 3.5, fig.accent, "none")
    fig.label(k, b + 24, "F = f_{max}", 19, role="italic")
    fig.lines(115, h * .26, "静摩擦阶段\nf = F", 19, fig.dark)
    fig.arrow(121, h * .38, 126, b - 55, RULE, width=1.1, head=6)
    fig.label(245, 31, "最大静摩擦", 18, fig.dark, "left", "heading")
    fig.arrow(272, 37, 232, p - 4, RULE, width=1.1, head=6)
    fig.label(317, p + 17, "滑动摩擦：f = μN（略低于峰值）", 18, align="left", max_width=265)


def axes(fig, left, bottom, right, top, x_label, y_label, x_units="left"):
    fig.arrow(left, bottom, right, bottom, INK, head=7)
    fig.arrow(left, bottom, left, top, INK, head=7)
    fig.label(right + (7 if x_units == "left" else -2), bottom + (5 if x_units == "left" else 21),
              x_label, 21, align=x_units, role="italic")
    fig.label(left + 6, top - 5, y_label, 21, align="left", role="italic")
