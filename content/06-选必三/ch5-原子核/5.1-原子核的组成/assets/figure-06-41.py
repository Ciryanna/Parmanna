# 绘图源码：选必三 §5.1 图2（重画实验装置与三种射线在磁场中的偏转示意）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import base64
from io import BytesIO
from art_common import pt, text, viewport
from drawing import BLUE, INK

def radiation_separation(fig, _):
    with viewport(fig, 600, 225):
        text(fig, 137, 20, "（a）实物图", 9.2, role="heading")
        text(fig, 446, 20, "（b）模型图", 9.2, role="heading")
        photo(fig, _, (6, 96, 542, 480), 10, 34, 255, 183)    # 左图用原图中的实物照片
        fig.rect(307, 97, 47, 46, fig.tint, fig.dark, pt(fig, .85))
        fig.circle(320, 120, 3.5, INK, "none")
        for x in range(375, 495, 24):
            for y in (93, 109, 131, 147):
                fig.path(f"M{x-3} {y-3}l6 6m0 -6l-6 6", stroke=BLUE, width=pt(fig, .4))
        fig.rect(535, 63, 9, 116, "#eef0f0", fig.dark, pt(fig, .85))
        fig.path("M354 120H391Q467 119 535 77M354 120H535M354 120H391Q474 124 535 167",
                 stroke=fig.accent, width=pt(fig, .85))
        for x, y, s in [(493, 70, "α"), (558, 124, "γ"), (502, 181, "β")]:
            text(fig, x, y, s, 9, color=fig.dark, role="italic")
        text(fig, 327, 85, "放射源", 8.4)
        text(fig, 444, 204, "× 表示磁场垂直纸面向里", 8.4)


def photo(fig, image, bounds, x, y, w, h):
    original = image.crop(bounds).convert("RGB")
    size = min(w / original.width, h / original.height)
    w, h = original.width * size, original.height * size
    blob = BytesIO()
    original.save(blob, "PNG")
    data = base64.b64encode(blob.getvalue()).decode("ascii")
    fig.add(f'<image x="{x}" y="{y}" width="{w:.4f}" height="{h:.4f}" xlink:href="data:image/png;base64,{data}"/>')
