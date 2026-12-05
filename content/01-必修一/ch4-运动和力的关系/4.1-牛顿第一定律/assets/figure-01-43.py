# 绘图源码：必修一 §4.1 图4（竖排引文「力，形之所以奋也」采用中文逗号）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, viewport

def mohist(fig, _):
    with viewport(fig, 600, 210):
        quotation(fig, 20, 7, 113, 194, "力，形之所以奋也", "墨子·经上", vertical=True)
        text(fig, 159, 43, "「形」：形体、物体；「奋」：奋起、运动状态改变。", 8.7, align="left", max_width=424)
        text(fig, 159, 76, "墨家之义：力是使物体由静到动、由慢变快的原因。", 8.7, align="left", max_width=424)
        fig.rect(153, 98, 430, 46, fig.tint, fig.accent, pt(fig, .65), 3)
        text(fig, 368, 126, "不是惯性定律，但已把「力」与「运动状态的改变」联系起来。", 9.3,
             color=fig.dark, max_width=409)
        text(fig, 368, 178, "比伽利略的斜面实验早约两千年，方向是一致的。", 8.7, max_width=420)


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
