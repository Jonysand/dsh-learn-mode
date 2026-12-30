# 设计记录：独立原生学习模式

## 需求变化

1. 学习模式不要用网页展示，要在 DSH 会话区里展示。
2. 学习模式与原来的 Vibe Learning 完全独立，学习项目不能和原项目共同显示。
3. 学习地图和学习页要按旧版 Vibe Learning 复刻：每轮回答以 `steps` 分步展示，支持选中标记、点击标记后「问 AI」形成备注卡片/备注页、复述、思维模型、颜色标签和地图分支。

因此这里保留独立插件和独立数据；工作区用 DSH 客户端原生 React/DOM 渲染，不打开网页或 iframe；宿主只通过 DSH 的认证路由和会话服务工作，不启动 Vibe Learning 服务。

## 结构

- **Agent preset**：`cordis.patch.yml` 声明宿主插件与 preset `learn`（显示名「学习模式」），工具清单与标准模式保持一致，查资料/读文件等能力仍在。回答格式里明确禁止为了检查图而运行命令或浏览器，只输出最终 `learn-view` 图块。
- **会话即项目**：客户端 composer dock 调 `/ensure`；宿主确认 preset 为 `learn` 后创建 `$DSH_HOME/learn-mode/projects/<sessionId>/`，用 `workingDirectory.set` 切目录。数据只写独立 `learn-mode` 树，不读写旧 Vibe Learning 的 `data/`。
- **原生会话流 + 学习工作区**：DSH 原生对话仍显示 Markdown 和 `learn-view` 围栏卡片；顶栏「学习页」「学习地图」用 `shell.overlay` 之外的 React portal 打开全屏 `.vl-workspace` 原生图层。原生围栏卡片与工作区共用 `src/workspace.js` 顶层抽出的 `createLearnFigureRenderer`、`fixLearnViewDrawings`、`applyLearnStep` 和 `WORKSPACE_CSS`（挂在 `.vl-workspace.vl-inline` 容器上，覆盖 fixed 定位并去掉内层卡片边框/背景冲突），支持全部 13 种图式而非只有 draw/steps；SVG 以 `viewBox` 原宽显示不放大，步骤进度存进程内 Map 防重挂载重置。颜色变量优先按 DSH 的 `body[data-ds-dark-theme]` / `html[data-ds-theme-source]` 解析，避免系统主题与 DSH 主题不一致时白底深字或深底深字。工作区不是 iframe，不加载外部页面，不经过额外 HTTP 服务。
- **宿主事件捕获**：监听 `session/event` 的 `turn/start`、`user/message`、`assistant/message`、`turn/end`。工作区提问会先创建 `pending` 问答并把问题原文送入当前 DSH 会话（`sessionController.prompt`，`queue`）；`user/message` 按问题文本匹配问答并绑定本轮，`assistant/message` 记录本轮最终文本，`turn/end` 解析为块并落盘。原生输入框发送的问题自动归到开头页。`agent/assistant-stream` 的文本增量仅存内存给工作区和会话正在生成的问答显示，不写盘。
- **每问上下文**：`systemPrompt.section` 始终提供 `prompt.md` 回答格式；当前 QA 存在时由 `learning.js` 组装该页最近 5 个问答、备注选中链（含原回答标记）、复述的原回答/来路、卡片模式提示和选中引用。提示在每轮回复完成前即可读取；下一轮由新的 `user/message` 切换 active QA。
- **回答格式**：模型输出普通 Markdown + `learn-view` JSON 围栏。普通问答必须至少一张 `steps`（3–7 步）并按页写图内 `data-step`/`data-say`；备注卡片用 320 宽窄版 steps；复述用两张 draw 对比图；保存资料用 `learn-saved` 围栏。解析器也兼容旧 JSON 行格式作为容错，但提示词只要求围栏格式。
- **块模型**：`project.json` 的 `qas[].blocks` 支持文本、13 种 view（draw/steps/tree/web/flow/compare/cause/analogy/layers/instance/timeline/scale/formula）、saved、fold、sources。客户端 SVG 用本地 DOMPurify 清洗并给 id 加前缀；Markdown 用本地 marked + DOMPurify；公式用本地 KaTeX。
- **工作区交互**：与旧版同构的目录、面包屑、返回栈、地图、备注卡片/页、复述、思维模型、颜色、删除撤回都围绕同一份 `qas` 数据；标记与备注锚点按回答 DOM 的 `textContent` 字符范围保存，重绘时按 `start/end` 定位，不一致按原文兜底；SVG 内标记写成 `tspan.hl`。点已保存的回答标记浮条同时提供「问 AI」「取消标记」，直接以该段原文开备注草稿。
- **重绘与输入法**：工作区轮询每 650ms 读取状态，但只有项目的 `updatedAt`、标题或回收区变化时才重绘学习区；正在生成的回答只更新对应 pending 占位，不重建已完成的图。输入法组合期间（`compositionstart` 到 `compositionend`）冻结整页和输入框重绘，组合结束后再冲刷待处理更新，因此非当前步骤不会随轮询闪烁，中文候选阶段不会丢内容或失焦。
- **提问与取消**：工作区提问走 `/ask`，创建 QA 后调用 `sessionController.prompt`。取消调用 `/cancel`：当前活跃请求通知 `sessionController.cancel`；排队项读取 `state().queue` 后 `updateQueue` 移除；QA 从项目移除并把原问题退回原页输入框/卡片输入框。模型失败/空回答同样退回输入框并记录失败码。
- **独立数据**：`store.js` 只操作 `DSH_HOME/learn-mode` 下按 sessionId 划分的目录；sessionId 正则校验，文件路径限制在项目 `files/`；写盘临时文件后 rename。`project.json` v2 保存 qas、trash（删除撤回）和 legacyMarks；v1 旧数据读取时迁移为开头页 QA。
- **归档即删除**：监听 `workspace/session-archived`，清理该会话的内存问答、排队、流式文本和失败记录，再直接删除 `learn-mode/projects/<sessionId>/`（含 `project.json` 与 `files/`），不经过回收区或系统回收站。`ProjectStore` 在删除后保持会话关闭，阻止仍在收尾的回复事件、`ensure` 或写盘请求重新建目录；`workspace/session-unarchiving` 只重新允许建立新项目，旧数据不会恢复。监听 `workspace/session-deleted` 清理永久删除的会话及其后代。
- **删除撤回**：删除备注/回答只是把 QA 移入项目 `trash`，最多等到下一次新问答创建时清空；GET `/undo` 返回可撤回条数，POST `/undo` 放回。客户端删空分支后回到父页。
- **本地库资源**：宿主 `/plugin/learn-mode/vendor` 前缀路由提供 marked、DOMPurify、KaTeX JS/CSS/字体，都是从旧项目复制进 `vendor/` 的 MIT 文件，带许可证；不访问 CDN。

## 路由

所有路由在 DSH Web server 上且经过 DSH 认证：

| 路由 | 作用 |
|---|---|
| `POST /plugin/learn-mode/ensure` | 校验 preset=`learn`，建独立项目、切工作目录 |
| `GET /plugin/learn-mode/state?sessionId=` | 读取项目、pending 的实时文本、失败码、派生 marks、回收区条数 |
| `POST /plugin/learn-mode/ask` | 创建 pending QA，把原始问题送进同一 DSH 会话；支持 anchor/retell/card/quote |
| `POST /plugin/learn-mode/cancel` | 取消活跃或排队中的问答，退回原文由客户端完成 |
| `POST /plugin/learn-mode/qa/update` | 只允许改 `marks`/`qmarks`/`color` 白名单 |
| `POST /plugin/learn-mode/qa/kept` | 切换复述图是否收进思维模型 |
| `POST /plugin/learn-mode/qa/delete` | 把完成的 QA 移入回收区；pending 不删 |
| `GET/POST /plugin/learn-mode/undo` | 查询/执行撤回删除 |
| `POST /plugin/learn-mode/title` | 重命名项目（仅改 title） |
| `GET /plugin/learn-mode/file` | 读取项目 `files/` 下的资料 |
| `POST /plugin/learn-mode/mark`、`mark/delete` | 原生聊天选中浮条的兼容轻量标记（legacyMarks） |
| `GET /plugin/learn-mode/vendor/*` | 本地 marked/DOMPurify/KaTeX 资源 |

## 为什么这样取舍

- **保留 DSH 原生会话**：不替换 conversation 主视图，原生流式、工具卡片、停止按钮、模型与权限仍归 DSH；完整旧版学习交互放在同属 DSH 客户端的全屏原生工作区里，通过会话顶栏进入。工作区自行管理页面/地图/备注状态，宿主只提供项目和会话入口。
- **工作区与原生会话同源**：两者共享 `project.json` 和同一 DSH 会话；工作区提问也会出现在原生对话里，原生输入的问题也会出现在开头页。学习页不造第二套模型或消息存储。
- **数据独立且可迁移**：不读取旧仓库数据、不要求旧服务；`project.json` v2 保留了旧版页/备注/复述/标记/颜色结构，旧 v1 项目读取时迁移；旧导出 HTML/导入和跨项目首页思维模型墙不在本插件内，避免重新引入旧页面运行时。
- **避免模型自检卡死**：提示词硬性禁止为生成/预览图运行命令、脚本或浏览器；否则模型会自建预览页并卡在沙箱里，响应时间从约一分钟拖到数分钟。
- **不做 iframe/自建页面服务**：工作区是 DSH 客户端组件与 scoped CSS；没有额外端口、网页 URL 或浏览器标签。

## 测试

- 单元/宿主测试 `test/learn-mode.test.mjs`（15 项）：v2 存储、v1 迁移、项目永久删除与迟到写入拦截、标记/颜色/思维模型/删除撤回白名单、回答解析、备注链/复述上下文、宿主 ensure/cwd/拒绝其他 preset、工作区提问与流式捕获、原生输入归开头页、取消/失败/截断、归档清理与恢复后新建空项目、永久删除多会话清理、独立性（无旧服务 URL/数据/嵌入浏览器）、客户端 13 种图式共享渲染与 XSS 转义/SVG 回退/分步类切换/窄屏下拉框防换行。
- 隔离 DSH Web 实机（临时 `DSH_HOME`，web profile 链接本插件，删除旧测试数据，使用真实模型；测试结束删除临时服务/数据）：
  - 真实回答以 `steps` / `compare` / `instance` 围栏返回时，原生会话卡片全部用共享图式渲染（无原始 JSON 代码块），SVG 宽 600 原尺寸显示，圆点和「上一步/下一步」可翻页且重挂载后进度保留。
  - 「学习页」打开工作区；根页分步图有 20 个 `<text>`、3 个步骤点、隐藏后页元素 6 个；图内选中「数据」点「标记」写入 `marks` 且 `tspan.hl` 出现；点正文标记浮条显示「问 AI」「取消标记」；点「问 AI」生成右侧草稿卡片（引用原文、输入框自动聚焦、取消按钮）。
  - 备注卡片提问后出现排队/生成状态、新备注页出现在目录（嵌套在根页下），回答返回窄版三步图（320 宽），卡片展开为整页；顶层目录分支和面包屑正确。
  - 地图视图显示根页、备注页、子备注页块与标记/颜色分支，路径 6 条，右键拖动；颜色选择器把备注页从红改为紫并写盘。
  - 复述合集 1 张卡；复述页两张 draw 图、1 个已收进思维模型的图、颜色为天蓝；思维模型弹层显示 1 张图；书签切换写盘。
  - 删除子备注页两下确认后进入回收区并出现撤回条，点撤回恢复；重命名项目后顶栏与磁盘 title 同步。
  - 顶栏「学习地图」直接从原生会话打开工作区地图；「返回会话」关闭工作区回对话。
- 隔离测试结束后清理临时服务、临时 `DSH_HOME`、Chrome profile/截图/脚本，不触碰真实 Vibe Learning 数据。

## 未做

- 旧版离线单文件 HTML 导出/导入未迁入。
- 旧首页全局项目列表与跨项目思维模型墙由 DSH 侧栏和每会话内「思维模型」入口替代，不跨会话聚合。
- 旧课程/视频功能不在本插件内。
- 不把已有普通会话批量迁移为学习项目；归档或永久删除只清理对应会话，不触碰其它学习项目。
