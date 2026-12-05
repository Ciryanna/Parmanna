# 绘图源码：选必三 §2.2 图2（并列重画等温双曲线和以 1/V 为横坐标的直线）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import axis, pt, text, viewport
from drawing import RED

COOL = "#2d6cb5"

def gas_isotherms(fig, _):
    with viewport(fig, 600, 314):
        text(fig, 300, 21, "一定质量气体的等温变化（pV = C）", 9.5, role="heading")
        for j, label in enumerate(["p–V（双曲线）", "p–1/V（过原点的直线）"]):
            fig.group(f"translate({296*j} 0)")
            l, r, b, t = 44, 263, 245, 74
            axis(fig, l, b, r+9, t-5)
            text(fig, 33, t-3, "p", 8.7, role="italic")
            text(fig, r + (0 if j else 20), 273 if j else 266, "1/V" if j else "V", 8.7, role="italic")
            text(fig, 153, 57, label, 8.7, role="heading")
            vmax, pmax = (2.5, 4.3) if j else (3, 3.2)
            for i in range(1, int(pmax)+1):
                y = b-(b-t)*i/pmax
                fig.line(l, y, r, y, fig.mid, pt(fig, .4))
                text(fig, l-7, y+5, str(i), 8, align="right")
            for i in range(0, int(vmax)+1):
                x = l+(r-l)*i/vmax
                text(fig, x, b+17, str(i), 8)
            for c, color in [(1, COOL), (1.6, RED)]:
                if j:
                    fig.line(l, b, r, b-(b-t)*c*vmax/pmax, color, pt(fig, 1.1))
                else:
                    start = c/pmax
                    fig.polyline([(l+(r-l)*v/vmax, b-(b-t)*c/v/pmax)
                                  for v in (start+(vmax-start)*m/150 for m in range(151))],
                                 color, pt(fig, 1.1))
            fig.end()
        for x, y, color, label in [(149, 298, COOL, "T_1"), (280, 298, RED, "T_2（更高温）")]:
            fig.line(x, y-3, x+22, y-3, color, pt(fig, .85))
            text(fig, x+28, y+4, label, 8.5, align="left")
