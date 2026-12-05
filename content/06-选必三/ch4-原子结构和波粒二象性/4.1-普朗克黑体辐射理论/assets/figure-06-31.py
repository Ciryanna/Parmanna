# 绘图源码：选必三 §4.1 图2（实验点与理论线对照，保留原点、曲线和刻度表达）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import INK, RED, RULE

WIEN = "#f07a14"

def ultraviolet(fig, _):
    # 读自原图的曲线轮廓与实验标记，纵轴没有数值标尺。
    fig.group(f"scale({fig.w / 1007:.8f} {fig.h / 591:.8f})")
    fig.arrow(36, 518, 843, 518, INK, 3.2, 15)
    fig.arrow(36, 518, 36, 60, INK, 3.2, 15)
    fig.label(35, 40, "辐射强度", 28, fig.dark, "left", "heading")
    fig.label(840, 563, "λ / μm", 32, INK, "left", "italic")
    fig.label(18, 556, "O", 28, role="italic")
    for i in range(1, 11):
        x = 35 + i * 74.1
        fig.line(x, 516, x, 504, RULE, 2.4)
        if i <= 8:
            fig.label(x, 555, str(i), 28)
    fig.path("M66 489C93 455 108 419 119 337C138 206 149 113 166 93C193 62 209 92 236 152C265 220 306 274 350 337C389 395 453 428 532 449C635 475 738 487 837 489", stroke=fig.accent, width=6)
    fig.path("M276 223C304 266 339 310 367 351C442 465 548 495 799 511",
             stroke=WIEN, width=4.8, dash="31 15")
    fig.path("M372 134C382 230 414 302 458 333C526 402 630 457 807 475",
             stroke=RED, width=4.8, dash="31 15")
    pts = [(87,464),(95,443),(103,424),(111,328),(126,267),(135,220),(141,166),(158,118),
           (174,85),(196,85),(228,126),(244,159),(290,246),(366,356),(391,369),
           (437,403),(492,430),(538,446),(631,464),(685,470)]
    for x, y in pts:
        fig.circle(x, y, 5, "#ffffff", fig.dark, 2.5)
    for x, y, value, color, dest in [
        (430, 72, "实验值", fig.dark, (207, 84)),
        (531, 281, "瑞利–金斯线", RED, (446, 318)),
        (290, 450, "维恩线", WIEN, (452, 442)),
    ]:
        fig.label(x, y, value, 26, color, "left")
        fig.arrow(x - 10 if x != 290 else x + 95, y - 5, *dest, color, 2.4, 13)
    fig.label(421, 177, "紫外灾难", 25, RED, "left")
    fig.end()
