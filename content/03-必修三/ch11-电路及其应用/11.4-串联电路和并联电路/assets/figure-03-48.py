# 绘图源码：必修三 §11.4 图4（重画半偏测电路，区分两个开关、变阻器接线端与表头）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, vector, viewport
from drawing import INK

def half_deflection(fig, _):
    with viewport(fig, 600, 449):
        fig.path("M18 106H126M211 106H349M485 106H576V339H306M237 339H144M134 339H18V106"
                 "M18 223H60M185 223H242M267 223H320V106M576 106V16H424V75", stroke=INK, width=pt(fig, .85))
        meter(fig, 168, 106, 42, "A")
        resistor(fig, 349, 84, 136, 42)
        resistor(fig, 60, 200, 125, 43)
        vector(fig, 69, 268, 162, 174, fig.accent, size=.65)
        vector(fig, 424, 58, 424, 84, fig.accent, size=.65)
        battery(fig, 139, 339)
        for x, y, end, name in [(242, 223, (278, 204), "S_2"), (237, 339, (305, 317), "S_1")]:
            point(fig, x, y, False)
            fig.line(x, y, *end, INK)
            text(fig, x, y+47, name, role="italic")
        for x, y, s in [(125, 284, "R"), (424, 171, "R′"), (349, 155, "a"), (484, 155, "b"), (448, 67, "P"), (137, 409, "E, r")]:
            text(fig, x, y, s, role="italic")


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
