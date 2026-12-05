# 绘图源码：选必一 §1.6 图2（火箭速度关系移至箭体右侧）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import base64
from io import BytesIO
from drawing import INK, RED, RULE
from math_labels import formula

def rocket(fig, image):
    h = fig.h
    fig.label(8, 17, "（a）喷气产生反冲", 19, fig.dark, "left", "heading")
    fig.label(432, 17, "（b）三级火箭", 19, fig.dark, "middle", "heading")
    photo(fig, image, (19, 47, 384, 442), 12, 26, 263, h - 33)
    x, y = 376, 35
    fig.path(f"M{x-26} {y+26}L{x} {y}L{x+26} {y+26}V{h-42}H{x-26}Z", fig.tint, fig.accent, 2)
    fig.line(x - 26, y + 26, x + 26, y + 26, fig.accent, 1.3)
    for yy in [y + 58, y + 91]:
        fig.line(x - 26, yy, x + 26, yy, RULE, 1.25, "4 4")
        fig.line(x - 40, yy, x - 58, yy + 9, RULE, 1.25)
    fig.path(f"M{x-26} {h-66}L{x-40} {h-42}H{x-26}M{x+26} {h-66}L{x+40} {h-42}H{x+26}",
             stroke=fig.accent, width=1.8)
    fig.path(f"M{x-16} {h-41}L{x} {h-14}L{x+16} {h-41}", "#f1d9d0", RED, 1.3)
    fig.label(426, y + 22, "抛掉空壳，质量变小", 16, fig.dark, "left")
    for yy, label, variable in [(y + 51, "三级", "v_3"), (y + 84, "二级", "v_2"), (h - 49, "一级", "v_1")]:
        fig.label(440, yy, label, 17, INK, "left")
        formula(fig, 481, yy-5, variable, 8.9, align="left")
    formula(fig, 472, h - 17, "v_1 < v_2 < v_3", 9.4, align="left", max_width=116)


def photo(fig, image, bounds, x, y, w, h):
    original = image.crop(bounds).convert("RGB")
    size = min(w / original.width, h / original.height)
    w, h = original.width * size, original.height * size
    blob = BytesIO()
    original.save(blob, "PNG")
    data = base64.b64encode(blob.getvalue()).decode("ascii")
    fig.add(f'<image x="{x}" y="{y}" width="{w:.4f}" height="{h:.4f}" xlink:href="data:image/png;base64,{data}"/>')
