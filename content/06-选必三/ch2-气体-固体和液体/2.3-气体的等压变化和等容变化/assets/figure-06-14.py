# 绘图源码：选必三 §2.3 图1（原图源 b5_03_等容与等压图线.pdf，从源稿直接导出矢量，46 个字形重新排版）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import INK, RED

def isobar_isochor(fig, _):
    """等压变化 V–T 与等容变化 p–T：两条过原点的直线，斜率分别与 p、V 成反比。"""
    h = fig.h
    for j, (title, axis, small, big, slope) in enumerate([
        ("甲　等压变化：V–T 图", "V", "p 小", "p 大", "斜率 = nR/p"),
        ("乙　等容变化：p–T 图", "p", "V 小", "V 大", "斜率 = nR/V"),
    ]):
        ox, oy = 26 + 300 * j, h - 52
        fig.label(ox - 18, 20, title, 17, fig.dark, "left", "heading")
        fig.arrow(ox, oy, ox + 252, oy, INK, 1.6, 9)
        fig.arrow(ox, oy, ox, 44, INK, 1.6, 9)
        fig.label(ox, 40, axis, 17, INK, role="italic")
        fig.label(ox + 264, oy + 6, "T", 17, INK, role="italic")
        fig.line(ox, oy, ox + 228, 66, fig.accent, 2.6)
        fig.line(ox, oy, ox + 228, 112, RED, 2.6)
        fig.label(ox + 218, 55, small, 16, fig.accent)
        fig.label(ox + 218, 132, big, 16, RED)
        fig.label(ox + 126, h - 14, slope, 17, fig.dark)
