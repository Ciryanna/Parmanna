# 绘图源码：必修一 §4.1 图1（按四位人物重建并列卡片，分开姓名、做法和观点，保留时间顺序）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from math import hypot
from art_common import pt
from drawing import INK, RULE, blend

CONNECTOR = blend(INK, RULE, .46)

def mechanics_history(fig):
    h = fig.h * 0.80
    gap = 19
    w = (592 - 3 * gap) / 4
    data = [
        ("亚里士多德", "观察与思辨", "力是维持运动\n的原因"),
        ("伽利略", "实验与推理", "运动不需要力\n来维持"),
        ("笛卡尔", "补充完善", "沿同一直线、方向\n不变地匀速运动"),
        ("牛顿", "概括总结", "力是改变运动\n状态的原因"),
    ]
    for i, (title, method, conclusion) in enumerate(data):
        x = 4 + i * (w + gap)
        if i < 3:
            arrow(fig, x + w + 3, 4 + h / 2, x + w + gap - 2, 4 + h / 2)
        box(fig, x, 4, w, h, i == 3)
        fig.lines(x + w / 2, 4 + h * 0.20, title, 19, fig.dark, "heading")
        fig.lines(x + w / 2, 4 + h * 0.42, method, 14, fig.dark)
        fig.lines(x + w / 2, 4 + h * 0.71, conclusion, 17, max_width=w - 9)
    y = fig.h - 12
    arrow(fig, 10, y, 555, y)
    fig.label(565, y + 5, "时间", 14, fig.dark, "left")


def box(fig, x, y, w, h, active=False):
    fig.rect(x, y, w, h, fig.tint if active else "#ffffff",
             fig.accent if active else RULE, pt(fig, .65), radius=pt(fig, 1.15))


def arrow(fig, x, y, u, v, color=CONNECTOR):
    fig.arrow(x, y, u, v, color, pt(fig, .65),
              head=min(pt(fig, 3.35), .68*hypot(u-x, v-y)))
