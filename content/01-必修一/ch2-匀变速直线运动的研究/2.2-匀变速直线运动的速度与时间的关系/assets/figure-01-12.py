# 绘图源码：必修一 §2.2 图1（重画甲乙速度曲线和等间隔网格，使时间增量与速度增量的对应更清楚）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import INK, RULE

def unequal_velocity_changes(fig, _):
    fig.group(f"scale({fig.w / 1540:.7f} {fig.h / 591:.7f})")
    for j, (left, right, xs, ys, data) in enumerate([
        (82, 670, (200, 266, 331, 397), (252, 183, 132, 94),
         "M82 525C116 389 158 309 200 252C220 223 243 201 266 183C284 166 307 147 331 132C351 118 375 104 397 94C459 63 528 45 589 37"),
        (928, 1480, (1123, 1210, 1311, 1398), (434, 360, 239, 91),
         "M928 525C998 507 1074 470 1123 434C1156 411 1180 387 1210 360C1246 326 1282 281 1311 239C1347 188 1372 138 1398 91C1409 67 1415 45 1423 20"),
    ]):
        fig.arrow(left, 526, left, 15, INK, 3, 15)
        fig.arrow(left, 526, right, 526, INK, 3, 15)
        fig.label(left-24, 30, "v", 54, role="italic")
        fig.label(right+24, 556, "t", 54, role="italic")
        fig.label(left-22, 572, "O", 50, role="italic")
        fig.label(right-34 if j == 0 else right+22, 52 if j == 0 else 78, "甲" if j == 0 else "乙", 48, fig.dark, role="heading")
        for i, (x, y) in enumerate(zip(xs, ys), 1):
            fig.path(f"M{left} {y}H{x}V526", stroke=RULE, width=2, dash="8 7")
            fig.label(left - 13, y+11, f"v_{i}", 44, align="right", role="italic")
            fig.label(x, 572, f"t_{i}", 46, role="italic")
        fig.path(data, stroke=fig.accent, width=4.3)
        for i in [0, 2]:
            x1, x2 = xs[i:i+2]
            y1, y2 = ys[i:i+2]
            y = y1 + 11
            fig.path(f"M{x1} {y-9}v9H{x2}v-9", stroke=INK, width=2)
            fig.label((x1+x2)/2, y+44, "Δt" + ("′" if i else ""), 50, fig.dark, role="italic")
            x = x2 + 14
            fig.path(f"M{x-9} {y1}h9V{y2}h-9", stroke=INK, width=2)
            fig.label(x+8, (y1+y2)/2+14, "Δv" + ("′" if i else ""), 50,
                      fig.dark, "left", "italic")
    fig.end()
