# 绘图源码：选必二 §1.1 图2（用统一线条及箭头重画原电磁作用示意图）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, vector, viewport
from drawing import BLUE, INK, RED

def rail_force(fig, _):
    with viewport(fig, 600, 309):
        fig.path("M18 283L85 74H579M17 284H566M34 257H565M73 107H579",
                 stroke=fig.dark, width=pt(fig, .85))
        fig.rect(57, 144, 22, 42, "#fff", "none")
        fig.line(37, 151, 94, 151, INK)
        fig.line(28, 169, 105, 169, INK, pt(fig, 1.10))
        fig.path("M268 107L227 257M286 107L245 257", stroke=fig.dark, width=pt(fig, .85))
        fig.path("M235 142H373Q415 142 433 177Q415 209 372 209H235Q203 209 203 175Q203 142 235 142Z",
                 fig.tint, fig.dark, pt(fig, .85))
        fig.path("M258 142Q230 175 258 209M374 142Q346 177 374 209", stroke=fig.dark)
        for x, y in [(121, 215), (192, 115), (342, 110), (454, 216), (528, 113)]:
            vector(fig, x, y+43, x, y-63, BLUE, size=.65)
        vector(fig, 197, 88, 115, 88, RED, size=.85)
        vector(fig, 100, 269, 190, 269, RED, size=.85)
        text(fig, 153, 135, "I", 9, color=RED, role="italic")
        text(fig, 151, 254, "I", 9, color=RED, role="italic")
        text(fig, 212, 49, "B", 9, color=BLUE, role="italic")
        text(fig, 47, 135, "E, r", 9, role="italic")
