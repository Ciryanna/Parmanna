# 物理自绘图公共绘图库

本目录归档了六册教材中 `Drawing` 系矢量插图脚本所依赖的公共基础模块（共 122 张图共用；另有 16 张为独立可运行的 `matplotlib` 脚本，直接位于各节 `assets/` 下）：

- `drawing.py`：SVG 画布与基础图元（坐标轴、箭头、矩形、路径、文字与字体轮廓转换等）
- `art_common.py`：物理器材、虚线框、标注与常用复合图元辅助函数
- `math_labels.py`：调用 Typst / STIX Two Math 生成可嵌入 SVG 的矢量数学标注
- `labels.py`：标注定位与样式辅助定义
- `requirements.txt`：重跑绘图脚本所需的 Python 依赖清单

注：各节 `assets/figure-XX-YY.py` 主要是与插图并置展示的绘图源码记录，正文的网页与 PDF 构建直接使用同目录定稿 `figure-XX-YY.svg`，并不在 CI 中重跑 Python。
