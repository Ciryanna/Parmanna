# -*- coding: utf-8 -*-
# 绘图源码：选必三 §5.2 图2（独立 Matplotlib 脚本）
"""B6 重绘：06 选必三 5.2 放射性元素的衰变 图 2

α 衰变示意：左侧铀-238 核（球簇），向右的衰变箭头指向钍-234 核；
上方独立的 α 粒子由 2 个质子（红）＋2 个中子（蓝）组成，并用一支
斜向上的箭头表示它被铀核放出。

画布 10.73 x 5.0 cm，300 dpi；按 specs 的 elements 画，不复制教材
图号/水印；核子球用固定随机种子铺六方点阵，保证可复现。
"""
import os

import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrow, Circle

OUT = "figure-06-44.png"
W_CM, H_CM = 10.73, 5.0
DPI = 300

plt.rcParams["font.family"] = "sans-serif"
plt.rcParams["font.sans-serif"] = ["SimSun", "Microsoft YaHei"]
plt.rcParams["axes.unicode_minus"] = False

PROTON = "#d1655c"       # 质子：暖红
PROTON_E = "#a8483f"
NEUTRON = "#7d9cbb"      # 中子：灰蓝
NEUTRON_E = "#55738f"
INK = "#1f1f1f"
ARROW = "#c2675f"        # 衰变箭头（与教材原图同色系）

fig = plt.figure(figsize=(W_CM / 2.54, H_CM / 2.54), dpi=DPI)
ax = fig.add_axes([0, 0, 1, 1])
ax.set_xlim(0, W_CM)
ax.set_ylim(0, H_CM)
ax.set_aspect("equal")
ax.axis("off")


def nucleon(cx, cy, r, proton, z=5):
    """一颗核子：底色 + 深色描边 + 左上高光，模拟球感。"""
    face, edge = (PROTON, PROTON_E) if proton else (NEUTRON, NEUTRON_E)
    ax.add_patch(Circle((cx, cy), r, facecolor=face, edgecolor=edge,
                        lw=0.45, zorder=z))
    ax.add_patch(Circle((cx - 0.32 * r, cy + 0.34 * r), 0.30 * r,
                        facecolor="white", edgecolor="none",
                        alpha=0.55, zorder=z + 0.1))


def cluster(cx, cy, R, seed, proton_frac, dmin=0.275, rmax=0.255, rmin=0.195):
    """不规则密堆：圆内掷点、彼此至少 dmin，球径随靠近边缘略减。

    不用整齐点阵，避免出现“鳞片/织纹”感；靠近中心的球画得略大，
    再按 y 排序，下方球压在上方球前面，形成一点堆叠体积。
    """
    rng = np.random.default_rng(seed)
    pts = []
    for _ in range(40000):
        if len(pts) >= 90:
            break
        rr = R * 0.955 * np.sqrt(rng.random())
        th = rng.uniform(0, 2 * np.pi)
        x, y = rr * np.cos(th), rr * np.sin(th)
        if all((x - px) ** 2 + (y - py) ** 2 >= dmin ** 2 for px, py in pts):
            pts.append((x, y))
    flags = rng.random(len(pts)) < proton_frac
    radii = []
    for x, y in pts:
        d = np.hypot(x, y) / R
        radii.append(np.clip(rmax - (rmax - rmin) * d ** 2
                             + rng.uniform(-0.012, 0.012), rmin, rmax))
    order = sorted(range(len(pts)), key=lambda i: -pts[i][1])
    for i in order:
        nucleon(cx + pts[i][0], cy + pts[i][1], radii[i], flags[i])
    return len(pts), int(flags.sum())


# ---------- 铀-238 核 ----------
n_u, p_u = cluster(1.80, 2.85, 1.45, 20261025, 92 / 238)
ax.text(1.80, 4.62, "铀238", fontsize=11.5, color=INK,
        ha="center", va="center", zorder=9)

# ---------- 钍-234 核（234 与 238 相差 4 个核子，画面上保持相近大小） ----------
n_t, p_t = cluster(7.70, 2.85, 1.42, 20261026, 90 / 234)
ax.text(9.26, 2.85, "钍234", fontsize=11.5, color=INK,
        ha="left", va="center", zorder=9)

# ---------- α 粒子：2 质子 ＋ 2 中子 ----------
AX, AY = 5.95, 4.22
ar = 0.235
for dx, dy_, proton in ((-0.225, 0.135, True), (0.225, 0.135, False),
                        (-0.225, -0.135, False), (0.225, -0.135, True)):
    nucleon(AX + dx, AY + dy_, ar, proton, z=6)
ax.text(5.95, 4.74, "α粒子", fontsize=11.5, color=INK,
        ha="center", va="center", zorder=9)

# ---------- 衰变箭头：铀 → 钍 ----------
ax.add_patch(FancyArrow(3.45, 2.62, 2.80, -0.09, width=0.15,
                        head_width=0.42, head_length=0.52,
                        length_includes_head=True, facecolor=ARROW,
                        edgecolor=ARROW, lw=0, zorder=4))

# ---------- 放出 α 的斜向箭头 ----------
ax.annotate("", xy=(5.52, 4.24), xytext=(3.06, 3.74),
            arrowprops=dict(arrowstyle="-|>", lw=1.5, color=ARROW,
                            mutation_scale=13, shrinkA=0, shrinkB=0),
            zorder=4)

# ---------- 图例：红=质子，蓝=中子 ----------
nucleon(0.52, 0.52, 0.145, True, z=7)
ax.text(0.78, 0.52, "质子", fontsize=9.5, color=INK,
        ha="left", va="center", zorder=9)
nucleon(1.98, 0.52, 0.145, False, z=7)
ax.text(2.24, 0.52, "中子", fontsize=9.5, color=INK,
        ha="left", va="center", zorder=9)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
fig.savefig(OUT, dpi=DPI, facecolor="white")
from PIL import Image
im = Image.open(OUT)
print("saved", OUT, os.path.getsize(OUT), im.size,
      "U238 nucleons=%d(proton %d)  Th234 nucleons=%d(proton %d)"
      % (n_u, p_u, n_t, p_t),
      "eff_dpi=%.1f" % (im.width / (W_CM / 2.54)))
