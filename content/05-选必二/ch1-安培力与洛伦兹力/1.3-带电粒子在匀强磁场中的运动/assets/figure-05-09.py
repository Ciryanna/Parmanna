# -*- coding: utf-8 -*-
# 绘图源码：选必二 §1.3 图2（独立 Matplotlib 脚本）
"""改稿 r2：05 1.3 图2 带电粒子在匀强磁场中的圆周运动（126.61×39.03 mm）
r2 改动：①+q 标到红点右下方，避免压住圆与 v；②r 标到 O—粒子虚线的右上方（离开线）。"""
import os, sys
import numpy as np
import matplotlib
matplotlib.use("Agg")
sys.path.insert(0, r"C:\Users\86186\.config\opencode\skills\cn-textbook-figure\scripts")
from figstyle import setup, canvas, save, check_layout
from matplotlib.patches import FancyBboxPatch, Circle

W, H = 126.61, 39.03
setup()
fig, ax = canvas(W, H)
ax.set_xlim(0, W)
ax.set_ylim(0, H)
ax.set_aspect("equal")

INK = "0.15"
GRAY = "0.55"
RED = "#C0362C"
BLUE = "#1F4E79"

x0, x1, y0, y1 = 24, 100, 3.2, 35.8
ax.add_patch(FancyBboxPatch((x0, y0), x1 - x0, y1 - y0,
                            boxstyle="round,pad=0,rounding_size=1.6",
                            fc="#F7F9FB", ec=INK, lw=1.0, zorder=1))
for xx in np.arange(x0 + 4, x1 - 2, 7.0):
    for yy in np.arange(y0 + 4, y1 - 2, 7.0):
        ax.plot([xx - 1.0, xx + 1.0], [yy - 1.0, yy + 1.0], color="0.72", lw=0.6, zorder=2)
        ax.plot([xx - 1.0, xx + 1.0], [yy + 1.0, yy - 1.0], color="0.72", lw=0.6, zorder=2)

cx, cy = 58, 19.5
R = 12.2
ax.add_patch(Circle((cx, cy), R, fill=False, ec="#1F4E79", lw=1.3, zorder=4))

th = np.deg2rad(-38)
px, py = cx + R * np.cos(th), cy + R * np.sin(th)
ax.plot([px], [py], "o", ms=4.2, color=RED, zorder=7)
ax.text(px + 3.0, py - 2.6, "$+q$", fontsize=9, color=RED, ha="left", va="center", zorder=8)

ax.plot([cx], [cy], "o", ms=1.7, color=INK, zorder=7)
ax.text(cx - 2.2, cy + 1.7, "$O$", fontsize=9.5, ha="center", va="center", zorder=8)

# r：沿 O—粒子虚线，标在线的右上方（外法向偏 3.2 mm）
ax.plot([cx, px], [cy, py], ls=(0, (3, 2)), lw=0.7, color="0.45", zorder=3)
dx, dy = px - cx, py - cy
L = np.hypot(dx, dy)
ux, uy = dx / L, dy / L
nx, ny = -uy, ux          # 指向右上的外法向
mx, my = cx + 0.60 * dx, cy + 0.60 * dy
ax.text(mx + 3.2 * nx, my + 3.2 * ny, "$r$", fontsize=9.5, ha="center", va="center", zorder=8)

# v：切向
tang = th + np.pi / 2
vx, vy = np.cos(tang), np.sin(tang)
if vy < 0:
    vx, vy = -vx, -vy
ax.annotate("", xy=(px + 9.6 * vx, py + 9.6 * vy), xytext=(px, py),
            arrowprops=dict(arrowstyle="-|>", color="#C07A22", lw=1.6,
                            mutation_scale=10, shrinkA=0, shrinkB=0), zorder=6)
ax.text(px + 11.8 * vx, py + 11.8 * vy, "$v$", fontsize=10, color="#C07A22",
        ha="center", va="center", zorder=8)

# F：从粒子指向圆心
fdx, fdy = cx - px, cy - py
ax.annotate("", xy=(px + 0.62 * fdx, py + 0.62 * fdy), xytext=(px, py),
            arrowprops=dict(arrowstyle="-|>", color=RED, lw=1.6,
                            mutation_scale=10, shrinkA=0, shrinkB=0), zorder=6)
ax.text(px + 0.50 * fdx - 3.6, py + 0.50 * fdy - 2.0, "$F$", fontsize=10, color=RED,
        ha="center", va="center", zorder=8)

ax.text(x0 + 2.4, y1 - 1.5, r"$\times$ 表示磁场 $B$ 垂直纸面向里", fontsize=8,
        ha="left", va="top", color="0.3")

check_layout(fig, ax)
save(fig, os.path.join(os.path.dirname(__file__), "05_1.3_fig2_r2.png"))
