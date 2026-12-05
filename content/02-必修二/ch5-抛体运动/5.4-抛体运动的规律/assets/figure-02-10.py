# -*- coding: utf-8 -*-
# 绘图源码：必修二 §5.4 图2（独立 Matplotlib 脚本）
"""B5 重绘：02 必修二 5.4 抛体运动的规律 图 2
斜抛示意：从高 h 处以 v₀（与水平成 θ）斜向上抛出，经最高点（高度 H、
水平位移 s）后落到地面，总水平射程 L。
画布 9.16 x 5.0 cm，300 dpi；按 specs 的 elements 画，不复制教材图号/水印。
轨迹严格用抛物线 y = y₀ + tanθ·u − k·u²（k = R/dx²），s、H、L 与曲线自洽。
"""
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Arc, Circle

OUT = "figure-02-10.png"
W_CM, H_CM = 9.16, 5.0
DPI = 300

plt.rcParams["font.family"] = "sans-serif"
plt.rcParams["font.sans-serif"] = ["SimSun", "Microsoft YaHei"]
plt.rcParams["axes.unicode_minus"] = False
plt.rcParams["mathtext.fontset"] = "stix"

INK = "#1a1a1a"      # 地面、轨迹、抛出点
DIM = "#2f4d70"      # 尺寸线（h / H / s / L）
VEC = "#a83232"      # 初速度矢量
GRAY = "#8a8a8a"     # 辅助虚线、坐标轴

# ---------- 几何（单位 cm，原点左下） ----------
Y_G = 1.25                 # 地面（x 轴）高度
X0, Y0 = 1.35, 3.55        # 抛出点；h = Y0 − Y_G = 2.30
DX_R, RISE = 2.40, 0.75    # 抛出点到最高点的水平位移 s、上升高度
K = RISE / DX_R ** 2       # 抛物线系数 k = R / s²
TAN0 = 2 * K * DX_R        # 抛出点切线斜率 = tanθ（≈0.625，θ≈32°）
TH = np.arctan(TAN0)

X_AP, Y_AP = X0 + DX_R, Y0 + RISE          # 最高点：s = 2.40，H = 3.05
U_L = (TAN0 + np.sqrt(TAN0 ** 2 + 4 * K * (Y0 - Y_G))) / (2 * K)
X_LD = X0 + U_L                            # 落地点；L = 7.24

XMIN, XMAX = 0.52, 8.96

fig = plt.figure(figsize=(W_CM / 2.54, H_CM / 2.54), dpi=DPI)
ax = fig.add_axes([0, 0, 1, 1])
ax.set_xlim(0, W_CM)
ax.set_ylim(0, H_CM)
ax.set_aspect("equal")
ax.axis("off")


def arrow(p0, p1, color=INK, lw=1.1, ms=10, ls="-", style="-|>", z=6):
    ax.annotate("", xy=p1, xytext=p0,
                arrowprops=dict(arrowstyle=style, lw=lw, color=color,
                                mutation_scale=ms, linestyle=ls,
                                shrinkA=0, shrinkB=0),
                zorder=z)


def dim(p0, p1, color=DIM, lw=1.0, ms=9, z=6):
    arrow(p0, p1, color=color, lw=lw, ms=ms, style="<|-|>", z=z)


DOT = (0, (1.6, 2.2))    # 点线（辅助/延长线）
DASH = (0, (5, 3))       # 虚线（轨迹）

# ---------- 地面（x 轴） ----------
ax.plot([XMIN, XMAX - 0.04], [Y_G, Y_G], color=INK, lw=1.7,
        solid_capstyle="butt", zorder=5)
arrow((XMAX - 0.44, Y_G), (XMAX, Y_G), color=GRAY, lw=0.9, ms=10, z=5)
ax.text(XMAX - 0.02, Y_G + 0.19, "$x$", fontsize=9, color=GRAY,
        ha="right", va="center", zorder=9)

# ---------- 抛出点竖直轴（y 轴） ----------
ax.plot([X0, X0], [Y_G, Y_AP + 0.06], color=GRAY, lw=0.9, zorder=3)
arrow((X0, Y_AP + 0.06), (X0, Y_AP + 0.22), color=GRAY, lw=0.9, ms=10, z=5)
ax.text(X0 - 0.15, Y_AP + 0.20, "$y$", fontsize=9, color=GRAY,
        ha="right", va="center", zorder=9)
# 抛出点竖直线的地面以下延长（供 s、L 起量）
ax.plot([X0, X0], [0.36, Y_G], color=GRAY, lw=0.8, linestyle=DOT, zorder=3)

# ---------- 斜抛轨迹 ----------
u = np.linspace(0, U_L, 400)
ax.plot(X0 + u, Y0 + TAN0 * u - K * u ** 2, color=INK, lw=1.5,
        linestyle="-", solid_capstyle="round", zorder=6)

# 抛出点、最高点、落地点
ax.add_patch(Circle((X0, Y0), 0.055, facecolor=INK, edgecolor="none", zorder=8))
ax.add_patch(Circle((X_AP, Y_AP), 0.050, facecolor=INK, edgecolor="none", zorder=8))
ax.add_patch(Circle((X_LD, Y_G), 0.045, facecolor=INK, edgecolor="none", zorder=8))

# ---------- 初速度 v₀（沿抛出点切线） ----------
sdir = np.array([np.cos(TH), np.sin(TH)])
perp = np.array([-np.sin(TH), np.cos(TH)])
p_start = np.array([X0, Y0]) + 0.03 * sdir + 0.045 * perp
p_tip = np.array([X0, Y0]) + 1.03 * sdir + 0.045 * perp
arrow(p_start, p_tip, color=VEC, lw=1.6, ms=12, z=8)
lab_v = p_tip + 0.31 * perp
ax.text(lab_v[0], lab_v[1], "$v_0$", fontsize=11, color=VEC,
        ha="center", va="center", zorder=9)

# ---------- θ：水平参考线与夹角弧 ----------
ax.plot([X0, X0 + 1.02], [Y0, Y0], color=GRAY, lw=0.8, linestyle=DOT, zorder=3)
ax.add_patch(Arc((X0, Y0), 1.16, 1.16, theta1=0, theta2=np.degrees(TH),
                 color=GRAY, lw=0.9, zorder=4))
ax.text(X0 + 0.80 * np.cos(np.radians(15)), Y0 + 0.80 * np.sin(np.radians(15)),
        r"$\theta$", fontsize=10.5, color=INK, ha="center", va="center",
        zorder=9)

# ---------- h：抛出点高度 ----------
dim((1.05, Y_G + 0.02), (1.05, Y0 - 0.02))
ax.plot([1.05, 1.31], [Y0, Y0], color=GRAY, lw=0.8, linestyle=DOT, zorder=3)
ax.text(0.86, (Y_G + Y0) / 2, "$h$", fontsize=11, color=INK,
        ha="center", va="center", zorder=9)

# ---------- H：最高点高度 ----------
ax.plot([X_AP, X_AP], [0.36, Y_G], color=GRAY, lw=0.8, linestyle=DOT, zorder=3)
dim((X_AP, Y_G + 0.02), (X_AP, Y_AP - 0.04))
ax.text(X_AP + 0.20, 2.55, "$H$", fontsize=11, color=INK,
        ha="left", va="center", zorder=9)

# ---------- s：到最高点的水平位移 ----------
dim((X0, 0.85), (X_AP, 0.85))
ax.text((X0 + X_AP) / 2, 1.03, "$s$", fontsize=10.5, color=INK,
        ha="center", va="center", zorder=9)

# ---------- L：总水平射程 ----------
ax.plot([X_LD, X_LD], [0.36, Y_G], color=GRAY, lw=0.8, linestyle=DOT, zorder=3)
dim((X0, 0.40), (X_LD, 0.40))
ax.text((X0 + X_LD) / 2 + 0.70, 0.57, "$L$", fontsize=11, color=INK,
        ha="center", va="center", zorder=9)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
fig.savefig(OUT, dpi=DPI, facecolor="white")
from PIL import Image
im = Image.open(OUT)
print("saved", OUT, os.path.getsize(OUT), im.size,
      "s=%.2f H=%.2f L=%.2f th=%.1f" % (DX_R, Y_AP - Y_G, U_L, np.degrees(TH)),
      "eff_dpi=%.1f" % (im.width / (W_CM / 2.54)))
