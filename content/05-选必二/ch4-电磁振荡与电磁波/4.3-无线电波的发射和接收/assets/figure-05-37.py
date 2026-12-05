# 绘图源码：选必二 §4.3 图1（分开电容标注与极板，按原图重画开放电路）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import arc, pt, text, viewport
from drawing import INK

def open_circuit(fig, _):
    with viewport(fig, 600, 235):
        for x, s in [(143, "（a）闭合电路"), (447, "（b）开放电路")]:
            text(fig, x, 22, s, 9.2, role="heading")
        fig.path("M94 83H174M77 123V185H174", stroke=INK)
        fig.path("M77 76V123M94 76V123", stroke=fig.accent, width=pt(fig, .85))
        for y in (83, 108, 133, 158):
            fig.path(f"M174 {y}q34 12.5 0 25", stroke=fig.accent, width=pt(fig, .85))
        fig.line(174, 183, 174, 185, INK)
        text(fig, 32, 116, "电容", 8.6)
        text(fig, 224, 139, "线圈", 8.6)
        text(fig, 139, 218, "电场集中在极板间", 8.5)
        fig.path("M318 129H426V153M581 129H467V153M427 146H466M446 168V199"
                 "M426 199H466M432 207H460M439 215H453",
                 stroke=fig.dark, width=pt(fig, .85))
        for r in (26, 44, 64):
            arc(fig, 447, 129, r, r*.85, 180, 360, fig.accent, .65)
        text(fig, 343, 112, "天线", 8.5)
        text(fig, 475, 61, "电场扩展到空间", 8.5, align="left", max_width=116)
