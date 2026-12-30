# dsh-learn-mode

[![test](https://github.com/Jonysand/dsh-learn-mode/actions/workflows/test.yml/badge.svg)](https://github.com/Jonysand/dsh-learn-mode/actions/workflows/test.yml)

DeepSeek Harness 的原生「学习模式」插件。学习会话就在 DSH 里；学习页、可交互图块、学习地图、备注、复述和重点标记全部由 DSH 客户端原生渲染，不使用网页或 iframe，不调用 Vibe Learning 服务，不读写它的数据，也不会出现在它的项目列表里。

![学习页：目录、分步图、右侧备注卡片](docs/images/workspace-page.png)

![备注卡片回答与目录分支](docs/images/workspace-note-card.png)

![学习地图：页、问题、标记与备注分支](docs/images/workspace-map.png)

![复述页与思维模型收进](docs/images/workspace-retell.png)

## 功能

- **学习模式入口**：新建会话的模式选择器里提供「学习模式」（Agent preset，id `learn`）。进入后自动建立独立学习项目目录，并把当前会话工作目录切到那里。
- **学习页**：会话顶栏的「学习页」按钮打开完整学习工作区。布局和交互按旧版 Vibe Learning 复刻：左侧目录、中间问答、右侧备注栏、底部提问框；窄屏时目录收成顶部路径。
- **学习地图**：顶栏的「学习地图」按钮直接打开旧版同款地图：一页一块，问题逐行排列，标记以黄色条挂在旁边，备注页按选中位置向右分叉，可标颜色；点击问题或标记跳到对应页和位置。地图支持按住右键拖动。
- **每轮分步图**：普通问答默认以 `steps`（一步步翻的图）展示，一页一个变化，上一步/下一步和圆点翻页；SVG 里的 `data-step` / `data-say` 控制每一页出现和变淡。另支持 `draw`、`tree`、`web`、`flow`、`compare`、`cause`、`analogy`、`layers`、`instance`、`timeline`、`scale`、`formula` 图式。
- **选中文字**：在回答正文或 SVG 图内选中文字，原生浮条出现「标记」「问 AI」；在问题文字上只能「标记」（备注只能从回答里长出来，和旧版一致）。
  - 「标记」像荧光笔一样标黄并保存，支持问题上的标记和所在 SVG 的 `tspan.hl`。
  - 点已保存的标记会浮出「问 AI」「取消标记」；「问 AI」以标出的文字为引用，在右侧生成一张备注卡片。
- **备注与分支**：选中文字点「问 AI」，右侧出现对应原文的备注卡片，在卡片里直接提问；回答在卡片里以窄版 `steps` 展示。点卡片展开成独立备注页，备注页里还能继续选中再问，形成嵌套分支；笔记目录和面包屑同步显示层级，可一键回到原文。
- **复述**：每个回答右上角有复述图标；用它新开或打开复述页，页面只保留复述内容。顶部「复述」按钮打开复述合集；复述页里 AI 画的两张对比图可用书签收进「思维模型」，再点取消；顶栏「思维模型」列出当前学习项目里收进的图，点击跳回原复述页对应图。
- **颜色标签**：备注页、卡片和地图块可用 18 种淡色标注或取消，地图与目录同步显示色点。
- **删除与撤回**：删除备注或回答要点两下；带子备注时提示一起删。删掉的内容进入独立项目内的回收区，底部出现「撤回删除」，下一次新问题保存前可撤回。
- **资料与重命名**：回答里保存到 `files/` 的文件可在学习页点开；顶栏「重命名」只改当前学习项目显示名。
- **归档即清理**：会话归档后立即永久删除对应的学习项目目录（`project.json` 和 `files/`），不进入回收区或系统回收站；从归档恢复会话时不会恢复旧学习数据，再次进入学习模式会新建空项目。永久删除会话时也会清理对应项目。
- **原生会话仍可用**：不打开学习页时，回答仍以 DSH 原生 Markdown 显示，`learn-view` 围栏由客户端用与学习页完全相同的渲染器和样式渲染（13 种图式全部支持，`steps` 白板分步、SVG 按 `viewBox` 原宽显示、跟随 DSH 深浅色主题，切换会话再回来保留翻页进度），不再退化成原始 JSON 代码块。顶栏「学习页」「学习地图」随时进入完整工作区，卡片右上角也可一键打开。原生会话流里的选中「标记」是轻量会话重点（进入后续提问上下文，不在工作区地图里画分支）；原生「问 AI」是直接向开头页追问。需要锚定原文的备注卡片，请在「学习页」里选中文字再点「问 AI」。

## 数据放在哪

默认在 `$DSH_HOME/learn-mode/`（桌面版通常为 `~/.dsh/learn-mode/`；可用环境变量 `DSH_LEARN_MODE_HOME` 指向别处隔离测试）。

```
learn-mode/
└─ projects/
   └─ <sessionId>/
      ├─ project.json     version 2：title、qas、trash、legacyMarks
      └─ files/           AI 保存的资料
```

`project.json` 的核心是 `qas`，一条问答记录包含：

- `id`、`at`、`q`、`thread`：问题和所在页；空 `thread` 是开头页。
- `anchor`：备注页从哪条回答的哪段原文长出来（`qa`、`start`、`end`、`text`）。
- `retell`：复述页复述的是哪条回答。
- `card`：这次回答是否来自侧栏备注卡片。
- `color`：备注页/复述页颜色。
- `blocks`：回答块（文本、图式、保存文件等）。
- `marks` / `qmarks`：回答/问题上的荧光笔标记范围。
- `pending`、`completed`、`status`、`interrupted`：生成状态。
- `raw`：模型原始回答，保留用于溯源。

旧版 `version: 1`（`turns` + 无位置 `marks`）在读取时迁移为开头页问答；无位置的重点放进 `legacyMarks` 并继续带入模型上下文，不会伪造选区锚点。

学习项目跟随 DSH 会话生命周期：监听 `workspace/session-archived` 后直接删除 `projects/<sessionId>/`，并用进程内保护阻止正在收尾的回复事件或路由请求重新建立目录。`workspace/session-unarchiving` 只解除保护，不恢复旧数据；`workspace/session-deleted` 会清理永久删除的会话及其后代项目。

## 安装与使用

从 GitHub 克隆：

```powershell
git clone https://github.com/Jonysand/dsh-learn-mode.git
```

然后在 DSH 的插件管理里添加这个目录（添加插件 → 安装本地插件/本地链接），启用并重载插件。仓库本身就是完整的独立插件包，不需要 Vibe Learning 仓库或服务。

安装并重载后：

1. 新建会话，在模式选择器里选「学习模式」。
2. 直接发问题；回答会以 DSH 原生消息和分步图卡片显示。
3. 点会话顶栏「学习页」进入完整学习工作区；点「学习地图」直接看地图。
4. 在工作区里选中文字即可标记或追问；右侧卡片展开成页；顶栏可打开复述与思维模型。
5. 「返回会话」回到 DSH 原对话；工作区不会打开网页、内置浏览器或额外服务。

开发：

```powershell
npm run build   # 把 src/workspace.js 和 src/workspace.css 打包进单文件 client.js
npm test        # 构建并运行全部自动测试
```

`client.js` 是生成产物，改界面请改 `src/client-shell.js`、`src/workspace.js`，再运行 `npm run build`。

## 宿主事件与上下文

- 插件监听 DSH 的 `session/event`：`turn/start`、`user/message`、`assistant/message`、`turn/end`；从 `assistant/message` 取最终文本，`agent/assistant-stream` 的 `text-delta` 只用于实时显示，不落盘。另监听 `workspace/session-archived`、`workspace/session-unarchiving`、`workspace/session-deleted` 管理学习项目生命周期。
- 在工作区提问时，插件创建 `pending` 问答并把原始问题送给 `sessionController.prompt`（同一个 DSH 会话，`queue` 模式）；`user/message` 按问题文本匹配到这条问答，再记录该轮回答。原生输入框发的问题自动归到开头页，也会出现在学习页里。
- 每次模型请求的系统提示词通过 `systemPrompt.section` 注入回答格式，并根据当前问题附加：这一页最近 5 个问答、备注追溯链、原回答上的重点标记、复述的原回答与来路、是否侧栏卡片等；回答完成后立刻可查。
- 当前回答的取消调用 `sessionController.cancel`；排队中的取消尝试用 `state().queue` + `updateQueue` 移除，并把问题退回原页输入框。
- 所有学习路由都在 DSH Web server 的认证之后，不另开端口，不启动额外模型进程。

## 与 Vibe Learning 的关系

没有运行时关系。源码不调用 `serve.mjs`、不访问旧 `data/`、不启动旧服务、不写旧项目目录、不使用内置浏览器页面。学习页的布局、交互和部分渲染思路参考了 Vibe Learning（MIT）；运行时只复用三份 MIT 开源前端库（marked、DOMPurify、KaTeX），连同许可证放在 `vendor/`。

## 文件

| 文件 | 作用 |
|---|---|
| `cordis.patch.yml` | 声明宿主插件和 Agent preset `learn`（学习模式） |
| `index.js` | 宿主：独立项目、会话归档清理、提问/取消/更新/删除/撤回/重命名/文件路由、事件捕获、上下文注入、本地库资源 |
| `store.js` | 独立 `ProjectStore`：v2 数据、v1 迁移、问答/标记/撤回回收区、文件读取、项目目录永久删除 |
| `learning.js` | 回答解析、页面树、备注链/复述上下文组装、纯文本摘要 |
| `prompt.md` | 学习回答规范：每轮 steps、备注卡片窄版、复述、SVG 要求、禁止为画图调用工具 |
| `src/client-shell.js` | DSH 客户端壳：围栏卡片、选中动作、入口按钮、工作区挂载 |
| `src/workspace.js` | 原生学习工作区：目录/问答/备注/地图/复述/思维模型/颜色/删除撤回 |
| `src/workspace.css` | 从旧学习页 CSS 作用域化得到的 `.vl-workspace` 样式 |
| `client.js` | 构建产物，DSH 客户端直接加载 |
| `vendor/` | marked、DOMPurify、KaTeX 及许可证 |
| `test/learn-mode.test.mjs` | 独立存储、解析、上下文、宿主事件、取消、删除撤回、独立性测试 |
| `docs/design.md` | 设计决定、数据流和验证记录 |

## 已知边界

- 旧版网页首页的项目列表由 DSH 左侧会话列表取代；「思维模型」入口在当前学习会话内按项目列出，不跨会话聚合成旧首页的全局卡片墙。
- 旧版离线单文件 HTML 导出与导入未迁入这个原生插件；数据保存在独立的 `project.json`，可直接随 DSH 会话目录备份。
- 工作区与旧版一样不自动给普通会话建项目；学习项目按会话懒创建。归档或永久删除会话会直接清理项目目录，归档恢复后旧学习内容不可找回。

## 许可证

[MIT](LICENSE)。学习页的布局、交互与部分渲染逻辑参考自 [Vibe Learning](https://github.com/Jonysand/vibe-learning)（MIT，含上游版权声明）；`vendor/` 下 marked、DOMPurify、KaTeX 的许可证随各目录保存。仓库不包含 Vibe Learning 的服务、数据或运行时代码依赖。
