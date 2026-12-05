# 绘图源码：选必三 §4.2 图2（重画遏止电压—频率图，分别标注斜率与截止频率）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import INK, RED

def photoelectric_threshold(fig, _):
    h = fig.h
    ax, ay, cutoff = 55, h-37, 134
    fig.arrow(15, ay, 576, ay, INK, 1.8)
    fig.arrow(ax, h-12, ax, 27, INK, 1.8)
    fig.line(cutoff, ay, 411, 46, fig.accent, 3)
    fig.circle(cutoff, ay, 4.5, RED, "#ffffff", 0.85)
    fig.label(ax-7, h-10, "O", 19, align="right", role="italic")
    fig.label(ax-5, 19, "U_c / V", 20, fig.dark, role="italic")
    fig.label(580, ay-12, "ν / Hz", 20, fig.dark, "right", "italic")
    fig.label(cutoff, h-12, "ν_c", 20, RED, role="italic")
    fig.label(248, 73, "斜率 = h/e", 21, fig.dark, "left")
    fig.label(167, h-11, "横轴截距 ν_c = W_0/h（截止频率）", 19, INK, "left", max_width=383)
