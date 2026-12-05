# -*- coding: utf-8 -*-
# 绘图源码：必修三 §9.1 图5（独立 Matplotlib 脚本）
"""D2-2 重绘：03 必修三 9.1 电荷 图 5

原图 698x241 px 装入 13.50x4.66 cm = 131 dpi，是教材“正负电荷成对产生与
湮灭”的五段式示意扫描（球体带渐变高光、箭头有投影、缩到 13.5 cm 宽后
边线发虚）。图注：“图 5 正负电荷成对产生与湮灭，说明电荷总量守恒”。

按原图五段结构重画为扁平矢量：
① e⁺ 与 e⁻ 相向运动（两支箭头指向中点）
② e⁺ 与 e⁻ 成对出现（上下相切的双球）
③ 湮没（中心放射状爆闪）
④ 产生一对 n 与 n̄（上下相切的绿色双叶，轮廓取并集，不留接缝）
⑤ n 与 n̄ 分离（两支箭头指向上下两个绿色球）
段间用浅红块状箭头串联；电荷总量每段都是 0（+1−1 = 0，0 + 0 = 0）。
不复制教材图号/水印。画布 13.50 x 4.66 cm，300 dpi。
"""
import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Circle, FancyArrow, PathPatch
from matplotlib.path import Path

OUT = "figure-03-05.png"
W_CM, H_CM = 13.50, 4.66
DPI = 300

plt.rcParams["font.family"] = "sans-serif"
plt.rcParams["font.sans-serif"] = ["SimSun", "Microsoft YaHei"]
plt.rcParams["axes.unicode_minus"] = False
plt.rcParams["mathtext.fontset"] = "stix"

BLUE_F, BLUE_E = "#a9cce3", "#2e5f7a"      # 电子/正电子
GREEN_F, GREEN_E = "#a9dfbf", "#1e6b46"    # 中子/反中子
RED_AR = "#b22222"
BLOCK = "#f2a9a9"                          # 段间块状箭头
HALO = "white"

fig = plt.figure(figsize=(W_CM / 2.54, H_CM / 2.54), dpi=DPI)
ax = fig.add_axes([0, 0, 1, 1])
ax.set_xlim(0, W_CM)
ax.set_ylim(0, H_CM)
ax.set_aspect("equal")
ax.axis("off")


def arrow(p0, p1, color=RED_AR, lw=1.3, ms=9):
    ax.annotate("", xy=p1, xytext=p0,
                arrowprops=dict(arrowstyle="-|>", lw=lw, color=color,
                                mutation_scale=ms, shrinkA=0, shrinkB=0,
                                joinstyle="miter"), zorder=7)


def ball(x, y, r, label, fc, ec, fs=10.5):
    ax.add_patch(Circle((x, y), r, facecolor=fc, edgecolor=ec, lw=1.0,
                        zorder=6))
    ax.text(x, y, label, fontsize=fs, color="#12222c", ha="center",
            va="center", zorder=8,
            bbox=dict(boxstyle="square,pad=0.02", fc=fc, ec="none"))


def block_arrow(x0, x1, y, h=0.30, head=0.34):
    """浅红块状箭头（段间串联）。"""
    ax.add_patch(FancyArrow(x0, y, x1 - x0, 0, width=h,
                            head_width=head * 1.55, head_length=head * 1.3,
                            length_includes_head=True, facecolor=BLOCK,
                            edgecolor="none", zorder=4))


# ---------- ① 相向运动 ----------
R = 0.40
ball(0.95, 3.42, R, "$e^+$", BLUE_F, BLUE_E)
ball(0.95, 1.02, R, "$e^-$", BLUE_F, BLUE_E)
arrow((1.42, 3.02), (1.92, 2.52))
arrow((1.42, 1.42), (1.92, 1.92))
# 中点标记（成对产生的发生点）
ax.add_patch(Circle((2.10, 2.22), 0.055, facecolor=RED_AR, edgecolor="none",
                    zorder=7))

block_arrow(2.52, 3.28, 2.22)

# ---------- ② 成对出现 ----------
ball(3.84, 2.60, R, "$e^+$", BLUE_F, BLUE_E)
ball(3.84, 1.82, R, "$e^-$", BLUE_F, BLUE_E)

block_arrow(4.40, 5.05, 2.22)

# ---------- ③ 湮没：放射状爆闪 ----------
CX, CY = 5.75, 2.22
rng = np.random.default_rng(7)
for k in range(34):
    th = 2 * np.pi * k / 34 + rng.uniform(-0.05, 0.05)
    r0 = 0.20 + rng.uniform(0, 0.04)
    r1 = 0.50 + (0.10 if k % 2 == 0 else 0.0) + rng.uniform(0, 0.04)
    ax.plot([CX + r0 * np.cos(th), CX + r1 * np.cos(th)],
            [CY + r0 * np.sin(th), CY + r1 * np.sin(th)],
            color="#d4796f" if k % 2 else "#a83a34", lw=0.9, zorder=3,
            solid_capstyle="round")
# 中心爆闪（锯齿星形）
nsp = 11
ang = np.linspace(0, 2 * np.pi, 2 * nsp, endpoint=False)
rad = np.array([0.30 if i % 2 == 0 else 0.15 for i in range(2 * nsp)])
px, py = CX + rad * np.cos(ang), CY + rad * np.sin(ang)
ax.add_patch(plt.Polygon(np.column_stack([px, py]), closed=True,
                         facecolor="#f7dca6", edgecolor="#a83a34", lw=1.2,
                         zorder=6))

block_arrow(6.45, 7.05, 2.22)

# ---------- ④ 产生一对 n / n̄（轮廓取并集） ----------
from shapely.geometry import Point
from shapely.ops import unary_union

c1 = Point(7.98, 2.58).buffer(R, resolution=96)
c2 = Point(7.98, 1.86).buffer(R, resolution=96)
uni = unary_union([c1, c2])
geom = [uni] if uni.geom_type == "Polygon" else list(uni.geoms)
for g in geom:
    xs, ys = g.exterior.xy
    ax.add_patch(plt.Polygon(np.column_stack([xs, ys]), closed=True,
                             facecolor=GREEN_F, edgecolor=GREEN_E, lw=1.0,
                             zorder=5))
ax.text(7.98, 2.58, "$n$", fontsize=10.5, color="#12222c", ha="center",
        va="center", zorder=8)
ax.text(7.98, 1.86, r"$\bar{n}$", fontsize=10.5, color="#12222c",
        ha="center", va="center", zorder=8)

block_arrow(8.48, 9.10, 2.22)

# ---------- ⑤ 分离 ----------
ball(10.62, 3.30, R, "$n$", GREEN_F, GREEN_E)
ball(10.62, 1.12, R, r"$\bar{n}$", GREEN_F, GREEN_E)
arrow((9.62, 2.72), (10.14, 3.12), color=RED_AR)
arrow((9.62, 1.70), (10.14, 1.30), color=RED_AR)
# 分离后的去向箭头
arrow((11.10, 3.55), (12.05, 4.30), color=RED_AR)
arrow((11.10, 0.88), (12.05, 0.30), color=RED_AR)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
fig.savefig(OUT, dpi=DPI, facecolor="white")
from PIL import Image
im = Image.open(OUT)
print("saved", OUT, os.path.getsize(OUT), im.size,
      "eff_dpi=%.1f x %.1f" % (im.width / (W_CM / 2.54), im.height / (H_CM / 2.54)))
