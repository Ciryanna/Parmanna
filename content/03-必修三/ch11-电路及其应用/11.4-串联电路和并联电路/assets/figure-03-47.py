# 绘图源码：必修三 §11.4 图3（重画表头的串联和并联改装，统一电阻配色，给改装公式另留位置）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, viewport
from drawing import INK
from math_labels import formula

def meter_conversion(fig, _):
    with viewport(fig, 600, 201):
        for y, heading, relation, note in [
            (0, "甲　串联大电阻，改装电压表", "U = I_g (R_g + R)", "串联电阻分担大部分电压"),
            (308, "乙　并联小电阻，改装电流表", "I = I_g + frac(I_g R_g, R)", "并联电阻分去大部分电流"),
        ]:
            fig.group(f"translate({y} 0)")
            text(fig, 139, 25, heading, 8.7, role="heading", max_width=265)
            wire_y = 70
            fig.line(30, wire_y, 258, wire_y, INK)
            formula(fig, 26, wire_y-13, "U" if y == 0 else "I", 8.3)
            if y == 0:
                meter(fig, 104, wire_y, 21, "G")
                resistor(fig, 153, wire_y-10, 56, 20)
                formula(fig, 181, wire_y-23, "R", 8.4, color=fig.dark)
            else:
                meter(fig, 144, wire_y, 21, "G")
                fig.path("M77 70V114H116M172 114H211V70", stroke=INK)
                resistor(fig, 116, 104, 56, 20)
                formula(fig, 144, 114, "R", 8.0, color=fig.dark)
                for x in (77, 211):
                    point(fig, x, wire_y)
            formula(fig, 144, 151, relation, 8.8, color=fig.dark)
            text(fig, 144, 191, note, 8.4)
            fig.end()


def meter(fig, x, y, r, label):
    fig.circle(x, y, r, "#fff", fig.dark, pt(fig, .85))
    text(fig, x, y + pt(fig, 3), label, color=fig.dark)


def resistor(fig, x, y, w, h):
    fig.rect(x, y, w, h, fig.tint, fig.dark, pt(fig, .85))


def point(fig, x, y, filled=True):
    fig.circle(x, y, pt(fig, 1.15), INK if filled else "#fff", INK)
