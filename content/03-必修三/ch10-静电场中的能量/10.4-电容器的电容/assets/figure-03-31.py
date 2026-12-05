# 绘图源码：必修三 §10.4 图3（重画电容测量电路及两档开关，区分电流传感器与并联的电压传感器）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, viewport
from drawing import INK

def capacitor_measurement(fig, _):
    with viewport(fig, 600, 386):
        fig.path("M201 60H55V161M55 177V333H223M289 60H352M396 60H529V164M529 180V333H311"
                 "M383 94V333M55 115H155V142M155 200V257H55", stroke=INK, width=pt(fig, .85))
        resistor(fig, 201, 46, 88, 28)
        resistor(fig, 139, 142, 32, 58)
        resistor(fig, 223, 318, 88, 30)
        fig.path("M28 161H82M28 177H82", stroke=INK, width=pt(fig, .85))
        fig.line(500, 164, 558, 164, INK)
        fig.line(509, 180, 549, 180, INK, pt(fig, 1.10))
        point(fig, 352, 60)
        fig.line(352, 60, 388, 45, INK)
        point(fig, 396, 60, False)
        point(fig, 383, 94, False)
        for x, y, s in [(354, 34, "S"), (407, 48, "1"), (404, 103, "2"),
                        (17, 179, "C"), (562, 151, "E"), (264, 378, "R")]:
            text(fig, x, y, s, role="italic")
        text(fig, 245, 29, "电流传感器", 9, role="heading")
        fig.lines(223, 173, "电压\n传感器", pt(fig, 8.5))


def resistor(fig, x, y, w, h):
    fig.rect(x, y, w, h, fig.tint, fig.dark, pt(fig, .85))


def point(fig, x, y, filled=True):
    fig.circle(x, y, pt(fig, 1.15), INK if filled else "#fff", INK)
