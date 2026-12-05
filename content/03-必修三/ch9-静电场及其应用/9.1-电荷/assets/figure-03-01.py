# 绘图源码：必修三 §9.1 图1（古籍原文单独用书摘样式，毛皮标签下移）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import guide, pt, text, vector, viewport
from drawing import RULE

def amber(fig, _):
    with viewport(fig, 600, 259):
        text(fig, 145, 28, "摩擦后能吸引轻小物体", 9.1, role="heading")
        fig.rect(20, 88, 56, 54, "#e7e9e7", RULE, pt(fig, .85), 3)
        for y in (103, 124):
            vector(fig, 73, y, 94, y, RULE, size=.65)
        fig.path("M95 89L131 68L170 78L186 108L161 153L120 161L94 138Z",
                 "#e0ae59", "#8a6133", pt(fig, .85))
        text(fig, 136, 121, "琥珀", 9.3)
        text(fig, 48, 173, "毛皮", 8.8)
        for x, y in [(254, 64), (221, 87), (272, 103), (244, 135), (213, 146)]:
            guide(fig, x, y, 188, 112, RULE)
            fig.circle(x, y, 3, "#966338", "none")
        text(fig, 234, 181, "芥子、碎纸屑", 8.5)
        quotation(fig, 304, 37, 280, 81, "顿牟掇芥，磁石引针。", "东汉王充《论衡·乱龙》")
        text(fig, 314, 147, "「顿牟」即琥珀，「掇」是拾取。", 8.7, align="left")
        text(fig, 314, 178, "摩擦使琥珀带电，能吸引轻小物体。", 8.7, align="left")
        text(fig, 300, 229, "人类最早记录的两种「吸引」：一种是电，一种是磁。", 9, color=fig.dark)


def quotation(fig, x, y, w, h, words, source, vertical=False):
    paper, edge, ink = "#f9f2e3", "#ae9476", "#57422f"
    fig.rect(x, y, w, h, paper, edge, pt(fig, .65))
    fig.rect(x+5, y+5, w-10, h-10, "none", edge, pt(fig, .40))
    if vertical:
        fig.line(x+w*.37, y+13, x+w*.37, y+h-13, edge, pt(fig, .40))
        chars = words.replace("，", "")
        step = (h-62)/(len(chars)-1)
        for i, char in enumerate(chars):
            baseline = y+24+i*step+(17 if i else 0)
            text(fig, x+w*.65, baseline, char, 9.2, color=ink)
        text(fig, x+w*.72, y+40, "，", 9.2, color=ink)
        for i, char in enumerate(source):
            text(fig, x+w*.20, y+53+i*18, char, 7.7, color=ink)
    else:
        text(fig, x+15, y+h*.39, words, 10.8, align="left", color=ink, max_width=w-30)
        text(fig, x+w-15, y+h*.75, source, 8.1, align="right", color=ink, max_width=w-30)
