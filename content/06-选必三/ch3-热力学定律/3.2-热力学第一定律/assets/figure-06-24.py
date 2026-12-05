# 绘图源码：选必三 §3.2 图1（重画气缸和活塞，分开标注吸热与外界做功）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, vector, viewport
from drawing import INK, RED

def piston_energy(fig, _):
    with viewport(fig, 600, 471):
        fig.path("M116 159V405H481V159", stroke=fig.dark, width=pt(fig, .85))
        fig.path("M138 166V385H460V166", stroke=fig.dark, width=pt(fig, .85))
        fig.rect(138, 242, 322, 142, fig.tint, "none")
        fig.rect(138, 220, 322, 25, fig.mid, fig.dark, pt(fig, .85))
        fig.line(300, 220, 300, 122, INK, pt(fig, .85))
        vector(fig, 300, 90, 300, 119, RED, size=.85)
        vector(fig, 300, 456, 300, 409, "#a9723d", size=.85)
        text(fig, 300, 53, "ΔU = Q + W", 10, role="italic")
        text(fig, 410, 113, "外界做功 W", 8.8, color=RED)
        text(fig, 300, 315, "气体", 9)
        text(fig, 398, 452, "吸热 Q", 8.8, color="#955f36")
