"""六册示意图共同使用的纸面字号、线型及几何标记。"""

import math
from contextlib import contextmanager

from drawing import INK, RULE

GUIDE, STANDARD, EMPHASIS, OUTLINE = .40, .65, 1.10, .85


@contextmanager
def viewport(fig, w, h):
    """保持圆、角度和斜率。w、h 是作图坐标，最后等比放入原图框。"""
    scale = min(fig.w / w, fig.h / h)
    units, width = fig.paper_units, fig.line_width
    fig.group(f"translate({(fig.w-w*scale)/2:.5f} {(fig.h-h*scale)/2:.5f}) scale({scale:.7f})")
    fig.paper_units /= scale
    fig.line_width = STANDARD * fig.paper_units
    try:
        yield fig
    finally:
        fig.paper_units, fig.line_width = units, width
        fig.end()


def pt(fig, value):
    return value * fig.paper_units


def text(fig, x, y, value, size=9, *, color=INK, align="middle", role="body", max_width=None):
    fig.label(x, y, value, pt(fig, size), color, align, role, max_width=max_width)


def vector(fig, x, y, u, v, color=None, *, size=EMPHASIS, dash=None):
    color = color or fig.accent
    fig.arrow(x, y, u, v, color, width=pt(fig, size),
              head=min(pt(fig, 4), math.hypot(u - x, v - y) * .56), dash=dash)


def dimension(fig, x, y, u, v, color=RULE):
    mid_x, mid_y = (x + u) / 2, (y + v) / 2
    vector(fig, mid_x, mid_y, x, y, color, size=GUIDE)
    vector(fig, mid_x, mid_y, u, v, color, size=GUIDE)


def guide(fig, x, y, u, v, color=RULE):
    fig.line(x, y, u, v, color, pt(fig, GUIDE), f"{pt(fig, 2.4):g} {pt(fig, 1.9):g}")


def angles(cx, cy, rx, ry, start, end, pieces=48):
    return [
        (cx + rx * math.cos(math.radians(start + (end - start) * j / pieces)),
         cy + ry * math.sin(math.radians(start + (end - start) * j / pieces)))
        for j in range(pieces + 1)
    ]


def arc(fig, cx, cy, rx, ry, start, end, color=INK, width=STANDARD, *, dash=None, arrow=False):
    points = angles(cx, cy, rx, ry, start, end)
    fig.polyline(points, color, pt(fig, width), dash)
    if arrow:
        x, y = points[-1]
        theta = math.radians(end)
        direction = math.copysign(1, end - start)
        dx, dy = -rx * math.sin(theta) * direction, ry * math.cos(theta) * direction
        length = math.hypot(dx, dy)
        head = pt(fig, 3.8)
        if length:
            fig.arrow(x - dx * head/length, y - dy * head/length, x, y, color,
                      width=pt(fig, width), head=head)


def axis(fig, x0, y0, x1, y1):
    vector(fig, x0, y0, x1, y0, INK, size=STANDARD)
    vector(fig, x0, y0, x0, y1, INK, size=STANDARD)


def spring(fig, x1, y1, x2, y2, turns=14, radius=7, color=INK):
    length = math.hypot(x2 - x1, y2 - y1)
    angle = math.degrees(math.atan2(y2 - y1, x2 - x1))
    span = length - 14
    points = [(0, 0), (7, 0)]
    for i in range(turns * 12 + 1):
        q = i / (turns * 12)
        points.append((7 + q * span, radius * math.sin(math.tau * turns * q)))
    points.extend([(length - 7, 0), (length, 0)])
    fig.group(f"translate({x1:g} {y1:g}) rotate({angle:g})")
    fig.polyline(points, color, pt(fig, STANDARD))
    fig.end()


def magnet_poles(fig, x, y, w, h, *, first="N", second="S"):
    from drawing import BLUE, RED, blend
    for j, (mark, color) in enumerate(zip((first, second), (RED, BLUE))):
        fig.rect(x + j*w, y, w, h, blend(color, "#ffffff", .78), color, radius=1)
        text(fig, x + (j+.5)*w, y + h*.68, mark, role="heading", color=color)
