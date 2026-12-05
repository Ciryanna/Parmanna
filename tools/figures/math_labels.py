"""用书稿的公式字体排版图中的分式、根号和数学变量。"""

import subprocess
from functools import lru_cache
from xml.etree import ElementTree as ET

from art_common import pt
from drawing import INK, SVG, XLINK, clean


@lru_cache(maxsize=256)
def font_args():
    from drawing import PROJECT_FONTS
    return ["--font-path", str(PROJECT_FONTS)] if PROJECT_FONTS.is_dir() else []


def formula_paths(equation):
    source = (
        '#set page(width: auto, height: auto, margin: 0pt, fill: none)\n'
        '#set text(size: 12pt)\n'
        '#show math.equation: set text(font: "STIX Two Math")\n'
        f'$ {equation} $'
    )
    result = subprocess.run(["typst", "compile", "--format", "svg", *font_args(), "-", "-"],
                            input=source, capture_output=True, encoding="utf-8", check=False)
    if result.returncode:
        raise ValueError(f"{equation}\n{result.stderr}")
    root = ET.fromstring(result.stdout)
    width, height = map(float, root.get("viewBox").split()[2:])
    symbols = {node.get("id"): node.find(f"{{{SVG}}}path").get("d")
               for node in root.iter(f"{{{SVG}}}symbol")}
    for group in list(root.findall(f"{{{SVG}}}defs")):
        root.remove(group)
    for element in root.iter():
        if element.tag == f"{{{SVG}}}use":
            element.tag = f"{{{SVG}}}path"
            href = element.attrib.pop(f"{{{XLINK}}}href")
            element.set("d", symbols[href.removeprefix("#")])
            x, y = element.attrib.pop("x", "0"), element.attrib.pop("y", "0")
            if x != "0" or y != "0":
                element.set("transform", f"translate({x} {y})")
    return width, height, tuple(ET.tostring(element, encoding="unicode") for element in root)


def formula(fig, x, y, equation, size=9, *, align="middle", max_width=None, color=INK):
    width, height, paths = formula_paths(equation)
    scale = pt(fig, size) / 12
    if max_width:
        scale = min(scale, max_width / width)
    offset = {"left": 0, "middle": width / 2, "right": width}[align]
    fig.add(f'<g data-math="true" transform="translate({clean(x-offset*scale)} {clean(y-height*scale/2)}) scale({clean(scale)})">')
    for path in paths:
        fig.add(path.replace("#000000", color))
    fig.end()
