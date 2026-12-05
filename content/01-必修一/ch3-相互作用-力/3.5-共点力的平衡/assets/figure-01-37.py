# 绘图源码：必修一 §3.5 图2（把五个解题步骤排成垂直流程，统一边框及节点间距）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from math import hypot
from art_common import pt
from drawing import INK, RULE, blend

CONNECTOR = blend(INK, RULE, .46)

def equilibrium(fig):
    h = (fig.h - 12) / 5
    items = [
        ("1　选研究对象", "整体法 / 隔离法"),
        ("2　受力分析", "重力、弹力、摩擦力"),
        ("3　建系、正交分解", "沿运动方向与垂直方向"),
        ("4　列平衡方程", "ΣF_x = 0　ΣF_y = 0"),
        ("5　求解并检验", "结果是否符合实际"),
    ]
    for i, (head, detail) in enumerate(items):
        y = 6 + h * i
        height = h * 0.75
        if i < 4:
            arrow(fig, 300, y + height + 1, 300, y + h - 1)
        box(fig, 14, y, 572, height, i == 3)
        fig.lines(300, y + height * .33, head, min(44, pt(fig, 10)), fig.dark, "heading", max_width=520)
        fig.lines(300, y + height * .73, detail, min(37, pt(fig, 9)), INK, max_width=520)


def box(fig, x, y, w, h, active=False):
    fig.rect(x, y, w, h, fig.tint if active else "#ffffff",
             fig.accent if active else RULE, pt(fig, .65), radius=pt(fig, 1.15))


def arrow(fig, x, y, u, v, color=CONNECTOR):
    fig.arrow(x, y, u, v, color, pt(fig, .65),
              head=min(pt(fig, 3.35), .68*hypot(u-x, v-y)))
