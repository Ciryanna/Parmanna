# 绘图源码：必修三 §11.2 图2（待测电阻使用本册紫色电路元件样式）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, viewport
from drawing import INK
from math_labels import formula

def resistance_circuit(fig, _):
    with viewport(fig, 600, 326):
        fig.path("M62 113V52H196M206 52H260M335 52H548V227H340M254 227H62V174M201 227V294H272M328 294H392V227",
                 stroke=INK, width=pt(fig, .65))
        battery(fig, 201, 52)
        for x in (262, 334):
            point(fig, x, 52, False)
        fig.line(265, 50, 322, 26, INK)
        formula(fig, 302, 15, "S", 9.5)
        meter(fig, 62, 144, 30, "A")
        meter(fig, 300, 294, 28, "V")
        resistor(fig, 254, 216, 86, 22)
        fig.line(201, 227, 254, 227, INK)
        fig.line(340, 227, 392, 227, INK)
        for x in (201, 392):
            point(fig, x, 227)
        formula(fig, 297, 197, "R", 10.0, color=fig.dark)


def meter(fig, x, y, r, label):
    fig.circle(x, y, r, "#fff", fig.dark, pt(fig, .85))
    text(fig, x, y + pt(fig, 3), label, color=fig.dark)


def resistor(fig, x, y, w, h):
    fig.rect(x, y, w, h, fig.tint, fig.dark, pt(fig, .85))


def point(fig, x, y, filled=True):
    fig.circle(x, y, pt(fig, 1.15), INK if filled else "#fff", INK)


def battery(fig, x, y, vertical=False):
    fig.group(f"translate({x} {y}) rotate({90 if vertical else 0})")
    fig.line(-5, -19, -5, 19, INK)
    fig.line(5, -12, 5, 12, INK, pt(fig, 1.1))
    fig.end()
