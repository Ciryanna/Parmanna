# 绘图源码：必修三 §11.4 图2（重画串、并联两个电路，统一电阻配色，分行排版等效电阻及分压分流关系）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, viewport
from drawing import INK
from math_labels import formula

def series_parallel(fig, _):
    with viewport(fig, 600, 292):
        top, mid, bottom = 70, 136, 206
        text(fig, 145, 21, "甲　串联", 9.2, role="heading")
        text(fig, 448, 21, "乙　并联", 9.2, role="heading")
        # 甲：电池放在左侧导线的中段，上端（长板）为正极
        fig.path(f"M33 {(top+bottom)/2-8}V{top}H85M140 {top}H170M225 {top}H268V{bottom}H33V{(top+bottom)/2+8}", stroke=INK)
        battery(fig, 33, (top + bottom) / 2, vertical=True)
        for x, label in ((85, "R_1"), (170, "R_2")):
            resistor(fig, x, top - 9, 55, 18)
            formula(fig, x+27.5, top - 22, label, 8.2, color=fig.dark)
        formula(fig, 64, (top + bottom) / 2, "U", 8.2)
        text(fig, 147, (top + bottom) / 2, "各处电流相等", 8.6)
        formula(fig, 147, 245, "R = R_1 + R_2", 9.1, color=fig.dark)
        formula(fig, 147, 277, "U_1 : U_2 = R_1 : R_2", 9.1, color=fig.dark)
        # 乙：两条支路并在同一对节点上，电池放在下方，离开支路节点
        bat = (mid + bottom) / 2 + 2
        fig.path(f"M331 {bat-8}V{top}H420M477 {top}H570V{bottom}H331V{bat+8}M331 {mid}H420M477 {mid}H570", stroke=INK)
        battery(fig, 331, bat, vertical=True)
        for y, label in ((top, "R_1"), (mid, "R_2")):
            resistor(fig, 420, y-9, 57, 18)
            formula(fig, 449, y-22, label, 8.2, color=fig.dark)
        for x in (331, 570):
            point(fig, x, mid)
        formula(fig, 363, bat, "U", 8.2)
        text(fig, 461, (mid + bottom) / 2 - 2, "两支路电压相等", 8.4)
        formula(fig, 449, 247, "frac(1, R) = frac(1, R_1) + frac(1, R_2)", 9.1, color=fig.dark)
        formula(fig, 449, 280, "I_1 : I_2 = R_2 : R_1", 9.1, color=fig.dark)


def resistor(fig, x, y, w, h):
    fig.rect(x, y, w, h, fig.tint, fig.dark, pt(fig, .85))


def point(fig, x, y, filled=True):
    fig.circle(x, y, pt(fig, 1.15), INK if filled else "#fff", INK)


def battery(fig, x, y, vertical=False):
    fig.group(f"translate({x} {y}) rotate({90 if vertical else 0})")
    fig.line(-5, -19, -5, 19, INK)
    fig.line(5, -12, 5, 12, INK, pt(fig, 1.1))
    fig.end()
