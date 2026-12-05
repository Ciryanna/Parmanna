# 绘图源码：必修二 §6.3 图2（课件截图，去掉课件页眉，保留四幅矢量推导图）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from drawing import RED, RULE

def direction_limit(fig, _):
    h = fig.h
    radius, v = 52, 32
    cy = h * .60
    for cx, angle in zip([71, 224, 376, 528], [90, 60, 30, 0]):
        theta = math.radians(angle)
        ax, ay = cx + radius, cy
        bx, by = cx + radius * math.cos(theta), cy - radius * math.sin(theta)
        fig.circle(cx, cy, radius, "none", RULE, 1.6)
        fig.line(cx, cy, ax, ay, RULE, 1.5, "4 4")
        fig.circle(ax, ay, 4.7, fig.accent, "none")
        fig.circle(cx, cy, 4.7, fig.accent, "none")
        fig.label(cx - 9, cy + 21, "O", 19, role="italic")
        fig.label(ax + 9, ay + 22, "A", 19, role="italic")
        if angle:
            fig.line(cx, cy, bx, by, RULE, 1.5, "4 4")
            fig.arrow(ax, ay, ax, ay - v, fig.accent, head=7)
            fig.arrow(bx, by, bx, by - v, RULE, head=7)
            tx, ty = bx - v * math.sin(theta), by - v * math.cos(theta)
            fig.arrow(bx, by, tx, ty, fig.accent, head=7)
            fig.arrow(bx, by - v, tx, ty, RED, head=7)
            fig.label((bx + tx) / 2 - 8, min(by - v, ty) - 8, "Δv", 18, RED, role="italic")
            fig.label(bx - 13, by + 18, "B", 17, role="italic")
        else:
            fig.arrow(ax - 5, ay - 12, cx + 13, ay - 12, RED, head=7, width=2)
            fig.label(cx + radius / 2, cy - radius - 12, "Δv 的极限方向", 14, RED, max_width=93)
