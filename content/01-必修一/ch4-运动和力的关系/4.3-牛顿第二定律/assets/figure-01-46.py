# 绘图源码：必修一 §4.3 图2（保留原曲线、样点及坐标比例，按原图形位置提取）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import GRID, INK, RED

def acceleration_force(fig, _):
    # 两图为相同网格尺度，原图纵轴未标单位。
    fig.group(f"scale({fig.w / 1105:.8f} {fig.h / 546:.8f})")
    for origin in [36, 641]:
        for j in range(21):
            x, y = origin + j * 19.65, 454 - j * 19.7
            color, width = (fig.mid, 1.15) if j % 5 == 0 else (GRID, .75)
            fig.line(origin, y, origin + 393, y, color, width)
            fig.line(x, 454, x, 60, color, width)
        fig.arrow(origin, 454, origin, 15, INK, 2, 14)
        fig.arrow(origin, 454, origin + 454, 454, INK, 2, 14)
        for x, y, mark in [(origin - 15, 24, "a"), (origin + 438, 491, "F"), (origin - 21, 475, "O")]:
            fig.label(x, y, mark, 29, role="italic")
    fig.line(36, 454, 394, 96, RED, 3)
    fig.line(36, 454, 390, 316, fig.accent, 3)
    fig.line(641, 433, 990, 84, RED, 3)
    fig.line(679, 454, 1031, 316, fig.accent, 3)
    for x, y in [(682,394), (703,358), (774,307), (901,179), (936,126),
                 (720,432), (799,411), (842,386), (955,350), (993,333)]:
        fig.circle(x, y, 5, INK, "#ffffff", 1.2)
    fig.label(260, 528, "甲　猜想中的 a–F 图像", 29, fig.dark)
    fig.label(859, 528, "乙　根据实际数据作出的 a–F 图像", 29, fig.dark)
    fig.end()
