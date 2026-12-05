# 绘图源码：必修一 §2.3 图2（保留矩形、细分与梯形的图解，删去图下的公式和段落）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import INK

def area_is_displacement(fig, _):
    top, bottom = 48, 171
    fig.label(67, 19, "甲　匀速", 17, fig.dark, role="heading")
    fig.label(374, 19, "乙　匀变速", 17, fig.dark, role="heading")
    fig.line(141, 33, 141, 210, fig.mid)
    for i, (origin, n, caption) in enumerate([
        (17, 0, "矩形面积"), (163, 5, "分成 5 段"),
        (312, 10, "分成 10 段"), (462, -1, "无限细分"),
    ]):
        start, end = origin + (18 if i == 0 else 0), origin + 99
        y0, yt = (98, 98) if i == 0 else (121, 63)
        if n > 0:
            dx = (end - start) / n
            for j in range(n):
                y = y0 + (yt - y0) * j / n
                x = start + j * dx
                fig.rect(x, y, dx, bottom - y, fig.mid if j == 1 and n == 5 else fig.tint,
                         fig.accent, 0.7)
        else:
            fig.polyline([(start, bottom), (start, y0), (end, yt), (end, bottom)], "none", fill=fig.tint)
        fig.line(start, y0, end, yt, fig.accent, 2)
        fig.arrow(origin, bottom, origin + 113, bottom, INK, head=6)
        fig.arrow(origin, bottom, origin, top, INK, head=6)
        fig.label(origin + 1, top - 5, "v", 15, role="italic")
        if i == 0:
            fig.label(origin + 114, bottom + 11, "t", 14, role="italic")
        fig.label(end, bottom + 17, "t_2" if i == 0 else "t", 14, role="italic")
        fig.label(start, bottom + 17, "t_1" if i == 0 else "0", 14, role="italic")
        if n == 5:
            fig.label(start + 31, 158, "Δt", 13, fig.dark, role="italic")
        fig.label(origin + 50, 210, caption, 15, fig.dark, role="heading")
    for x in (290, 439):
        fig.arrow(x - 5, 113, x + 8, 113, fig.accent, head=6)
