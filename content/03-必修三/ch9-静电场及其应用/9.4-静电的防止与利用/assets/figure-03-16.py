# 绘图源码：必修三 §9.4 图2（钢针尖端的电火花按原图向下扇形散开）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, vector, viewport
from drawing import BLUE, INK, RED, RULE

def lightning_rod(fig, _):
    with viewport(fig, 600, 286):
        text(fig, 140, 25, "甲　钢针与金属球", 9.5, role="heading")
        text(fig, 447, 25, "乙　避雷针引雷入地", 9.5, role="heading")
        fig.line(16, 81, 276, 81, INK, pt(fig, .85))
        fig.line(16, 231, 276, 231, INK, pt(fig, .85))
        fig.path("M69 81V142M184 81V107", stroke=INK)
        fig.circle(184, 126, 20, fig.tint, fig.dark)
        for x, y in ((54, 162), (60, 176), (69, 168), (78, 176), (84, 162)):
            fig.line(69, 142, x, y, RED, pt(fig, .85))
        for x, y, s in [(42, 122, "钢针"), (116, 166, "电火花"), (243, 138, "不放电"),
                        (184, 174, "金属球"), (49, 260, "金属板")]:
            text(fig, x, y, s, 8.5, color=RED if s == "电火花" else INK)
        fig.path("M331 75Q320 57 343 50Q346 34 368 46Q396 37 400 57Q423 59 421 75Z",
                 "#d4dce3", "#546770", pt(fig, .85))
        fig.rect(381, 154, 135, 78, "#f4eadf", fig.dark)
        fig.path("M363 157L450 118L535 157Z", "#cfad98", fig.dark, pt(fig, .85))
        fig.rect(435, 192, 26, 40, "#e0c5a9", fig.dark)
        for x in (392, 473):
            fig.rect(x, 171, 27, 26, "#e8f0f5", fig.dark)
            fig.path(f"M{x+13.5} 171v26m-13.5 -13h27", stroke=RULE, width=pt(fig, .40))
        fig.path("M450 91V119L534 158H545V249", stroke=BLUE, width=pt(fig, 1.10))
        fig.rect(443, 115, 14, 7, "#b8c3cb", BLUE, pt(fig, .40))
        fig.path("M406 73l18 7-10 8 36 3", stroke=RED, width=pt(fig, 1.10))
        fig.line(318, 232, 585, 232, INK, pt(fig, .85))
        vector(fig, 545, 225, 545, 263, BLUE, size=.85)
        fig.path("M532 266H558M537 272H553M541 278H549", stroke=BLUE, width=pt(fig, .65))
        text(fig, 471, 95, "避雷针", 8.3, align="left")
        text(fig, 554, 216, "引下线", 8, color=BLUE, align="left", max_width=42)
