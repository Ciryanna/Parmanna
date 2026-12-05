# 绘图源码：必修二 §6.2 图1（车辆甩尾场景，沿原图重建车身、轮胎轨迹及箭头）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import INK, RED, RULE, blend

def car(fig, _):
    # 以原图中车尾、车窗、三个可见轮子、路沿和两道轮迹为参考。
    fig.group(f"scale({fig.w/980:.6f} {fig.h/489:.6f})")
    tire = "#424c50"
    fig.path("M8 116C350 118 812 81 974 224L974 479H8Z", "#eef2f3", "none")
    fig.path("M8 115C280 129 648 90 841 173Q945 209 974 244L974 393Q921 315 835 263C635 145 240 186 8 151Z",
             "#e6d5cb", "none")
    fig.path("M8 116C331 132 716 95 918 212L974 244 M8 151C271 185 736 109 918 325L974 393",
             stroke="#a07a69", width=2.5)
    for x in [100, 187, 272, 357, 441, 520, 604, 688, 749, 803, 855, 895, 927, 952]:
        a = (x - 500) / 500
        y = 114 + 109 * max(a, 0) ** 2
        fig.line(x, y + 7, x + (a * 29), y + 31 + 93 * max(a, 0) ** 2, "#c4a497", 1.6)
    fig.path("M700 265C905 325 791 439 698 479M708 265C914 328 798 444 710 479",
             stroke=RULE, width=2.35)
    fig.path("M442 267C585 353 296 400 54 451M453 267C598 356 296 407 56 458",
             stroke=RULE, width=2.35)
    fig.path("M574 282q-16 9 2 21q-33 11 -12 23q-24 15 9 19q-12 15 17 17q19 0 21-11q31 5 30-11q24-12 3-25q14-12-15-22q5-8-11-12",
             "#ffffff", "#c6cece", 2)
    fig.ellipse(322, 202, 29, 42, tire, INK, 2.4)
    fig.ellipse(458, 227, 32, 48, tire, INK, 2.4)
    fig.ellipse(683, 234, 36, 36, tire, INK, 2.4)
    fig.ellipse(450, 229, 13, 31, "#808d92", "none")
    fig.ellipse(314, 203, 11, 24, "#808d92", "none")
    fig.path("M281 196L286 132Q292 119 347 109L390 57Q415 26 461 24Q577 12 634 36L678 47L716 109Q762 121 772 150L774 213L753 233L485 242L478 201Q463 169 444 181L414 219L352 220Q343 171 319 164Q301 158 300 195Z",
             blend(fig.accent, "#ffffff", .46), fig.dark, 3)
    fig.path("M357 107L400 59Q415 41 450 39Q565 26 637 43L673 53L704 106Q538 96 357 107Z",
             "#eaf1f2", fig.dark, 2.5)
    fig.path("M396 103L432 50M522 100L530 37M632 100L620 42", stroke=fig.dark, width=2.6)
    for cx, cy in [(467, 69), (560, 64)]:
        fig.circle(cx, cy, 11, "#8b9797", "none")
        fig.path(f"M{cx-20} 101Q{cx-13} 78 {cx} 79Q{cx+15} 81 {cx+20} 100Z", "#8b9797", "none")
    fig.path("M296 131L481 132Q587 121 749 135M491 143L482 209H774M362 137L355 192M434 136L424 171",
             stroke=fig.dark, width=2.4)
    fig.rect(343, 76, 16, 25, fig.mid, fig.dark, 2, 3)
    fig.line(351, 100, 360, 132, fig.dark, 2)
    fig.path("M482 204H773L767 231L488 239Z", "#8c9a9b", fig.dark, 2.3)
    fig.rect(496, 173, 54, 18, RED, fig.dark, 1.7, 3)
    fig.rect(715, 165, 48, 18, RED, fig.dark, 1.7, 3)
    fig.rect(592, 162, 79, 25, "#53656b", fig.dark, 1.4, 3)
    for x, y in [(308, 238), (430, 284), (669, 270)]:
        fig.arrow(x, y, x - 112, y, RED, width=8, head=23)
    fig.end()
