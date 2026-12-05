# 绘图源码：必修一 §4.6 图2（实验软件截图，提取原测量轨迹和刻度，去除外围界面）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import cv2
import numpy as np
from drawing import GRID, INK

def squat(fig, image):
    rgb = np.asarray(image.convert("RGB"))
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    # 截图的原始像素坐标，纵轴标示力／N。
    x0, x1, y_bottom, y_top = 60, 423, 237, 59
    left, right, top, bottom = 72, 577, 34, fig.h - 63
    h = bottom - top

    def xy(x, y):
        return left + (x - x0) * (right - left) / (x1 - x0), bottom - (y_bottom - y) * h / (y_bottom - y_top)

    for i in range(8):
        y = 235 - i * (173 / 7)
        _, yy = xy(x0, y)
        fig.line(left, yy, right, yy, GRID, 1.5)
        fig.label(left - 10, yy + 6, f"{(i + 1) / 10:.1f}", 20, align="right")
    for i in range(0, 13, 2):
        xx, _ = xy(x0 + i * (342 / 12), 240)
        fig.line(xx, top, xx, bottom, GRID, 1.5)
        fig.label(xx, bottom + 25, str(i), 20)
    fig.line(left, top, left, bottom, INK)
    fig.line(left, bottom, right, bottom, INK)
    fig.label(left, 23, "力 / N", 22, fig.dark, "left", "heading")
    fig.label(right, fig.h - 11, "时间 / s", 22, fig.dark, "right")
    hit = (hsv[:, :, 0] >= 36) & (hsv[:, :, 0] <= 80) & (hsv[:, :, 1] >= 40)
    points = []
    for x in range(x0, x1 + 1):
        ys = np.where(hit[50:235, x])[0] + 50
        if len(ys):
            points.append(xy(x, float(np.median(ys))))
    assert len(points) > 340
    fig.polyline(points, fig.accent, 2.7)
