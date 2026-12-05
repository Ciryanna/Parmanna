# 绘图源码：选必一 §3.4 图3（原图源 b3_07_干涉条件.pdf，从源稿直接导出矢量，63 个字形重新排版）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from drawing import BLUE, INK, RULE
from math_labels import formula

def interference(fig, _):
    """相干波源的加强线（实线）与减弱线（虚线）。"""
    k, h = 55, fig.h
    cx, cy, d, lam = 4.0, h / 2 + 3, 1.65, 0.95
    X = lambda value: value * k
    Y = lambda value: cy - (value - 2.55) * k
    c = d / 2
    def branch(a, sign, dashed):
        color, dash = (RULE, "6 4") if dashed else (fig.accent, None)
        if a <= 0:
            fig.line(X(cx), Y(2.55 - 1.55), X(cx), Y(2.55 + 1.55), color, 1.8)
            return
        b = math.sqrt(max(c * c - a * a, 1e-6))
        pts = []
        for i in range(61):
            t = -.88 + 1.76 * i / 60
            pts.append((X(cx + sign * a * math.cosh(t)), Y(2.55 + b * math.sinh(t))))
        fig.path("M" + "L".join(f"{x:.2f} {y:.2f}" for x, y in pts), stroke=color, width=1.8, dash=dash)
    branch(0, 1, False)
    for sign in (1, -1):
        branch(lam / 2, sign, False)
        for a in (lam / 4, 3 * lam / 4):
            branch(a, sign, True)
    s1, s2 = (X(cx - c), Y(2.55)), (X(cx + c), Y(2.55))
    p = (X(6.9), Y(3.55))
    for start in (s1, s2):
        fig.line(*start, *p, BLUE, 1.5, "3 3")
    for point in (s1, s2):
        fig.circle(*point, 4.2, INK, "none")
    fig.label(s1[0] - 26, s1[1] + 26, "S_1", 18, INK, role="italic")
    fig.label(s2[0] + 26, s2[1] + 26, "S_2", 18, INK, role="italic")
    fig.circle(*p, 4, BLUE, "none")
    fig.label(p[0] + 15, p[1] - 4, "P", 18, BLUE, role="italic")
    mid1 = ((s1[0] + p[0]) / 2, (s1[1] + p[1]) / 2)
    mid2 = ((s2[0] + p[0]) / 2 + 6, (s2[1] + p[1]) / 2)
    fig.label(mid1[0] - 4, mid1[1] - 11, "r_1", 17, BLUE, role="italic")
    fig.label(mid2[0] + 6, mid2[1] + 25, "r_2", 17, BLUE, role="italic")
    fig.line(8, 17, 42, 17, fig.accent, 1.8)
    fig.label(50, 22, "加强（实线）", 17, fig.dark, "left")
    fig.line(8, h - 15, 42, h - 15, RULE, 1.8, "6 4")
    fig.label(50, h - 10, "减弱（虚线）", 17, fig.dark, "left")
    fig.rect(432, 82, 164, 82, "#ffffff", RULE, 1.3, 5)
    for y, name, equation in [(108, "加强", "Delta r = k lambda"), (143, "减弱", "Delta r = (2 k + 1) lambda \/ 2")]:
        fig.label(443, y + 6, name, 17, fig.dark, "left")
        formula(fig, 485, y, equation, 8.4, align="left", max_width=103)
