# 绘图源码：选必三 §3.1 图1（截取原装置图与容器剖面，清理编辑符号并重排标注）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import base64
from io import BytesIO
from PIL import ImageDraw
from art_common import text, viewport

def joule_apparatus(fig, source):
    image = source.convert("RGB")
    draw = ImageDraw.Draw(image)
    for box in ((330, 5, 346, 127), (402, 131, 522, 155), (81, 205, 154, 224),
                (216, 215, 264, 239), (18, 306, 70, 328), (569, 243, 642, 266),
                (224, 341, 289, 381), (526, 340, 640, 382)):
        draw.rectangle(box, fill="white")
    with viewport(fig, 644, 383):
        photo(fig, image, (3, 4, 641, 381), 3, 4, 638, 377)
        text(fig, 61, 220, "装水的容器", 8.1, align="left", max_width=91)
        text(fig, 406, 147, "装水的容器", 8.1, align="left")
        text(fig, 571, 257, "绝热材料", 8.0, align="left", max_width=70)
        text(fig, 242, 357, "轴上叶片", 8.0)
        text(fig, 564, 369, "内壁叶片", 8.0)
        text(fig, 5, 320, "重物 P", 8.0, align="left", max_width=65)
        text(fig, 217, 231, "重物 P′", 8.0, align="left", max_width=49)


def photo(fig, image, bounds, x, y, w, h):
    original = image.crop(bounds).convert("RGB")
    size = min(w / original.width, h / original.height)
    w, h = original.width * size, original.height * size
    blob = BytesIO()
    original.save(blob, "PNG")
    data = base64.b64encode(blob.getvalue()).decode("ascii")
    fig.add(f'<image x="{x}" y="{y}" width="{w:.4f}" height="{h:.4f}" xlink:href="data:image/png;base64,{data}"/>')
