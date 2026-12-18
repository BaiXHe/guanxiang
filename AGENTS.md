# 接手观象
先读 README.md、jg.txt 和 training/selection/筛选报告.txt。jg.txt 按阶段记录实验，早期模型说明只适用于对应阶段。主题分类准确率衡量标签匹配，不能用来衡量现实预测。

assets/index.html 是 WebView 页面入口。assets/ziwei 包含排盘引擎、模型、检索界面、DeepSeek 接口和许可。修改排盘先比较相同历法、时辰和性别的上游样例。training 保存训练脚本和评估材料。v4 解读数据来自王多鱼AI https://github.com/Renhuai123/ziwei-doushu ，数据按 CC BY 4.0 标注来源，代码和依赖见 assets/ziwei/LICENSE*。

从本仓库根目录运行 bash build.sh。先准备 Python 3.11+、Java、Node、apktool 2.11.1；设置 V1_APK 为原版 APK 路径、APKTOOL_JAR 为工具路径，取得并解压构建数据包 ziwei-v4-selected.zip 并将 FILTERED_DATA 指向包含 year-1950.jsonl.zst 的目录。参看 tools/months.cjs 对解压工具的调用。构建脚本校验基础 APK 并生成月度检索数据。

保持 com.nishi.guanxiang。保留金钱卦、图解、历史、PDF 阅读和搜索，事情和原因均选填，两项齐全才显示 AI 解读。检查 Download/观象/ 下卜卦、紫微斗数、PDF 三类文件。

正式版从 v1.0（versionCode 3）启用新签名。以后使用同一 release.p12 和密码文件，增加 tools/package.py 的 versionCode、versionName，调整 build.sh 输出文件名。用 apksigner verify --print-certs 比对证书 SHA-256：38de13d6dd28e790226067cb0126d138c44f6c875cd86c48dbf2a26b523574f1。在已保存记录的本系列旧版上使用 adb install -r 验收。密钥库与密码由维护者私下保存。

1.1 搜索功能位于 assets/index.html 和 assets/ziwei/search-highlight.js。构建前安装 PyMuPDF，build.sh 调用 tools/pdf_positions.py 从原始 PDF 生成每页字形坐标。原生 WebView 资源规则在 native/MainActivity$1.smali。当前 versionCode 4。
