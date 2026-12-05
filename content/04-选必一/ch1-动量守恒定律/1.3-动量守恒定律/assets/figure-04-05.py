# -*- coding: utf-8 -*-
# 绘图源码：选必一 §1.3 图1（独立 Matplotlib 脚本）
"""V1 补做：04 选必一 1.3 动量守恒定律 图 1（原 122.7 dpi，PPT 截图，字迹发虚）
图注：「图 1 光滑水平面上A、B碰撞的受力示意，标出相互作用力与正方向」
画布 13.50 x 4.56 cm，300 dpi；不复制教材图号。
A 在右、B 在左；F₁ 作用在 A 上向右、F₂ 作用在 B 上向左（与正文动量定理两式一致）；
F_N1/F_N2 竖直向上，m₁g/m₂g 竖直向下；右上角标正方向。
"""
import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle

OUT = "figure-04-05.png"
W_CM, H_CM, DPI = 13.50, 4.56, 300

plt.rcParams["font.family"] = "sans-serif"
plt.rcParams["font.sans-serif"] = ["SimSun", "Microsoft YaHei"]
plt.rcParams["mathtext.fontset"] = "stix"
plt.rcParams["axes.unicode_minus"] = False

INK = "#1a1a1a"
GREY = "#8a8a8a"
RED_F, RED_E = "#f2a3a3", "#c0504d"
BLU_F, BLU_E = "#9db8e0", "#44679b"

fig = plt.figure(figsize=(W_CM / 2.54, H_CM / 2.54), dpi=DPI)
ax = fig.add_axes([0, 0, 1, 1])
ax.set_xlim(0, W_CM)
ax.set_ylim(0, H_CM)
ax.set_aspect("equal")
ax.axis("off")

# ---------- 光滑水平面 ----------
Y_G, Y_TOP = 1.02, 1.02
ax.add_patch(Rectangle((0.45, 0.84), 12.6, Y_G - 0.84,
                       facecolor="#e4e4e4", edgecolor="none", zorder=1))
ax.plot([0.45, 13.05], [Y_TOP, Y_TOP], color=INK, lw=1.1, zorder=3)
ax.text(0.60, 0.60, "光滑水平面", fontsize=9, color="#555555",
        ha="left", va="center")

# ---------- 两物块（相靠） ----------
Y_BLK = 2.52
ax.add_patch(Rectangle((3.55, Y_TOP), 1.60, Y_BLK - Y_TOP, facecolor=BLU_F,
                       edgecolor=BLU_E, lw=1.2, zorder=5))
ax.add_patch(Rectangle((5.15, Y_TOP), 1.60, Y_BLK - Y_TOP, facecolor=RED_F,
                       edgecolor=RED_E, lw=1.2, zorder=5))
ax.text(3.74, 2.30, "B", fontsize=11, color=INK, ha="left", va="center", zorder=6)
ax.text(6.56, 2.30, "A", fontsize=11, color=INK, ha="right", va="center", zorder=6)

# ---------- 箭头 ----------
def arrow(p0, p1, lw=1.4, ms=12):
    ax.annotate("", xy=p1, xytext=p0,
                arrowprops=dict(arrowstyle="-|>", lw=lw, color=INK,
                                mutation_scale=ms, shrinkA=0, shrinkB=0),
                zorder=7)

# 水平相互作用力
arrow((5.95, 1.77), (7.62, 1.77))          # F1 作用在 A 上，向右
ax.text(7.74, 1.77, r"$F_1$", fontsize=11, color=INK, ha="left", va="center")
arrow((4.35, 1.77), (2.68, 1.77))          # F2 作用在 B 上，向左
ax.text(2.56, 1.77, r"$F_2$", fontsize=11, color=INK, ha="right", va="center")

# 竖直支持力
arrow((5.95, 1.77), (5.95, 3.62))
ax.text(5.95, 3.74, r"$F_{\mathrm{N}1}$", fontsize=11, color=INK,
        ha="center", va="bottom")
arrow((4.35, 1.77), (4.35, 3.62))
ax.text(4.35, 3.74, r"$F_{\mathrm{N}2}$", fontsize=11, color=INK,
        ha="center", va="bottom")

# 竖直重力（穿地线向下）
arrow((5.95, 1.77), (5.95, 0.10))
ax.text(6.08, 0.55, r"$m_1g$", fontsize=11, color=INK, ha="left", va="center")
arrow((4.35, 1.77), (4.35, 0.10))
ax.text(4.22, 0.55, r"$m_2g$", fontsize=11, color=INK, ha="right", va="center")

# ---------- 正方向 ----------
arrow((10.55, 3.52), (12.70, 3.52), lw=1.2, ms=11)
ax.text(11.62, 3.78, "正方向", fontsize=9.5, color=INK, ha="center", va="bottom")

# 质点中心（各力的共同作用点）
for cx, cy in ((5.95, 1.77), (4.35, 1.77)):
    ax.add_patch(Circle((cx, cy), 0.125, facecolor="white", edgecolor="none", zorder=11))
    ax.add_patch(Circle((cx, cy), 0.070, facecolor="#111111", edgecolor="none", zorder=11.1))

os.makedirs(os.path.dirname(OUT), exist_ok=True)
fig.savefig(OUT, dpi=DPI, facecolor="white")
print("saved", OUT, os.path.getsize(OUT))
