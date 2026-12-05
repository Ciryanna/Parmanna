# 绘图源码：选必一 §1.5 图2（重画碰前与粘连后两帧，按质量和速度分别标注）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, vector, viewport
from drawing import INK

def inelastic_collision(fig, _):
    with viewport(fig, 600, 254):
        for y in (106, 224):
            fig.rect(18, y, 563, 9, "#e3e6e6", "none")
            fig.line(18, y, 581, y, INK, pt(fig, .85))
        for x, y, label in [(127, 61, "m"), (353, 61, "m"), (331, 179, ""), (387, 179, "")]:
            fig.rect(x, y, 56, 45, "#eedac7", "#916c4b", pt(fig, .85))
            if label:
                text(fig, x+28, y-9, label, 9, role="italic")
        text(fig, 386, 166, "2m", 9.5, role="italic")
        vector(fig, 190, 81, 288, 81, fig.accent)
        vector(fig, 451, 201, 518, 201, fig.accent)
        text(fig, 239, 69, "v", 9.5, color=fig.dark, role="italic")
        text(fig, 485, 185, "v′", 9.5, color=fig.dark, role="italic")
        text(fig, 28, 44, "碰撞前", 9, align="left", role="heading")
        text(fig, 28, 160, "碰撞后", 9, align="left", role="heading")
