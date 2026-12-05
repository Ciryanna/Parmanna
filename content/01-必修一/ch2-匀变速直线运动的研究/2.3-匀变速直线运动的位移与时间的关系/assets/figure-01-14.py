# 绘图源码：必修一 §2.3 图1（核对原稿 b1_round8.py 的三组距离，重排图例、读数、单位与刻度）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import INK

def stopping_distance(fig, _):
    # 原稿 b1_round8.py 的三组分段数据，宽度随米数线性变化。
    rust = "#9b4f2d"
    warm_tint = "#f7e8df"
    size = 16
    for x, label, quantity, color, fill in [
        (8, "反应距离", "vt", fig.accent, fig.tint),
        (154, "制动距离", "v^2/(2a)", rust, warm_tint),
    ]:
        fig.rect(x, 12, 14, 13, fill, color, 1.5)
        fig.label(x + 21, 24, label, size, INK, "left", "heading")
        fig.label(x + 90, 24, quantity, size + 1, INK, "left", "italic")
    fig.label(593, 24, "取 t = 1 s，a = 8 m/s^2", size, INK, "right")

    left, unit = 89, 5.68
    for speed, reaction, braking, center in [(100, 27.8, 48.3, 58),
                                             (60, 16.7, 17.4, 113),
                                             (40, 11.1, 7.7, 168)]:
        reaction_end = left + reaction * unit
        total_end = reaction_end + braking * unit
        fig.label(left - 12, center + 5, f"{speed} km/h", size + 1, INK, "right")
        fig.rect(left, center - 10, reaction_end - left, 20, fig.tint, fig.accent, 1.55)
        fig.rect(reaction_end, center - 10, total_end - reaction_end, 20, warm_tint, rust, 1.55)
        fig.label(total_end + 10, center + 6, f"{reaction + braking:.0f} m", size + 1, fig.dark, "left")

    bottom = fig.h - 32
    fig.line(left, bottom, left + 80 * unit, bottom, INK, 1.5)
    for distance in range(0, 81, 20):
        x = left + distance * unit
        fig.line(x, bottom, x, bottom + 5, INK, 1.4)
        fig.label(x, bottom + 22, str(distance), size, INK)
    fig.label(left + 80 * unit + 17, bottom + 22, "m", size, INK, "left", "plain")
