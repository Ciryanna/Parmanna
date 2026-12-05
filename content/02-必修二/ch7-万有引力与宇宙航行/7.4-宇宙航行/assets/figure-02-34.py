# -*- coding: utf-8 -*-
# 绘图源码：必修二 §7.4 图1（独立 Matplotlib 脚本）
"""B3 重绘：02 必修二 7.4 宇宙航行 图 1
牛顿高山抛体思想实验：山顶边缘水平抛出，速度越大落点越远；足够大时绕而不落。
地球为圆（淡填充），山顶为高台（炮位在台缘），三条轨迹用真实抛物线（匀强重力
近似）截到地表，另画半径 RP 的圆轨道表示“绕地球做圆周运动”；抛出速度以台上
方三条水平箭头示意（长度递增）。
画布 8.5 x 9.36 cm，300 dpi；不复制教材图号/分幅标记。
"""
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Polygon

OUT = "figure-02-34.png"
W_CM, H_CM = 8.5, 9.36
DPI = 300

plt.rcParams["font.family"] = "sans-serif"
plt.rcParams["font.sans-serif"] = ["SimSun", "Microsoft YaHei"]
plt.rcParams["axes.unicode_minus"] = False
plt.rcParams["mathtext.fontset"] = "stix"

INK = "#1a1a1a"
EARTH_FACE = "#eef3f9"
EARTH_EDGE = "#2b4a6b"
TRAJ = "#1f3f66"

# ---------- 几何：单位 cm，原点左下 ----------
CX, CY, R = 4.25, 4.25, 2.15
HILL_W = 0.62                      # 山体底半宽
HILL_T = 0.22                      # 山顶平台半宽
H_HILL = 1.00
TOP_Y = CY + R + H_HILL            # 平台面 7.15
PX = CX + HILL_T                   # 抛出点（台缘）x = 4.48
RP = np.hypot(PX - CX, TOP_Y - CY)  # 抛出点到地心距离
HZ = TOP_Y - CY                     # 抛出点相对地心的高度

fig = plt.figure(figsize=(W_CM / 2.54, H_CM / 2.54), dpi=DPI)
ax = fig.add_axes([0, 0, 1, 1])
ax.set_xlim(0, W_CM)
ax.set_ylim(0, H_CM)
ax.set_aspect("equal")
ax.axis("off")

# ---------- 地球 ----------
ax.add_patch(Circle((CX, CY), R, facecolor=EARTH_FACE, edgecolor=EARTH_EDGE,
                    lw=1.5, zorder=2))
ax.text(CX, CY - 1.00, "地球", fontsize=10.5, color=INK,
        ha="center", va="center", zorder=6)

# ---------- 山体：高台 + 沿地表圆弧的贴合 ----------
bx = np.sqrt(R * R - HILL_W * HILL_W)
th0 = np.arctan2(bx, -HILL_W)      # 左麓
th1 = np.arctan2(bx, HILL_W)       # 右麓
th = np.linspace(th1, th0, 240)    # 右麓 → 左麓（与多边形走向一致）
arc = np.column_stack([CX + R * np.cos(th), CY + R * np.sin(th)])
hill = np.vstack([[CX - HILL_W, CY + bx], [CX - HILL_T, TOP_Y],
                  [CX + HILL_T, TOP_Y], [CX + HILL_W, CY + bx], arc])
ax.add_patch(Polygon(hill, closed=True, facecolor="white", edgecolor="none",
                     zorder=3))
for xs, ys in (([CX - HILL_W, CX - HILL_T], [CY + bx, TOP_Y]),
               ([CX + HILL_T, CX + HILL_W], [TOP_Y, CY + bx]),
               ([CX - HILL_T, CX + HILL_T], [TOP_Y, TOP_Y])):
    ax.plot(xs, ys, color=EARTH_EDGE, lw=1.35, solid_capstyle="round",
            solid_joinstyle="round", zorder=4)
# 山麓落在地表上：沿地表画一段圆弧，使山“坐”在地球上
ax.plot(arc[:, 0], arc[:, 1], color=EARTH_EDGE, lw=1.5,
        solid_capstyle="round", zorder=4)

# ---------- 抛出点小球 ----------
ax.add_patch(Circle((PX, TOP_Y + 0.075), 0.095, facecolor="#c0392b",
                    edgecolor=INK, lw=0.9, zorder=7))


def s_hit(k):
    """抛物线 y = TOP_Y - k s^2（s 自抛出点量起）与地表圆的首次交点。"""
    d = PX - CX
    s = np.linspace(0.0, 4.0, 80001)
    f = (s + d) ** 2 + (HZ - k * s * s) ** 2 - R * R
    idx = np.argmax(f < 0)
    if idx == 0:
        raise RuntimeError("轨迹未与地表相交")
    a, b = s[idx - 1], s[idx]
    for _ in range(80):
        m = 0.5 * (a + b)
        fm = (m + d) ** 2 + (HZ - k * m * m) ** 2 - R * R
        if fm > 0:
            a = m
        else:
            b = m
    return 0.5 * (a + b)


# 三条轨迹的抛物线曲率；依次减小 ⇒ 抛射速度依次增大
# 落点分别在地心竖直方向约 25.7°、41.9°、58.3° 处（由 s_hit 求交确定）
KS = [2.40, 1.05, 0.78]
s_all = []
for k in KS:
    sh = s_hit(k)
    s_all.append(sh)
    s = np.linspace(0.0, sh, 400)
    ax.plot(PX + s, TOP_Y - k * s * s, color=TRAJ, lw=1.35,
            solid_capstyle="round", zorder=5)

# ---------- 圆轨道（绕而不落） ----------
ah = np.linspace(0, 2 * np.pi, 1200)
ax.plot(CX + RP * np.cos(ah), CY + RP * np.sin(ah), color=TRAJ, lw=1.35,
        zorder=5)
t = -0.55
qx, qy = CX + RP * np.cos(t), CY + RP * np.sin(t)
tx, ty = np.sin(t), -np.cos(t)
ax.annotate("", xy=(qx + 0.26 * tx, qy + 0.26 * ty),
            xytext=(qx - 0.06 * tx, qy - 0.06 * ty),
            arrowprops=dict(arrowstyle="-|>", lw=1.35, color=TRAJ,
                            mutation_scale=12, shrinkA=0, shrinkB=0),
            zorder=8)

# ---------- 三个抛射速度（台上方，长度递增） ----------
for y, L, nm in zip([7.78, 8.13, 8.48], [0.55, 0.90, 1.25],
                    ["$v_1$", "$v_2$", "$v_3$"]):
    ax.annotate("", xy=(PX + L, y), xytext=(PX, y),
                arrowprops=dict(arrowstyle="-|>", lw=1.4, color=TRAJ,
                                mutation_scale=13, shrinkA=0, shrinkB=0),
                zorder=9)
    ax.text(PX + L + 0.10, y, nm, fontsize=10.5, color=INK,
            ha="left", va="center", zorder=9)

# ---------- 轨道说明（左上角，引线自外侧指向轨道） ----------
ax.annotate("速度足够大时\n绕地球运动", xy=(CX - RP * np.cos(np.pi / 4),
                                            CY + RP * np.sin(np.pi / 4)),
            xytext=(0.25, 8.62), fontsize=9.5, color=INK,
            ha="left", va="top", linespacing=1.5, zorder=9,
            arrowprops=dict(arrowstyle="-", lw=0.9, color=INK,
                            shrinkA=4, shrinkB=1,
                            connectionstyle="arc3,rad=0.12"))

os.makedirs(os.path.dirname(OUT), exist_ok=True)
fig.savefig(OUT, dpi=DPI, facecolor="white")
print("saved", OUT, os.path.getsize(OUT), "s_hit", [round(v, 3) for v in s_all])
