# -*- coding: utf-8 -*-
# 绘图源码：必修三 §11.1 图1（独立 Matplotlib 脚本）
"""D3-4 重绘：03 必修三 11.1 电源和电流 图 1

原图 462x292 px 装入 7.91x5.00 cm = 148 dpi 的示意图扫描：淡蓝底、水纹为
点阵纹理，箱壁线宽不均，缩到 7.91 cm 宽后“水流”箭头与箱壁发虚。
图注：“图 1 水由高水势A流向低水势B，类比电源维持持续电流”。

按图注重画：左高箱 A（水面高）、右低箱 B（水面低），两箱近底部用一条横管
连通，管内箭头自 A 指向 B 标“水流”；标 水势A、水势B、A、B。
不复制教材图号/水印、不画淡蓝底与点阵纹理。画布 7.91 x 5.00 cm，300 dpi。
"""
import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrow, Polygon, Rectangle

OUT = "figure-03-37.png"
W_CM, H_CM = 7.91, 5.00
DPI = 300

plt.rcParams["font.family"] = "sans-serif"
plt.rcParams["font.sans-serif"] = ["SimSun", "Microsoft YaHei"]
plt.rcParams["axes.unicode_minus"] = False
plt.rcParams["mathtext.fontset"] = "stix"

WALL = "#1f3864"
WATER_F, WATER_E = "#b9d3f0", "#4a6fa5"
FLOW_F, FLOW_E = "#d9e88a", "#8fa03c"

fig = plt.figure(figsize=(W_CM / 2.54, H_CM / 2.54), dpi=DPI)
ax = fig.add_axes([0, 0, 1, 1])
ax.set_xlim(0, W_CM)
ax.set_ylim(0, H_CM)
ax.set_aspect("equal")
ax.axis("off")

# ---------------- 几何 ----------------
Y_BOT, Y_TOP_A, Y_TOP_B = 0.85, 4.55, 3.30
A_L, A_R = 1.75, 3.30
B_L, B_R = 4.45, 6.30
Y_WA, Y_WB = 3.85, 2.15          # 两箱水面
Y_PB, Y_PT = 1.15, 1.55          # 连通管下壁 / 上壁

# ---------------- 水体 ----------------
ax.add_patch(Rectangle((A_L, Y_BOT), A_R - A_L, Y_WA - Y_BOT,
                       facecolor=WATER_F, edgecolor="none", zorder=2))
ax.add_patch(Rectangle((B_L, Y_BOT), B_R - B_L, Y_WB - Y_BOT,
                       facecolor=WATER_F, edgecolor="none", zorder=2))
ax.add_patch(Rectangle((A_R, Y_PB), B_L - A_R, Y_PT - Y_PB,
                       facecolor="#eef4fc", edgecolor="none", zorder=2))

# 水面线
for x0, x1, y in ((A_L, A_R, Y_WA), (B_L, B_R, Y_WB)):
    ax.plot([x0, x1], [y, y], color=WATER_E, lw=1.1, zorder=5)

# ---------------- 箱壁 ----------------
def wall(xs, ys, lw=2.0):
    ax.plot(xs, ys, color=WALL, lw=lw, solid_capstyle="butt",
            solid_joinstyle="miter", zorder=6)


wall([A_L, A_L], [Y_BOT, Y_TOP_A])            # A 左壁
wall([A_R, A_R], [Y_PT, Y_TOP_A])             # A 右壁（到连通管上壁）
wall([A_L, A_R], [Y_BOT, Y_BOT])              # A 底
wall([B_L, B_L], [Y_PT, Y_TOP_B])             # B 左壁
wall([B_R, B_R], [Y_BOT, Y_TOP_B])            # B 右壁
wall([B_L, B_R], [Y_BOT, Y_BOT])              # B 底
wall([A_R, B_L], [Y_PT, Y_PT])                # 连通管上壁
wall([A_R, B_L], [Y_PB, Y_PB])                # 连通管下壁

# ---------------- 水流箭头 ----------------
ax.add_patch(FancyArrow(3.58, 1.35, 0.60, 0.0, width=0.075,
                        head_width=0.20, head_length=0.16,
                        length_includes_head=True, facecolor=FLOW_F,
                        edgecolor=FLOW_E, lw=0.8, zorder=8))

# ---------------- 文字 ----------------
ax.text(1.30, 4.80, "水势A", fontsize=11, color=WALL, ha="center",
        va="center", zorder=9)
ax.text(6.90, 2.95, "水势B", fontsize=11, color=WALL, ha="center",
        va="center", zorder=9)
ax.text(3.88, 0.85, "水流", fontsize=10, color=WALL, ha="center",
        va="center", zorder=9)
ax.text((A_L + A_R) / 2.0, 0.40, "A", fontsize=11, color=WALL, ha="center",
        va="center", zorder=9)
ax.text((B_L + B_R) / 2.0, 0.40, "B", fontsize=11, color=WALL, ha="center",
        va="center", zorder=9)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
fig.savefig(OUT, dpi=DPI, facecolor="white")
from PIL import Image
im = Image.open(OUT)
print("saved", OUT, os.path.getsize(OUT), im.size,
      "eff_dpi=%.1f x %.1f" % (im.width / (W_CM / 2.54), im.height / (H_CM / 2.54)))
