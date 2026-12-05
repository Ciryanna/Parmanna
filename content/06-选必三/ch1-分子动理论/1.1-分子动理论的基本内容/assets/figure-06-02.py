# 绘图源码：选必三 §1.1 图2（重画微粒与周围分子，保留无规则撞击的多方向示意）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
import random
from art_common import pt, text, vector, viewport
from drawing import INK, RED, RULE

def brownian(fig, _):
    with viewport(fig, 600, 430):
        cx, cy = 269, 216
        rng = random.Random(26)
        for row in range(7):
            for col in range(9):
                x = 55+col*49+rng.uniform(-20, 20)
                y = 40+row*56+rng.uniform(-16, 16)
                if math.hypot(x-cx, y-cy) < 110:
                    continue
                dx, dy = rng.uniform(-32, 32), rng.uniform(-28, 28)
                fig.circle(x, y, 6.8, "#eed7d8", "#a56469")
                vector(fig, x+dx*.27, y+dy*.27, x+dx, y+dy, INK, size=.45)
        fig.circle(cx, cy, 84, "#f2d9af", "#9e7454", pt(fig, .85))
        for a in (28, 89, 158, 224, 287):
            s, c = math.sin(math.radians(a)), math.cos(math.radians(a))
            fig.circle(cx+121*c, cy+121*s, 6.5, "#eed7d8", "#a56469")
            vector(fig, cx+109*c, cy+109*s, cx+87*c, cy+87*s, RED, size=.65)
        text(fig, cx, cy+11, "微粒", 10, role="heading")
        fig.line(473, 115, 484, 81, RULE)
        text(fig, 507, 70, "液体分子", 8.7)
