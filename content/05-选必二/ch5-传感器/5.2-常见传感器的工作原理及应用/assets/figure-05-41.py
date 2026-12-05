# 绘图源码：选必二 §5.2 图1（重画光敏电阻分压电路和声光控灯的两条判断过程）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from math import hypot
from art_common import dimension, guide, pt, text, viewport
from drawing import INK, RULE, blend

CONNECTOR = blend(INK, RULE, .46)

def photo_control(fig):
    with viewport(fig, 600, 190):
        text(fig, 8, 21, "分压电路", 8.4, align="left", role="heading")
        text(fig, 211, 21, "声光控灯的逻辑", 8.7, align="left", role="heading")
        fig.path("M10 35H122M10 35V166H122M83 35V42M83 82V105M83 145V166", stroke=INK)
        for y in (42, 105):
            fig.rect(51, y, 64, 40, "#ffffff", INK)
        for y in (94, 166):
            fig.circle(83, y, 2.5, INK, "none")
            guide(fig, 86, y, 151, y, fig.accent)
        fig.circle(122, 166, 2.5, INK, "none")
        dimension(fig, 150, 97, 150, 163, fig.accent)
        text(fig, 132, 40, "V_{cc}", 8.7, role="italic", align="left")
        text(fig, 160, 133, "U_{out}", 8.7, role="italic", align="left")
        text(fig, 83, 67, "光敏电阻 R", 8.3, max_width=57)
        text(fig, 83, 131, "R_0", 8.7, role="italic")
        arrow(fig, 22, 45, 46, 62, fig.accent)
        arrow(fig, 22, 60, 45, 76, fig.accent)
        for i, label in enumerate(("光照", "电阻", "电压", "比较器", "继电器")):
            x = 211 + 78*i
            node(fig, x, 33, 60, 49, label, active=i in (0, 4))
            if i < 4:
                arrow(fig, x+62, 57, x+76, 57)
        text(fig, 211, 121, "天亮：R 减小 → U_{out} 升高 → 关灯", 8.8, align="left")
        text(fig, 211, 158, "天黑：R 增大 → U_{out} 降低 → 开灯", 8.8, align="left")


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
