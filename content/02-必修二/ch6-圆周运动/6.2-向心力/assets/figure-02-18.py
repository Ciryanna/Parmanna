# 绘图源码：必修二 §6.2 图4（重画质点圆轨道，分开切向速度与垂直速度的力箭头）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import angles, pt, text, vector, viewport
from drawing import BLUE, RED

def centripetal_vector(fig, _):
    with viewport(fig, 600, 710):
        cx, cy, r = 277, 284, 198
        p = angles(cx, cy, r, r, -60, -60)[0]
        fig.circle(cx, cy, r, "none", fig.dark, pt(fig, .85))
        t = (p[0] + 121*.866, p[1] + 121*.5)
        force = (p[0] - 77*.5, p[1] + 77*.866)
        vector(fig, *p, *t, RED)
        vector(fig, *p, *force, BLUE)
        fig.circle(*p, 12, fig.accent, "#ffffff", pt(fig, .45))
        text(fig, t[0]+20, t[1]+14, "v", role="italic", color=RED)
        text(fig, force[0]+25, force[1]+31, "F_2", role="italic", color=BLUE)
        text(fig, 300, 570, "受力与速度方向垂直", 9, role="heading")
        text(fig, 300, 635, "速率不变，速度方向改变", 8.5)
