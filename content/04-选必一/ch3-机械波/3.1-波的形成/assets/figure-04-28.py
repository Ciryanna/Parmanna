# 绘图源码：选必一 §3.1 图2（拉开波型标题与振动方向说明）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from art_common import dimension, pt, text, vector, viewport
from drawing import INK, RED, RULE

def two_waves(fig, _):
    with viewport(fig, 600, 244):
        for j in (0, 1):
            fig.group(f"translate({308*j} 0)")
            fig.line(12, 87, 277, 87, RULE, pt(fig, .40), "5 5")
            if j == 0:
                xs = range(262)
                fig.polyline([(14+x, 87-39*math.sin(x*math.tau/128)) for x in xs], fig.accent, pt(fig, 1.10))
                for x, y, label, label_y in [(46, 48, "波峰", 27), (110, 126, "波谷", 149)]:
                    fig.circle(x, y, 3.8, fig.accent, "none")
                    text(fig, x, label_y, label, 8.6)
                dimension(fig, 144, 51, 144, 123, RED)
                text(fig, 152, 45, "振动方向", 8.0, align="left", color=RED)
            else:
                for i in range(44):
                    x = 10 + 6.12*i + 8*math.sin(i*math.tau/17)
                    fig.circle(x, 87, 2.8, fig.accent, "none")
                text(fig, 55, 37, "密部", 8.6)
                fig.line(55, 44, 55, 74, RULE, pt(fig, .40))
                text(fig, 116, 132, "疏部", 8.6)
                fig.line(116, 95, 116, 113, RULE, pt(fig, .40))
                dimension(fig, 160, 111, 201, 111, RED)
                text(fig, 210, 116, "振动方向", 8.0, align="left", color=RED)
            vector(fig, 189, 155, 265, 155, INK, size=.65)
            text(fig, 227, 194, "传播方向", 8.3)
            text(fig, 142, 202, "横波" if j == 0 else "纵波", 10, role="heading", color=fig.dark)
            text(fig, 142, 232, "振动方向垂直于传播方向" if j == 0 else "振动方向平行于传播方向", 8.7)
            fig.end()
