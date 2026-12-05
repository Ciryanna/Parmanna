# 绘图源码：必修三 §13.5 图2（重画三条能级与两种跃迁箭头，分配吸收和放出光子的公式位置）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, vector, viewport
from drawing import BLUE, RED

def energy_levels(fig, _):
    with viewport(fig, 600, 352):
        for y, i, state in [(54, 3, "激发态"), (168, 2, ""), (285, 1, "基态")]:
            fig.line(61, y, 471, y, fig.dark, pt(fig, .85))
            text(fig, 32, y+6, f"E_{i}", role="italic")
            if state:
                text(fig, 489, y+7, state, 9, align="left")
        vector(fig, 167, 160, 167, 62, RED)
        vector(fig, 330, 176, 330, 277, BLUE)
        text(fig, 181, 101, "hν = E_3 − E_2", 9.3, color=RED, align="left", role="italic")
        text(fig, 181, 132, "吸收光子", 8.5, color=RED, align="left")
        text(fig, 344, 219, "hν = E_2 − E_1", 9.3, color=BLUE, align="left", role="italic")
        text(fig, 344, 249, "放出光子", 8.5, color=BLUE, align="left")
