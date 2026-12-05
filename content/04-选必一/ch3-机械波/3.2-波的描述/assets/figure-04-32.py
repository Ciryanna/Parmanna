# 绘图源码：选必一 §3.2 图4（用实、虚线重画两时刻的波形，重排时间标记和 8 m 波长）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from art_common import axis, dimension, guide, pt, text, vector, viewport
from drawing import INK, RED

def wave_snapshot(fig, _):
    two = fig.row["id"] == "04-32"
    with viewport(fig, 600, 335):
        left, y0, span, amp = 78, 158, 455, 70
        axis(fig, left, y0, 576, 34)
        fig.line(left, 302, left, y0, INK)
        text(fig, 95, 28, "y/cm", 9, align="left", role="italic")
        text(fig, 587, 144, "x/m", 9, align="right", role="italic")
        for i in range(1, 5):
            x = left + span*i/4
            fig.line(x, y0-6, x, y0+6, INK)
            if not two or i < 4:
                text(fig, x, y0-11, str(i*(4 if two else 2)), 8.7)
        for x in (left+span/8, left+5*span/8):
            guide(fig, x, y0-amp, x, y0)
        for shift, color in ([(0, fig.accent), (math.pi/2, RED)] if two else [(0, fig.accent)]):
            fig.polyline([(left+x, y0-amp*math.sin(4*math.pi*x/span-shift)) for x in range(span+1)],
                         color, pt(fig, 1.1), "9 6" if shift else None)
        dimension(fig, left+span/8, 274, left+5*span/8, 274, INK)
        text(fig, left+3*span/8, 305, f"λ = {8 if two else 4} m", 9.5, role="italic")
        if two:
            for y, color, dash, label in [(22, fig.accent, None, "t_1 = 0"),
                                          (52, RED, "9 6", "t_2 = 0.005 s")]:
                fig.line(393, y, 431, y, color, pt(fig, .85), dash)
                text(fig, 442, y+6, label, 8.5, align="left", role="italic")
        else:
            dimension(fig, 47, y0-amp, 47, y0, INK)
            text(fig, 27, 130, "A", 9, role="italic")
            fig.line(left-5, y0-amp, left+5, y0-amp, INK)
            text(fig, left-13, y0-amp+3, "2", 8.7, align="right")
            text(fig, 511, 43, "传播方向", 8.5)
            vector(fig, 481, 57, 552, 57, fig.accent, size=.65)
