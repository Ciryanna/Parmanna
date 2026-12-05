# 绘图源码：必修一 §2.4 图4（用分支流程重建伽利略归谬法，分别排出两条矛盾推论）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from math import hypot
from art_common import pt
from drawing import INK, RULE, blend

CONNECTOR = blend(INK, RULE, .46)

def inertia_argument(fig):
    h = fig.h
    mid = h / 2
    arrow(fig, 146, mid - 7, 176, h * .25)
    arrow(fig, 146, mid + 7, 176, h * .75)
    arrow(fig, 384, h * .25, 409, mid - 10)
    arrow(fig, 384, h * .75, 409, mid + 10)
    node(fig, 5, mid - 35, 139, 70, "重的物体下落\n比轻的物体快")
    node(fig, 178, h * .25 - 30, 204, 60, "把两者绑在一起\n总重量更大\n→ 下落应比重的还快", 16, True)
    node(fig, 178, h * .75 - 30, 204, 60, "轻的会拖慢重的\n→ 下落应比重的慢", 16, True)
    node(fig, 411, mid - 35, 184, 70, "同一前提得出\n相反结论\n→ 前提错误", 16)
    for x, y, s in [(74, mid - 45, "前提"), (200, h * .25 - 38, "推论①"),
                    (200, h * .75 + 46, "推论②"), (280, mid + 6, "矛盾"),
                    (501, mid - 45, "结论"), (503, mid + 56, "轻重物体下落一样快")]:
        fig.label(x, y, s, 14, fig.dark, role="heading" if s in ("前提", "结论", "矛盾") else "body")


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
