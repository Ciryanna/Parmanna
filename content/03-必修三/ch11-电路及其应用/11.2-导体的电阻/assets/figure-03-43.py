# 绘图源码：必修三 §11.2 图4（并排重建 U–I 和 I–U 图线，用分式分别排出斜率 R 与 1/R）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import INK, RULE
from math_labels import formula

def inverse_slopes(fig, _):
    h = fig.h
    for dx, (u, v, slope) in zip([0, 304], [("U", "I", "R"), ("I", "U", "frac(1, R)")]):
        fig.group(f"translate({dx} 0)")
        l, b = 42, h - 22
        axes(fig, l, b, 268, 54, v, u)
        title = f"（{'a' if dx == 0 else 'b'}）{u}–{v} 图线"
        fig.label(148, 22, title + ("（伏安特性曲线）" if dx else ""), 18,
                  fig.dark, role="heading", max_width=275)
        formula(fig, 177, 71, f"k = frac(Delta {u}, Delta {v}) = {slope}", 9.2, color=fig.dark)
        end_x, end_y = 240, 92
        fig.line(l, b, end_x, end_y, fig.accent, 2.8)
        p = l + .42 * (end_x - l)
        q = l + .76 * (end_x - l)
        a = b - .42 * (b - end_y)
        c = b - .76 * (b - end_y)
        fig.path(f"M{p} {a}H{q}V{c}", stroke=RULE, width=1.25, dash="4 4")
        fig.label((q + p) / 2, a + 20, f"Δ{v}", 18, role="italic")
        fig.label(q + 9, (a + c) / 2 + 7, f"Δ{u}", 18, align="left", role="italic")
        fig.end()


def axes(fig, left, bottom, right, top, x_label, y_label, x_units="left"):
    fig.arrow(left, bottom, right, bottom, INK, head=7)
    fig.arrow(left, bottom, left, top, INK, head=7)
    fig.label(right + (7 if x_units == "left" else -2), bottom + (5 if x_units == "left" else 21),
              x_label, 21, align=x_units, role="italic")
    fig.label(left + 6, top - 5, y_label, 21, align="left", role="italic")
