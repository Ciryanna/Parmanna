# -*- coding: utf-8 -*-
# 绘图源码：选必三 §1.1 图3（独立 Matplotlib 脚本）
"""06 1.1 图3 改稿 r3（124.43 × 40.50 mm）

用户意见（r2 之后）：
  1) 横轴分度值取小一点、图像横向拉长——否则势能曲线与 r₀ 虚线挤在一起分不清；
  2) 纵向要抬起来（r2 仍然偏扁）；
  3) 直角坐标轴要有箭头；
  4) 保留 r₀ 竖直虚线与标注；线再细一点；r₀ 那个红点太大，收小。

r3 的做法：
  - 横向：每 1 个 r₀ 由 5.5 mm 加到 10.48 mm（横轴只画到 4.2 r₀），
    曲线横向拉开近一倍；
  - 纵向：纵轴 1.8→31.0（29.2 mm，r2 只有 23 mm），横轴放到 y=20.0；
  - 坐标轴箭头保留，箭头略放大到 9 pt；
  - 曲线 1.2→1.1 pt；r₀ 红点 4.4→3.2；
  - 乙图势能阱零点挪到 0.84 r₀、最低点仍在 r₀（阱底比轴低 13 mm），
    这样左支与 r₀ 虚线之间有肉眼可辨的横向间距。

原稿问题（P6 第 110 条）：「r>r₀：引力」标在轴上方（引力区在轴下方）；无 r₀ 虚线。
"""
import os
import sys

import matplotlib
matplotlib.use("Agg")
sys.path.insert(0, r"C:\Users\86186\.config\opencode\skills\cn-textbook-figure\scripts")
from figstyle import setup, canvas, save, check_layout  # noqa: E402
import numpy as np  # noqa: E402
from scipy.interpolate import PchipInterpolator  # noqa: E402

W, H = 124.43, 40.50
INK = "#111111"
AUX = "#9a9a9a"
NAVY = "#1F3864"
ORANGE = "#C55A11"
RED = "#C0362C"
FS_SYM = 10.5
FS_NOTE = 8.4
FS_TITLE = 9.0

YAX = 20.0            # 横轴高度
YTOP, YBOT = 31.0, 1.8
PT_MM = 10.48         # 每 1 个 r₀ 的横向长度（r2 为 5.5）
TMAX = 4.2
LW_CURVE = 1.1
LW_AXIS = 0.9
MS_DOT = 3.2

setup()
fig, ax = canvas(W, H)


def xr(x0, t):
    return x0 + PT_MM * t


def panel(x0, title, ylab, color, pts, yscale):
    xtip = x0 + PT_MM * TMAX

    ax.plot([x0, x0], [YBOT, YTOP - 2.8], color=INK, lw=LW_AXIS,
            solid_capstyle="butt", zorder=2)
    ax.annotate("", xy=(x0, YTOP), xytext=(x0, YTOP - 3.6),
                arrowprops=dict(arrowstyle="-|>", color=INK, lw=LW_AXIS,
                                mutation_scale=9.0, shrinkA=0, shrinkB=0), zorder=2)
    ax.plot([x0, xtip - 2.8], [YAX, YAX], color=INK, lw=LW_AXIS,
            solid_capstyle="butt", zorder=2)
    ax.annotate("", xy=(xtip, YAX), xytext=(xtip - 3.6, YAX),
                arrowprops=dict(arrowstyle="-|>", color=INK, lw=LW_AXIS,
                                mutation_scale=9.0, shrinkA=0, shrinkB=0), zorder=2)

    ax.text(x0 - 1.5, YTOP - 4.0, ylab, fontsize=FS_SYM, ha="right", va="center")
    ax.text(xtip + 1.8, YAX - 0.2, "$r$", fontsize=FS_SYM, ha="left", va="center")
    ax.text(x0, 37.4, title, fontsize=FS_TITLE, ha="left", va="center", color="0.15")

    ax.plot([xr(x0, 1.0)] * 2, [YBOT + 0.4, YTOP - 1.0], ls=(0, (2.6, 2.2)),
            lw=0.7, color=AUX, zorder=1)

    t = np.array([p[0] for p in pts])
    v = np.array([p[1] for p in pts])
    f = PchipInterpolator(t, v)
    tt = np.linspace(t[0], min(t[-1], TMAX), 800)   # 只画到横轴量程内
    yy = np.clip(YAX + yscale * f(tt), YBOT + 0.3, YTOP)
    ax.plot(xr(x0, tt), yy, lw=LW_CURVE, color=color,
            solid_capstyle="round", zorder=3)


# ---------------- 甲：分子力 F ----------------
F_PTS = [(0.80, 3.2), (0.85, 2.05), (0.90, 1.25), (0.95, 0.55), (0.98, 0.22),
         (1.00, 0.0), (1.04, -0.35), (1.10, -0.70), (1.20, -0.95), (1.32, -1.00),
         (1.50, -0.92), (1.75, -0.72), (2.10, -0.48), (2.60, -0.29),
         (3.20, -0.16), (4.20, -0.07), (6.00, -0.02), (8.00, -0.006)]
panel(13.0, "（甲）分子力 $F$ 随距离 $r$ 的变化", "$F$", NAVY, F_PTS, 4.0)

ax.plot([xr(13.0, 1.0)], [YAX], "o", ms=MS_DOT, color=RED, zorder=5)
ax.text(21.6, 18.5, "$r_0$", fontsize=9.0, color=RED, ha="right", va="center")
ax.text(33.0, 26.6, "斥力", fontsize=FS_NOTE, color="0.25", ha="center", va="center")
ax.text(35.5, 13.2, "$r>r_0$：引力", fontsize=FS_NOTE, color="0.25",
        ha="center", va="center")

# ---------------- 乙：分子势能 Ep ----------------
EP_PTS = [(0.72, 3.4), (0.78, 1.3), (0.84, 0.0), (0.90, -0.55), (0.96, -0.88),
          (1.00, -1.00), (1.05, -1.00), (1.12, -0.94), (1.25, -0.80),
          (1.45, -0.60), (1.75, -0.40), (2.10, -0.26), (2.60, -0.15),
          (3.20, -0.08), (4.20, -0.03), (6.00, -0.01), (8.00, -0.004)]
panel(71.0, "（乙）分子势能 $E_p$ 随距离的变化", "$E_p$", ORANGE, EP_PTS, 13.0)

ax.plot([xr(71.0, 1.0)], [YAX - 13.0], "o", ms=MS_DOT, color=RED, zorder=5)
ax.text(83.4, 4.4, "$r_0$：势能最低", fontsize=FS_NOTE, color=RED,
        ha="left", va="center")

check_layout(fig, ax)
save(fig, os.path.join(os.path.dirname(os.path.abspath(__file__)), "06_1.1_fig3_r3.png"))
