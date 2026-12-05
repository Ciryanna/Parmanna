# 绘图源码：选必一 §4.1 图4（分别重画上下蜃景的折射光路、观察位置和虚像）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import guide, pt, text, viewport
from drawing import INK, RED, RULE

def mirages(fig, _):
    with viewport(fig, 600, 228):
        for j, (heading, note, y0, image_y) in enumerate([
            ("（a）下蜃景", "热空气，折射率小", 80, 192),
            ("（b）上蜃景", "冷空气，折射率大", 116, 48),
        ]):
            x = 306*j
            fig.group(f"translate({x} 0)")
            text(fig, 4, 20, heading, 9.5, align="left", role="heading")
            text(fig, 134, 20, "炎热沙漠、公路" if j == 0 else "海面、冰雪面上空", 8, align="left", max_width=154)
            fig.rect(4, 127, 284, 30, "#e8eef5" if j else "#f4e6e3", "none")
            fig.line(4, 157, 288, 157, RULE)
            text(fig, 154 if j else 188, 149 if j else 177, note, 8.4)
            fig.path(f"M34 {y0}l-10 23h20ZM34 {y0}V157", stroke=INK)
            fig.circle(247, 104, 7.5, "#ffffff", INK)
            fig.line(247, 112, 247, 157, INK)
            if j == 0:
                fig.line(34, y0, 247, 104, RULE, pt(fig, .4))
                path, dash_y = "M34 80C61 158 141 159 247 104", 124
            else:
                path, dash_y = "M34 116C88 40 154 65 247 104", 118
            fig.path(path, stroke=RED, width=pt(fig, 1.10))
            guide(fig, 34, image_y, 247, 104, RED)
            fig.path(f"M34 {image_y}l-9 {20 if j else -20}h18Z", stroke=RED, width=pt(fig, .4), dash="5 4")
            text(fig, 41, 71 if j == 0 else 180, "景物", 8.3)
            text(fig, 242, 81, "观察者", 8.3)
            text(fig, 89, 204 if j == 0 else 48, "倒立虚像" if j == 0 else "虚像", 8.3, color=RED)
            fig.end()
