# -*- coding: utf-8 -*-
# 绘图源码：必修二 §8.2 图3（独立 Matplotlib 脚本）
"""D3-2 重绘：02 必修二 8.2 重力势能 图 3

原图 300x285 px 装入 5.26x5.00 cm = 145 dpi 的教材扫描：蓝色底、青色曲线、
尺寸线只有一条细线宽，投影后 Δh₁/Δh₂/Δh₃ 与 h₁/h₂ 几乎糊在一起。
图注：“图 3 小球沿曲面由 A 滑到 B，分段累加说明做功与路径无关”。

按图注重画：地面带；一条凹面向下的滑道曲线；A 处实心小球（在曲线上）、
B 处虚线圆（滑到此处的位置）；A、A₁、A₂、A₃、B 五条水平虚线高度线；
右侧内列 Δh（A→B）与 h₂（B→地面），外列 h₁（A→地面）；
分段落差 Δh₁（A→A₁）、Δh₂（A₁→A₂）、Δh₃（A₂→A₃）标在相邻高度线之间。
几何自洽：h₁=4.10、h₂=1.30、Δh=h₁−h₂=2.80 cm（图内单位）。
不复制教材图号/水印、不画蓝底。画布 5.26 x 5.00 cm，300 dpi。
"""
import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Rectangle

OUT = "figure-02-43.png"
W_CM, H_CM = 5.26, 5.00
DPI = 300

plt.rcParams["font.family"] = "sans-serif"
plt.rcParams["font.sans-serif"] = ["SimSun", "Microsoft YaHei"]
plt.rcParams["axes.unicode_minus"] = False
plt.rcParams["mathtext.fontset"] = "stix"

INK = "#1a1a1a"
CURVE = "#2e6f6b"

fig = plt.figure(figsize=(W_CM / 2.54, H_CM / 2.54), dpi=DPI)
ax = fig.add_axes([0, 0, 1, 1])
ax.set_xlim(0, W_CM)
ax.set_ylim(0, H_CM)
ax.set_aspect("equal")
ax.axis("off")

# ---------------- 高度基准 ----------------
Y_GND = 0.32          # 地面上表面
H1 = 4.10             # A 距地面
H2 = 1.30             # B 距地面
YA = Y_GND + H1       # 4.42
YB = Y_GND + H2       # 1.62
YA1, YA2, YA3 = 3.90, 3.45, 3.03

# ---------------- 地面带 ----------------
ax.add_patch(Rectangle((0.15, 0.10), 5.02, 0.22, facecolor="#e9e9e9",
                       edgecolor="#4d4d4d", lw=0.8, zorder=3))

# ---------------- 滑道曲线（凹面向下：左下陡、右上缓） ----------------
X0, XE, K = 0.37, 4.32, 4.55
N = 400
xs = [X0 + (XE - X0) * i / N for i in range(N + 1)]
ys = [Y_GND + K * (1 - ((XE - x) / (XE - X0)) ** 2) for x in xs]
ax.plot(xs, ys, color=CURVE, lw=1.6, solid_capstyle="round", zorder=6)


def curve_y(x):
    return Y_GND + K * (1 - ((XE - x) / (XE - X0)) ** 2)


def curve_x(y):
    return XE - (XE - X0) * (1 - (y - Y_GND) / K) ** 0.5


# ---------------- 五条高度虚线 ----------------
X_L, X_R = 0.45, 4.32
for y in (YA, YA1, YA2, YA3, YB):
    ax.plot([X_L, X_R], [y, y], color="#333333", lw=0.8,
            linestyle=(0, (4, 3)), zorder=4)

# ---------------- A 处小球（实心） ----------------
xa = curve_x(YA)
ax.add_patch(Circle((xa, YA + 0.17), 0.215, facecolor="#8f8f8f",
                    edgecolor="#3a3a3a", lw=1.0, zorder=9))
ax.add_patch(Circle((xa - 0.075, YA + 0.245), 0.062, facecolor="#f0f0f0",
                    edgecolor="none", zorder=10))

# ---------------- B 处虚位（小球滑到此处） ----------------
xb = curve_x(YB)
ax.add_patch(Circle((xb, YB), 0.215, facecolor="none", edgecolor="#5a5a5a",
                    lw=1.0, linestyle=(0, (3, 2)), zorder=9))

# ---------------- 高度线标签（线左端上方） ----------------
for txt, y in (("$A$", YA), ("$A_1$", YA1), ("$A_2$", YA2),
               ("$A_3$", YA3), ("$B$", YB)):
    ax.text(0.58, y + 0.07, txt, fontsize=10.5, color=INK, ha="left",
            va="bottom", zorder=11)

# ---------------- 分段落差 Δh₁—Δh₃ ----------------
for txt, y_hi, y_lo in (("$\\Delta h_1$", YA, YA1),
                        ("$\\Delta h_2$", YA1, YA2),
                        ("$\\Delta h_3$", YA2, YA3)):
    ax.text(4.20, (y_hi + y_lo) / 2.0, txt, fontsize=9.5, color=INK,
            ha="right", va="center", zorder=11)

# ---------------- 尺寸线 ----------------
def dim_v(x, y0, y1, tick=0.10):
    ax.annotate("", xy=(x, y1), xytext=(x, y0),
                arrowprops=dict(arrowstyle="<|-|>", lw=0.9, color=INK,
                                shrinkA=0, shrinkB=0, mutation_scale=6),
                zorder=8)
    for y in (y0, y1):
        ax.plot([x - tick, x + tick], [y, y], color=INK, lw=0.8, zorder=8)


XI, XO = 4.45, 4.75          # 内列（Δh / h₂）与外列（h₁）
dim_v(XI, YB, YA)            # Δh：A→B
dim_v(XI, Y_GND, YB)         # h₂：B→地面
dim_v(XO, Y_GND, YA)         # h₁：A→地面

ax.text(XI - 0.08, 2.28, "$\\Delta h$", fontsize=10.5, color=INK,
        ha="right", va="center", zorder=11)
ax.text(XI - 0.08, (Y_GND + YB) / 2.0, "$h_2$", fontsize=10.5, color=INK,
        ha="right", va="center", zorder=11)
ax.text(XO + 0.08, (Y_GND + YA) / 2.0, "$h_1$", fontsize=10.5, color=INK,
        ha="left", va="center", zorder=11)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
fig.savefig(OUT, dpi=DPI, facecolor="white")
from PIL import Image
im = Image.open(OUT)
print("saved", OUT, os.path.getsize(OUT), im.size,
      "eff_dpi=%.1f x %.1f" % (im.width / (W_CM / 2.54), im.height / (H_CM / 2.54)))
