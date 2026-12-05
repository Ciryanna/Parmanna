# -*- coding: utf-8 -*-
# 绘图源码：必修三 §9.4 图3（独立 Matplotlib 脚本）
"""改稿 r2：03 9.4 图3 静电屏蔽（134.14×44.12 mm）
r2 修正版面：整体缩小外壳、下移标题，右侧注文收进画布，接地符号移到壳底内侧、
文字不再压符号，+Q 标注移到右上避开场线。"""
import os, sys
import numpy as np
import matplotlib
matplotlib.use("Agg")
sys.path.insert(0, r"C:\Users\86186\.config\opencode\skills\cn-textbook-figure\scripts")
from figstyle import setup, canvas, save, check_layout
from matplotlib.patches import Rectangle, Circle

W, H = 134.14, 44.12
setup()
fig, ax = canvas(W, H)
ax.set_xlim(0, W)
ax.set_ylim(0, H)
ax.set_aspect("equal")

INK = "0.12"
GRAY = "0.45"
RED = "#C0362C"
BLUE = "#1F4E79"

SH_W, SH_H = 38.0, 26.0
WALL = 2.2
TITLE_Y = 39.4


def shell(cx, cy):
    x0, y0 = cx - SH_W / 2, cy - SH_H / 2
    ax.add_patch(Rectangle((x0, y0), SH_W, SH_H, fill=False, ec=INK, lw=1.0, zorder=4))
    ax.add_patch(Rectangle((x0 + WALL, y0 + WALL), SH_W - 2 * WALL, SH_H - 2 * WALL,
                           fill=False, ec=INK, lw=1.0, zorder=4))
    return x0, y0, x0 + SH_W, y0 + SH_H


# ==================== （a） ====================
cxA, cyA = 33.0, 20.2
xa0, ya0, xa1, ya1 = shell(cxA, cyA)
rows = (cyA - 8.4, cyA - 4.2, cyA, cyA + 4.2, cyA + 8.4)

for y in rows:
    ax.annotate("", xy=(xa0, y), xytext=(xa0 - 11.2, y),
                arrowprops=dict(arrowstyle="-|>", color=GRAY, lw=0.75,
                                mutation_scale=6.5, shrinkA=0, shrinkB=0))
    ax.annotate("", xy=(xa1 + 11.2, y), xytext=(xa1, y),
                arrowprops=dict(arrowstyle="-|>", color=GRAY, lw=0.75,
                                mutation_scale=6.5, shrinkA=0, shrinkB=0))

ax.text(xa0 - 13.6, rows[-1] + 1.4, r"$E_0$", fontsize=9.5, ha="left", va="center")

for y in (cyA - 6.0, cyA, cyA + 6.0):
    ax.text(xa0 + 1.1, y, "$-$", fontsize=10, color="#0B3D6B", ha="center", va="center", zorder=6)
    ax.text(xa1 - 1.1, y, "$+$", fontsize=9.5, color=RED, ha="center", va="center", zorder=6)

ax.text(cxA, cyA + 1.2, r"$E=0$", fontsize=10.5, ha="center", va="center", color=INK)
ax.text(cxA, cyA - 3.6, "腔内无电场", fontsize=7.4, ha="center", va="center", color="0.3")

ax.text(cxA, TITLE_Y, "（a）空腔导体屏蔽外电场", fontsize=8.6, ha="center", va="center")

# ==================== （b） ====================
cxB, cyB = 99.5, 20.2
xb0, yb0, xb1, yb1 = shell(cxB, cyB)

ax.add_patch(Circle((cxB, cyB), 2.5, fc="white", ec=RED, lw=1.2, zorder=6))
ax.text(cxB, cyB + 0.3, "$+$", fontsize=10, color=RED, ha="center", va="center", zorder=7)
ax.text(cxB + 5.7, cyB + 2.4, r"$+Q$", fontsize=9.5, color=RED, ha="center", va="center")

cin_x0, cin_y0 = xb0 + WALL + 1.0, yb0 + WALL + 1.0
cin_x1, cin_y1 = xb1 - WALL - 1.0, yb1 - WALL - 1.0
for ang in np.arange(0, 360, 45):
    a = np.deg2rad(ang)
    dx, dy = np.cos(a), np.sin(a)
    t = 1e9
    if abs(dx) > 1e-9:
        t = min(t, ((cin_x1 - cxB) / dx) if dx > 0 else ((cin_x0 - cxB) / dx))
    if abs(dy) > 1e-9:
        t = min(t, ((cin_y1 - cyB) / dy) if dy > 0 else ((cin_y0 - cyB) / dy))
    t -= 0.9
    if t < 3.6:
        continue
    ax.annotate("", xy=(cxB + dx * t, cyB + dy * t),
                xytext=(cxB + dx * 3.3, cyB + dy * 3.3),
                arrowprops=dict(arrowstyle="-|>", color=GRAY, lw=0.75,
                                mutation_scale=6.0, shrinkA=0, shrinkB=0), zorder=3)

for y in (cyB - 6.2, cyB, cyB + 6.2):
    ax.text(xb0 + WALL + 0.75, y, "$-$", fontsize=9, color=BLUE, ha="center",
            va="center", zorder=6)
    ax.text(xb1 - WALL - 0.75, y, "$-$", fontsize=9, color=BLUE, ha="center",
            va="center", zorder=6)
for x in (cxB - 8.4, cxB + 8.4):
    ax.text(x, yb0 + WALL + 0.75, "$-$", fontsize=9, color=BLUE, ha="center",
            va="center", zorder=6)
    ax.text(x, yb1 - WALL - 0.75, "$-$", fontsize=9, color=BLUE, ha="center",
            va="center", zorder=6)

# 接地：从壳底内侧竖下
gx = xb1 - 7.0
ax.plot([gx, gx], [yb0, yb0 - 2.6], color=INK, lw=1.0, zorder=5)
for i, half in enumerate((4.4, 3.0, 1.6)):
    yy = yb0 - 2.6 - i * 0.95
    ax.plot([gx - half / 2, gx + half / 2], [yy, yy], color=INK, lw=1.0, zorder=5)
ax.text(gx + 3.4, yb0 - 3.4, "接地", fontsize=7.4, ha="left", va="center", color=INK)

# 右侧注文（收进画布）
ax.text(xb1 + 1.7, cyB + 3.2, "壳外无电场", fontsize=6.4, ha="left", va="center", color="0.3")
ax.text(xb1 + 1.7, cyB - 2.6, "外表面不带电", fontsize=6.2, ha="left", va="center", color="0.3")

ax.text(cxB, TITLE_Y, "（b）接地空腔屏蔽腔内电荷", fontsize=8.6, ha="center", va="center")

check_layout(fig, ax)
save(fig, os.path.join(os.path.dirname(__file__), "03_9.4_fig3_r2.png"))
