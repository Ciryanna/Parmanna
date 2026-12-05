# 绘图源码：必修三 §13.5 图1（按普朗克分布重画，使各波长辐射强度随温度升高，与正文一致）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from drawing import INK, RED, RULE

def blackbody(fig, _):
    h = fig.h
    fig.group(f"scale(1 {h/286:.8f})")
    lo, hi = 200, 1160
    def pos(wavelength):
        return 58 + ((wavelength - lo) / (hi - lo)) * 489

    def radiance(wavelength, temperature):
        return 1 / (wavelength**5 * math.expm1(1.438776877e7 / (wavelength * temperature)))

    visible_a, visible_b = (pos(w) for w in (380, 780))
    fig.rect(visible_a, 49, visible_b - visible_a, 183, fig.tint, "none")
    fig.label((visible_a + visible_b) / 2, 38, "可见光", 18, fig.dark)
    fig.arrow(58, 232, 571, 232, INK, 1.8, 8)
    fig.arrow(58, 232, 58, 26, INK, 1.8, 8)
    values = range(lo, hi + 1, 5)
    peak = max(radiance(w, 6250) for w in values)
    for i, (temperature, style, mark) in enumerate([(6250, RED, "T_3"), (5550, fig.accent, "T_2"), (4880, RULE, "T_1")]):
        fig.polyline([(pos(w), 232 - 183 * radiance(w, temperature) / peak) for w in values], style, 2.7)
        y = 39 + i * 27
        fig.line(429, y, 455, y, style, 2.7)
        fig.label(466, y + 7, mark, 19, style, "left", "italic")
    fig.label(500, 73, "T_3 > T_2 > T_1", 16, align="left", role="italic")
    fig.label(6, 17, "辐射强度", 18, fig.dark, "left", "heading")
    fig.label(587, 257, "波长 λ / nm", 19, align="right")
    fig.label(80, 269, "温度升高，峰值向短波移动", 17, fig.dark, "left")
    fig.end()
