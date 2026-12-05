# 绘图源码：选必三 §5.3 图2（重画氚和氦-3的核子排列，用描边和字母区分质子、中子）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, viewport
from drawing import INK, blend

def isotope_bonds(fig, _):
    with viewport(fig, 600, 353):
        for x, labels, name in [(151, ("p", "n", "n"), "^{3}_1H"),
                                 (445, ("p", "p", "n"), "^{3}_2He")]:
            positions = [(x, 69), (x-71, 194), (x+71, 194)]
            fig.polyline(positions+[positions[0]], fig.accent, pt(fig, 1.10))
            for (cx, cy), label in zip(positions, labels):
                color = "#ac6841" if label == "p" else "#b08a59"
                fig.circle(cx, cy, 36, blend(color, "#ffffff", .70), color, pt(fig, .85))
                text(fig, cx, cy+9, label, 10, color=INK, role="italic")
            text(fig, x, 314, name, 10, role="italic")
