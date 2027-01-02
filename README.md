<p align="center"><strong>简体中文</strong> · <a href="README.en.md">English</a></p>

<h1 align="center">Codex Prism for macOS</h1>

<p align="center">
  <strong>让一张壁纸贯穿整个窗口，让每次新聊天都有不同的开场。</strong><br>
  为 Mac 上的 ChatGPT 和 Codex 加上互动首页、任务进度与用量视图。
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/studio/cover-dark.webp">
    <img src="docs/studio/cover-light.webp" width="100%" alt="Codex Prism · Borealis 互动首页">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.31/Codex-Prism-Manager-731.zip"><img src="docs/studio/download-zh.svg" width="224" alt="下载 macOS 安装管理器"></a><br>
  <a href="https://github.com/Tamiflu233/codex-prism-macos/releases/tag/v0.7.31"><strong>Studio 731</strong></a> · Apple Silicon · macOS 13+ · Node.js&nbsp;22+ · <a href="LICENSE">GPL-3.0-only</a>
</p>

<p align="center">
  <a href="#快速安装">快速安装</a> ·
  <a href="STUDIO.md#功能位置">功能手册</a> ·
  <a href="#用量与隐私">用量与隐私</a> ·
  <a href="https://github.com/Tamiflu233/codex-prism-macos/releases">全部版本</a> ·
  <a href="https://github.com/Tamiflu233/codex-prism-macos/issues">问题反馈</a>
</p>

## Studio 731 · 让壁纸延伸到侧栏

<p align="center">
  <img src="docs/studio/sidebar.webp" width="46%" alt="月海壁纸延伸到左侧会话列表前后">
  <img src="docs/studio/task-feedback.webp" width="51%" alt="任务计时、测试状态和工作中的像素伙伴">
</p>

**左图 · 沉浸式窗口**　打开「外观 → 沉浸式侧边栏」，让月光从聊天区延伸到会话列表。标题栏可以单独设置通透、磨砂或沉浸。想让文字更清楚，到「壁纸 → 光学调节」调高面板浓度。

**右图 · 任务反馈**　窗口顶部显示当前阶段和计时。客户端报告编辑、运行命令、测试或等待审批时，状态会跟着变。任务开始和完成时，一道光沿输入框走过。打开「动效 → 任务反馈」就能预览，无需发送消息。

这次还修复了发送瞬间极光消失、粘贴长文时边光错位，以及新聊天顶栏的分隔线。[查看 731 完整更新说明](https://github.com/Tamiflu233/codex-prism-macos/releases/tag/v0.7.31)

<details>
<summary><strong>试试打字落雪</strong> · 可以单独开关，关闭桌宠也能用</summary>

<p align="center">
  <img src="docs/studio/typing-snow.webp" width="85%" alt="文字提交时，光标上方飘起雪花">
</p>

在「动效」选择「顺滑」或「灵动」，开启「打字落雪」。中文输入法选定文字后才会飘雪。此项默认关闭，开启能效模式或减少动态效果时暂停。

</details>

## 两种新聊天首页

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/studio/prism-still.webp">
    <img src="docs/studio/prism-home.webp" width="49%" alt="棱镜的字符水波和输入框上方的像素伙伴">
  </picture>
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/studio/borealis-still.webp">
    <img src="docs/studio/borealis-home.webp" width="49%" alt="Borealis 的互动标题、流体球和陶瓷摆件">
  </picture>
</p>

**棱镜**　鼠标划过字符，水波从指针下漾开。挑选一到四只像素伙伴坐在输入框上，拖动换位，长按摸摸。想看它们工作，可以在任务反馈里开启「桌宠工作台」。

**Borealis**　打开「Borealis 首页」和「实时 3D」，试试双击标题翻牌、拖动流体球，观察点阵跟随鼠标转向。这个模式有自己的配色和摆件，切回棱镜就能找回壁纸与伙伴。

按 <kbd>⌥</kbd> <kbd>⇧</kbd> <kbd>P</kbd>，在「外观 → 主题模式」切换。两种首页都适配兼容客户端中的 ChatGPT 和 Codex 新聊天页。

## 从壁纸到代码，颜色一起变

<p align="center">
  <img src="docs/studio/fjord-dark.png" width="49%" alt="冰川深色下的链接和代码">
  <img src="docs/studio/sakura-light.png" width="49%" alt="花信浅色下的同一段对话">
</p>

在「外观 → 主题画廊」选 **冰川、松烟、花信、日暮、星环、潮汐**，会自动配上同名壁纸。每套都有深浅两种外观，链接、行内代码、代码块和推理滑块一起换色。喜欢清爽的背景，选黑曜、暖炭、冷晶或暖白即可收起壁纸，收藏仍在。

<details>
<summary><strong>浏览主题画廊与更多场景</strong> · 15 张内置风景，最高 4K，也可导入照片和视频</summary>

![主题画廊与暖炭会话](docs/studio/gallery.webp)

[松烟细节](docs/studio/grove-726.png) · [浅色首页](docs/studio/home-light.png) · [Dot 观星台](docs/studio/dot-scene.png) · [字符水波](docs/studio/retina.png)

</details>

## 看清用量，也读得下长对话

<p align="center">
  <img src="docs/studio/chatgpt-prism.png" width="43%" alt="ChatGPT 新聊天中显示的 Codex 每日用量">
  <img src="docs/studio/context.webp" width="55%" alt="上下文试管、缓存命中率与估算输出速度">
</p>

- **最近半年**　热力图可切换 7 天、30 天或 26 周，悬停查看每天的 Token 数。图表独立滚动，输入框留在原位。即使在 ChatGPT 首页，统计的也是 **Codex 用量**。
- **当前会话**　悬停在上下文百分比上，试管显示已用与剩余容量。有读数时还能查看缓存命中率和估算输出速度。单行输入或空间不足时，统计条自动让位。
- **长对话**　在「工坊」选择「深度阅读」，从对话目录搜索已加载的提问，跳回对应位置。已输出完毕的代码块达到 48 行后可以手动折叠。

<details>
<summary><strong>更多交互</strong> · 会话时钟、推理滑块与能效模式</summary>

<p align="center">
  <img src="docs/studio/clock.gif" width="48%" alt="单击切换钟面，双击散开星光">
  <img src="docs/studio/effort.png" width="50%" alt="跟随主题变色的推理等级滑块">
</p>

单击 Borealis 会话标题旁的时钟切换数字和指针钟面，双击让指针旋转、星光散开。打开原生模型菜单，拖动推理等级滑块，轨道会掠过一道主题色的光。

「工坊 → 我的搭配」能保存三套常用配色、动效与阅读设置。外出时可在「外观」或「动效」开启能效模式，暂停实时 3D、视频壁纸、点阵和桌宠动画。关闭后恢复原先的动效偏好。

</details>

*以上演示来自多个 Studio 版本的离线模拟窗口，使用示例数据。控件和状态信息取决于客户端版本与窗口布局。*

## 快速安装

Codex Prism 是非官方的 macOS 启动器。它在运行时通过本机进程管道加载界面脚本，保留官方应用包和原生模型菜单。**需要 Apple Silicon Mac、macOS 13+、[Node.js 22+](https://nodejs.org/zh-cn/download)**，以及安装在 `/Applications` 或 `~/Applications` 的兼容官方 ChatGPT 或 Codex 桌面客户端。

1. **下载并校验**　[安装管理器 731](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.31/Codex-Prism-Manager-731.zip) 已含完整应用。请先按下方说明核对校验值。
2. **安装或升级**　等当前任务完成，保存工作，按 <kbd>⌘</kbd> <kbd>Q</kbd> 完全退出客户端。解压后打开 **Codex Prism Manager.app** 安装或升级，再打开 `~/Applications/Codex Prism.app`。
3. **挑选主题**　按 **⌥⇧P** 或点标题栏的棱镜，在「系统」确认 **Studio 731**，再去「外观」选主题。想切回原生界面，完全退出后从官方图标启动即可。

> [!IMPORTANT]
> 应用采用本地临时签名，**未经 Apple 公证**，macOS 可能拦截首次打开。打开前可在下载目录运行 `shasum -a 256 Codex-Prism-Manager-731.zip`，与 [SHA256SUMS.txt](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.31/SHA256SUMS.txt) 的同名条目核对。也可以审阅源码后自行构建。

[独立应用](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.31/Codex-Prism-Mac-Studio-731.zip) · [完整源码](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.31/Codex-Prism-Mac-Studio-731-source.zip) · [重装、恢复与卸载](STUDIO.md#安装重装恢复和卸载)

## 用量与隐私

偏好设置保存在 `~/.codex-prism`。以下功能可按需调用官方客户端内置的 Codex CLI，无需另装。CLI 登录的账号可能与当前窗口不同。

| 功能 | 数据与控制 |
| --- | --- |
| 棱镜热力图 | 默认开启。进入新聊天或手动刷新时按需请求账号的每日汇总，不扫描本地会话文件，不在后台轮询。关闭「外观 → 新聊天 → 活动热力图」即可停止这张卡片的请求。[缓存与刷新规则](STUDIO.md#数据来源) |
| Borealis 额度与用量 | 优先使用客户端已有读数。打开用量或刷新额度时可按需调用内置 CLI。在「外观 → Borealis → 首页内置 CLI」选择「仅总览」或「关闭」可限制调用。 |
| 会话统计与任务进度 | 使用当前窗口提供的信号。缺少读数时隐藏对应项或显示破折号。仅识别到运行信号时显示「处理中」。 |

## 常见问题

<details>
<summary><strong>更新客户端后美化消失了，怎么办？</strong></summary>

先完全退出，再从 Prism 启动。打开「系统 → 界面兼容性 → 检查当前窗口」。部分功能依赖客户端布局，官方更新后可能需要重新适配。[排查步骤](STUDIO.md#官方客户端更新后)

如需[反馈问题](https://github.com/Tamiflu233/codex-prism-macos/issues)，请附上 macOS、客户端和 Studio 版本、复现步骤与脱敏截图，遮住账号、项目路径和对话内容。

</details>

<details>
<summary><strong>怎样升级、回退或卸载？</strong></summary>

用[本仓库的发布页](https://github.com/Tamiflu233/codex-prism-macos/releases)获取新版管理器。应用内的更新检查、赞助二维码和部分链接仍指向上游 Mac 项目。管理器保留一份通过校验的旧版应用供恢复。卸载只会将 Prism 应用移入废纸篓，设置、壁纸和已有备份会保留。

管理器版本为 0.7.31，启动器基础版本为 0.3.6，两者构建号均为 **731**。

</details>

<details>
<summary><strong>如何从源码构建和测试？</strong></summary>

检出 [v0.7.31](https://github.com/Tamiflu233/codex-prism-macos/tree/v0.7.31)，安装 Xcode 命令行工具和 Node.js 22+，在源码根目录运行以下命令。

```sh
npm test
npm run build
bash installer/build.sh
bash installer/test.sh
```

应用和管理器分别输出到 `outputs/Codex-Prism-Mac.zip` 和 `outputs/Codex-Prism-Manager.zip`。可选的 `npm run test:renderer` 需要 Chrome 和可解析的 `playwright-core`。[构建说明](STUDIO.md#构建和来源)

标签和源码包保留了构建时的原始文件，其中的 README 仍指向 726。安装 731 请使用[本次发布的附件](https://github.com/Tamiflu233/codex-prism-macos/releases/tag/v0.7.31)。

</details>

## 来源和许可

这是独立维护的非官方衍生版，基于 [YZLSHAKE 的 Mac 移植](https://github.com/YZLSHAKE/codex-prism-mac) 和 [XiGuaOhh 的 Codex Prism](https://github.com/XiGuaOhh/codex-prism)。原作 [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism) © 2026 RMvdesi。统计条、滑块和试管交互参考 [YunMoQing 的 Codex Iris Prism](https://github.com/YunMoQing/Codex-Iris-Prism)。Borealis 移植自 [TsunamiFisher / Codex Borealis](https://github.com/TsunamiFisher/codex-borealis) 和 [RMvdesi / Prism Borealis Console](https://github.com/RMvdesi/prism-borealis-console)，详见[素材与引擎署名](assets/borealis-live/NOTICE)。本项目与 OpenAI 及上游作者没有官方隶属或背书关系。

[GPL-3.0-only](LICENSE) · [修改记录与署名](NOTICE) · [第三方声明](THIRD_PARTY_NOTICES.md) · [上游 Mac 历史说明](README.zh-CN.md)
