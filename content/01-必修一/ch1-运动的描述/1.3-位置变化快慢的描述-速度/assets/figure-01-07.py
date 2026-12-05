# 绘图源码：必修一 §1.3 图1（重画位移—时间曲线与 A、B 割线，分开两端投影与斜率说明）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import INK, RED, RULE

def average_velocity(fig, _):
    h = fig.h
    left, bottom = 76, h - 95
    fig.arrow(left, bottom, 525, bottom, INK, head=12, width=3)
    fig.arrow(left, bottom, left, 61, INK, head=12, width=3)
    def curve(x):
        return bottom - (x - left) ** 2 * .00213
    fig.path(f"M{left} {bottom} Q291 {bottom + 1} 506 {curve(506)}", stroke=fig.accent, width=4.5)
    x1, x2 = 178, 404
    y1, y2 = curve(x1), curve(x2)
    for x, y, label, letter in [(x1, y1, "t_1", "A"), (x2, y2, "t_2", "B")]:
        fig.line(x, bottom, x, y, RULE, 2, "6 6")
        fig.circle(x, y, 6.2, fig.accent, "#ffffff", 1.4)
        fig.label(x, bottom + 39, label, 40, role="italic")
        fig.label(x - 25, y - 20, letter, 36, role="italic")
    slope = (y2 - y1) / (x2 - x1)
    fig.line(x1 - 32, y1 - 32 * slope, x2 + 35, y2 + 35 * slope, RED, 3, "9 7")
    fig.label(left - 12, 55, "x", 40, role="italic")
    fig.label(563, bottom + 19, "t", 40, role="italic")
    fig.label(315, 101, "割线斜率 = 平均速度", 36, fig.dark, max_width=467)
