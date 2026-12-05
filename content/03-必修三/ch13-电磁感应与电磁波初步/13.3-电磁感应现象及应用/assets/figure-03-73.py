# -*- coding: utf-8 -*-
# 绘图源码：必修三 §13.3 图4（独立 Matplotlib 脚本）
"""B8 重绘：03 必修三 13.3 电磁感应现象及应用 图 4

原图是演示实验照片：电池组、刀开关、同一铁芯上的两个线圈（A/B）、电流计。
按 specs 的 elements 重画成线描示意：闭合铁芯（灰、带叠片线），左柱绕
原线圈 A、右柱绕副线圈 B；A 的两端引出到左侧回路（电源＋开关），
B 的两端引出到右侧回路（电流计 G）。标 A、B、G，另加“电源”“开关”
小字（elements 里“A 接电源和开关”），不复制教材图号/水印。

画布 7.32 x 5.00 cm，300 dpi。
"""
import os
import math

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, FancyBboxPatch, Rectangle
from matplotlib.path import Path
import matplotlib.patches as mpatches

OUT = "figure-03-73.png"
W_CM, H_CM = 7.32, 5.0
DPI = 300

plt.rcParams["font.family"] = "sans-serif"
plt.rcParams["font.sans-serif"] = ["SimSun", "Microsoft YaHei"]
plt.rcParams["mathtext.fontset"] = "stix"
plt.rcParams["axes.unicode_minus"] = False

INK = "#1f1f1f"
WIRE = "#3a3a3a"
CORE = "#c3c8cd"
CORE_E = "#6f777e"
COPPER = "#c58a52"
COPPER_E = "#8a5726"

fig = plt.figure(figsize=(W_CM / 2.54, H_CM / 2.54), dpi=DPI)
ax = fig.add_axes([0, 0, 1, 1])
ax.set_xlim(0, W_CM)
ax.set_ylim(0, H_CM)
ax.set_aspect("equal")
ax.axis("off")


def wire(pts, lw=1.1, z=2):
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    ax.plot(xs, ys, color=WIRE, lw=lw, solid_capstyle="round",
            solid_joinstyle="round", zorder=z)


# ---------------- 几何参数 ----------------
A_CX, A_HW = 2.50, 0.38          # 原线圈 A：左柱
B_CX, B_HW = 4.55, 0.40          # 副线圈 B：右柱
LIMB = 0.34                      # 铁芯柱厚
CORE_L, CORE_R = 2.33, 4.72      # 铁芯外框左右
CORE_B, CORE_T = 0.85, 3.85      # 铁芯外框上下

A_Y0, A_Y1, A_N = 2.00, 3.20, 9
B_Y0, B_Y1, B_N = 1.60, 3.32, 13
A_TH, B_TH = 0.105, 0.105

L_LOOP_X, R_LOOP_X = 0.60, 6.30  # 左右回路的竖直边
L_TOP, L_BOT = 4.20, 1.30        # 左回路上下横线
R_BOT = 1.35                     # 右回路下横线
G_C, G_R = (6.30, 2.42), 0.46    # 电流计圆心/半径

# ---------------- 接线（先画线，线圈/铁芯压在上面） ----------------
# 左回路：上横线 -> A 上端；A 下端 -> 下横线（开关断开处留空）
wire([(A_CX - A_HW, A_Y1), (A_CX - A_HW, L_TOP), (L_LOOP_X, L_TOP)])
wire([(A_CX - A_HW, A_Y0), (A_CX - A_HW, L_BOT), (0.60, L_BOT)])

# 右回路：B 上端 -> 电流计上端；电流计下端 -> 下横线 -> B 下端
wire([(B_CX + B_HW, B_Y1), (R_LOOP_X, B_Y1), (R_LOOP_X, G_C[1] + G_R)])
wire([(R_LOOP_X, G_C[1] - G_R), (R_LOOP_X, R_BOT), (B_CX + B_HW, R_BOT),
      (B_CX + B_HW, B_Y0)])

# ---------------- 铁芯 ----------------
ax.add_patch(Rectangle((CORE_L, CORE_B), CORE_R - CORE_L, CORE_T - CORE_B,
                       facecolor=CORE, edgecolor=CORE_E, lw=1.0, zorder=3))
ax.add_patch(Rectangle((CORE_L + LIMB, CORE_B + LIMB),
                       CORE_R - CORE_L - 2 * LIMB, CORE_T - CORE_B - 2 * LIMB,
                       facecolor="white", edgecolor=CORE_E, lw=1.0, zorder=3.1))
# 叠片示意：沿两柱各两条细线
for x in (CORE_L + LIMB / 3, CORE_L + 2 * LIMB / 3,
          CORE_R - 2 * LIMB / 3, CORE_R - LIMB / 3):
    ax.plot([x, x], [CORE_B + 0.02, CORE_T - 0.02], color=CORE_E,
            lw=0.45, alpha=0.5, zorder=3.2)


# ---------------- 线圈 ----------------
def coil(cx, y0, y1, n, hw, th, z=4):
    """绕在竖柱上的螺线管：n 个横向“环形”（圆角长条）叠成线圈体。"""
    ys = [y0 + (y1 - y0) * i / (n - 1) for i in range(n)]
    for y in ys:
        ax.add_patch(FancyBboxPatch(
            (cx - hw, y - th / 2), 2 * hw, th,
            boxstyle="round,pad=0,rounding_size=%.4f" % (th / 2),
            facecolor=COPPER, edgecolor=COPPER_E, lw=1.0,
            mutation_aspect=1.0, zorder=z))
    return ys


coil(A_CX, A_Y0, A_Y1, A_N, A_HW, A_TH)
coil(B_CX, B_Y0, B_Y1, B_N, B_HW, B_TH)

# ---------------- 电源（左侧竖线上的电池组） ----------------
BAT_Y = (3.10, 2.96, 2.82, 2.68)      # 长-短-长-短
BAT_HW = (0.23, 0.13, 0.23, 0.13)
for y, hw in zip(BAT_Y, BAT_HW):
    ax.plot([L_LOOP_X - hw, L_LOOP_X + hw], [y, y], color=WIRE, lw=1.6,
            solid_capstyle="butt", zorder=5)
wire([(L_LOOP_X, L_TOP), (L_LOOP_X, BAT_Y[0])], z=2)
wire([(L_LOOP_X, BAT_Y[-1]), (L_LOOP_X, L_BOT)], z=2)
ax.text(L_LOOP_X + 0.34, 2.89, "电源", fontsize=9, color=INK, ha="left",
        va="center", zorder=8)

# ---------------- 开关（左下横线上的刀开关，断开状） ----------------
T1, T2 = 1.06, 1.62
for tx in (T1, T2):
    ax.add_patch(Circle((tx, L_BOT), 0.045, facecolor=WIRE, edgecolor=WIRE,
                        zorder=6))
ax.plot([T1, T2 - 0.06], [L_BOT, L_BOT + 0.24], color=WIRE, lw=1.9,
        solid_capstyle="round", zorder=6)
ax.text((T1 + T2) / 2, L_BOT - 0.30, "开关", fontsize=9, color=INK,
        ha="center", va="center", zorder=8)

# ---------------- 电流计 G ----------------
ax.add_patch(Circle(G_C, G_R, facecolor="white", edgecolor=INK, lw=1.2,
                    zorder=6))
# 表盘弧
ang = [(90 - 58 + 5.8 * i) * math.pi / 180 for i in range(21)]
ax.plot([G_C[0] + 0.31 * math.cos(t) for t in ang],
        [G_C[1] + 0.04 + 0.31 * math.sin(t) for t in ang],
        color=INK, lw=0.7, zorder=6.5)
# 指针：由下方支点斜指左上
ax.plot([G_C[0], G_C[0] - 0.12], [G_C[1] - 0.08, G_C[1] + 0.27],
        color=INK, lw=0.9, solid_capstyle="round", zorder=7)
ax.add_patch(Circle((G_C[0], G_C[1] - 0.08), 0.022, facecolor=INK,
                    edgecolor="none", zorder=7))
ax.text(G_C[0], G_C[1] - 0.245, "$G$", fontsize=10.5, color=INK,
        ha="center", va="center", zorder=8)

# ---------------- 线圈字母 ----------------
ax.text(A_CX - A_HW - 0.07, (A_Y0 + A_Y1) / 2, "$A$", fontsize=10.5,
        color=INK, ha="right", va="center", zorder=8)
ax.text(B_CX + B_HW + 0.07, (B_Y0 + B_Y1) / 2, "$B$", fontsize=10.5,
        color=INK, ha="left", va="center", zorder=8)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
fig.savefig(OUT, dpi=DPI, facecolor="white")

from PIL import Image
im = Image.open(OUT)
print("saved", OUT, os.path.getsize(OUT), im.size,
      "eff_dpi=%.1f" % (im.width / (W_CM / 2.54)))
