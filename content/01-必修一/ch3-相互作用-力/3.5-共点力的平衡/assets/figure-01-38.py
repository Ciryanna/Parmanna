# 绘图源码：必修一 §3.5 图3（用木色、板厚和少量木纹区分木板、细线与力箭头，沿用原图四种作用线关系）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from drawing import INK, RED, RULE

def equilibrium_forces(fig, _):
    def beam(x, y, u, v):
        length = math.hypot(u - x, v - y)
        angle = math.degrees(math.atan2(v - y, u - x))
        fig.group(f"translate({x} {y}) rotate({angle})")
        fig.path(f"M0 -8L{length-5:g} -8L{length:g} -4V8H0L-4 4V-4Z",
                 "#e5be8b", "#77593d", 2)
        fig.path(f"M-4 4H{length:g}V8H0Z", "#ba8e63", "none")
        fig.path(f"M10 -3q14 -2 43 0M62 1q17 -2 {max(length-75, 9):g} -2", stroke="#aa7750", width=1.3)
        fig.end()
    def force(x, y, u, v, tx, ty, name):
        fig.arrow(x, y, u, v, RED, width=3.8, head=15)
        fig.label(tx, ty, name, 40, INK, role="italic")
    for offset, title in [(0, "甲"), (311, "乙"), (0, "丙"), (311, "丁")]:
        y = 0 if title in {"甲", "乙"} else 270
        fig.group(f"translate({offset} {y})")
        if title != "乙":
            fig.line(12, 43, 273, 43, RULE, 4)
        if title == "甲":
            fig.path("M32 43L86 120 M251 43L205 120", stroke=RULE, width=1.8)
            beam(55, 121, 243, 121)
            force(86, 116, 50, 68, 34, 108, "F_1")
            force(204, 116, 237, 67, 258, 106, "F_2")
            force(150, 122, 150, 205, 174, 215, "G")
        elif title == "乙":
            beam(65, 121, 274, 121)
            fig.polyline([(157, 121), (146, 143), (169, 143)], "none", fill=RULE)
            fig.line(80, 122, 80, 223, RULE, 1.7)
            fig.rect(67, 215, 26, 23, fig.tint, fig.dark, 2)
            force(80, 124, 80, 168, 55, 180, "F_1")
            force(156, 119, 156, 34, 181, 61, "F_2")
            force(199, 124, 199, 208, 225, 217, "G")
        elif title == "丙":
            fig.path("M78 43V126 M217 43V126", stroke=RULE, width=2)
            beam(51, 126, 241, 126)
            force(78, 125, 78, 77, 56, 100, "F_1")
            force(217, 125, 217, 77, 246, 100, "F_2")
            force(149, 127, 149, 218, 174, 223, "G")
        else:
            fig.path("M44 44L145 132 M237 44L145 132", stroke=RULE, width=2)
            beam(145, 92, 145, 224)
            force(145, 132, 93, 88, 72, 120, "F_1")
            force(145, 132, 195, 85, 218, 124, "F_2")
            force(145, 135, 145, 214, 176, 222, "G")
        fig.label(150, 260, title, 37, fig.dark, role="heading")
        fig.end()
