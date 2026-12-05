# 绘图源码：必修一 §1.4 图2（核对原稿 redraw_D1_3.py，重设加速、减速、矢量和右侧文字，保留两组方向关系）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import INK, RED

def acceleration_direction(fig, _):
    # 原稿 redraw_D1_3.py 的两组速度与速度变化量关系。
    origin, short, long = 115, 111, 198
    for fast, title, top in [(True, "① 加速", 19), (False, "② 减速", 155)]:
        ys = [top + i * 32 for i in range(4)]
        fig.label(5, top + 61, title, 24, fig.dark, "left", "heading", max_width=90)
        fig.circle(99, top + 51, 5.4, fig.tint, fig.accent, 1.7)
        lengths = (short, long) if fast else (long, short)
        for y, length, value in zip(ys[1:3], lengths, ["v_0", "v_t"]):
            end = origin + length
            fig.arrow(origin, y, end, y, fig.accent, width=3, head=13)
            fig.label(end + 9, y + 7, value, 25, fig.dark, "left", "italic")
        for y, value, length in [(ys[0], "a", 75), (ys[3], "Δv", long - short)]:
            end = origin + length
            fig.arrow(origin if fast else end, y, end if fast else origin, y, RED, width=3, head=13)
            fig.label(end + 8 if fast else origin - 9, y + 7, value, 25, RED,
                      "left" if fast else "right", "italic")

    fig.line(361, 40, 361, fig.h - 37, fig.mid, 1.65)
    x = 378
    fig.label(x, 77, "a 与 Δv 同向", 26, fig.dark, "left", "heading")
    fig.label(x, 115, "Δv = v_t − v_0", 26, INK, "left", "italic")
    fig.label(x, 173, "加速：同向叠加", 24, INK, "left")
    fig.label(x, 208, "减速：反向相减", 24, INK, "left")
