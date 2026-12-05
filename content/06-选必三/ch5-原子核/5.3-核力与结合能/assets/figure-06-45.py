# -*- coding: utf-8 -*-
# 绘图源码：选必三 §5.3 图1（独立 Matplotlib 脚本）
"""B7 重绘：06 选必三 5.3 核力与结合能 图 1

原子核内质子（红，中心标“+”）与中子（蓝/灰）紧密相邻、堆成球团；
右上用两条引线分别标“质子”“中子”。按 specs 要求不画核力箭头，
画面本身就是“为什么不散开”的提问对象。

画布 5.43 x 5.0 cm，300 dpi；不复制教材图号/水印。
"""
import os

import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Circle

OUT = "figure-06-45.png"
W_CM, H_CM = 5.43, 5.0
DPI = 300

plt.rcParams["font.family"] = "sans-serif"
plt.rcParams["font.sans-serif"] = ["SimSun", "Microsoft YaHei"]
plt.rcParams["axes.unicode_minus"] = False

PROTON = "#d1655c"       # 质子：暖红
PROTON_E = "#a8483f"
NEUTRON = "#7d9cbb"      # 中子：灰蓝
NEUTRON_E = "#55738f"
INK = "#1f1f1f"

fig = plt.figure(figsize=(W_CM / 2.54, H_CM / 2.54), dpi=DPI)
ax = fig.add_axes([0, 0, 1, 1])
ax.set_xlim(0, W_CM)
ax.set_ylim(0, H_CM)
ax.set_aspect("equal")
ax.axis("off")


def nucleon(cx, cy, r, proton, z=5):
    """一颗核子：底色 + 深色描边 + 左上高光，模拟球感；质子中心加“+”。"""
    face, edge = (PROTON, PROTON_E) if proton else (NEUTRON, NEUTRON_E)
    ax.add_patch(Circle((cx, cy), r, facecolor=face, edgecolor=edge,
                        lw=0.5, zorder=z))
    ax.add_patch(Circle((cx - 0.30 * r, cy + 0.33 * r), 0.30 * r,
                        facecolor="white", edgecolor="none",
                        alpha=0.55, zorder=z + 0.05))
    if proton:
        d = 0.30 * r
        ax.plot([cx - d, cx + d], [cy, cy], color=INK, lw=0.8,
                zorder=z + 0.1, solid_capstyle="butt")
        ax.plot([cx, cx], [cy - d, cy + d], color=INK, lw=0.8,
                zorder=z + 0.1, solid_capstyle="butt")


def sample_balls(cx, cy, R, seed, dmin=0.360, rmax=0.300, rmin=0.268,
                 max_n=48, tries=260):
    """不规则密堆球团：best-candidate 采样，球面略带重叠，不留白缝。

    每个位置掷 tries 个候选点，取“离已有球最远”的那个：均匀但不成点阵。
    球径 0.27—0.30、最小间距 0.36，相邻球面会有一点点重叠，再按 y 排序
    绘制，下方球压在上方球前面，得到原图那种堆叠体积感。
    """
    rng = np.random.default_rng(seed)
    pts, fails = [], 0
    while len(pts) < max_n:
        best, best_gap = None, -1.0
        for _ in range(tries):
            rr = R * 0.92 * np.sqrt(rng.random())
            th = rng.uniform(0, 2 * np.pi)
            x, y = rr * np.cos(th), rr * np.sin(th)
            gap = min((np.hypot(x - px, y - py) for px, py in pts),
                      default=1e9)
            if gap > best_gap:
                best, best_gap = (x, y), gap
        if best_gap < dmin:
            fails += 1
            if fails > 60:
                break
            continue
        fails = 0
        pts.append(best)

    flags = rng.random(len(pts)) < 0.5
    balls = []
    for i, (x, y) in enumerate(pts):
        d = np.hypot(x, y) / R
        r = np.clip(rmax - (rmax - rmin) * d ** 2
                    + rng.uniform(-0.008, 0.008), rmin, rmax)
        balls.append((cx + x, cy + y, bool(flags[i]), r))
    return balls


# ---------- 核子团 ----------
CX, CY, R = 2.02, 2.34, 1.90
balls = sample_balls(CX, CY, R, 20261027)


def ray_clear(ball, u, dist=1.15, gap=0.05, steps=90):
    """从球边缘沿 u 方向外伸 dist，是否不擦碰其他核子。"""
    tx, ty, _, tr = ball
    for s in np.linspace(tr * 1.02, dist, steps):
        px, py = tx + u[0] * s, ty + u[1] * s
        for ox, oy, _, orr in balls:
            if (ox, oy) == (tx, ty):
                continue
            if np.hypot(px - ox, py - oy) < orr + gap:
                return False
    return True


def place(pool, pref, dist=0.95):
    """挑一颗核子：沿 pref 方向的引线通道必须干净，取最靠 pref 的一颗。"""
    ux, uy = pref
    n = np.hypot(ux, uy)
    u = (ux / n, uy / n)
    order = sorted(pool, key=lambda b: (b[0] - CX) * u[0] + (b[1] - CY) * u[1],
                   reverse=True)
    clear = [b for b in order if ray_clear(b, u, dist)]
    return (clear or order)[0], u


# 标注目标先按几何定：右上方向、右侧稍下方向各取一颗通道干净的核子；
# 再把这两颗分别涂成质子/中子（核子颜色本就可互换），引线自然朝外不穿团。
p_target, p_u = place(balls, (0.86, 0.51))
n_target, n_u = place([b for b in balls if b[:2] != p_target[:2]],
                      (0.99, 0.22))

balls = [(x, y, True if (x, y) == p_target[:2] else
          False if (x, y) == n_target[:2] else p, r)
         for x, y, p, r in balls]
p_target = next(b for b in balls if b[:2] == p_target[:2])
n_target = next(b for b in balls if b[:2] == n_target[:2])
protons = [b for b in balls if b[2]]
neutrons = [b for b in balls if not b[2]]

for x, y, p, r in sorted(balls, key=lambda t: -t[1]):
    nucleon(x, y, r, p)

# 两颗被标注的核子最后重画一遍，保证在最上层、引线落点准确
for b, flag in ((p_target, True), (n_target, False)):
    nucleon(b[0], b[1], b[3], flag, z=7)

# ---------- 引线标注 ----------
for (tx, ty, _, tr), label, u in ((p_target, "质子", p_u),
                                  (n_target, "中子", n_u)):
    ax_ = min(tx + u[0] * 1.02, W_CM - 0.80)
    ay_ = float(np.clip(ty + u[1] * 1.02, 0.42, H_CM - 0.38))
    dx, dy = ax_ - tx, ay_ - ty
    norm = np.hypot(dx, dy)
    ax.annotate(label, xy=(tx + dx / norm * tr * 1.06,
                           ty + dy / norm * tr * 1.06),
                xytext=(ax_, ay_),
                fontsize=10.5, color=INK, ha="left", va="center",
                arrowprops=dict(arrowstyle="-", lw=0.8, color=INK,
                                shrinkA=2.5, shrinkB=0, zorder=10),
                zorder=10)
    print("  %s: (%.2f,%.2f) r=%.2f -> text(%.2f,%.2f)"
          % (label, tx, ty, tr, ax_, ay_))

os.makedirs(os.path.dirname(OUT), exist_ok=True)
fig.savefig(OUT, dpi=DPI, facecolor="white")

from PIL import Image
im = Image.open(OUT)
n_p = sum(1 for b in balls if b[2])
print("saved", OUT, os.path.getsize(OUT), im.size,
      "nucleons=%d proton=%d neutron=%d" % (len(balls), n_p, len(balls) - n_p),
      "eff_dpi=%.1f" % (im.width / (W_CM / 2.54)))
