# 绘图源码：选必二 §3.2 图2（从空白画布重新绘制波形，扩大绘图区。右上角两行图例按线型、文字和公式对齐）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from io import BytesIO
from pathlib import Path
from xml.etree import ElementTree as ET
import matplotlib as mpl
import numpy as np
from matplotlib.backends.backend_svg import FigureCanvasSVG
from matplotlib.figure import Figure
from matplotlib.font_manager import FontProperties
from art_common import pt, text
from drawing import INK, RED, SVG
from math_labels import formula

def rms_current(fig, _):
    width, height = fig.w / fig.paper_units, fig.h / fig.paper_units
    left, right, bottom, top = 19, 5, 17, 4
    tick_font = FontProperties(
        fname=Path.home() / "AppData/Local/Microsoft/Windows/Fonts/STIXTwoText-Regular.ttf",
        size=7.2,
    )
    time = np.linspace(0.0, 1.0, 401)
    peak = 2.0
    current = peak * np.sin(4 * np.pi * time)
    effective = peak / np.sqrt(2)
    period = time <= 0.5
    with mpl.rc_context({"svg.fonttype": "path", "svg.hashsalt": "figure-05-27"}):
        chart = Figure(figsize=(width / 72, height / 72), facecolor="none")
        axes = chart.add_axes((
            left / width, bottom / height, (width - left - right) / width,
            (height - bottom - top) / height,
        ))
        axes.set_facecolor("white")
        axes.set_xlim(-0.03, 1.03)
        axes.set_ylim(-2.55, 3.38)
        axes.set_xticks([i / 5 for i in range(6)], [f"{i / 5:.1f}" for i in range(6)], fontproperties=tick_font)
        axes.set_yticks(range(-2, 3), ["−2", "−1", "0", "1", "2"], fontproperties=tick_font)
        axes.tick_params(length=2.2, width=.55, pad=2.2, colors=INK)
        axes.grid(color="#e1ddd8", linewidth=.40)
        axes.set_axisbelow(True)
        for side, spine in axes.spines.items():
            primary = side in ("bottom", "left")
            spine.set_color(INK if primary else "#a7a19b")
            spine.set_linewidth(.65 if primary else .40)
        axes.fill_between(time[period], current[period], color=fig.tint, linewidth=0)
        axes.axhline(0, color=INK, linewidth=.65)
        axes.plot(time, current, color=fig.accent, linewidth=1.10, solid_capstyle="round")
        axes.hlines(
            [-effective, effective], 0, 1, colors=RED, linewidth=.65,
            linestyles=(0, (4.0, 2.6)),
        )
        output = BytesIO()
        FigureCanvasSVG(chart).print_svg(output, metadata={"Date": None})

    plot = ET.fromstring(output.getvalue())
    fig.group(f"scale({fig.paper_units:.9f})")
    for node in plot:
        if node.tag != f"{{{SVG}}}metadata":
            fig.add(ET.tostring(node, encoding="unicode"))
    fig.end()

    fig.group(f"translate({pt(fig, 6):.5f} {pt(fig, (height+top-bottom)/2):.5f}) rotate(-90)")
    formula(fig, 0, 0, 'i thin "/" thin "A"', 7.2)
    fig.end()
    formula(fig, pt(fig, (width+left-right)/2), pt(fig, height-3.2), 't thin "/" thin "s"', 7.2)

    legend_x, legend_y = width - right - 2.6 - 74, top + 2.6
    fig.rect(pt(fig, legend_x), pt(fig, legend_y), pt(fig, 74), pt(fig, 20.6),
             "#ffffff", "#ded9d3", pt(fig, .40), radius=pt(fig, 1.3))
    for offset, name, equation, color, dash in [
        (5.6, "交变电流", "i = I_m sin omega t", fig.accent, None),
        (15, "有效值", 'I = I_m "/" sqrt(2)', RED, f"{pt(fig, 2.6):.3f} {pt(fig, 1.69):.3f}"),
    ]:
        y = legend_y + offset
        fig.line(pt(fig, legend_x+3.5), pt(fig, y), pt(fig, legend_x+12.5), pt(fig, y),
                 color, pt(fig, 1.10 if dash is None else .65), dash)
        text(fig, pt(fig, legend_x+16), pt(fig, y+2.2), name, 5.7, align="left")
        formula(fig, pt(fig, legend_x+41.5), pt(fig, y), equation, 5.7, align="left")
