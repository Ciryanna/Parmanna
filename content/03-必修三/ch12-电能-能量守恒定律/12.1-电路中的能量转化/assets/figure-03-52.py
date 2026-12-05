# 绘图源码：必修三 §12.1 图4（把纯电阻和非纯电阻电路的能流并列，分开标记内能及机械能）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from math import hypot
from art_common import pt, text, viewport
from drawing import INK, RULE, blend

CONNECTOR = blend(INK, RULE, .46)

def circuit_energy(fig):
    with viewport(fig, 600, 236):
        text(fig, 151, 24, "纯电阻电路", 10, role="heading")
        text(fig, 449, 24, "非纯电阻电路", 10, role="heading")
        fig.line(300, 11, 300, 220, fig.mid, pt(fig, .40))
        node(fig, 21, 86, 101, 48, "电能 W", active=True)
        node(fig, 176, 86, 102, 48, "内能 Q")
        arrow(fig, 126, 110, 172, 110)
        node(fig, 322, 86, 101, 48, "电能 W", active=True)
        node(fig, 474, 48, 115, 48, "机械能 E_{机}")
        node(fig, 474, 125, 115, 48, "内能 Q")
        arrow(fig, 427, 102, 470, 72)
        arrow(fig, 427, 118, 470, 149)
        text(fig, 151, 184, "W = Q", 10, role="italic")
        text(fig, 450, 195, "W = E_{机} + Q", 10)
        text(fig, 151, 221, "电炉、白炽灯", 8.6)
        text(fig, 450, 221, "电动机", 8.6)


def box(fig, x, y, w, h, active=False):
    fig.rect(x, y, w, h, fig.tint if active else "#ffffff",
             fig.accent if active else RULE, pt(fig, .65), radius=pt(fig, 1.15))


def node(fig, x, y, w, h, label, size=18, active=False):
    box(fig, x, y, w, h, active)
    line_count = label.count("\n") + 1
    size = min(max(size, pt(fig, 8.5)), pt(fig, 10), .81*h/(1.22*line_count))
    fig.lines(x + w/2, y + h/2, label, size, fig.dark if active else INK,
              max_width=w - pt(fig, 4), leading=1.22)


def arrow(fig, x, y, u, v, color=CONNECTOR):
    fig.arrow(x, y, u, v, color, pt(fig, .65),
              head=min(pt(fig, 3.35), .68*hypot(u-x, v-y)))
