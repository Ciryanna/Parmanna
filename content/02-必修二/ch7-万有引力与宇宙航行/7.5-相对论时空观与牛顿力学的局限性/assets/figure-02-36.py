# 绘图源码：必修二 §7.5 图1（重画车厢、中点光源、前后光线及地面观察者）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, vector, viewport
from drawing import BLUE, INK, RED

def train_light(fig, _):
    with viewport(fig, 600, 188):
        fig.line(12, 170, 590, 170, INK)
        fig.path("M40 42H443L463 56V128L442 142H48L37 133V54Z", "#fff", fig.dark, pt(fig, .85))
        for x in range(56, 430, 63):
            fig.rect(x, 58, 42, 24, fig.tint, fig.dark)
        for x1, x2 in ((70, 155), (330, 415)):
            fig.rect(x1, 142, x2 - x1, 16, "#fff", fig.dark, pt(fig, .85))
        for x in (88, 137, 353, 398):
            fig.circle(x, 158, 12, "#fff", INK)
        for x, name in [(49, "后壁"), (448, "前壁")]:
            text(fig, x, 32, name, 8.5)
        vector(fig, 179, 25, 310, 25, BLUE, size=.65)
        text(fig, 240, 16, "v", 8.5, color=BLUE, role="italic")
        for x in (49, 449):
            vector(fig, 249, 106, x, 106, RED, size=.65)
        fig.circle(249, 106, 3.7, RED, "none")
        text(fig, 249, 124, "闪光", 8, color=RED)
        fig.circle(509, 99, 8, "none", fig.dark)
        fig.path("M509 107V144L499 169M509 144L519 169M500 125H518", stroke=fig.dark)
        text(fig, 528, 130, "地面观察者", 8.5, align="left")
