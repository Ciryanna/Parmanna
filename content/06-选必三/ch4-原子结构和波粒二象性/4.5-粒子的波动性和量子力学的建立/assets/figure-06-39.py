# 绘图源码：选必三 §4.5 图2（重排量子力学时间轴，以节点隔开年份、人物和事件）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from math import hypot
from art_common import pt
from drawing import INK, RULE, blend

CONNECTOR = blend(INK, RULE, .46)

def quantum_history(fig):
    h = fig.h
    data = [
        ("1900", "普朗克\n能量子"), ("1905", "爱因斯坦\n光量子"), ("1913", "玻尔\n能级"),
        ("1924", "德布罗意\n物质波"), ("1925—26", "海森堡\n薛定谔"),
        ("1927", "电子衍射\n不确定关系"),
    ]
    arrow(fig, 6, h / 2, 595, h / 2, fig.accent)
    for i, (year, label) in enumerate(data):
        x = 55 + i * 98
        up = i % 2 == 0
        fig.line(x, h * .45, x, h * .55, fig.accent)
        fig.label(x, h * (.40 if up else .68), year, 15, fig.dark, role="heading")
        fig.lines(x, h * (.15 if up else .87), label, 15)


def arrow(fig, x, y, u, v, color=CONNECTOR):
    fig.arrow(x, y, u, v, color, pt(fig, .65),
              head=min(pt(fig, 3.35), .68*hypot(u-x, v-y)))
