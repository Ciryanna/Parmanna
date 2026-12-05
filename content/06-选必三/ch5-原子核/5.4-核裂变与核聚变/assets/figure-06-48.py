# 绘图源码：选必三 §5.4 图1（重画从吸收中子、原子核变形到裂变碎片和中子的四个阶段）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
import random
from art_common import arc, pt, text, vector, viewport
from drawing import BLUE, RED, RULE, blend

def nuclear_split(fig, _):
    with viewport(fig, 600, 199):
        def blob(cx, cy, lobes, turn, jitter, seed, neck=False):
            """核子球团：按给定椭圆（或哑铃）形状铺六角点阵，抖动越大越“不稳定”。"""
            rnd = random.Random(seed)
            ang = math.radians(turn)
            for yy in range(-6, 7):
                for xx in range(-6, 7):
                    x0, y0 = xx * 9.4 + (yy % 2) * 4.7, yy * 8.2
                    inside = any(((x0 - ox) / rx) ** 2 + ((y0 - oy) / ry) ** 2 <= 1 for ox, oy, rx, ry in lobes)
                    if neck and abs(x0) <= 7 and abs(y0) <= 17:
                        inside = True
                    if not inside:
                        continue
                    x1, y1 = x0 + rnd.uniform(-jitter, jitter), y0 + rnd.uniform(-jitter, jitter)
                    px, py = x1 * math.cos(ang) - y1 * math.sin(ang), x1 * math.sin(ang) + y1 * math.cos(ang)
                    c = RED if (xx + 2 * yy) % 3 == 0 else fig.accent
                    fig.circle(cx + px, cy + py, 4.6, blend(c, "#ffffff", .55), c, pt(fig, .40))
        for x, mark in [(69, "甲"), (225, "乙"), (378, "丙"), (524, "丁")]:
            text(fig, x, 191, mark, 9.5, role="heading")
        blob(68, 96, [(0, 0, 31, 31)], 0, 0, 1)
        blob(225, 93, [(0, 0, 23, 37)], 31, 1.5, 2)                           # 乙：被拉长，核子抖动
        blob(380, 92, [(0, -23, 23, 21), (0, 23, 23, 21)], 35, 2.2, 3, neck=True)   # 丙：缩颈的哑铃形
        blob(566, 48, [(0, 0, 24, 24)], 0, 1.3, 4)
        blob(492, 140, [(0, 0, 24, 24)], 0, 1.3, 5)
        for cx, cy, spread in ((224, 92, 1), (379, 92, 1.12)):      # 不稳定：两侧向外的“振动”弧
            for radius in (43, 51, 59):
                arc(fig, cx, cy, radius * spread, radius * spread, -78, -35, fig.accent, .55)
                arc(fig, cx, cy, radius * spread, radius * spread, 102, 145, fig.accent, .55)
        def streaks(x, y, ux, uy, n=3, gap=5.0, back=12.0, length=10.0, color=BLUE):
            """沿运动方向的“拖尾”短线：(x, y) 是运动物体，(ux, uy) 是运动方向单位向量。"""
            px, py = -uy, ux
            for k in range(n):
                off = (k - (n - 1) / 2) * gap
                sx, sy = x - ux * back + px * off, y - uy * back + py * off
                fig.line(sx, sy, sx - ux * length, sy - uy * length, color, pt(fig, .5))

        def neutron(x, y, ux, uy, trail=True):
            if trail:
                streaks(x, y, ux, uy)
            fig.circle(x, y, 4.6, BLUE, "none")

        # 甲：中子（带拖尾）轰击 235U，接触处有碰撞的“火花”
        nx, ny = 27.0, 49.0
        d = math.hypot(46 - nx, 70 - ny)
        neutron(nx, ny, (46 - nx) / d, (70 - ny) / d)
        vector(fig, 33, 55, 45, 68, BLUE, size=.65)
        for ang in (205, 235, 265, 295):
            ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
            fig.line(48 + 4 * ca, 74 + 4 * sa, 48 + 11 * ca, 74 + 11 * sa, RED, pt(fig, .55))
        # 丁：裂变瞬间，碎片反向飞开并拖出短线，同时放出几个中子
        cx, cy = 528.0, 92.0
        for ang in range(0, 360, 45):                         # 中心的能量“爆发”
            ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
            fig.line(cx + 4 * ca, cy + 4 * sa, cx + 11 * ca, cy + 11 * sa, RED, pt(fig, .55))
        for tx, ty in ((566, 48), (492, 140)):                  # 两块碎片
            d = math.hypot(tx - cx, ty - cy); ux, uy = (tx - cx) / d, (ty - cy) / d
            vector(fig, cx + ux * 16, cy + uy * 16, tx - ux * 30, ty - uy * 30, fig.accent, size=.65)
            streaks(tx - ux * 28, ty - uy * 28, ux, uy, n=3, gap=5, back=4, length=9, color=fig.accent)
        for tx, ty in ((488, 40), (584, 116), (552, 156)):      # 放出的中子
            d = math.hypot(tx - cx, ty - cy); ux, uy = (tx - cx) / d, (ty - cy) / d
            vector(fig, cx + ux * 16, cy + uy * 16, tx - ux * 6, ty - uy * 6, RULE, size=.45)
            neutron(tx, ty, ux, uy)
        text(fig, 35, 28, "中子", 8.5)
        text(fig, 69, 151, "^{235}U", 9.3, role="italic")
        text(fig, 262, 160, "^{236}U（不稳定）", 8.6)
        text(fig, 560, 14, "裂变碎片", 8.6)
        text(fig, 470, 176, "裂变碎片", 8.5)
        text(fig, 470, 24, "中子", 8.3)
