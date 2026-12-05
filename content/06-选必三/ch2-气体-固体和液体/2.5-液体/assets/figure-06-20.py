# -*- coding: utf-8 -*-
# 绘图源码：选必三 §2.5 图2（独立 Matplotlib 脚本）
"""06 2.5 新增图：表面层分子分布示意（照 T_08 左上「剖面图（微观图）」描图重绘）。

2026-11-13 用户意见：
  · 表面层改**两行**（一行太突然）；
  · 两行不要排得太齐，要像液体那样**错开**，整体也别太像方阵（参考图 T_08 是自然堆叠）。

做法：液体四行六方错位、表面层两行错开半格，全部加小幅随机抖动（固定种子，可复现），
      看起来像自然堆叠而不是点阵；保留 T_08 的 汽／表面层／液体 三层与虚线框；
      并按图注补 r（表面层间距）与 r0（液体内部平衡间距）两处尺寸线。
"""
import os
import sys

import numpy as np

import matplotlib
matplotlib.use("Agg")
sys.path.insert(0, r"C:\Users\86186\.config\opencode\skills\cn-textbook-figure\scripts")
from figstyle import setup, canvas, save, check_layout  # noqa: E402
import matplotlib.patches as mpatches  # noqa: E402

W, H = 100.0, 58.0
INK = "#111111"
FILL = "#E9E9E9"
AUX = "#8a8a8a"
FS_SYM = 10.5
FS_NOTE = 10.0
R = 2.0

rng = np.random.default_rng(20261113)

setup()
fig, ax = canvas(W, H)


def mol(x, y, r=R):
    ax.add_patch(mpatches.Circle((x, y), r, facecolor=FILL, edgecolor=INK,
                                 linewidth=1.0, zorder=3))
    return (x, y)


# ---- 液体内部：四行，六方错位 + 抖动 ----
Y_LIQ = (9.5, 16.0, 22.5, 29.0)
DX = 8.0
liq = []
for k, y in enumerate(Y_LIQ):
    off = 0.0 if k % 2 == 0 else DX / 2
    row = []
    for i in range(9):
        x = 8.0 + off + i * DX
        if x <= 78.0:
            jx = rng.uniform(-0.7, 0.7)
            jy = rng.uniform(-0.6, 0.6)
            row.append(mol(x + jx, y + jy))
    liq.append(row)

# ---- 表面层：两行，错开半格 + 较大抖动 ----
Y_SUR = (35.3, 41.8)
DX_S = 12.5
sur = []
for k, y in enumerate(Y_SUR):
    off = 0.0 if k == 0 else DX_S / 2
    row = []
    for i in range(6):
        x = 10.0 + off + i * DX_S
        if x <= 76.0:
            jx = rng.uniform(-1.0, 1.0)
            jy = rng.uniform(-0.8, 0.8)
            row.append(mol(x + jx, y + jy))
    sur.append(row)

# ---- 汽：上方零星几个 ----
for (x, y) in ((38.0, 51.6), (56.0, 48.6), (71.0, 52.4)):
    mol(x, y)

# ---- 表面层虚线框（圈住两行）----
ax.add_patch(mpatches.FancyBboxPatch((6.6, 31.0), 72.0, 14.6,
                                     boxstyle="round,pad=0,rounding_size=1.2",
                                     fill=False, edgecolor=AUX,
                                     linewidth=0.8, linestyle=(0, (3.0, 2.2)),
                                     zorder=4))


def dim(x0, x1, y_row, y_bar, label, side):
    for x in (x0, x1):
        ax.plot([x, x], [y_row, y_bar], ls=(0, (2.4, 2.0)), lw=0.7,
                color=AUX, zorder=2)
    ax.annotate("", xy=(x0, y_bar), xytext=(x1, y_bar),
                arrowprops=dict(arrowstyle="<|-|>", color=INK, lw=0.8,
                                mutation_scale=8, shrinkA=0, shrinkB=0), zorder=5)
    dy = -3.4 if side == "down" else 3.4
    ax.text((x0 + x1) / 2, y_bar + dy, label, fontsize=FS_SYM,
            ha="center", va="center", color=INK)


# r：表面层顶行首两个分子（取实际坐标），向上引
x_r0, x_r1 = sur[1][0][0], sur[1][1][0]
top_r = max(sur[1][0][1], sur[1][1][1])
dim(x_r0, x_r1, top_r, 48.6, r"$r$", side="up")
# r0：液体底层首两个分子，向下引
x_b0, x_b1 = liq[0][0][0], liq[0][1][0]
bot_b = min(liq[0][0][1], liq[0][1][1])
dim(x_b0, x_b1, bot_b, 6.2, r"$r_0$", side="down")

# ---- 中文标签（右列）----
ax.text(80.5, 50.0, "汽", fontsize=FS_NOTE, ha="left", va="center", color="0.15")
ax.text(80.5, 38.6, "表面层", fontsize=FS_NOTE, ha="left", va="center", color="0.15")
ax.text(80.5, 20.0, "液体", fontsize=FS_NOTE, ha="left", va="center", color="0.15")

check_layout(fig, ax)
save(fig, os.path.join(os.path.dirname(os.path.abspath(__file__)),
                       "06_2.5_fig_surface4.png"))
