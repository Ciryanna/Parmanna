# -*- coding: utf-8 -*-
# 绘图源码：必修一 §2.4 图6（独立 Matplotlib 脚本）
"""B2 重绘：01 必修一 2.4 自由落体运动 图 6
反应尺实验示意：A 同学在上端放手，B 同学在下方伸手准备捏住。
手部用 shapely 把“手掌＋手指”笔画并成单一闭合轮廓，再描边。
画布 8.5 x 10.36 cm，300 dpi；不复制教材图号/分幅标记。
"""
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Polygon
from shapely.geometry import LineString
from shapely.ops import unary_union

OUT = "figure-01-22.png"
W_CM, H_CM = 8.5, 10.36
DPI = 300

plt.rcParams["font.family"] = "sans-serif"
plt.rcParams["font.sans-serif"] = ["SimSun", "Microsoft YaHei"]
plt.rcParams["axes.unicode_minus"] = False

INK = "#1a1a1a"

# ---------- 版式（单位 cm，原点左下） ----------
RULER_X0, RULER_X1 = 3.44, 4.36
RULER_TOP, RULER_BOT = 9.88, 1.72

fig = plt.figure(figsize=(W_CM / 2.54, H_CM / 2.54), dpi=DPI)
ax = fig.add_axes([0, 0, 1, 1])
ax.set_xlim(0, W_CM)
ax.set_ylim(0, H_CM)
ax.set_aspect("equal")
ax.axis("off")

_z = [10]


def nz():
    _z[0] += 1
    return _z[0]


def hand(parts, lw=1.0, fc="white", ec=INK):
    """parts 为 [(折线点列, 半径), ...]，并成一个闭合轮廓后描边。"""
    geoms = [LineString(p).buffer(r, quad_segs=28) for p, r in parts]
    u = unary_union(geoms)
    if u.geom_type == "MultiPolygon":
        u = max(u.geoms, key=lambda g: g.area)
    xy = np.array(u.exterior.coords)
    ax.add_patch(Polygon(xy, closed=True, facecolor=fc, edgecolor=ec,
                         lw=lw, joinstyle="round", zorder=nz()))


# ---------- 反应尺 ----------
ax.add_patch(Rectangle((RULER_X0, RULER_BOT), RULER_X1 - RULER_X0,
                       RULER_TOP - RULER_BOT, facecolor="white",
                       edgecolor=INK, lw=1.2, zorder=2, joinstyle="miter"))

y = RULER_BOT + 0.18
i = 0
while y < RULER_TOP - 0.20:
    long_tick = (i % 5 == 0)
    L = 0.62 if long_tick else 0.32
    ax.plot([RULER_X0, RULER_X0 + L], [y, y], color=INK,
            lw=1.0 if long_tick else 0.75, solid_capstyle="butt", zorder=3)
    y += 0.245
    i += 1

# ---------- A 同学：在上端放手 ----------
hand([
    ([(-0.35, 9.30), (1.30, 9.12)], 0.50),      # 小臂（出画）
    ([(1.30, 9.12), (2.30, 9.04)], 0.48),       # 手掌
    ([(2.30, 9.04), (2.72, 9.01)], 0.44),       # 掌指关节
    ([(2.55, 9.32), (4.44, 9.34)], 0.165),      # 食指
    ([(2.55, 8.92), (4.46, 8.94)], 0.160),      # 中指
    ([(2.50, 8.52), (4.30, 8.54)], 0.155),      # 无名指
    ([(2.32, 8.54), (3.22, 8.30)], 0.170),      # 拇指
])

# ---------- B 同学：在下方伸手准备捏住 ----------
hand([
    ([(8.55, 2.95), (7.20, 2.75)], 0.50),       # 小臂（出画）
    ([(7.20, 2.75), (6.20, 2.60)], 0.48),       # 手掌
    ([(6.20, 2.60), (5.80, 2.57)], 0.44),       # 掌指关节
    ([(5.98, 2.89), (4.62, 2.91)], 0.165),      # 食指
    ([(5.98, 2.49), (4.60, 2.51)], 0.160),      # 中指
    ([(6.02, 2.09), (4.66, 2.11)], 0.155),      # 无名指
    ([(6.20, 2.17), (5.18, 1.94)], 0.170),      # 拇指
])

# ---------- 下落方向箭头 ----------
ax.annotate("", xy=(3.90, 0.70), xytext=(3.90, 1.62),
            arrowprops=dict(arrowstyle="-|>", lw=1.5, color=INK,
                            mutation_scale=15, shrinkA=0, shrinkB=0),
            zorder=6)

# ---------- 标注 ----------
ax.text(0.95, 10.28, "A同学", fontsize=11.5, color=INK,
        ha="left", va="top", zorder=20)
ax.text(7.05, 3.42, "B同学", fontsize=11.5, color=INK,
        ha="center", va="bottom", zorder=20)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
fig.savefig(OUT, dpi=DPI, facecolor="white")
print("saved", OUT, os.path.getsize(OUT))
