# 绘图源码：必修二 §7.3 图2（重画行星位置与参考轨迹，分开指向太阳的力和切向速度）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import arc, text, vector, viewport
from drawing import BLUE, INK, RED, RULE

def solar_attraction(fig, _):
    with viewport(fig, 600, 553):
        cx, cy = 250, 269
        arc(fig, cx, cy, 268, 256, -133, 67, RULE, .65, dash="11 8")
        sun = (239, 344)
        planet = (473, 127)
        fig.line(*sun, *planet, INK)
        vector(fig, *planet, 527, 206, BLUE)
        vector(fig, *planet, 395, 199, RED)
        fig.circle(*planet, 12, fig.tint, fig.dark)
        fig.circle(*sun, 27, "#efb76a", "#a05e2b")
        text(fig, 239, 407, "太阳", role="heading")
        text(fig, 475, 99, "行星", role="heading")
        for x, y, s, c in [(338, 230, "r", INK), (431, 214, "F", RED), (547, 233, "v", BLUE)]:
            text(fig, x, y, s, color=c, role="italic")
