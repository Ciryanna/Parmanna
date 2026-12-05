# 绘图源码：选必三 §1.4 图2（按作者脚本的两条曲线重绘，给纵轴说明和横轴单位留足空间）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from art_common import axis, pt, text, viewport
from drawing import INK, RED

def oxygen_speeds(fig, _):
    with viewport(fig, 600, 350):
        left, right, bottom, top = 76, 563, 270, 87
        text(fig, 75, 23, "各速率区间的分子数", 8.6, align="left")
        text(fig, 75, 49, "占总分子数的百分比", 8.6, align="left")
        axis(fig, left, bottom, right+13, top-5)
        for speed in range(0, 1001, 200):
            x = left + (right-left)*speed/1000
            fig.line(x, bottom, x, bottom+7, INK)
            text(fig, x, bottom+29, str(speed), 8)
        for value in (5, 10, 15, 20):
            y = bottom - (bottom-top)*value/23
            fig.line(left-7, y, left, y, INK)
            text(fig, left-14, y+5, str(value), 8, align="right")
        a0 = .032/(2*8.314*273)
        peak = 4*(a0/math.pi)**1.5 / (a0*math.e)
        for j, (temp, label, color) in enumerate([(273, "0 ℃", fig.accent), (373, "100 ℃", RED)]):
            a = .032/(2*8.314*temp)
            points = []
            for v in range(0, 1001, 5):
                magnitude = 21*4*(a/math.pi)**1.5*v*v*math.exp(-a*v*v)/peak
                points.append((left+(right-left)*v/1000, bottom-(bottom-top)*magnitude/23))
            fig.polyline(points, color, pt(fig, 1.10))
            y = 99+j*28
            fig.line(430, y, 469, y, color, pt(fig, 1.10))
            text(fig, 479, y+6, label, 8.6, align="left")
        text(fig, 324, 334, "分子的速率（m/s）", 9.0)
