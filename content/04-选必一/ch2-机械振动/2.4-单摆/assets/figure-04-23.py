# 绘图源码：选必一 §2.4 图3（重画单摆、切向和径向的力箭头，用图中位置区分各分力）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from drawing import INK, RED, RULE

def pendulum_forces(fig, _):
    # 按工作文件 draw_04_2.4_fig3_r4.py 的力分解，重排 G、F_T、F 和 F_1。
    w, h = 43.77, 47.87
    unit = fig.w / w
    fig.group(f"scale({unit:.8f})")
    ox, oy, length, mg = w / 2 - 6, 4, 28.6, 11.2
    a = math.pi / 6
    s, c = math.sin(a), math.cos(a)
    x, y = ox + length * s, oy + length * c
    fig.rect(1.7, oy - .8, w - 3.4, .85, fig.tint, INK, .21)
    for vx in range(2, 43, 2):
        fig.line(vx, oy - .8, vx - .7, oy - 1.85, RULE, .13)
    fig.line(ox, oy, ox, oy + length, RULE, .16, ".65 .53")
    fig.line(ox, oy, x, y, INK, .29)
    fig.circle(ox, oy, .37, INK, "none")
    fig.circle(x, y, 1.85, fig.tint, fig.accent, .24)
    r = 7.25
    fig.path(f"M{ox} {oy+r}A{r} {r} 0 0 0 {ox+r*s} {oy+r*c}", stroke=RULE, width=.16)
    fig.label(ox - 2.85, oy + 4.8, "O", 3.25, role="italic")
    fig.label(ox + 2.5, oy + 10.4, "θ", 3.25, role="italic")
    fig.label(ox + length*s*.56 + 1.8, oy + length*c*.55, "l", 3.25, role="italic")
    gx, gy = x, y + mg
    tx, ty = x - mg*s*c, y + mg*s*s
    rx, ry = x + mg*c*s, y + mg*c*c
    fig.arrow(x, y, gx, gy, RED, .28, 1.17)
    fig.arrow(x, y, x - 9.1*s, y - 9.1*c, RED, .28, 1.17)
    for px, py in [(rx, ry), (tx, ty)]:
        fig.arrow(x, y, px, py, RED, .24, 1.05, ".76 .57")
        fig.line(px, py, gx, gy, RULE, .17, ".74 .57")
    fig.circle(x, y, .34, RED, "none")
    fig.label(gx+1.5, gy+2.25, "G", 3.25, INK, "left", "italic")
    fig.label(x-.05, y-5.3, "F_T", 3.25, INK, "left", "italic")
    fig.label(tx-1.35, ty+2.6, "F", 3.25, RED, "right", "italic")
    fig.label(rx+1.2, ry+1.0, "F_1", 3.25, RED, "left", "italic")
    fig.end()
