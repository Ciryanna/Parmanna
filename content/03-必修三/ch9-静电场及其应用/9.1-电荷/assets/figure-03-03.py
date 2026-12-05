# -*- coding: utf-8 -*-
# 绘图源码：必修三 §9.1 图3（独立 Matplotlib 脚本）
"""D2-5 重绘：03 必修三 9.1 电荷 图 3

原图 456x259 px 装入 8.80x5.00 cm = 132 dpi，是教材“金属中正离子与自由
电子”的扫描示意（球体带高光/投影、箭头粗细不一，投影后发虚）。
图注：“图 3 金属中正离子与自由电子，箭头示自由电子定向移动”。

按图注重画：3 行 x 5 列正离子（粉红球带“+”，行列间留出通道），
自由电子（绿色小球带“−”）分布在离子间空隙，每颗电子带一支指向同一
方向的短箭头（示定向移动，不画无规则热运动箭头）；不加教材未有的标注。
不复制教材图号/水印。画布 8.80 x 5.00 cm，300 dpi。
"""
import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Circle

OUT = "figure-03-03.png"
W_CM, H_CM = 8.80, 5.00
DPI = 300

plt.rcParams["font.family"] = "sans-serif"
plt.rcParams["font.sans-serif"] = ["SimSun", "Microsoft YaHei"]
plt.rcParams["axes.unicode_minus"] = False
plt.rcParams["mathtext.fontset"] = "stix"

ION_F, ION_E = "#f6c9cb", "#c07d80"      # 正离子
E_F, E_E = "#bddca8", "#4f7a35"          # 自由电子
DRIFT = "#3c6e2a"                        # 定向移动箭头

fig = plt.figure(figsize=(W_CM / 2.54, H_CM / 2.54), dpi=DPI)
ax = fig.add_axes([0, 0, 1, 1])
ax.set_xlim(0, W_CM)
ax.set_ylim(0, H_CM)
ax.set_aspect("equal")
ax.axis("off")

R_ION, R_E = 0.60, 0.195

# ---- 离子阵：3 行 x 5 列 ----
XS = [0.80 + i * 1.77 for i in range(5)]
YS = [4.28, 2.50, 0.72]
for y in YS:
    for x in XS:
        ax.add_patch(Circle((x, y), R_ION, facecolor=ION_F, edgecolor=ION_E,
                            lw=0.9, zorder=4))
        ax.text(x, y, "$+$", fontsize=15, color="#7d2b2b", ha="center",
                va="center", zorder=6)

# ---- 自由电子：分布在行间通道里 ----
GAP_Y = [(YS[0] + YS[1]) / 2.0, (YS[1] + YS[2]) / 2.0]
ELEC = [(1.685, GAP_Y[0]), (3.455, GAP_Y[0]), (5.225, GAP_Y[0]),
        (6.995, GAP_Y[0]),
        (0.800, GAP_Y[1]), (2.570, GAP_Y[1]), (4.340, GAP_Y[1]),
        (6.110, GAP_Y[1])]

ARROW_L = 0.62
for x, y in ELEC:
    ax.add_patch(Circle((x, y), R_E, facecolor=E_F, edgecolor=E_E, lw=0.8,
                        zorder=5))
    ax.text(x, y, "$-$", fontsize=9.2, color="#25401b", ha="center",
            va="center", zorder=7,
            bbox=dict(boxstyle="square,pad=0.0", fc=E_F, ec="none"))
    # 定向移动箭头（同向：向右）
    ax.annotate("", xy=(x + R_E + 0.03 + ARROW_L, y),
                xytext=(x + R_E + 0.03, y),
                arrowprops=dict(arrowstyle="-|>", lw=1.15, color=DRIFT,
                                mutation_scale=7, shrinkA=0, shrinkB=0,
                                joinstyle="miter"), zorder=6)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
fig.savefig(OUT, dpi=DPI, facecolor="white")
from PIL import Image
im = Image.open(OUT)
print("saved", OUT, os.path.getsize(OUT), im.size,
      "eff_dpi=%.1f x %.1f" % (im.width / (W_CM / 2.54), im.height / (H_CM / 2.54)))
