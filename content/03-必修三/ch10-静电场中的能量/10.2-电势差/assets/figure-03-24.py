# -*- coding: utf-8 -*-
# 绘图源码：必修三 §10.2 图3（独立 Matplotlib 脚本）
"""03 10.2 图3 改稿 r10（120.18 × 49.21 mm）

用户意见（r8 之后）：
  「φ₁φ₂φ₃ 严格标注在虚线上，要让虚线穿过对应的标注，要不然会错位」

r8 按文字实宽把虚线断开缺口 → 用户认为会错位；
r9 用 0.7 mm 白描边 → 描边又把虚线抹成不规则缺口，仍不是"穿过"。
r10：**虚线照常画满、不加任何缺口或描边**，φ 直接压在虚线上，
虚线从字中穿过（字压在线上，线的走向与位置一眼可辨，不会错位）。
字母用 0.08 的近黑色、虚线用 0.55 中灰，两者深浅拉开，字仍清楚。

  - 甲：三个虚线圆画满，φ₁φ₂φ₃ 落在各自圆上（0° 切点）；
  - 乙：三条竖直虚线画满，φ₁φ₂φ₃ 落在各自线上部；
  - 「（甲）点电荷」「（乙）匀强电场」标进图里；
  - 「等势面」「电场线」标注保留（甲 0.5 pt 细引线，乙对位标注）。

原稿问题（P6 第 20/21/22 条）：
  1) 等势面标 U₁U₂U₃，与全文电势符号 φ 不一致；
  2) 图内烧了三处说明文字，底部那句讲的是 10.1 的「与路径无关」，本课无归属；
  3) 图注只写点电荷，右半幅匀强电场没被涵盖。
"""
import os
import sys

import matplotlib
matplotlib.use("Agg")
sys.path.insert(0, r"C:\Users\86186\.config\opencode\skills\cn-textbook-figure\scripts")
from figstyle import setup, canvas, save, check_layout  # noqa: E402
import numpy as np  # noqa: E402
import matplotlib.patches as mpatches  # noqa: E402

W, H = 120.18, 49.21
INK = "#1a1a1a"
AUX = "#8c8c8c"                 # 虚线中灰
TXT = "#0a0a0a"                 # φ 近黑
RED = "#C0362C"
FS_PHI = 8.6
FS_NOTE = 8.4

setup()
fig, ax = canvas(W, H)

# ================= 左：点电荷 =================
CX, CY = 27.0, 24.6
R_CHG = 2.0
RS = (6.0, 10.6, 16.4)
R_END = 19.6
NL, A0 = 6, 30.0

for k in range(NL):
    a = np.deg2rad(A0 + 360.0 / NL * k)
    x0, y0 = CX + R_CHG * np.cos(a), CY + R_CHG * np.sin(a)
    x1, y1 = CX + R_END * np.cos(a), CY + R_END * np.sin(a)
    ax.annotate("", xy=(x1, y1), xytext=(x0, y0),
                arrowprops=dict(arrowstyle="-|>", color=INK, lw=0.75,
                                mutation_scale=8.5, shrinkA=0, shrinkB=0), zorder=2)

for r in RS:
    t = np.linspace(0, 2 * np.pi, 900)
    ax.plot(CX + r * np.cos(t), CY + r * np.sin(t), ls=(0, (2.8, 2.4)),
            lw=0.7, color=AUX, zorder=3)

ax.add_patch(mpatches.Circle((CX, CY), R_CHG, facecolor="white", edgecolor=RED,
                             lw=1.0, zorder=5))
ax.plot([CX - 0.9, CX + 0.9], [CY, CY], color=RED, lw=1.0, solid_capstyle="butt", zorder=6)
ax.plot([CX, CX], [CY - 0.9, CY + 0.9], color=RED, lw=1.0, solid_capstyle="butt", zorder=6)

for i, r in enumerate(RS, 1):
    ax.text(CX + r, CY, r"$\varphi_%d$" % i, fontsize=FS_PHI, ha="center",
            va="center", color=TXT, zorder=8)

# ================= 右：匀强电场 =================
X0, X1 = 65.0, 110.0
YS = (15.0, 25.0, 35.0)
XS = (80.0, 90.5, 101.0)
DY0, DY1 = 7.0, 43.6
PHI_Y = 39.6

for y in YS:
    ax.annotate("", xy=(X1, y), xytext=(X0, y),
                arrowprops=dict(arrowstyle="-|>", color=INK, lw=0.75,
                                mutation_scale=8.5, shrinkA=0, shrinkB=0), zorder=2)

for x in XS:
    ax.plot([x, x], [DY0, DY1], ls=(0, (2.8, 2.4)), lw=0.7, color=AUX, zorder=3)

for i, x in enumerate(XS, 1):
    ax.text(x, PHI_Y, r"$\varphi_%d$" % i, fontsize=FS_PHI, ha="center",
            va="center", color=TXT, zorder=8)

mx, my, s = XS[1], YS[1], 2.3
ax.plot([mx + s, mx + s], [my, my + s], color=INK, lw=0.65, zorder=6)
ax.plot([mx, mx + s], [my + s, my + s], color=INK, lw=0.65, zorder=6)

ax.text(1.6, 46.8, "（甲）点电荷", fontsize=9.0, ha="left", va="center", color="0.15")
ax.text(60.0, 46.8, "（乙）匀强电场", fontsize=9.0, ha="left", va="center", color="0.15")

ax.plot([11.4, 15.2], [40.4, 36.9], color="0.35", lw=0.5, zorder=4)
ax.text(2.0, 41.2, "等势面", fontsize=FS_NOTE, color="0.15", ha="left", va="center")
ax.text(28.6, 44.9, "电场线", fontsize=FS_NOTE, color="0.15", ha="left", va="center")

ax.plot([90.5, 90.5], [DY0 - 0.2, DY0 - 2.2], color="0.35", lw=0.5, zorder=4)
ax.text(90.5, DY0 - 3.4, "等势面", fontsize=FS_NOTE, color="0.15",
        ha="center", va="center")
ax.text(67.6, 37.4, "电场线", fontsize=FS_NOTE, color="0.15", ha="left", va="center")

check_layout(fig, ax)
save(fig, os.path.join(os.path.dirname(os.path.abspath(__file__)), "03_10.2_fig3_r10.png"))
