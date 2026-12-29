# 健身房器械教学 · 2026-12-29

从 [器械图鉴](https://tonylin231011.github.io/ai-motion-coach/#gym) 点开器械，默认显示动作示范、正背面肌群图和三步分解。[高位下拉](https://tonylin231011.github.io/ai-motion-coach/#gym/pulldown) 可以直接打开。

- 14 个器械动作使用无声 3D 循环动画。侧平举机使用三幅分步图循环。仅打开详情时才请求对应演示。系统开启减少动态效果或浏览器拦截自动播放时可手动播放。
- 可暂停、半速播放、放大看同步讲解，也可以点步骤定格。肌群图可以单独放大，红色表示主练肌群，黄色表示辅助肌群。深层肌肉用大致区域指示，无法测量个人实际发力。
- 搜索可输入中文、器械英文铭牌、肌群或保存的器械编号。龙门架示范绳索下压，划船机示范胸托款，腿弯举示范坐姿款。机型不同，调节和上下机请跟现场教练确认。
- 私教笔记和记录训练单独切换，继续使用原本机档案。提供重量和次数微调、常用次数、一组一记、组间倒计时和撤销。既有手机同步、训练数据、摄像头识别与后端均无改动。

## 来源

动画及封面来自 [SportsReflector](https://sportsreflector.com/animations)，侧平举原图来自 [Workout Guide](https://bryllim.github.io/workout-guide/exercises/machine-lateral-raise/)，正背面示意图使用 [Body Muscles](https://github.com/vulovix/body-muscles) 的路径。逐项署名和许可见 [CREDITS.txt](../public/gym-motion/CREDITS.txt)。中文讲解参考 [Mayo Clinic 高位下拉示范](https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/lat-pull-down/vid-20084683) 和 [StrengthLog 器械训练指南](https://www.strengthlog.com/best-machine-exercises/)。

## 验证与发布

- `node --experimental-transform-types --test tests/*.test.mjs` 共 66 项通过。`npm run build` 通过。
- 隔离 Chromium 中以 320 至 520 像素宽检查 15 台器械的媒体播放、定格、放大、肌群与分组高亮，另测拦截自动播放、减少动态效果和媒体失败后重试。用模拟记录验证照片、笔记、刷新、记组去重、休息和撤销。未在 OPPO 真机上测试。
- 源码同步 GitHub main，构建产物只更新 gh-pages。GitHub Pages 发布后执行 `node work/verify-pages.mjs` 和 `node work/verify-gym-motion.mjs`，另用浏览器检查公开入口。Windows 构建目录中以前由 Git 以 LF 存储的 WASM 加载脚本沿用原始字节。
