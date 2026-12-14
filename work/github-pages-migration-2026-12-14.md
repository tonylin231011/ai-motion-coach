# GitHub Pages 迁移

按用户要求停止 CloudBase 发布。使用现有仓库 tonylin231011/ai-motion-coach，该仓库检查时已为公开状态。本次没有改变仓库可见性。

Pages 使用 Actions 构建 dist，每次 main 更新先运行 46 项测试及构建，再发布。项目路径仍为 /ai-motion-coach/，模型、WASM、语音均跟随静态资源发布。

新地址为 https://tonylin231011.github.io/ai-motion-coach/。Pages 仅负责网页，原腾讯云同步接口不自动迁移。新网址的浏览器存储为空，原站可访问时应从设置导出 JSON，再在新站设置导入。导入按原记录编号合并，保留计数单位和静态时长。本机回放和连接密钥不迁移。旧站无法访问且无备份时，本次不能取回只保存在旧来源下的浏览器数据。

包含 f30f4b6 的计时修正。新增导入与去重测试通过。
