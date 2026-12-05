# 绘图源码：选必二 §4.3 图2（分四行重画载波、信号、调幅与调频的波形，统一时间方向）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from art_common import pt, text, viewport
from drawing import INK, RED, RULE

def modulation(fig, _):
    with viewport(fig, 600, 316):
        for j, (y, name) in enumerate([(37, "载波（高频）"), (100, "信号（低频）"), (163, "调幅波"), (226, "调频波")]):
            color = [INK, RULE, RED, fig.accent][j]
            text(fig, 10, y+7, name, 8.8, align="left", color=INK)
            period = math.tau
            x = range(441)
            values = (
                (lambda z: math.sin(15*period*z)),
                (lambda z: math.sin(2.1*period*z)),
                (lambda z: (1+.58*math.sin(2.1*period*z))*math.sin(15*period*z)/1.58),
                (lambda z: math.sin(15*period*z+1.8*math.sin(2.1*period*z))),
            )
            fig.polyline([(145+t, y-20*values[j](t/440)) for t in x], color, pt(fig, .85))
        text(fig, 300, 279, "调幅改变振幅，调频改变频率", 9, role="heading")
        text(fig, 300, 308, "调制使高频载波能够携带低频信号", 8.5)
