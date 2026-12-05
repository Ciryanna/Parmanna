# 绘图源码：必修三 §10.4 图4（保留原曲线、样点及坐标比例，按原图形位置提取）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import GRID, INK

CAP_1 = [(2.02, 1.99), (2.98, 2.96), (4.01, 4.19), (5.02, 4.98),
         (6.01, 5.91), (6.99, 6.98), (7.91, 7.92), (9.02, 8.99)]
CAP_2 = [(2.04, 0.91), (2.94, 1.36), (4.05, 1.89), (5.01, 2.32),
         (6.01, 3.06), (6.91, 3.33), (7.87, 3.69), (9.06, 4.28)]

def capacitance(fig, _):
    # 拟合系数与实测点来自原图，数据坐标在图下的制图记录中也可查询。
    l, r, t, b = 56, 574, 86, fig.h - 37
    def coord(u, q):
        return l + (r - l) * u / 10, b - (b - t) * (q + 1) / 11
    for i in range(11):
        x, _ = coord(i, -1)
        fig.line(x, t, x, b, GRID, 1.25)
        fig.label(x, b + 20, str(i), 15)
    for i in range(-1, 11):
        _, y = coord(0, i)
        fig.line(l, y, r, y, GRID, 1.25)
        fig.label(l - 8, y + 5, str(i), 15, align="right")
    fig.line(l, t, l, b, INK)
    fig.line(l, b, r, b, INK)
    fig.label(l, 78, "Q / mC", 17, fig.dark, "left", "italic")
    fig.label(r + 18, fig.h - 3, "U / V", 16, fig.dark, "right", "italic")
    for entries, slope, offset, color, nominal, y in [
        (CAP_1, 1.0016, -0.0312, fig.accent, "1000 μF", 23),
        (CAP_2, 0.5239, -0.287, "#a85633", "470 μF", 47),
    ]:
        fig.line(*coord(0, offset), *coord(9.75, slope * 9.75 + offset), color, 1.6, "4 4")
        for pair in entries:
            fig.circle(*coord(*pair), 3.5, color, "#ffffff", .65)
        fig.circle(59, y - 5, 3.5, color, "none")
        fig.label(73, y, f"电容器 {nominal}　Q = {slope:.4f}U − {abs(offset):g}", 17, color, align="left")
